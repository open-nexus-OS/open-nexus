---
slug: "from-it-runs-to-running"
title: "From \"It Runs\" to Running"
subtitle: "Solo Developing a Rust Microkernel OS: Glass at Nearly 60 Hz on a Small RISC-V Board, My Own Image Codecs, a Kernel Without Its Big Lock, and the Road to a Browser."
description: "Eight weeks of making a Rust microkernel OS smooth on a small RISC-V board: glass at nearly 60 Hz, own image codecs, no big kernel lock."
authors: [jenning]
tags: [update, performance, kernel, hardware, rust]
image: /img/202612_running/desktop-20261211.png
---

import VideoEmbed from '@site/src/components/VideoEmbed';

In October, I ended the GPU part of my last post with three words:

> But it runs.

That was true. It was also the most generous thing I could say about it.

<!-- truncate -->

The desktop was on the board's GPU, through my own driver. Glass, shadows, windows, all of it. And it felt like wading through water. A tap took its time. An animation stuttered. A window that opened took a moment to decide whether it really wanted to.

The early posts on this blog said "we". It was mostly me. It still is. So when I say the next eight weeks were spent turning "it runs" into "it's running", I mean one person, one board on the desk, and a lot of evenings counting frames.

## Then I measured, and everything was red

Before tuning anything, I wrote down what "smooth" means, as numbers. A frame has 16.7 ms, because the monitor refreshes 60 times a second. A tap should answer within 50 ms. An app should launch without you noticing that it launched. Every one of these got a line that the OS prints during a session, with a verdict: `ok`, `warn` or `FAIL`.

The first reading on the board, in early November, at just four windows open:

- the frame verdict failed in **26 of 27** measuring windows,
- in a typical window, **24 of 32 frames** were dropped,
- a tap took **77 ms** on the median,
- a transition animation ran at about **10 frames a second**.

Every line red, and each one red by name. I had to look at that for a while.

The good news in a sheet like that: it tells you where to look. The tap was slow because it waited on the frame. The frame was slow because of what it drew. So everything led back to one question: what does a frame cost, and why?

## Let me be clear about the hardware

This is not a 3 nm flagship processor.

It's a **SpacemiT K1** on a Banana Pi BPI-F3: eight small RISC-V cores in two clusters of four, 4 GB of RAM, and a small embedded GPU, driving a 1920×1080 monitor at 60 Hz. A board for the price of a hobby project.

To find out what that GPU can do at all, I drew my own scene through the vendor's own graphics stack on the vendor's Linux, before writing any of mine: a wallpaper, then three glass layers with a backdrop blur, a soft shadow and a translucent surface each.

The result: **about 60 ms a frame.** Sixteen frames a second, on the stock system, with the vendor's own driver.

Nobody gives you frosted glass at 60 Hz on this chip. On a flagship, waste hides. On a K1, every wasted pass shows up on screen as a dropped frame.

## The grind

What followed doesn't fit a nice story arc, so I won't pretend it does.

Between November 2 and November 18 alone, I ran **37 board cycles**: flash, boot, use the desktop, read the log, change one thing, repeat. Each cycle wrote its numbers into a table in the repository, and the OS compares every new run against the last one. A value that gets more than 10 % worse fails, naming the cycle it lost against. So there was no quietly getting slower.

Some days, a single change moved a number by a factor of four. A hover over a glass surface went from **12.9 ms to 3.3 ms** in one afternoon, because the blur behind the glass had been computed for the whole surface instead of just the part that changed. A small redraw went from **5.9 ms to 0.46 ms** over a few cycles.

Other days, nothing moved for a week, and the reason was always the same: somewhere, the system was doing work that nobody needed.

- The glass blurred at full resolution. It now blurs at a quarter of the size, which nobody can see, because blur is blur.
- A window that was completely covered still got drawn. Now it costs nothing.
- A frame redrew whole rows when a few pixels changed. Now damage is a set of small rectangles, placed exactly where the layer draws them.
- An app woke up ten times for every frame it sent. Now it wakes when there's something to do.
- A menu animation cost 37–42 ms a frame. Now it's 8–15 ms.
- The calculator's first frame took 57.9 ms. Now it's 22.1 ms.

Today, in normal use on the board, the desktop keeps up with the monitor. But my board cycle is not normal use: it is a stress test that opens sixty-odd windows, one after another, on that same small board. Even there, **87 % of all frames** still land on their 16.7 ms slot, and **207 of 223** input measurements stay within the 50 ms tap budget, typically around 33 ms. That's what I mean by "nearly 60 Hz": not a benchmark, but the desktop as I use it, plus a lot of abuse.

<VideoEmbed
  id="PVQbT00ZOfE"
  title="Open Nexus OS: the glass desktop running smoothly on a small RISC-V board"
  vertical
/>

[Watch on YouTube](https://www.youtube.com/shorts/PVQbT00ZOfE)

## The art of doing nothing

After a few weeks of this, I noticed a pattern in my own commits.

Almost none of the big wins came from doing something faster. They came from not doing it at all.

That turned out to be true far below the compositor, too.

**A hidden app does nothing.** When you hide an app, the system freezes it. When memory gets tight, a frozen app is squeezed first, and if that isn't enough, its memory goes out to storage. Sealed, with a key that only exists for the current boot. Even someone who pulls the storage out of the board can't read what was swapped out.

**An idle core does nothing.** Before, every core woke on a fixed timer tick, whether there was anything to do or not. Now a core with nothing to do sleeps until the next real event. On an idle board, that's about **20 wake-ups per core in ten seconds**, and all of them are the safety net, not work.

**The network does nothing.** The network stack used to check for new packets on a timer, like someone opening the mailbox every few minutes just in case. Now it waits for the event. Its idle wake-ups went from **400 a second to zero**, the ingress service's from **730 a second to zero**. And because the stack stopped tripping over itself, TCP went from 17.6 to 22.3 Mbit/s as a side effect.

**The compositor never waits on anyone.** If an app is slow with its frame, the compositor shows the last one and moves on. One slow app can't hold the whole screen hostage anymore.

None of this is glamorous. All of it adds up to a system that feels faster because it does less.

## The key everyone queued for

This one deserves its own section, because it took six weeks and because I built the problem myself.

Since day one, the kernel had one big lock. Think of a house with one key for every room: whoever wants into any room has to wait for the key. With one core, that's fine. With eight cores, seven of them spend a lot of time standing in the hallway.

A big kernel lock is how almost every kernel starts. It's simple, and it's correct. Getting rid of it is the part that hurts.

So, room by room, I put in locks of their own: first IPC, page faults, timers and capabilities; then interrupts and the idle loops; then every remaining lock got a class, and its cost got a budget that the board checks on every boot. On December 6, the big lock was the only thing left holding nothing.

I deleted it.

All eight cores of the K1 now run the kernel at the same time, each with its own run queues. A woken thread runs on whichever core can take it soonest, not on a core assigned to it in advance.

## Packing for the browser

So far, this post has been about making what exists run well. The second half of these eight weeks was about something else: preparing for a browser.

A browser is the hardest program a desktop runs. It needs real threads, a network that doesn't waste energy, a current compiler, and it opens files from strangers all day long. Every one of those got done in December.

### My own image codecs

The first visible piece is an app: **Images**. It shows your pictures, like a photo viewer should.

Under it is something I didn't expect to write: my own PNG and JPEG decoders. About 4,600 lines of Rust, with no dependencies, no `unsafe`, running in `no_std`. Inflate, Huffman decoding, the inverse DCT, EXIF orientation: all of it written for this OS.

Why would one person write their own JPEG decoder?

Because a picture from the internet is the most dangerous file a browser opens. Image decoders are a classic place for security bugs, because they parse complex binary formats written by someone you don't know.

So in Open Nexus OS, a picture is decoded:

- **in a worker process of its own,** separate for every app that asks, holding no capabilities at all, so even a decoder bug can't reach anything worth reaching;
- **with bounded memory,** so every malformed or oversized file is refused instead of eating the system;
- **straight to the size it is shown at,** next to the UI thread, never on it;
- **fuzzed,** with a test program that throws broken files at it.

On the board, a 24-megapixel photo fits into its window in **about 150 ms**, with six instances of the app open side by side.

The Images app is the first real path for untrusted input in the system. The browser will be the second, and it can reuse exactly this.

### Threads, for real

Until December, a process had one thread, plus a few tricks. Now a process can have many threads that share its capabilities, with guarded stacks and the classic building block for waiting on each other: a wait on a word in memory, which wakes the waiting thread when the word changes. Mutexes, condition variables and the per-thread memory allocator all sit on top of it now. Every core runs the same runtime.

### Moving house

The least visible change of the eight weeks: I moved the whole project to a newer Rust compiler.

The web engine I plan to use needs a newer one than I had, so there was no way around it. The project uses one pinned toolchain for everything (the kernel, the services, the tests, CI), so a move is a move of the entire house: about 160 places the new linter flagged, the cryptography libraries a generation forward, and the network stack's library back to its upstream version, so my vendored copy could go.

The new cryptography library had to prove it still accepts what the old one signed. So a boot sector signed with the old library is now re-signed and verified with the new one in a test.

And then, as so often with a move, I found something behind the wardrobe. The new compiler laid out the boot loader's main function differently, and it turned out the function needed about 29 KiB of stack, on a stack that was 16 KiB. It had worked before by luck. Now the stack is bigger, and a guard checks that it stays that way.

### Two machines that talk

The last piece: two machines running Open Nexus OS now find each other on a network and talk over QUIC, the transport protocol under modern web traffic. Logs, metrics and traces travel across, a foreign device that hasn't been allowed in is refused, and the link survives deliberately bad conditions: the test runs with **7.7 % of all packets lost**, and 256 KiB still arrive intact.

To be honest about the scope: those two machines are still two emulators connected by a virtual link. The board's own Ethernet is the next step.

## What it looks like today

![The Open Nexus desktop on December 11, 2026: the app launcher open over the Settings app and the calculator, with frosted glass, soft shadows and the dock](/img/202612_running/desktop-20261211.png)

*The desktop as of today, captured in QEMU, where screenshots are easy. The same image runs on the board. Some status icons, like the battery, are still placeholders: the board has no battery.*

## Where to find it in the code

If you want to check any of this:

- **The latency contract:** RFC-0108 in [`docs/rfcs/`](https://github.com/open-nexus-OS/open-nexus-OS/tree/main/docs/rfcs), the budgets in `nexus-ux-budgets`, and the `ux frame`, `ux input` and `ux launch` lines on every boot.
- **The measurements:** [`docs/board/measurements/`](https://github.com/open-nexus-OS/open-nexus-OS/tree/main/docs/board/measurements). The stock GPU baseline is in `2026-10-10-gpu-stock-baseline/`, the "everything red" reading in `2026-11-03-motion-input-frame-baseline/`, and every board cycle's gate values in `series.md`.
- **The kernel without its lock:** ADR-0104 in [`docs/adr/`](https://github.com/open-nexus-OS/open-nexus-OS/tree/main/docs/adr), and `docs/kernel/idle.md` for cores that sleep.
- **The image codecs:** [`userspace/picture-decode/`](https://github.com/open-nexus-OS/open-nexus-OS/tree/main/userspace/picture-decode), including the fuzz program in `examples/`.
- **The network without polling:** RFC-0125 and ADR-0106; the device bus on two machines in RFC-0128 and ADR-0107.

## The long run

Next is the browser. But this post has been about hardware the whole way through, so it's a good place to say where all of it is going.

The long-term goal is our own chips: consumer devices — desktops, phones, IoT devices — on RISC-V silicon of our own, with our own GPU and an AI component, designed together with the operating system that runs on them.

That is far away, and I know it. But it's the reason I work the way I do. Every measurement on a chip someone else designed is a note on what our own should do: the frame that costs 60 ms through the vendor's stack, the reset bit with inverted polarity, the GPU that needs a fixed cost before it draws a single pixel. The K1 is where I learn what a chip has to give an operating system, and what the operating system has to ask of it.

## Where it stands

Open Nexus OS runs on a small RISC-V board with a desktop that keeps up with the monitor in normal use: glass, shadows and animations at nearly 60 Hz, and still mostly on time with sixty windows open. The kernel uses all eight cores without a big lock. Hidden apps are frozen and their memory is sealed when it leaves RAM. Pictures are decoded by my own code, in a process that can't do any harm. And the network waits instead of polling.

It runs. Now it's running.

Next, it learns to browse. And one day, it runs on a chip of its own.

[Join the discussion on Discord](https://discord.gg/3sTZvH4PEq)  
[Contribute to the codebase](/docs/contributing)

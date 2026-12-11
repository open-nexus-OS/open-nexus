---
sidebar_position: 2
title: "Roadmap 2026 — RISC-V Operating System Milestones"
sidebar_label: "Roadmap"
description: "What the Open Nexus RISC-V operating system runs today on a real board and in QEMU, what lands next, and the road to a web browser."
sidebar_custom_props:
  icon: flag
  color: "#ff9f0a"
---

# Roadmap

We're not stacking features. We're building the layers of a foundation, in order.
Each milestone is usable on its own, and each release is testable — host-first,
then proven in QEMU and on the board. The early layers below aren't promises; they already boot.

---

## Where we are now

Open Nexus OS boots on a real RISC-V board and in QEMU. It is early-stage, not yet a
daily driver — but it is real code you can clone, boot and flash, and every commit is
tested on the board.

**Kernel & core services.**
The NEURON microkernel boots with capability-based IPC, process isolation and W^X
memory, deny-by-default and enforced. It runs on every core the device tree names,
without a big kernel lock; an idle core sleeps until its next event, and the threads
of a process share one capability table. On top run the core services: service
manager, policy engine, bundle manager, virtual filesystem, keystore, logging. See
[the architecture](/docs/category/architecture).

**Real hardware.**
A RISC-V single-board computer boots it from eMMC on all eight cores, drives HDMI at
1920×1080@60 and takes a USB keyboard and mouse through the system's own drivers.
See [The Documentation I Wish I Had](/blog/the-documentation-i-wish-i-had).

**A desktop that keeps up.**
The compositor draws frosted glass, shadows and animations on the board's own GPU
through our own driver, at nearly 60 Hz in normal use. The shell, the launcher, the
greeter, Settings, the file manager, Images and Chat are apps written in NeX, our own
interface language. See [We Taught It to Speak](/blog/we-taught-it-to-speak) and
[From "It Runs" to Running](/blog/from-it-runs-to-running).

**Memory, networking and the device bus.**
A hidden app is frozen, and under pressure its memory is swapped out, sealed with a
per-boot key. The network driver is its own process, sockets are shared rings, and
idle services don't wake at all. Two machines find each other and talk over QUIC —
so far on two QEMU machines.

---

## What's next

The desktop runs. Next, it goes out on the web.

**Networking on the board.**
The board's Ethernet as a network device, with a real address lease and name
resolution in the stack, and a network page in Settings. Wi-Fi follows.

**TLS and time.**
Encrypted connections on the device, with entropy from the SoC's own random number
generator, and a clock that sets itself from the internet, with the board's real-time
clock as a second source.

**A web browser.**
A web engine on Open Nexus OS, with every untrusted input — pages, scripts, pictures
— isolated the way the Images app already isolates its decoders.

---

## Further out

**Secure device platform & first deployments.**
Boot lifecycle, policy enforcement, and update paths hardened for industrial HMIs,
kiosks, and public-sector endpoints — where security and auditability differentiate.

**Broader device classes.**
Expand from focused deployments toward laptops, mobile, and wider ecosystems as the
architecture and partner base mature. One OS. Many Devices. In the right order.

**Enterprise & advanced.**
Device management, compliance, distributed systems (DSoftBus), ML acceleration —
for organizations that will trust this platform at scale.

---

## How we ship

Slice by slice. From a booting kernel → to secure specialized deployments → to
broader device classes. Not rewrites for sport. Not roadmaps on slides. Just code,
progress, and proof you can run yourself.

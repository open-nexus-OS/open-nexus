---
sidebar_position: 2
title: "NEURON — A Capability-Based RISC-V Microkernel in Rust"
sidebar_label: "NEURON Kernel"
description: "NEURON is a minimal capability-based RISC-V microkernel in Rust: a small syscall surface, no big kernel lock, deny-by-default capabilities, a small TCB."
sidebar_custom_props:
  icon: cpu
  color: "#0071e3"
---

# The NEURON Kernel

NEURON is the part we keep small on purpose. It's a minimal RISC-V microkernel
whose entire job is to isolate tasks, translate memory, schedule work, and pass
messages — and to do nothing else. No policy, no cryptography, no message parsing
lives here. The smaller this layer, the smaller the trusted computing base, and the
more of the system we can actually reason about.

## A small syscall surface

The core ABI started deliberately tiny. The original minimal (os-lite) set was
fourteen calls:

```text
yield   nsec    send    recv    map     vmo_create   vmo_write
spawn   cap_transfer    as_create    as_map    exit    wait    exec
```

Later work added IPC variants, endpoint creation, MMIO mapping, capability queries,
threads with a wait on a word, and memory pressure and swap — each call with its
own number, and numbers are never reused. The point is not the count: a surface
this narrow is one you can audit.

## Capabilities, deny-by-default

Every capability belongs to **exactly one task-local table**. Rights are derived by
intersection and can never escalate — an endpoint needs `SEND`/`RECV`, a VMO needs
`MAP`, and slots are pre-sized per task and validated at the syscall boundary.
Operations without an explicit grant are rejected. The kernel also stamps an
unforgeable sender identity on channels, so a service always knows who is really
calling.

## Memory: Sv39, W^X

Virtual memory uses **Sv39** translation with three levels of page tables;
intermediate tables are allocated lazily during mapping. The ASID allocator reserves
slot 0 for the kernel and tracks 256 total. Fresh address spaces get kernel identity
mappings with guarded stack pages and UART access — and every user mapping rejects
combined write-and-execute permission. **W^X** is enforced, not advised.

## Scheduling & IPC

Scheduling runs per core, without a big kernel lock: each core has its own run
queues, a woken thread runs where it can run soonest, an idle core sleeps until its
next deadline or event instead of ticking, QoS classes are weights, and a guarantee
is a time right that is handed down explicitly. Every kernel lock has a class and a
measured budget. IPC uses a
fixed 16-byte header (source, destination, type, flags, payload length) with inline
payloads for small messages; bulk data moves out-of-band through shared memory
objects (see [services & userspace](/docs/architecture/services-and-userspace)).
Endpoints are namespace-managed by the kernel's `Router`.

## Invariants you don't touch

A few things are load-bearing and don't change without an RFC or ADR first:

- No shared mutable state without explicit synchronization.
- Kernel-owned subsystems are intentionally `!Send` / `!Sync`.
- Task PID allocation is centralized in `TaskTable`.
- All address-space mutations route through `AddressSpaceManager`.
- Syscall IDs/ABI, the trap prologue/epilogue, and the kernel memory map / SATP
  assumptions are fixed contracts.

---

Next: [Services & userspace →](/docs/architecture/services-and-userspace)

---
title: Security
description: How workloads are isolated from each other and from our infrastructure.
---

Tensorbase runs code that nobody reviewed: code an LLM wrote, user uploads, dependencies of
dependencies. Every workload is isolated as if it were hostile.

## Isolation

| Workload | Runs in |
| --- | --- |
| Edge workers | V8 isolates (workerd), one per worker version |
| Functions, endpoints, task queues, schedules | gVisor: a user-space kernel between your code and the host |
| Sandboxes and desktops | Firecracker microVMs, each with its own kernel |

## Network

- Workloads reach the public internet only: never private networks, cloud metadata services,
  other tenants or the servers they run on.
- Sandboxes and desktops can be limited further with `egress="allowlist"` or `"none"`.
  Allowlists filter resolved IP addresses, not domain names or URLs; see [sandbox networking](/agents/sandboxes/#networking).
- Workload URLs live under `tensorbase.run`, a separate domain from `tensorbase.ai`, so a workload
  can never read your Tensorbase session.

## Data

- [Secrets](/compute/secrets/) are encrypted with AES-256-GCM and decrypted only when a workload
  starts. Their values are never shown again after you set them.
- API keys are stored as hashes. A key is shown once, when you create it.
- Volume files are stored by content hash, per volume. Workers only receive the volumes of
  workspaces that run workloads on them.

## Access

- People sign in with TensorId; programs use workspace API keys with a role.
- Desktops' live views are view-only unless you ask for `control`, and every takeover is in the
  activity and audit logs.

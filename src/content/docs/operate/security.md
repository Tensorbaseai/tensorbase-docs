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
- Any workload can be limited further to an allow list (host names, wildcards, IPv4 addresses and
  CIDRs) or have no outbound traffic at all, and the policy can change while it runs. Host names are
  checked on the TLS server name or HTTP `Host` and resolved by Tensorbase; see
  [Outbound traffic](/networking/egress/).
- Private tunnels to sandbox and desktop ports need the developer role, and nothing is published.
- [Databases](/storage/databases/) accept only TLS, run without outbound network access, and every
  read of their credentials is audited. [Bucket mounts](/storage/buckets/) keep their keys outside
  the container.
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

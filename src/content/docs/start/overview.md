---
title: Overview
description: What Tensorbase runs and how the pieces fit together.
---

Tensorbase runs your code on dedicated servers in Europe and bills per second while it runs.
Everything you deploy belongs to a **workspace**; people join workspaces with their TensorId
account, and programs use workspace **API keys**.

| Primitive | What it is | Isolation |
| --- | --- | --- |
| [Functions](/compute/functions/) | Python functions you call with `.remote()`, `.map()` or `.spawn()` | gVisor containers |
| [Endpoints](/compute/endpoints/) | HTTP handlers and ASGI apps at an HTTPS URL that scale to zero | gVisor containers |
| [Task queues and schedules](/compute/task-queues/) | Background jobs with retries; cron jobs | gVisor containers |
| [Edge workers](/compute/edge-workers/) | `fetch` handlers in V8 isolates | workerd |
| [Sandboxes](/machines/sandboxes/) | A VM for untrusted code: exec, files, preview URLs, snapshots | Firecracker |
| [Desktops](/machines/desktops/) | A Linux desktop with Chrome for computer-use agents | Firecracker |

You work with Tensorbase through:

- the **console** at [console.tensorbase.ai](https://console.tensorbase.ai),
- the **`tb` CLI**, which deploys code and manages everything else,
- the **Python SDK** (`pip install tensorbase-sdk`) and the **JavaScript SDK**
  (`npm install @tensorbase/sdk`),
- the **HTTP API** at `https://gateway.tensorbase.ai/v1`.

Workloads get hostnames under `tensorbase.run`, for example
`https://greet-acme.tensorbase.run`. They never get a route to private networks or to our
infrastructure.

GPUs are not available yet. Requests that ask for one are rejected with `GPU_UNAVAILABLE`.

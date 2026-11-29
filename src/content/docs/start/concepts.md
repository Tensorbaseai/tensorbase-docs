---
title: Core concepts
description: Workspaces, apps, deployments, versions and containers, and the URLs your code gets.
---

## Workspaces

Everything you create belongs to a **workspace**: apps, sandboxes, desktops, volumes, secrets and
API keys. People join a workspace with their TensorId account and get a role (`owner`, `admin`,
`developer` or `viewer`). Programs use workspace [API keys](/start/authentication/). Usage is
billed to the workspace.

## Apps and deployments

An **app** groups related code: `tb.App("hello")` in Python. Each decorated function in it becomes
a **deployment**, named `app/function` (for example `hello/square`). A deployment has a kind:

| Kind | Created by | Called through |
| --- | --- | --- |
| `function` | `@app.function` | `.remote()`, `.map()`, `.spawn()`, `tb invoke`, `POST /v1/deployments/{id}:invoke` |
| `endpoint` | `@app.endpoint` | HTTPS at its URL |
| `asgi` | `@app.asgi` | HTTPS at its URL, with your own routes |
| `task_queue` | `@app.task_queue` | `.spawn()`, `tb run`, `POST /v1/deployments/{id}/tasks` |
| `schedule` | `@app.schedule("cron")` | Its cron expression |
| `service` | GitHub deployment | HTTPS at its URL |
| `edge_worker` | `tb deploy worker.js` | HTTPS at its URL or your own route |

Each `tb deploy` creates a new **version** of every deployment it changes. Earlier versions are
kept: roll back with `POST /v1/deployments/{id}:rollback` or in the console. `tb stop` scales a
deployment to zero and keeps it stopped, `tb start` lets it run again and `tb rm` deletes it.

## Containers

Deployments run in **containers**, which Tensorbase starts and stops for you:

- A container starts when a call or request arrives and nothing is running (a cold start, about a
  second with a cached image).
- It keeps serving calls, up to `concurrency` at a time, and more containers start up to
  `max_containers`.
- After `keep_warm_seconds` with no calls it stops. You pay only while containers run.

Set `min_containers` to keep some running at all times. See [Scaling](/compute/scaling/).

## Machines

[Sandboxes](/agents/sandboxes/) and [desktops](/agents/desktops/) are machines: Firecracker VMs
that you create, use and delete through the API. They pause or sleep when idle, keeping their
memory, and resume in a fraction of a second.

## URLs

Endpoints, ASGI apps, edge workers and the ports you expose from sandboxes get HTTPS URLs under
`tensorbase.run`:

| What | URL |
| --- | --- |
| Endpoint or ASGI app `greet` in workspace `acme` | `https://greet-acme.tensorbase.run` |
| Port 3000 of sandbox `sbx_abc123` | `https://sbx-abc123-3000.tensorbase.run` |
| Edge worker with a custom route | Your domain, for example `api.example.com/*` |

The API itself is at `https://gateway.tensorbase.ai/v1`.

## IDs

Every resource has an ID with a prefix that tells you its type: `wsp_` workspace, `app_` app,
`dep_` deployment, `ver_` version, `ctr_` container, `tsk_` task, `sbx_` sandbox, `dsk_` desktop,
`vol_` volume, `img_` image, `key_` API key. The CLI and SDKs also accept names where they are
unique, such as `hello/square` for a deployment.

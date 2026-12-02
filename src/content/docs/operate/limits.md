---
title: Limits
description: What one workspace and one call can do.
---

## Per workspace

Each workspace has limits on concurrent containers and desktops and an optional monthly spend cap.
See them under **Settings** in the console; contact us to raise them.

## Per call and resource

| Limit | Value |
| --- | --- |
| Function, endpoint or task `timeout` | Up to 24 hours (default 5 minutes) |
| Request body of an endpoint | 64 MiB |
| Code upload (`tb deploy`) | 256 MiB of source |
| Sandbox file read or write | 64 MiB per request |
| `exec` output | 4 MiB per stream |
| Desktop `wait` action | 30 seconds |
| Desktop `type` action | 100,000 characters |
| One-time stream URLs (`live_url`, `cdp_url`) | 60 seconds |
| `wait_seconds` on API calls | 60 seconds |
| Volume size / file size / entries | 100 GiB / 5 GiB / 200,000 |
| Volumes per workload | 8 |
| Sandbox `ttl` | 10 seconds to 30 days |
| Sandbox exposed ports | 32 |
| Egress allow-list entries | 64 |
| Bucket mounts per deployment | 8 |
| Database size | 0.25–16 vCPUs, 256 MiB–8 GiB memory; data up to the volume size limit |
| Connections per database | 500 at once |
| GitHub Actions runners at once | `max_concurrent`, 1–100 (default 10) |
| GitHub Actions job | 6 hours; a runner without a job stops after 5 minutes |
| Database idle timeout | 60 seconds to 7 days (default 300) |
| Labels / secrets per sandbox | 64 / 64 |

GPUs: one GPU type per container, up to 20 minutes to get one when none is running, at most 4
`cold_containers` per deployment, and a GPU sandbox needs an `idle_timeout` or a `ttl`. See
[GPUs](/compute/gpus/).

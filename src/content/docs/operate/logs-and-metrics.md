---
title: Logs and metrics
description: Follow logs from deployments, tasks, sandboxes and image builds, and read request and container metrics.
---

## Logs

Everything a workload prints on stdout and stderr is kept, along with system lines from Tensorbase
(container starts, cold-start times, failures).

```sh
tb logs hello/square -f        # a deployment, following
tb logs tsk_abc123             # one task
tb logs sbx_abc123 -f          # a sandbox
tb logs img_abc123             # an image build
```

Resources you can follow: deployments (`dep_…` or `app/name`), containers (`ctr_…`), tasks
(`tsk_…`), image builds (`img_…`), GitHub runs (`ghr_…`) and sandboxes (`sbx_…`).

Over HTTP, logs are a server-sent event stream with one JSON line per event:

```sh
curl -N "https://gateway.tensorbase.ai/v1/logs?resource=dep_abc123&since=2026-11-27T10:00:00Z" \
  -H "Authorization: Bearer $TB_API_KEY"
```

```text
data: {"t":"2026-11-27T10:00:01.204Z","container_id":"ctr_9k2…","stream":"stdout","line":"loaded model in 2.1 s"}
```

Pass `follow=false` for a JSON list of what is stored instead of a stream. In JavaScript,
`tb.logs(resource)` is an async iterator over the same events.

## Metrics

`GET /v1/workspaces/{workspace}/metrics` returns time series for a deployment or the whole
workspace:

| `metric` | Meaning |
| --- | --- |
| `requests`, `errors` | Calls and failed calls |
| `latency_p50_ms`, `latency_p95_ms` | Call latency |
| `cold_starts` | Calls that waited for a container |
| `containers` | Running containers |
| `cpu_millicores`, `memory_mib` | Resource use |
| `queue_depth` | Waiting tasks (task queues) |

```sh
curl "https://gateway.tensorbase.ai/v1/workspaces/acme/metrics?resource=dep_abc123&metric=latency_p95_ms&step_seconds=300" \
  -H "Authorization: Bearer $TB_API_KEY"
```

The console's deployment pages chart the same series.

## Audit log

Every change to the workspace (deploys, deletes, secret updates, key creation, desktop takeovers)
is recorded with who made it. Read it under **Audit** in the console or at
`GET /v1/workspaces/{workspace}/audit`.

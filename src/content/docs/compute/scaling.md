---
title: Scaling
description: How functions, endpoints and task queues scale out, scale to zero and handle cold starts.
---

Every deployment scales on its own, between `min_containers` and `max_containers`:

| Option | Meaning | Default |
| --- | --- | --- |
| `min_containers` | Containers kept running even when idle | `0` (scale to zero) |
| `max_containers` | Most containers at once | `10` |
| `concurrency` | Calls, requests or tasks one container handles at once | `1` |
| `keep_warm_seconds` | Idle time before a container stops | `60` |
| `cold_containers` | GPU only: idle containers kept stopped with their disk, for faster cold starts ([GPUs](/compute/gpus/#cold-containers)) | `0` |

```python
@app.endpoint(min_containers=1, max_containers=50, concurrency=16, keep_warm_seconds=300)
def predict(text: str) -> dict: ...
```

## How it decides

- **Functions and endpoints** scale on calls in flight: when every container is busy at its
  `concurrency`, another starts.
- **Task queues** scale on queue depth.
- A container that has handled nothing for `keep_warm_seconds` stops, down to `min_containers`.

## Cold starts

When a call arrives and no container has room, it waits while one starts instead of failing. A
cold start takes about a second when the image is cached on the server, plus the time your module
takes to import. To avoid them:

- Keep `min_containers=1` for latency-sensitive endpoints (you pay for that container all the time).
- Raise `keep_warm_seconds` so that bursty traffic finds warm containers.
- Load models at import time, not per call, and keep large files in a [volume](/storage/volumes/).

## Changing it without redeploying

```sh
curl -X PATCH https://gateway.tensorbase.ai/v1/deployments/$DEP \
  -H "Authorization: Bearer $TB_API_KEY" \
  -d '{"autoscaling": {"min_containers": 2, "max_containers": 40}}'
```

The console's deployment page has the same controls.

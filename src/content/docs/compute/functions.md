---
title: Functions
description: Python functions you deploy once and call from anywhere.
---

```python
import tensorbase as tb

app = tb.App("pipeline")

@app.function(cpu=2, memory="4Gi", retries=2, timeout=600)
def embed(doc: str) -> list[float]:
    ...
```

Deploy with `tb deploy pipeline.py`. Then call it:

```python
embed.remote("hello")                 # one call, waits for the result
embed.map(documents)                  # many calls in parallel, results in order
task = embed.spawn("hello")           # runs in the background
task.result(timeout=300)
```

From code that does not import the module, look the function up by app and name:

```python
embed = tb.Function.lookup("pipeline", "embed")
```

From the shell: `tb invoke pipeline/embed '"hello"'`, or `tb run` to queue a task and wait.

## Options

| Option | Meaning | Default |
| --- | --- | --- |
| `cpu` | vCPUs (fractions allowed) | `1` |
| `memory` | MiB, or a size such as `"512Mi"` or `"4Gi"` | `1024` |
| `timeout` | Seconds per call | `300` |
| `retries` | Retries after a failure | `0` |
| `image` | A [`tb.Image`](/compute/images-secrets-volumes/) | Python 3.12 slim |
| `secrets`, `env`, `volumes` | See [images, secrets and volumes](/compute/images-secrets-volumes/) | — |
| `min_containers`, `max_containers`, `concurrency`, `keep_warm_seconds` | Autoscaling | scale to zero |

Arguments and results are JSON. An exception in your function is raised on the caller's side as
`tb.RemoteError`, with the original type and traceback.

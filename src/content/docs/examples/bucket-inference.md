---
title: Inference from an S3 bucket
description: Mount model weights from your own S3 bucket read-only, read inputs from another bucket and write results back, in a task queue with no network access.
---

Your models and data already live in S3 buckets. Mount them as directories instead of copying them
into a volume.

```sh
tb secrets set S3_ACCESS_KEY AKIA…
tb secrets set S3_SECRET_KEY …
```

```python title="bucket_inference.py"
import json
import os
import time

import tensorbase as tb

app = tb.App("inference")

keys = dict(access_key="S3_ACCESS_KEY", secret_key="S3_SECRET_KEY", region="eu-west-1")

# The weights are only read: mount them read-only.
models = tb.CloudBucket("acme-models", "/models", prefix="tiny-llm/", config=tb.CloudBucketConfig(read_only=True, **keys))
# Inputs and results live in another bucket.
data = tb.CloudBucket("acme-data", "/data", config=tb.CloudBucketConfig(**keys))


@app.task_queue(volumes=[models, data], memory="2Gi", timeout=600, block_network=True)
def summarize(key: str) -> dict:
    # Streams from the bucket in 8 MiB ranges; nothing is downloaded up front.
    with open(os.path.join(models.mount_path, "config.json")) as f:
        config = json.load(f)
    with open(os.path.join(data.mount_path, key)) as f:
        text = f.read()
    summary = {"model": config.get("name"), "words": len(text.split()), "at": time.time()}
    out = os.path.join(data.mount_path, "summaries", os.path.basename(key) + ".json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w") as f:        # uploaded when the file is closed
        json.dump(summary, f)
    return summary
```

```sh
tb deploy bucket_inference.py
tb run inference/summarize '"reports/2026-11.txt"'
```

The summary is now an object in the data bucket, `summaries/2026-11.txt.json`.

## Why `block_network=True` still works

The bucket file system runs outside the container, on the server, so the task needs no network
access of its own and never sees the keys. Combine bucket mounts with any
[egress policy](/networking/egress/).

## Things to know

- Files are read in 8 MiB ranges as you read them; large weights do not have to fit in memory or
  on disk.
- A new file is uploaded when it is closed. Replacing a file works; appending to an existing one
  does not, so write to a new name.
- Use `prefix` to mount part of a bucket, and an `endpoint` for S3-compatible services.

See [S3 buckets](/storage/buckets/) for every option and how files behave.

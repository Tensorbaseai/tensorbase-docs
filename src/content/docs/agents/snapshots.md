---
title: Snapshots
description: Save a sandbox's memory and disk, and start new sandboxes from it in a fraction of a second.
---

A snapshot captures a running sandbox: its disk and its memory, so processes, open files and
loaded models are all there when you start from it.

```python
sbx = tb.Sandbox.create()
sbx.exec("pip install torch transformers", timeout=600)
sbx.exec("python -c 'import torch'")      # warm the import cache

snap = sbx.snapshot(name="torch-ready")
sbx.delete()

# Later, as often as you like: each starts warm, with everything installed.
worker = tb.Sandbox.create(from_snapshot=snap["id"])
```

Use snapshots to:

- skip slow setup (dependencies, model downloads) for every agent run,
- fork an agent's environment to try several approaches in parallel,
- keep a known-good state to go back to.

A sandbox started from a snapshot keeps the snapshot's CPU and memory shape. List snapshots with
`GET /v1/workspaces/{workspace}/snapshots` or under **Sandboxes → Snapshots** in the console. You
pay for snapshot storage per GB-hour.

:::note
Snapshots stay on the server that took them, so sandboxes started from a snapshot run there.
A workspace [volume](/storage/volumes/) mounted in the sandbox is captured too: a sandbox started
from the snapshot sees the volume's files as they were then. Files it changes are still saved back
to the volume (the last writer wins per file).
:::

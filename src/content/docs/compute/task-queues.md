---
title: Task queues and schedules
description: Background jobs with retries, and cron jobs.
---

A **task queue** runs work in the background. Containers scale with the queue depth.

```python
@app.task_queue(cpu=2, memory="4Gi", max_containers=20, retries=2)
def browse(url: str) -> dict:
    return run_browser_agent(url)

task = browse.spawn("https://news.ycombinator.com")
task.status            # pending, running, succeeded, failed, …
task.result(timeout=300)
task.cancel()
```

`tb run APP/NAME ARGS…` enqueues a task and waits for it; `tb logs tsk_…` shows its logs.

A **schedule** runs a function on a cron expression, in UTC:

```python
@app.schedule("0 6 * * *")
def nightly_report():
    ...
```

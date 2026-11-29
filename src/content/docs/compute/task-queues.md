---
title: Task queues
description: Background work with retries and results. Containers scale with the queue depth.
---

A **task queue** runs work in the background. You enqueue a task and get its ID straight away;
containers start as the queue grows and stop when it is empty.

```python
@app.task_queue(cpu=2, memory="4Gi", max_containers=20, retries=2)
def browse(url: str) -> dict:
    return run_browser_agent(url)
```

```python
task = browse.spawn("https://news.ycombinator.com")
task.id                      # tsk_…
task.refresh()               # fetch the latest status
task.status                  # pending, running, retrying, succeeded, failed, cancelled, timed_out
task.result(timeout=300)     # waits; raises tb.RemoteError if the task failed
task.cancel()
```

From the shell, `tb run APP/NAME ARGS…` enqueues a task and waits for it, and `tb logs tsk_…`
shows its logs.

Any function can be spawned, not only task queues: `.spawn()` on a `@app.function` queues the call
in the same way. A task queue is for work that only ever runs in the background, and it scales on
queue depth rather than on calls in flight.

## Retries and timeouts

- `retries=N` retries a failed task up to N times. Design task side effects to tolerate retries;
  an attempt can have changed an external system before failing.
- `timeout` (seconds, default 300, up to 86400) applies to each attempt. A task that runs out of
  time ends as `timed_out`.
- Results are kept with the task: read them later with `GET /v1/tasks/{task}`.

## Get told when a task finishes

Set `callback_url` on the task queue (`@app.task_queue(callback_url="https://…")`) or per task
(`browse.spawn_with_callback("https://…", url)`), and Tensorbase POSTs the finished task to it,
signed. Workspace [webhooks](/operate/webhooks/) can also receive every `task.*` event. See
[Webhooks and task callbacks](/operate/webhooks/) for the payload and how to verify it.

## Over HTTP

```sh
# Enqueue
curl -X POST https://gateway.tensorbase.ai/v1/deployments/$DEP/tasks \
  -H "Authorization: Bearer $TB_API_KEY" -d '{"args": ["https://example.com"]}'

# Wait up to 60 seconds for it to finish
curl "https://gateway.tensorbase.ai/v1/tasks/tsk_…?wait_seconds=60" -H "Authorization: Bearer $TB_API_KEY"
```

---
title: Queues, dicts and signals
description: Named queues, key-value dicts and signals shared by functions, sandboxes and programs.
---

Queues, dicts and signals are named per workspace and shared by everything in it: functions,
task queues, endpoints, sandboxes and programs outside Tensorbase. They are created on first
write. Values are JSON, or pickled from Python when JSON cannot carry them.

Inside Tensorbase containers they use the container's own token; elsewhere, your API key.

## Queues

```python
q = tb.Queue.from_name("jobs")
q.put({"url": "https://example.com"})
q.put_many([1, 2, 3])
job = q.get(timeout=30)        # waits up to 30 s; None when nothing came
batch = q.get_many(10)
len(q)
```

## Dicts

```python
d = tb.Dict.from_name("cache")
d["model"] = {"version": 3}
d.get("missing", "default")
d.put("lock", "me", skip_if_exists=True)   # False when the key exists
d.incr("requests")                         # atomic
for key, value in d.items(): ...
```

## Signals

A signal tells other apps that something happened, for example that a new model is ready.

```python
tb.Signal("reload-model").set({"version": 7}, ttl=600)     # in the trainer

def reload(value):                                          # in the inference app
    load_model(value["version"])

@app.endpoint(on_start=lambda: tb.Signal("reload-model", handler=reload))
def predict(x): ...
```

Every `set()` is a new version of the signal, and each watcher sees each set once: watchers wait
on the server, so nothing polls and a set arrives within moments. A handler runs in a background
thread of every container that created the watcher.

| Python | JavaScript | |
| --- | --- | --- |
| `sig.set(value, ttl=600)` | `await sig.set(value, { ttl: 600 })` | Set it (again); `ttl` clears it after that many seconds |
| `sig.clear()` | `await sig.clear()` | Clear it |
| `sig.is_set()`, `sig.get()` | `(await sig.state()).set` | Its state and value |
| `sig.wait(timeout=60)` | `await sig.wait(60_000)` | Block until it is set |
| `tb.Signal(name, handler=fn, on_clear=fn)` | `sig.watch((state) => …)` | Call a function on every set (and clear) from now on |
| `sig.watch()` | | A generator of every set and clear |

A signal whose `ttl` runs out is no longer set, but watchers are not told: they are told about
sets and clears.

```sh
curl -X POST https://gateway.tensorbase.ai/v1/workspaces/$WS/signals/reload-model:set \
  -H "Authorization: Bearer $TB_API_KEY" -d '{"value": {"version": 7}, "ttl_seconds": 600}'
```

The console lists queues, dicts and signals under **Storage → Queues & signals**, where you can
also set and clear signals.

## Limits

A workspace has at most 1000 queues, dicts and signals together. A value is at most 1 MiB; a
queue holds at most 100000 items and a dict 100000 keys. Objects without a write for 30 days
expire.

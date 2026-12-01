---
title: Realtime (WebSockets)
description: A WebSocket endpoint where every message calls your function and what it returns goes back.
---

`@app.realtime` serves a WebSocket. Each message a client sends calls the function with that
message, and what the function returns is sent back.

```python
import tensorbase as tb

app = tb.App("voice")

def load():
    return load_model()

@app.realtime(on_start=load, concurrency=16)
def transcribe(chunk: bytes, context):
    for words in context.on_start_value.stream(chunk):
        yield {"text": words}
```

```sh
tb deploy voice.py
# ✓ asgi  transcribe  v1  https://transcribe-….tensorbase.run
```

Connect to `wss://<deployment URL>/` with `Authorization: Bearer tbk_…`, or deploy with
`public=True` for clients that cannot send headers (browsers).

## Messages

| The client sends | The function gets |
| --- | --- |
| Text that is JSON | The decoded value (`dict`, `list`, number…) |
| Other text | `str` |
| Binary | `bytes` |

| The function returns | The client gets |
| --- | --- |
| `str` | A text message |
| `bytes` | A binary message |
| anything else | A text message with it as JSON |
| a generator | One message per item |
| `None` | Nothing |

Messages of one connection are handled one at a time, in order. If the function raises, the
client gets `{"error": {"type": "…", "message": "…"}}` and the connection stays open.

A `POST` to the same URL is one message: the answer comes back as the response body (several
answers as newline-separated JSON). A `GET` without a WebSocket upgrade gets `426`.

## Scaling

Every open connection holds one of a container's `concurrency` slots for as long as it is open,
so set `concurrency` to the number of connections one container should serve. Containers start
and stop as for [endpoints](/compute/endpoints/) (see [Scaling](/compute/scaling/)). `on_start`
runs once per container, before the first connection.

For full control over the protocol (routes, subprotocols, your own framing), serve WebSockets
from an [ASGI app](/compute/endpoints/#asgi-apps) instead.

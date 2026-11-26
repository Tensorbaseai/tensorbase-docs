---
title: Endpoints
description: HTTP handlers and ASGI apps at an HTTPS URL that scale to zero.
---

An **endpoint** turns a function into an HTTP handler. The JSON body becomes its keyword arguments
and the return value is the response.

```python
@app.endpoint(public=True, min_containers=0, keep_warm_seconds=120)
def greet(name: str = "world") -> dict:
    return {"hello": name}
```

An **ASGI** app (FastAPI, Starlette, …) serves its own routes:

```python
from fastapi import FastAPI

web = FastAPI()

@web.get("/hello")
def hello(name: str = "world"):
    return {"hello": name}

@app.asgi(concurrency=32, keep_warm_seconds=120)
def serve():
    return web
```

Each endpoint gets `https://<name>-<workspace>.tensorbase.run`. Without `public=True` callers need
a workspace API key: `Authorization: Bearer tbk_…`.

## Scaling

- `min_containers=0` (the default) scales to zero after `keep_warm_seconds` without requests;
  the next request starts a container again.
- `concurrency` is how many requests one container handles at once.
- `max_containers` caps the scale-out.

You pay per second while containers run; a scaled-to-zero endpoint costs nothing.

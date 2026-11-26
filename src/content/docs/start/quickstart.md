---
title: Quickstart
description: Sign in, deploy a function and an endpoint, and call them.
---

## 1. Install the CLI and the SDK

```sh
curl -fsSL https://tensorbase.ai/install.sh | sh
pip install tensorbase-sdk
```

## 2. Sign in

```sh
tb login            # opens TensorId in your browser
tb whoami
```

The first sign-in creates a personal workspace. `tb workspaces` lists the ones you belong to and
`tb use WORKSPACE` switches.

## 3. Write an app

```python title="hello.py"
import tensorbase as tb

app = tb.App("hello")

@app.function(cpu=0.5, memory=512)
def square(x: int) -> int:
    return x * x

@app.endpoint(public=True, keep_warm_seconds=120)
def greet(name: str = "world") -> dict:
    return {"message": f"Hello, {name}!"}
```

## 4. Deploy and call it

```sh
tb deploy hello.py
tb invoke hello/square 7                 # 49
curl -X POST https://greet-<workspace>.tensorbase.run/ -d '{"name": "Ada"}'
```

From any Python program:

```python
import tensorbase as tb

square = tb.Function.lookup("hello", "square")
square.remote(12)          # 144
square.map(range(5))       # [0, 1, 4, 9, 16]
```

`tb serve hello.py` redeploys on every save and streams the logs. `tb logs hello/square -f`
follows logs, and `tb usage` shows this month's usage.

## Next

- Give an agent a [sandbox](/machines/sandboxes/) or a [desktop](/machines/desktops/).
- Create an [API key](/start/authentication/) for programs and CI.

---
title: Python SDK
description: The tensorbase-sdk package.
---

```sh
pip install tensorbase-sdk        # Python 3.9+, no dependencies
```

```python
import tensorbase as tb
```

| Name | What |
| --- | --- |
| `tb.App(name, image=None, secrets=None)` | Groups deployments; decorators `function`, `endpoint`, `asgi`, `task_queue`, `schedule` |
| `tb.Function.lookup(app, name)` | A deployed function: `.remote()`, `.map()`, `.spawn()`, `.url` |
| `tb.Task` | From `.spawn()`: `.status`, `.result(timeout)`, `.refresh()`, `.cancel()` |
| `tb.Image`, `tb.Secret`, `tb.Volume` | [Images, secrets and volumes](/compute/images-secrets-volumes/) |
| `tb.Sandbox` | [Sandboxes](/machines/sandboxes/): `create`, `get`, `list`, `exec`, `files`, `expose`, `snapshot`, `pause`, `resume`, `delete` |
| `tb.Desktop` | [Desktops](/machines/desktops/): `create`, `get`, `list`, `act`, `screenshot`, `exec`, `live_url`, `cdp_url`, `sleep`, `wake`, `delete` |
| `tb.Client(api_url, token, workspace)` | Explicit settings; pass as `client=` |
| `tb.TensorbaseError` | API errors, with `.status`, `.code` and `.message` |
| `tb.RemoteError` | An exception raised inside your function |

Source: [github.com/Tensorbaseai/tensorbase-python](https://github.com/Tensorbaseai/tensorbase-python).

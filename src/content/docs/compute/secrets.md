---
title: Secrets
description: Encrypted credentials, injected into functions, endpoints, edge workers, sandboxes and desktops as environment variables.
---

Secrets are stored encrypted per workspace (AES-256-GCM) and only decrypted when a workload
starts. Names are `UPPER_SNAKE_CASE`.

```sh
tb secrets set OPENAI_API_KEY sk-…
echo -n "$TOKEN" | tb secrets set GITHUB_TOKEN -      # read the value from stdin
tb secrets                                            # names only; values are never shown
tb secrets rm OPENAI_API_KEY
```

Expose them to a workload by name:

```python
@app.function(secrets=["OPENAI_API_KEY"])
def ask(q: str) -> str:
    import os
    key = os.environ["OPENAI_API_KEY"]
    ...

tb.Sandbox.create(secrets=["GITHUB_TOKEN"])
```

Edge workers read them from `env`: `tb deploy worker.js --secret API_TOKEN`.

A changed secret reaches new containers. Redeploy, or wait for running containers to scale down,
for existing ones to pick it up.

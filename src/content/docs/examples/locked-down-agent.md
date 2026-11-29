---
title: A locked-down coding agent
description: Give an agent's sandbox only PyPI, cut the network once packages are installed, and reach the server it started through a private tunnel.
---

An agent needs to install packages, but nothing it runs should talk to the internet afterwards.
Start with an allow list, then block the network without restarting the sandbox.

```python title="locked_down_agent.py"
import tensorbase as tb

sbx = tb.Sandbox.create(
    allow_list=["pypi.org", "files.pythonhosted.org"],  # pip works, nothing else does
    idle_timeout=900,
)
print("sandbox", sbx.id)

print(sbx.exec("pip install --quiet fastapi uvicorn", timeout=300).exit_code)
print(sbx.exec("curl -sS -m 5 https://example.com || echo blocked").stdout.strip())

# Done installing: block everything (DNS still works) without restarting the sandbox.
sbx.update_network_permissions(block_network=True)

sbx.files.write("/work/app.py", "from fastapi import FastAPI\napp = FastAPI()\n\n@app.get('/')\ndef hi():\n    return {'ok': True}\n")
sbx.exec("cd /work && nohup uvicorn app:app --port 8000 > /tmp/uvicorn.log 2>&1 &")

# Inbound access works in every egress mode: a private preview URL...
print("preview:", sbx.expose(8000))
# ...or, from a shell: tb sandbox forward <id> 8000
```

```sh
python locked_down_agent.py
# sandbox sbx_3k9x0c2mq81zv7ad
# 0
# blocked
# preview: https://sbx-3k9x0c2mq81zv7ad-8000.tensorbase.run
```

`example.com` is refused because only PyPI is on the list. Refusals are in the sandbox's log:

```sh
tb logs sbx_3k9x0c2mq81zv7ad
# system  egress blocked: example.com is not in the allow list
```

## Reach the server privately

The preview URL needs an API key. To use the app from your browser without publishing anything,
forward the port:

```sh
tb sandbox forward sbx_3k9x0c2mq81zv7ad 8000
# Forwarding 127.0.0.1:8000 -> sbx_3k9x0c2mq81zv7ad port 8000 (Ctrl-C to stop)
open http://127.0.0.1:8000
```

## Open it again

```python
sbx.update_network_permissions(allow_list=["api.github.com"])   # one more host
sbx.update_network_permissions()                                # the open internet
```

A sandbox created with `egress="none"` has no network interface and cannot be opened later, which
is why this example uses `block_network=True`. See [Outbound traffic](/networking/egress/) and
[Ports and tunnels](/networking/ports/).

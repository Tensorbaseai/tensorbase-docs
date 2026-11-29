---
title: Run code in a sandbox
description: Create an isolated sandbox, run a command, retrieve its output and clean up.
---

This guide creates a sandbox with no outbound network, runs a Python program and reads its result.
You need Python 3.9 or newer and a Tensorbase workspace.

## Install and sign in

```sh
curl -fsSL https://gateway.tensorbase.ai/install.sh | sh
python -m pip install tensorbase-sdk
tb login
tb whoami
```

For a server or CI, use a workspace API key instead. See [Authentication](/start/authentication/).

## Create and use a sandbox

Save this as `sandbox.py`:

```python
import tensorbase as tb

with tb.Sandbox.create(egress="none") as sandbox:
    sandbox.files.write("/tmp/report.py", "print(sum(range(10)))\n")
    result = sandbox.exec("python /tmp/report.py", timeout=30)
    print("exit:", result.exit_code)
    print("output:", result.stdout.strip())
```

Run `python sandbox.py`. The output includes `exit: 0` and `output: 45`. The context manager
deletes the sandbox when the block exits, including when an exception occurs. Creation and execution
can take longer on a cold start. If creation has not finished before the SDK's wait expires, check
`sandbox.status` and call `sandbox.refresh()` before using it.

## Choose what happens next

- [Configure and manage sandboxes](/agents/sandboxes/), including resources and idle timeout.
- [Run commands and work with files](/agents/sandbox-commands-files/).
- [Control outbound access](/networking/egress/) and [expose a port](/networking/ports/).
- [Save a snapshot](/agents/snapshots/) to reuse a prepared environment.
- [Mount a volume](/storage/volumes/) for files that need to outlive a sandbox.

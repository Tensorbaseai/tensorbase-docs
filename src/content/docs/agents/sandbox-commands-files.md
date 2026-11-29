---
title: Sandbox commands and files
description: Run commands, pass input, inspect results and transfer files in a sandbox.
---

A sandbox has its own filesystem and runs commands inside its microVM. These examples use the
Python SDK; start with [Run code in a sandbox](/start/sandbox-quickstart/) to install it and sign in.

## Run a command

```python
import tensorbase as tb

with tb.Sandbox.create(egress="none") as sandbox:
    result = sandbox.exec(
        "python -c 'import sys; print(sys.stdin.read().upper())'",
        stdin="hello",
        cwd="/tmp",
        env={"EXAMPLE": "1"},
        timeout=30,
    )
    print(result.exit_code, result.stdout, result.stderr)
```

`exec` waits for the command to finish. It runs the command through `/bin/sh -lc`; quote values
carefully and avoid inserting untrusted input into the command string. Pass input through `stdin`
where possible. `cwd` sets the working directory, `env` adds environment variables for the command,
and `timeout` is in seconds. Inspect `exit_code` for a command failure and `stderr` for its output.
The result also has `duration_ms` and `truncated`. Output is limited to the first 4 MiB per stream;
write larger results to a file.

## Read, write and list files

```python
with tb.Sandbox.create(egress="none") as sandbox:
    sandbox.files.write("/tmp/input.txt", "hello\n")
    sandbox.exec("tr a-z A-Z < /tmp/input.txt > /tmp/output.txt")
    print(sandbox.files.read_text("/tmp/output.txt"))  # HELLO
    data = sandbox.files.read("/tmp/output.txt")       # bytes
    print(sandbox.files.list("/tmp"))
```

`write` accepts a string or bytes. `read` returns bytes; `read_text` decodes them as UTF-8 by
default. `list` returns metadata for entries in the requested directory. Each file read or write
is limited to 64 MiB. For shared or durable files, use a [volume](/storage/volumes/).

## Keep or remove the environment

Files in the sandbox belong to that sandbox. A context manager deletes it at the end of the block.
For a sandbox created without `with`, call `sandbox.delete()` when finished. To reuse a prepared
filesystem and memory state, create a [snapshot](/agents/snapshots/) before deleting it.

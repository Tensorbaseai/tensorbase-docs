---
title: Sandboxes
description: Firecracker microVMs for code your agents write.
---

A sandbox is a microVM with its own kernel, disk and network policy. Use it for code you do not
trust: code an LLM wrote, user uploads, or anything that should not share a kernel with you.

```python
import tensorbase as tb

with tb.Sandbox.create(image="tensorbase/sandbox:python3.12", egress="none") as sbx:
    sbx.files.write("/work/solution.py", generated_code)
    result = sbx.exec("python /work/solution.py", timeout=30)
    print(result.exit_code, result.stdout, result.stderr)
```

The `with` block deletes the sandbox at the end; without it, call `sbx.delete()`.

## Create options

| Option | Meaning | Default |
| --- | --- | --- |
| `image` | OCI image | `tensorbase/sandbox:python3.12` |
| `cpu`, `memory`, `disk` | vCPUs, MiB, MiB | 1, 1024, 10240 |
| `egress` | `"open"`, `"allowlist"` (with `allow=[hosts or CIDRs]`) or `"none"` | `"open"` |
| `env`, `secrets` | Environment variables and workspace secrets | — |
| `idle_timeout` | Pause after this many idle seconds; `0` never pauses | `300` |
| `ttl` | Delete after this many seconds | — |
| `from_snapshot` | Start from a snapshot | — |

Even with `egress="open"`, sandboxes reach the public internet only: never private networks,
cloud metadata or our infrastructure.

## Working with a sandbox

```python
sbx.exec("pip install requests", timeout=120)
sbx.files.write("/work/data.json", b"{}")
sbx.files.read("/work/out.txt")          # bytes
sbx.files.list("/work")                  # [{"name", "path", "is_dir", "size_bytes", …}]
url = sbx.expose(3000)                   # https://sbx-<id>-3000.tensorbase.run
```

## Pause, snapshot, fork

```python
sbx.pause()                              # memory snapshot; you pay for storage only
sbx.resume()

snap = sbx.snapshot(name="after-install")
fresh = tb.Sandbox.create(from_snapshot=snap["id"])   # starts warm, with everything installed
```

CLI: `tb sandbox create [IMAGE]`, `tb sandbox exec ID CMD…`, `tb sandbox rm ID`, `tb sandbox`
to list.

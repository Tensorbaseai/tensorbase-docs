---
title: Run agent-written code in a sandbox
description: Execute untrusted Python in a microVM, then snapshot the warm environment for the next run.
---

An agent writes Python. Run it in a sandbox with no network, read its result, and let the `ttl`
delete the machine even if your script crashes.

```python
import tensorbase as tb

# What the model wrote. Treat it as hostile.
code = '''
import json, sys
numbers = json.load(sys.stdin)
print(json.dumps({"sum": sum(numbers)}))
'''

with tb.Sandbox.create(
    image="tensorbase/sandbox:python3.12",
    cpu=1, memory=1024, disk=10240,
    egress="none",          # no network at all
    ttl=900,                # delete it even if this script does not
) as sbx:
    sbx.files.write("/work/answer.py", code)
    r = sbx.exec("python /work/answer.py", stdin="[1, 2, 3, 4]", timeout=30)
    print(r.exit_code, r.stdout.strip())     # 0 {"sum": 10}
```

The `with` block deletes the sandbox. A command that runs too long is stopped at `timeout`; its
exit code, stdout and stderr come back in `r`. Read files the code wrote with
`sbx.files.read_text("/work/out.json")`.

## Skip the install on every run

If the code needs packages, install them once in a sandbox and snapshot it. Every sandbox started
from the snapshot is warm, with the packages already there:

```python
with tb.Sandbox.create(image="tensorbase/sandbox:python3.12", egress="open") as sbx:
    sbx.exec("pip install pandas", timeout=300)
    snap = sbx.snapshot(name="pandas-ready")

for candidate in candidates:                 # one fresh VM per attempt
    with tb.Sandbox.create(from_snapshot=snap["id"], egress="none") as sbx:
        sbx.files.write("/work/answer.py", candidate)
        r = sbx.exec("python /work/answer.py", timeout=60)
        print(r.exit_code, r.stdout[:200])
```

Snapshots stay on the server that took them, so these sandboxes start there. Snapshot storage is
billed per GB-hour. See [Snapshots](/agents/snapshots/) and [Sandboxes](/agents/sandboxes/).

---
title: A nightly report
description: Run a function on a cron schedule and read its output from a volume.
---

A schedule runs a function on a cron expression, in UTC. This one writes a report to a volume
every morning at 06:00; the volume keeps it after the container stops.

```python title="reports.py"
import json

import tensorbase as tb

app = tb.App("reports")
reports = tb.Volume("reports", "/reports")

@app.schedule("0 6 * * *", volumes=[reports], timeout=900, retries=1)
def nightly() -> dict:
    summary = {"rows": 42}                   # your work
    with open("/reports/latest.json", "w") as f:
        json.dump(summary, f)
    return summary
```

```sh
tb volume create reports     # create before deploying a workload that mounts it
tb deploy reports.py
tb run reports/nightly        # run it once now; prints the result
tb logs reports/nightly       # what the scheduled runs said
```

Every run is a task in the deployment's history, so failures show up in the task list and in
`tb logs`. `retries=1` gives a failed run one more attempt; `timeout=900` is 15 minutes per
attempt.

The report is in the volume, from this machine or any other:

```python
import tensorbase as tb

print(tb.Volume("reports").read_text("latest.json"))
```

```sh
tb volume get reports latest.json -
```

## Change the time

A cron expression has five fields: minute, hour, day of month, month and day of week. A few
shapes:

| Expression | Runs |
| --- | --- |
| `0 6 * * *` | Every day at 06:00 UTC |
| `*/10 * * * *` | Every 10 minutes |
| `0 9 * * 1-5` | Weekdays at 09:00 UTC |
| `0 0 1 * *` | The first day of every month |

`tb stop reports/nightly` pauses the schedule and `tb start reports/nightly` resumes it.
See [Schedules](/compute/schedules/) for the function options a schedule takes.

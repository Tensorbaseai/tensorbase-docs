---
title: Schedules
description: Run a function or an edge worker on a cron expression.
---

A **schedule** runs a function on a cron expression, in UTC:

```python
@app.schedule("0 6 * * *")          # every day at 06:00 UTC
def nightly_report():
    ...

@app.schedule("*/10 * * * *", timeout=120)
def poll_inbox():
    ...
```

Deploy with `tb deploy`. A schedule takes the same options as a [function](/compute/functions/#options).
Each run appears as a task in the deployment's history and logs. `tb stop APP/NAME` pauses a
schedule and `tb start` resumes it.

Edge workers get a cron trigger with `--cron`, and their `scheduled` handler runs:

```sh
tb deploy worker.js --cron "*/5 * * * *"
```

Cron expressions have five fields: minute, hour, day of month, month and day of week.

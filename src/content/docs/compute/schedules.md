---
title: Schedules
description: Run a function or an edge worker on a cron expression, a shorthand like @daily, or a fixed interval.
---

A **schedule** runs a function on a schedule, in UTC:

```python
@app.schedule("0 6 * * *")                          # every day at 06:00 UTC
def nightly_report():
    ...

@app.schedule(when="@weekly", name="weekly-task")   # Sundays at 00:00 UTC
def weekly():
    print("Hi, from your weekly scheduled task!")

@app.schedule("@every 10m", timeout=120)            # every 10 minutes
def poll_inbox():
    ...
```

The schedule is the first argument, or `when=`. Deploy with `tb deploy`. A schedule takes the
same options as a [function](/compute/functions/#options). Each run appears as a task in the
deployment's history and logs. `tb stop APP/NAME` pauses a schedule and `tb start` resumes it.

## Schedule formats

| Format | Runs |
| --- | --- |
| `"m h dom mon dow"` | A five-field cron expression: minute, hour, day of month, month, day of week |
| `"@yearly"` (`"@annually"`) | January 1 at 00:00 |
| `"@monthly"` | The 1st of every month at 00:00 |
| `"@weekly"` | Sundays at 00:00 |
| `"@daily"` (`"@midnight"`) | Every day at 00:00 |
| `"@hourly"` | At the start of every hour |
| `"@every <duration>"` | At a fixed interval: `"@every 90s"`, `"@every 30m"`, `"@every 1h30m"` |

Times are in UTC. Cron fields take `*`, lists (`1,15`), ranges (`1-5`), steps (`*/10`) and
names (`MON-FRI`, `JAN`). An `@every` interval counts from when the schedule is loaded, not from
the top of the hour.

## Edge workers

Edge workers get a schedule with `--cron`, and their `scheduled` handler runs. The same formats
work:

```sh
tb deploy worker.js --cron "*/5 * * * *"
tb deploy worker.js --cron "@hourly"
```

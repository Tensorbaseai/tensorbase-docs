---
title: Deployment lifecycle
description: Inspect, stop, restart and roll back deployments.
---

A deployment represents one function, endpoint, queue, schedule, edge worker or service. An app
groups deployments; deploying updated code creates versions you can inspect and roll back.

## Find a deployment and its logs

```sh
tb apps
tb deployments hello
tb logs hello/square -f
```

Use the deployment ID (`dep_…`) or `app/name` with CLI commands. A GitHub deployment run also has
its own `ghr_…` log; see [Deploy from GitHub](/compute/github-deployments/). Logs and metrics help
identify build, startup and runtime failures: [Logs and metrics](/operate/logs-and-metrics/).

## Stop, start and delete

```sh
tb stop hello/square
tb start hello/square
tb rm hello/square
```

Stopping scales the deployment to zero and stops it accepting traffic until restarted. Starting
allows it to run again. Removing deletes the deployment; make sure callers no longer depend on it.
Stopping a scheduled deployment pauses its schedule.

## Inspect versions and roll back

```sh
curl "https://gateway.tensorbase.ai/v1/deployments/$DEP/versions" \
  -H "Authorization: Bearer $TB_API_KEY"

curl -X POST "https://gateway.tensorbase.ai/v1/deployments/$DEP:rollback" \
  -H "Authorization: Bearer $TB_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"version": 1}'
```

Set `DEP` to the deployment ID and use a version number returned by the first request. Rollback is
also available in the console. Configuration changes such as autoscaling can be made without a
new code version; see [Scaling](/compute/scaling/).

---
title: tb CLI
description: Every tb command.
---

```text
tb login [--key tbk_… ] [--api URL] [--workspace WS]   sign in (TensorId in the browser by default)
tb whoami                                  who am I, which workspace
tb workspaces | tb workspaces create NAME  list or create workspaces
tb use WORKSPACE                           select the workspace

tb deploy app.py[:function]                deploy Python functions, endpoints, task queues, schedules
tb deploy worker.js [--route host/*] [--env K=V] [--secret S] [--cron EXPR]   deploy an edge worker
tb serve app.py[:function] | worker.js     dev deployment that redeploys on every change, with logs
tb apps | tb deployments APP               list apps and deployments
tb invoke DEPLOYMENT [JSON | ARGS…]        call a function (DEPLOYMENT = dep_… or app/name)
tb run DEPLOYMENT [JSON | ARGS…]           enqueue a task and wait for its result
tb logs RESOURCE [-f]                      logs of dep_…, app/name, ctr_…, tsk_…, img_…, sbx_…
tb stop|start|rm DEPLOYMENT                scale to zero and stop, start again, delete
tb secrets [set NAME VALUE | rm NAME]      workspace secrets
tb keys [create NAME [--role R] | rm KEY]  workspace API keys
tb sandbox [create [IMAGE] | exec ID CMD | rm ID]
tb desktop [create [NAME] | rm ID]
tb usage                                   this month's usage
```

`TB_API_KEY`, `TB_WORKSPACE` and `TB_API_URL` override what `tb login` saved.

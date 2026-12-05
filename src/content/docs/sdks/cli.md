---
title: tb CLI
description: Every tb command. Deploy code, call it, follow logs, and manage volumes, databases, secrets, keys, sandboxes and desktops.
---

## Install

```sh
curl -fsSL https://gateway.tensorbase.ai/install.sh | sh
```

The installer picks the binary for your system (Linux or macOS, x86-64 or ARM), checks its
SHA-256 and installs it to `~/.local/bin` (`/usr/local/bin` as root; set `TB_INSTALL_DIR` to
choose). Windows:
[`tb-windows-amd64.exe`](https://gateway.tensorbase.ai/cli/tb-windows-amd64.exe). Run the
installer again to update; the CLI always matches the API it was downloaded from.

## Commands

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
tb logs RESOURCE [-f]                      logs of dep_…, app/name, ctr_…, tsk_…, img_…, sbx_…, dsk_…, db_…, ghr_…, ghj_…
tb stop|start|rm DEPLOYMENT                scale to zero and stop, start again, delete

tb volume                                  list volumes
tb volume create NAME | delete VOLUME      create, or delete with every file
tb volume ls VOLUME [PATH] [-r]            list files (one level, or everything with -r)
tb volume put VOLUME LOCAL [PATH]          upload a file or a directory
tb volume get VOLUME PATH [LOCAL | -]      download a file or a directory (- = stdout)
tb volume rm VOLUME PATH [-r]              delete a file, or a directory with -r
tb volume mkdir VOLUME PATH

tb db                                      list databases
tb db create postgres|redis NAME [--cpu N] [--memory MiB] [--always-on] [--idle SECONDS] [--user U] [--database D]
tb db get NAME | credentials NAME          status and host; user, password and URL
tb db connect NAME                         open psql or redis-cli (installed locally)
tb db start|stop NAME                      start now, or scale to zero now
tb db scale NAME [--always-on | --serverless] [--cpu N] [--memory MiB] [--idle SECONDS]
tb db rotate NAME                          new password; deployments using it restart
tb db rm NAME [--delete-volume]            delete (the volume db-NAME is kept unless asked)

tb secrets [set NAME VALUE|- | rm NAME]    workspace secrets (- reads the value from stdin)
tb keys [create NAME [--role R] | rm KEY]  workspace API keys
tb webhook                                 list webhooks (admins)
tb webhook create URL [--events task.*,…] [--description TEXT]   add one; prints the signing secret once
tb webhook update ID [--url URL] [--events …] [--enable | --disable]
tb webhook test ID | rm ID | rotate-secret ID
tb webhook deliveries [ID] [--status failed] [--callbacks] [--task tsk_…]
tb webhook retry DELIVERY                  deliver an event again
tb webhook events                          event types you can subscribe to
tb webhook callback-secret [--rotate]      the secret that signs task callbacks
tb sandbox                                 list sandboxes
tb sandbox create [IMAGE] [--allow HOST… | --block | --none]   create (egress open by default)
tb sandbox exec ID CMD…                    run a command
tb sandbox network ID [--open | --block | --allow HOST_OR_CIDR…]   show or change egress, live
tb sandbox expose ID PORT [--public] | unexpose ID PORT | ports ID   preview URLs
tb sandbox forward ID [LOCAL:]PORT         private tunnel from 127.0.0.1:LOCAL to PORT
tb sandbox rm ID
tb desktop [create [NAME] [--allow HOST… | --block] | rm ID]
tb desktop network ID [--open | --block | --allow HOST…] | forward ID [LOCAL:]PORT
tb github [deploy REPO | inspect REPO | links | runs | redeploy LINK | unlink LINK]
                                           deploy and manage GitHub repositories
tb github runners [enable | disable | set [--max N] [--public | --private-only] [--repo R… | --all-repos]]
                                           GitHub Actions jobs on Tensorbase runners
tb github jobs [--active] [--repo R] | jobs cancel JOB
tb usage                                   this month's usage
tb version
```

`TB_API_KEY`, `TB_WORKSPACE` and `TB_API_URL` override what `tb login` saved in
`~/.config/tensorbase/config.json`.

A `.tbignore` in the project root keeps files out of an upload from `tb deploy` and the Python SDK:
one glob per line matched against the path relative to the root (`*.log`, `logs/*.log`, `dist/`),
with `#` comments. GitHub deployments apply the repository's root `.tbignore` the same way.

See [GitHub deployments](/compute/github-deployments/) for repository deployments and previews.

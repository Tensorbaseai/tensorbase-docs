---
title: Pricing and usage
description: What you pay for, how usage is measured, and where to see it.
---

You pay for what runs, by the second, and for what you store:

| What | Billed |
| --- | --- |
| Containers (functions, endpoints, task queues, schedules) | Per second, by vCPU and memory, while a container runs |
| GPUs | Per second, by GPU type, while a container that has one runs |
| Cold GPU containers | Per GB-hour of disk while stopped (`cold_containers`) |
| Sandboxes and desktops | Per second while running; a paused sandbox or sleeping desktop costs only its storage |
| Databases | Per second while running, by vCPU and memory; a stopped database costs only its volume |
| GitHub Actions runners | Per second of VM time, by vCPU and memory, from boot to shutdown |
| Edge workers | Per million requests |
| Volumes | Per GB-hour of the files stored |
| Snapshots | Per GB-hour |
| Internet egress | Per GB |

A deployment scaled to zero costs nothing. Current prices are on
[tensorbase.ai](https://tensorbase.ai/#pricing) and at `GET /v1/pricing`, which needs no API key:

```sh
curl https://gateway.tensorbase.ai/v1/pricing
```

## Credits

Usage is charged against your TensorId credits, the same credits other Tensorbase products use.
When the balance is exhausted, starting serverless containers is refused. Additional balance and
spend-cap enforcement depends on the deployment configuration; when enabled, it can also refuse
new work with `402 RESOURCE_EXHAUSTED` and suspend running work after a grace period. Check the
workspace billing status in the console.

## Seeing your usage

```sh
tb usage          # this month so far, by resource class
```

The console's **Usage** page breaks it down by day, resource and class. Over HTTP:

```sh
curl "https://gateway.tensorbase.ai/v1/workspaces/acme/usage?from=2026-11-01&group_by=resource" \
  -H "Authorization: Bearer $TB_API_KEY"
```

`group_by` is `day` (the default), `resource` or `resource_class`.

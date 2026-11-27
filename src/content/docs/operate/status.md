---
title: Status
description: Live status, uptime history and incidents at status.tensorbase.ai.
---

[status.tensorbase.ai](https://status.tensorbase.ai) shows whether Tensorbase is working right now,
90 days of uptime per component, and every incident with its updates.

It checks from outside our network every 30 seconds: the API, compute, task queues and logs,
endpoint routing, the console, sign-in, these docs and the website. When a component stops
answering, an incident opens on its own, and closes when the component is back.

| Want | Use |
| --- | --- |
| Updates in a feed reader | [status.tensorbase.ai/feed.atom](https://status.tensorbase.ai/feed.atom) |
| Status in your own tooling | `GET https://status.tensorbase.ai/api/status.json` |
| A badge for a README | `https://status.tensorbase.ai/badge.svg` |

The API also reports its own health, without authentication:

```sh
curl https://gateway.tensorbase.ai/v1/health
```

```json
{ "status": "ok", "components": { "api": "ok", "database": "ok", "queue": "ok", "workers": "ok" } }
```

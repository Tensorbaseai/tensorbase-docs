---
title: HTTP API
description: The REST API under https://gateway.tensorbase.ai/v1.
---

Everything the console, CLI and SDKs do goes through the public API at
`https://gateway.tensorbase.ai/v1`. Authenticate with a bearer token: a workspace API key
(`tbk_…`) or a TensorId access token.

```sh
curl -H "Authorization: Bearer $TB_API_KEY" https://gateway.tensorbase.ai/v1/me
```

Errors share one shape:

```json
{ "error": { "code": "NOT_FOUND", "status": 404, "message": "deployment not found" } }
```

Custom methods use a colon: `POST /v1/sandboxes/{id}:exec`, `POST /v1/desktops/{id}:act`,
`POST /v1/deployments/{id}:invoke`. Lists return `{ "items": [...], "next_cursor": … }`; pass
`cursor` and `limit` to page.

Main resources:

| Resource | Paths |
| --- | --- |
| Workspaces, members, API keys, secrets | `/v1/workspaces/{workspace}/…` |
| Apps and deployments | `/v1/workspaces/{workspace}/apps`, `/v1/apps/{app}/deployments`, `/v1/deployments/{id}` |
| Tasks | `/v1/deployments/{id}/tasks`, `/v1/tasks/{id}` |
| Sandboxes | `/v1/workspaces/{workspace}/sandboxes`, `/v1/sandboxes/{id}` |
| Desktops | `/v1/workspaces/{workspace}/desktops`, `/v1/desktops/{id}` |
| Volumes and images | `/v1/workspaces/{workspace}/volumes`, `/v1/workspaces/{workspace}/images` |
| Usage and pricing | `/v1/workspaces/{workspace}/usage`, `/v1/pricing` |
| Logs | `/v1/logs?resource=…` (server-sent events) |

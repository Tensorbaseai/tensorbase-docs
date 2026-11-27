---
title: Authentication
description: People sign in with TensorId. Programs use workspace API keys.
---

**People** sign in with their TensorId account: in the console, and with `tb login` on the
command line, which opens your browser.

**Programs** use a workspace API key. Create one in the console under **Settings → API keys**, or
with the CLI:

```sh
tb keys create ci --role developer
```

The key (`tbk_…`) is shown once, and only its hash is stored. Send it as a bearer token:

```sh
curl -H "Authorization: Bearer $TB_API_KEY" https://gateway.tensorbase.ai/v1/me
```

An API key belongs to one workspace and acts with the role it was created with (default
`developer`; never above the role of the person who creates it). Revoke it with `tb keys rm KEY` or
in the console.

## Environment variables

The SDKs and the CLI read these:

| Variable | Meaning |
| --- | --- |
| `TB_API_KEY` | Workspace API key (or `TB_TOKEN`, a TensorId access token) |
| `TB_WORKSPACE` | Workspace slug |
| `TB_API_URL` | API base URL, default `https://gateway.tensorbase.ai` |

Without them they fall back to what `tb login` saved in `~/.config/tensorbase/config.json`.

## Roles

| Role | Can |
| --- | --- |
| `viewer` | Read everything in the workspace: deployments, logs, usage, machines |
| `developer` | Also deploy code, call functions, create sandboxes, desktops and volumes, and manage secrets and API keys |
| `admin` | Also manage members |
| `owner` | Also delete the workspace |

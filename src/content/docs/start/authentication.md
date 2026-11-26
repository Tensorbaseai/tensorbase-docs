---
title: Authentication
description: TensorId sign-in for people, workspace API keys for programs.
---

**People** sign in with their TensorId account: in the console, and with `tb login` on the
command line (a browser sign-in, like `gh auth login --web`).

**Programs** use a workspace API key. Create one in the console under **Settings → API keys**, or:

```sh
tb keys create ci --role developer
```

The key (`tbk_…`) is shown once; only a hash is stored. Pass it as a bearer token:

```sh
curl -H "Authorization: Bearer $TB_API_KEY" https://gateway.tensorbase.ai/v1/me
```

The SDKs and the CLI read these environment variables:

| Variable | Meaning |
| --- | --- |
| `TB_API_KEY` | Workspace API key (or `TB_TOKEN`, a TensorId access token) |
| `TB_WORKSPACE` | Workspace slug |
| `TB_API_URL` | API base URL, default `https://gateway.tensorbase.ai` |

Without them they fall back to what `tb login` saved in `~/.config/tensorbase/config.json`.

Roles are `owner`, `admin`, `developer` and `viewer`. Viewers can read; developers can deploy and
run machines; admins manage members, API keys and secrets.

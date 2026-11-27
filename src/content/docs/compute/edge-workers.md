---
title: Edge workers
description: JavaScript fetch handlers in V8 isolates, in the Workers module format, on your own domain.
---

An edge worker is a JavaScript ES module with a `fetch` handler and, optionally, a `scheduled`
handler:

```js title="worker.js"
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    return Response.json({ greeting: env.GREETING ?? "hello", path: url.pathname });
  },
  async scheduled(event, env, ctx) {
    console.log("cron fired:", event.cron);
  },
};
```

```sh
tb secrets set API_TOKEN s3cr3t
tb deploy worker.js --env GREETING=hi --secret API_TOKEN --cron "*/5 * * * *"
tb logs myproject/worker -f           # app = the file's directory name
```

Workers run in V8 isolates (workerd), so they start in milliseconds. Environment variables and
secrets arrive on `env`. Outbound `fetch()` reaches public addresses only.

## Deploy options

| Flag | Meaning |
| --- | --- |
| `--name NAME` | Deployment name (default: the file name) |
| `--app APP` | App to deploy into (default: the name of the file's directory) |
| `--route host/*` | Serve on your own domain as well; repeatable |
| `--env KEY=VALUE` | Environment variable on `env`; repeatable |
| `--secret NAME` | Workspace secret on `env`; repeatable |
| `--cron EXPR` | Run `scheduled` on a cron expression (UTC) |
| `--private` | Require an API key (edge workers are public by default) |

Each worker gets `https://<name>-<workspace>.tensorbase.run`. `tb serve worker.js` redeploys on
every save.

## Compatibility

Workers run with a compatibility date and flags, like Cloudflare Workers. `nodejs_compat` is on by
default. Set them in the API with `compatibility_date` and `compatibility_flags` on the deployment.

Billing is per million requests.

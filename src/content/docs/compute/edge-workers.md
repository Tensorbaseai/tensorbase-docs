---
title: Edge workers
description: fetch handlers in V8 isolates, compatible with the Workers module syntax.
---

An edge worker is a JavaScript ES module with a `fetch` handler, and optionally `scheduled`:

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
tb deploy worker.js --route api.example.com/*      # serve it on your own domain
tb logs edge/worker -f
```

Workers run in V8 isolates (workerd). Environment variables and secrets arrive on `env`.
Outbound `fetch()` reaches public addresses only. Billing is per million requests.

`tb serve worker.js` redeploys on every save.

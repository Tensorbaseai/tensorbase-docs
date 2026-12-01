---
title: Webhooks and task callbacks
description: Signed HTTPS events when tasks finish, deployments change, images build, machines change state or the balance runs out.
---

Tensorbase can tell your own systems when something happens, so you do not have to poll.

- A **webhook** subscribes an HTTPS URL to workspace events: every event, a group such as
  `task.*`, or single types.
- A **task callback** sends one task's result to a URL when the task finishes.

Both send the same signed JSON event. Tensorbase sends them from its own servers, never from your
workload.

## Add a webhook

In the console, open **Webhooks** and choose **Add webhook**. From the shell:

```sh
tb webhook create https://example.com/tensorbase --events 'task.*,deployment.failed'
# created whk_…; signing secret (shown once):
# whsec_…
tb webhook test whk_…        # send a webhook.test event now
tb webhook deliveries        # what was sent, and what your endpoint answered
```

Only workspace admins can see and change webhooks, because a webhook receives every event of the
workspace. The signing secret is shown once, when the webhook is created or its secret is rotated.

The URL must be public `https`. Private, loopback and link-local addresses are refused, also
when a public name resolves to one later. Redirects are not followed.

## Task callbacks

Set `callback_url` on a function, task queue or schedule, or per task:

```python
@app.task_queue(callback_url="https://example.com/tensorbase/done")
def transcribe(url: str) -> dict: ...

transcribe.spawn("https://…/audio.mp3")                                     # deployment's callback_url
transcribe.spawn_with_callback("https://example.com/other", "https://…/a.mp3")  # this task only
```

```ts
const task = await tb.fn("media", "transcribe").spawnWithCallback("https://example.com/done", audioUrl);
```

Over HTTP, add `"callback_url"` to the body of
[`POST /v1/deployments/{deployment}/tasks`](/api-reference/invocations/enqueue-task/).
Callbacks are signed with the workspace **callback secret**: `tb webhook callback-secret`, or
**Webhooks → Task callbacks** in the console. Developers and admins can read it; admins rotate it.

## The event

Every delivery is a `POST` with a JSON body:

```json
{
  "id": "evt_5yujvqnlmltm6qez",
  "type": "task.succeeded",
  "workspace_id": "wsp_…",
  "created_at": "2026-11-28T03:47:30.058Z",
  "data": { "id": "tsk_…", "status": "succeeded", "result": { "words": 1832 }, "…": "…" }
}
```

`data` is the resource as the API returns it (a task, deployment, image, sandbox or desktop),
without `env`. A task result over 64 KiB is left out (`result_truncated: true`); fetch the task
for it.

| Header | |
| --- | --- |
| `webhook-id` | The event id. The same on every retry and redelivery: deduplicate on it |
| `webhook-timestamp` | Unix seconds of this attempt |
| `webhook-signature` | `v1,<signature>`; two, separated by a space, for 24 hours after a secret rotation |
| `Tensorbase-Event-Type` | The event type |
| `Tensorbase-Delivery-Id`, `Tensorbase-Delivery-Attempt` | This delivery and attempt |

## Verify the signature

Signatures follow [Standard Webhooks](https://www.standardwebhooks.com): HMAC-SHA256 over
`<webhook-id>.<webhook-timestamp>.<raw body>`, keyed with the base64-decoded part of the secret
after `whsec_`. Check them over the raw body, before parsing it, and reject old timestamps.

```python
from tensorbase import webhooks

event = webhooks.verify(SECRET, request.headers, raw_body)   # raises WebhookVerificationError
```

```ts
import { verifyWebhook } from "@tensorbase/sdk";

const event = await verifyWebhook(SECRET, request.headers, await request.text());
```

Both reject a timestamp more than five minutes from now. Any Standard Webhooks library works too.

## Delivery and retries

- Answer with any `2xx` within 15 seconds. Do slow work after you answer.
- Anything else (another status, a timeout, a redirect) is retried after 5 seconds, 5 minutes,
  30 minutes, 2 hours, 5 hours, 10 hours and 10 hours: about 28 hours in all.
- `410 Gone` stops the retries and disables the webhook. A webhook with no successful delivery
  for five days is disabled too. Enable it again in the console or with
  `tb webhook update ID --enable`.
- Delivery is at least once and not ordered. Use `created_at` to order events and `id` to
  ignore repeats.
- Deliveries are kept for 30 days. Redeliver one from the console or with
  `tb webhook retry whd_…`.

## Events

| Type | When |
| --- | --- |
| `task.succeeded`, `task.failed`, `task.cancelled`, `task.timed_out` | A task finished (failed and timed out are sent after the last retry) |
| `deployment.deployed` | A new version was deployed |
| `deployment.ready` | The new version is serving, or ready to start on demand. Once per version |
| `deployment.failed` | The deployment failed to build or start |
| `deployment.stopped`, `deployment.started`, `deployment.rolled_back`, `deployment.deleted` | Someone stopped, started, rolled back or deleted it |
| `image.ready`, `image.failed` | An image build finished or failed |
| `sandbox.created`, `.running`, `.paused`, `.stopped`, `.failed`, `.deleted` | A sandbox changed state |
| `sandbox.preempting` | A [spot sandbox](/agents/sandboxes/#spot-sandboxes) stops in 30 seconds because its capacity is needed |
| `desktop.created`, `.running`, `.paused`, `.stopped`, `.failed`, `.deleted` | A desktop changed state (`paused` is asleep) |
| `billing.exhausted` | The balance ran out or the monthly spend cap was reached; running work is suspended after the grace period |
| `billing.suspended` | Running work was suspended for lack of balance |
| `webhook.test` | A test event; only the webhook being tested gets it |

The same list is at [`GET /v1/webhook-event-types`](/api-reference/webhooks/list-webhook-event-types/).

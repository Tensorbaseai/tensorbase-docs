---
title: Troubleshooting
description: Diagnose common authentication, deployment, sandbox and preview issues.
---

## Authentication and workspace access

Run `tb whoami` and `tb workspaces` to check your identity and available workspaces. Use
`tb use WORKSPACE` to select one. Programs can set `TB_API_KEY` and `TB_WORKSPACE`; environment
variables take precedence over the saved CLI login. A 401 means the credential is missing or
invalid. A 404 can also mean that the credential cannot see the resource. Check the workspace and
key role before creating a replacement key. See [Authentication](/start/authentication/).

## A deployment or sandbox does not start

Check the resource's status and message in the console or API. For deployments, follow logs with
`tb logs APP/DEPLOYMENT -f`; for sandboxes use `tb logs SANDBOX_ID -f`. Check workspace limits and
billing if the API reports `RESOURCE_EXHAUSTED`. A 503 can mean no capacity or an unavailable
worker; retry with backoff. See [Errors](/api-reference/errors/) and [Limits](/operate/limits/).

The Python SDK waits for a sandbox at creation, but can return while it is still starting if the
wait expires. Inspect `sandbox.status`, then call `sandbox.refresh()` to retrieve the latest state.
A failed sandbox includes a `status_message` in `sandbox.data`.

## A sandbox cannot reach a service

Check the workload's egress policy (`tb sandbox network ID`). `none` has no outbound network, and
an allow list reaches only DNS and its entries. Refused connections are in the system log
(`tb logs ID` shows `egress blocked: …`). Host-name entries cover ports 80 and 443 only; other
ports need the server's IP address or CIDR. Private and special-purpose addresses remain blocked.
Change the policy without a restart with `tb sandbox network ID --allow HOST`. See
[Outbound traffic](/networking/egress/).

## A database connection fails

Databases only accept TLS with their host name: use the URL from `tb db credentials NAME`
(Postgres `sslmode=require`, Redis `rediss://`), and connect to the host name rather than an IP
address. The first connection to a stopped database waits while it starts; allow at least 30
seconds. A database in `failed` shows why in `tb db get NAME` and `tb logs db_…`.

## A bucket mount fails to start

The container's log names the reason: a wrong bucket name, region or endpoint, or keys that cannot
list the bucket. `access_key` and `secret_key` are names of workspace secrets, not the keys. A
write fails with `Operation not supported` when it appends to or edits an existing object; write
a new file, or replace the whole file.

## A preview URL does not respond

Start an HTTP server inside the sandbox on the exposed port; exposing a port does not start one.
Private previews require an `Authorization: Bearer` credential with viewer access to the workspace.
A 502 means nothing answered through the relay on that port. A preview request can wake a paused
sandbox, so allow time for it to resume. See [Preview ports](/agents/sandboxes/#preview-ports).

## Find more information

[Logs and metrics](/operate/logs-and-metrics/) explains how to inspect workload output. The
[error reference](/api-reference/errors/) lists status codes and SDK exceptions.

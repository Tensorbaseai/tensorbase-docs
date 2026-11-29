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

Check the sandbox's egress mode. `none` has no outbound network; `allowlist` permits the IPv4
addresses resolved from its entries at network creation. DNS changes and additional service hosts
may require a new sandbox with a revised list. Private and special-purpose addresses remain blocked.
See [Sandbox networking](/agents/sandboxes/#networking) for DNS and allowlist limitations.

## A preview URL does not respond

Start an HTTP server inside the sandbox on the exposed port; exposing a port does not start one.
Private previews require an `Authorization: Bearer` credential with viewer access to the workspace.
A 502 means nothing answered through the relay on that port. A preview request can wake a paused
sandbox, so allow time for it to resume. See [Preview ports](/agents/sandboxes/#preview-ports).

## Find more information

[Logs and metrics](/operate/logs-and-metrics/) explains how to inspect workload output. The
[error reference](/api-reference/errors/) lists status codes and SDK exceptions.

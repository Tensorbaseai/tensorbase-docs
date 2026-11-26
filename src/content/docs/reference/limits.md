---
title: Pricing and limits
description: How usage is billed and what each workspace can run.
---

You pay per second while a container runs, a sandbox is up or a desktop is awake; per million
edge worker requests; and per GB of storage. Scaled-to-zero endpoints, paused sandboxes and
sleeping desktops cost only their storage. Current prices are on
[tensorbase.ai](https://tensorbase.ai/#pricing) and at `GET /v1/pricing`.

Usage is charged against your TensorId credits. `tb usage` and the console's **Usage** page show
this month so far.

Each workspace has limits on concurrent containers and desktops and an optional monthly spend cap.
They are shown under **Settings** in the console; contact us to raise them.

| Limit | Value |
| --- | --- |
| Longest function call | 24 hours (`timeout`) |
| File read or write in a sandbox | 64 MiB per request |
| Desktop action `wait` | 30 seconds |
| One-time stream URLs | 60 seconds |
| GPUs | Not available yet |

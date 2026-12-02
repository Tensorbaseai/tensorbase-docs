---
title: GPUs
description: Run functions, endpoints, task queues and sandboxes on NVIDIA GPUs, billed per second.
---

Functions, endpoints, task queues and sandboxes can run on an NVIDIA GPU. You ask for a GPU type;
Tensorbase finds or starts a machine with one, gives your container that GPU alone, and bills it
per second while your container runs.

## Ask for a GPU

```python
import tensorbase as tb

app = tb.App("inference")

@app.function(gpu="L40")
def generate(prompt: str) -> str:
    import torch
    assert torch.cuda.is_available()
    ...
```

`gpu=` works the same on `@app.endpoint`, `@app.task_queue`, `@app.asgi`, `@app.realtime` and
`@app.schedule`. A priority list, `gpu=["L40", "RTXA6000"]`, uses the first type that has room
(and bills that type).

Sandboxes take the same option:

```python
sb = tb.Sandbox.create(gpu="L40", ttl=3600)
print(sb.exec("nvidia-smi -L").stdout)
sb.delete()
```

Over HTTP, put `"gpu": "L40"` (and optionally `"gpu_count"`) in `resources`.

## Types and availability

`GET /v1/gpus` lists the GPU types you can ask for right now, with their price and state:

| `status` | Meaning |
| --- | --- |
| `warm` | A machine with a free GPU is running: your container starts in seconds |
| `scaling` | A machine is starting |
| `scale_from_zero` | No machine is running; one starts on demand (`typical_ready_seconds`, about 12 minutes) |
| `limited` | Every machine for the type is busy; requests wait for one to free up |
| `unavailable` | The type cannot be served now |

A type that is not listed cannot be served now. `L40` (48 GB) is available; the catalogue also
knows `RTXA6000`, `A100` (spot: it can be reclaimed, and tasks then retry by their retry policy)
and `H100`, which appear in `GET /v1/gpus` when they have capacity.

A request waits up to 20 minutes for a GPU before it fails with "no capacity". Machines that
run nothing are stopped after about 10 minutes, so the first request after a quiet period starts
cold. Keep `min_containers=1` on a deployment that must answer quickly; you pay for the GPU
while that container runs.

## What is in the container

GPU workloads run in gVisor, like other functions. The container gets:

- its own GPU (`NVIDIA_VISIBLE_DEVICES=0`), and no other,
- the NVIDIA driver's CUDA and NVML libraries at `/usr/local/nvidia/lib64` (on
  `LD_LIBRARY_PATH`) and `nvidia-smi` on `PATH`; the driver supports CUDA 13.0 and older,
- compute and utility only (`NVIDIA_DRIVER_CAPABILITIES=compute,utility`): no graphics or video
  encoding.

Bring the CUDA runtime with your packages: PyTorch, JAX and most inference servers ship it in
their wheels, so `tb.Image(python_packages=["torch"])` is enough. Images based on
`nvidia/cuda:*-runtime-*` work too.

## GPU sandboxes

A GPU sandbox runs in gVisor rather than in a VM, so it differs from other sandboxes:

- Its default image is `python:3.12-slim` (any public image or `img_…` image works).
- It cannot pause or be snapshotted, forked or made persistent, and has no Docker.
- After `idle_timeout_seconds` with no API use (default 300) it **stops**: the GPU is freed and
  billing ends. Long jobs should set a larger `idle_timeout`, or `0` together with `ttl`
  (a GPU sandbox with neither limit is refused).
- `exec` and file reads and writes work as usual; streamed exec, background processes and SSH
  need a VM sandbox.

## Pricing

GPU time is billed per second on top of CPU and memory, from the moment your container starts
until it stops. See [Pricing and usage](/operate/pricing-and-usage/) and `GET /v1/pricing` for
current prices.

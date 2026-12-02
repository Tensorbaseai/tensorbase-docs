---
title: GPUs
description: Run functions, endpoints, task queues and sandboxes on NVIDIA GPUs, billed per second.
---

Functions, endpoints, task queues and sandboxes can run on an NVIDIA GPU. You ask for a GPU type;
Tensorbase finds or starts a GPU for your container, gives it that GPU alone, and bills it per
second while your container runs.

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
`@app.schedule`. A priority list, `gpu=["RTX5090", "L40", "RTXA6000"]`, uses the first type that
has room (and bills that type). It starts sooner than a single type.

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

The types, cheapest first. Names work in any case and spacing (`"rtx 5090"`, `"a6000"`):

| `gpu=` | GPU | Memory |
| --- | --- | --- |
| `RTXA6000` | NVIDIA RTX A6000 | 48 GB |
| `RTXPRO5000` | NVIDIA RTX PRO 5000 (Blackwell) | 48 GB |
| `L40` | NVIDIA L40 | 48 GB |
| `RTX5090` | NVIDIA GeForce RTX 5090 (Blackwell) | 32 GB |
| `A100` | NVIDIA A100, spot: it can be reclaimed, and tasks then retry by their retry policy | 80 GB |
| `RTXPRO6000` | NVIDIA RTX PRO 6000 (Blackwell) | 96 GB |
| `H100` | NVIDIA H100 | 80 GB |

Prices are in `GET /v1/gpus` and `GET /v1/pricing`. A type that is not listed in `GET /v1/gpus`
cannot be served now.

## Cold starts

GPUs scale to zero. The first request after a quiet period waits for a GPU: usually a few
minutes, most of it downloading your image (`typical_ready_seconds` in `GET /v1/gpus` is the
recent median for the type). A request waits up to 20 minutes before it fails with "no capacity".

After your containers stop, a GPU stays ready for about 10 minutes, and the next request of the
same deployment takes it within seconds. To go faster:

- Give a priority list of types: the first one with room is used.
- Keep stopped containers with `cold_containers` (below).
- Keep `min_containers=1` on a deployment that must always answer at once; you pay for the GPU
  while that container runs.

## Cold containers

```python
@app.function(gpu="RTX5090", cold_containers=1)
def generate(prompt: str) -> str:
    ...
```

With `cold_containers=1`, an idle container is not deleted but **stopped**, with everything on
its disk: the image, installed packages, and files it wrote such as downloaded model weights
(under `/root`, e.g. the Hugging Face cache). The next request starts it again instead of
starting from nothing. With `cold_containers=0` (the default) an idle container is deleted.

- Up to 4 per deployment, for GPU deployments. The types that support it have
  `cold_containers: true` in `GET /v1/gpus`; a deploy that asks for it on other types is refused
  with the types that do.
- You pay only for the disk while a container is stopped (`storage.cold_container`, per
  GB-hour).
- While a container is stopped, its GPU can be rented by someone else. A request then starts a
  fresh container instead, with no extra wait, and you are not billed for the stopped one while
  it cannot start. It is kept for up to 15 minutes in case its GPU frees up.
- Not available with egress limits, bucket mounts, memory snapshots or a custom command.
- In the console: the deployment's **Scaling** tab. Over HTTP: `autoscaling.cold_containers`.

## Network controls

Some GPU capacity cannot enforce network controls. GPU work with egress `none` or an allow list,
credential placeholders, bucket mounts or memory snapshots runs only on GPUs that can. When
none of its types can take it, the request fails at once with `409 FAILED_PRECONDITION` saying
what to remove, instead of waiting.

## What is in the container

The container gets its own GPU and no other, the NVIDIA driver's CUDA and NVML libraries, and
`nvidia-smi` on `PATH`. Depending on the type, it runs in gVisor or in a dedicated container that
runs only your deployment's work (one container at a time, never another workspace's).

Bring the CUDA runtime with your packages: PyTorch, JAX and most inference servers ship it in
their wheels, so `tb.Image(python_packages=["torch"])` is enough. Images based on
`nvidia/cuda:*-runtime-*` work too. The Blackwell types (`RTX5090`, `RTXPRO5000`,
`RTXPRO6000`) need CUDA 12.8 or newer, e.g. PyTorch 2.7 or later.

## GPU sandboxes

A GPU sandbox runs in gVisor rather than in a VM, so it differs from other sandboxes:

- Its default image is `python:3.12-slim` (any public image or `img_…` image works).
- It cannot pause or be snapshotted, forked or made persistent, and has no Docker.
- After `idle_timeout_seconds` with no API use (default 300) it **stops**: the GPU is freed and
  billing ends. Long jobs should set a larger `idle_timeout`, or `0` together with `ttl`
  (a GPU sandbox with neither limit is refused).
- `exec` and file reads and writes work as usual; streamed exec, background processes and SSH
  need a VM sandbox.
- It always starts clean: cold containers are for deployments only.

## Pricing

GPU time is billed per second on top of CPU and memory, from the moment your container starts
until it stops. A stopped cold container is billed for its disk only. See [Pricing and usage](/operate/pricing-and-usage/) and `GET /v1/pricing` for
current prices.

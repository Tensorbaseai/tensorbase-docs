---
title: Images
description: Add Python and system packages to the container your code runs in. Images are built once and cached.
---

Functions run on `python:3.12-slim` by default. Describe what else you need with `tb.Image`:

```python
image = (
    tb.Image(python_packages=["httpx", "numpy==2.3.5"])
    .add_apt_packages("ffmpeg")
    .add_commands("mkdir -p /data")
    .with_env(TOKENIZERS_PARALLELISM="false")
)

@app.function(image=image)
def transcode(url: str) -> str: ...
```

| Field / method | Meaning |
| --- | --- |
| `base` | Base image, any public OCI image (default `python:3.12-slim`) |
| `python_packages` / `.add_python_packages(...)` | pip requirements |
| `apt_packages` / `.add_apt_packages(...)` | Debian packages |
| `commands` / `.add_commands(...)` | Shell commands run at build time, in order |
| `env` / `.with_env(...)` | Environment variables baked into the image |

`tb deploy` builds each distinct image once: images are identified by a hash of their
specification, so later deploys can reuse the built image. Container startup and image pulls can still take time. Watch a build with
`tb logs img_…`, or under **Images** in the console.

The base image needs Python 3.9 or newer. Your code is mounted read-only at `/code`.

Use a [volume](/storage/volumes/) instead of the image for large files that change, such as model
weights, so that you do not rebuild for every change.

## Private registries

A base image can come from a private registry. The credentials name workspace
[secrets](/compute/secrets/), never values, and are used only while the image builds: they do not
end up in the image or reach your code.

```python
image = tb.Image(
    base="ghcr.io/acme/base:2024",
    registry_auth=tb.RegistryAuth(username="acme-bot", password_secret="GHCR_TOKEN"),
).add_python_packages("httpx")

ecr = tb.Image(
    base="123456789012.dkr.ecr.eu-west-1.amazonaws.com/app:1",
    registry_auth=tb.RegistryAuth.aws("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"),
)
```

| Registry | Credentials |
| --- | --- |
| Docker Hub, GitHub (GHCR), GitLab, Quay, Azure | `username` and a token in `password_secret` |
| NVIDIA NGC | `username="$oauthtoken"` and the API key |
| Google Artifact Registry | `username="_json_key"` and the service account key file |
| Amazon ECR | `RegistryAuth.aws(...)`: two secrets holding an access key; Tensorbase gets the registry token |

`registry` defaults to the base image's registry. Give it (`registry="ghcr.io"`) when a
`dockerfile` names the images. In the console, **Images → Build** has a private registry switch.

To run a private image in a [sandbox](/agents/sandboxes/), build it first (`image.build()` returns
its `img_…` id) or pass the `tb.Image` to `tb.Sandbox.create(image=...)`, which does that for you.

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

---
title: Images, secrets and volumes
description: Dependencies, credentials and persistent files for functions and endpoints.
---

## Images

Functions run on a Python 3.12 image by default. Add packages, system packages and commands:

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

Images are built once and cached by their content; `tb logs img_…` shows a build.

## Secrets

Secrets are encrypted per workspace and injected as environment variables.

```sh
tb secrets set OPENAI_API_KEY sk-…
```

```python
@app.function(secrets=["OPENAI_API_KEY"])
def ask(q: str) -> str:
    import os
    key = os.environ["OPENAI_API_KEY"]
```

## Volumes

Volumes keep files between calls, for model weights, datasets and caches:

```python
weights = tb.Volume("model-weights", mount_path="/models")

@app.function(volumes=[weights])
def load() -> list[str]:
    import os
    return os.listdir("/models")
```

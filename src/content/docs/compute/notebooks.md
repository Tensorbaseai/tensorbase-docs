---
title: Notebooks
description: Deploy and call functions from Jupyter and Colab notebooks, and tell local from remote code.
---

Functions defined in a notebook deploy from the notebook:

```python
import tensorbase as tb

app = tb.App("research")

@app.function(cpu=4, memory="8Gi", image=tb.Image(python_packages=["sentence-transformers"]))
def embed(texts: list[str]) -> list[list[float]]:
    from sentence_transformers import SentenceTransformer   # only the image has it
    return SentenceTransformer("all-MiniLM-L6-v2").encode(texts).tolist()

app.deploy()                    # or embed.deploy()
embed.remote(["hello", "world"])
```

`app.deploy()` works from scripts too, and `tb.deploy(fn, …)` deploys a few functions. Sign in
first with `tb login`, or set `TB_API_KEY` and `TB_WORKSPACE`.

## What travels

A notebook has no file to upload, so `deploy()` sends each function's source and what it uses:

- modules it uses become imports, and objects from installed packages become `from … import …`;
- other functions and classes defined in the notebook are copied (and what they use);
- plain constants (numbers, strings, lists and dicts of them) are copied by value.

Something that cannot travel, such as an open file or a loaded model, stops the deploy with an
error that names it: create it inside the function, or in `on_start`. Functions defined in `.py`
files deploy the current directory instead, as `tb deploy` does.

## Local or remote

Packages an app needs often exist only in its image. Import them inside the function, or guard
the imports:

```python
if tb.is_remote():
    import torch
```

`tb.is_remote()` (also `tb.env.is_remote()`) is true inside Tensorbase containers and sandboxes.
`tb.env.is_notebook()` is true in a Jupyter or IPython session.

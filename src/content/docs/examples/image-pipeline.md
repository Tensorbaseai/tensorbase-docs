---
title: Batch images with a task queue
description: Resize a folder of photos in parallel, with retries, and keep the output in a volume.
---

A folder of photos, resized in the background. Each task resizes one file and returns its size;
the thumbnails go to a second volume. Containers scale with the queue, and a failed task retries
twice.

```python title="media.py"
import os

import tensorbase as tb

app = tb.App("media")
photos = tb.Volume("photos", "/photos")
thumbs = tb.Volume("thumbs", "/thumbs")

image = tb.Image(python_packages=["pillow"])

@app.task_queue(image=image, cpu=1, memory=512, volumes=[photos, thumbs],
                retries=2, timeout=120, max_containers=20)
def thumbnail(name: str) -> dict:
    from PIL import Image

    name = os.path.basename(name)              # the volumes hold a flat folder
    out = os.path.splitext(name)[0] + ".jpg"
    with Image.open(f"/photos/original/{name}") as im:
        im = im.convert("RGB")
        im.thumbnail((320, 320))
        im.save(f"/thumbs/{out}", "JPEG", quality=80)
    return {"name": out, "bytes": os.path.getsize(f"/thumbs/{out}")}
```

Deploy it, then put the photos in a volume:

```sh
tb volume create photos
tb volume create thumbs
tb deploy media.py
tb volume put photos ./photos original         # files land in the volume at original/
```

Enqueue one task per file and wait for the results:

```python
import tensorbase as tb

thumbnail = tb.Function.lookup("media", "thumbnail")
names = [f"IMG_{i:04}.jpg" for i in range(1, 101)]
tasks = [thumbnail.spawn(name) for name in names]
print(sum(task.result(timeout=600)["bytes"] for task in tasks))
```

Each `spawn` returns straight away with a `tsk_…` id. `task.result()` waits for that task and
raises `tb.RemoteError` if it failed after both retries. Follow a task by id with
`tb logs tsk_…`.

The thumbnails are in the `thumbs` volume as they finish:

```sh
tb volume ls thumbs -r
tb volume get thumbs IMG_0001.jpg ./IMG_0001.jpg
```

The whole batch runs on up to 20 containers. When the queue is empty they stop and you pay
nothing. A later run of the same script only processes the files you enqueue; the function does
not rescan the volume.

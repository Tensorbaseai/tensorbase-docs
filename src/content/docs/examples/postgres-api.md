---
title: An API on managed Postgres
description: Two HTTP endpoints backed by a managed Postgres database. Both scale to zero, and the database password never appears in code.
---

Create the database, then deploy two endpoints that reference it. The reference is replaced by the
connection URL when a container starts.

```sh
tb db create postgres notes
```

```python title="notes_postgres.py"
import os

import tensorbase as tb

app = tb.App("notes", image=tb.Image(python_packages=["psycopg[binary]>=3.2,<4"]))

# Resolved when a container starts; the password never appears in code.
DB = {"DATABASE_URL": "${{db.notes.DATABASE_URL}}"}


def connect():
    import psycopg

    # A stopped database starts on the first connection: give it time.
    conn = psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=60, autocommit=True)
    conn.execute("CREATE TABLE IF NOT EXISTS notes (id bigserial PRIMARY KEY, text text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())")
    return conn


@app.endpoint(env=DB)
def add(text: str) -> dict:
    with connect() as conn:
        (id_,) = conn.execute("INSERT INTO notes (text) VALUES (%s) RETURNING id", (text,)).fetchone()
    return {"id": id_}


@app.endpoint(env=DB, keep_warm_seconds=60)
def latest(limit: int = 10) -> list:
    with connect() as conn:
        rows = conn.execute("SELECT id, text, created_at FROM notes ORDER BY id DESC LIMIT %s", (int(limit),)).fetchall()
    return [{"id": r[0], "text": r[1], "created_at": r[2].isoformat()} for r in rows]
```

```sh
tb deploy notes_postgres.py
curl -X POST https://add-<workspace>.tensorbase.run/ \
  -H "Authorization: Bearer $TB_API_KEY" -d '{"text": "hello"}'
curl "https://latest-<workspace>.tensorbase.run/?limit=5" -H "Authorization: Bearer $TB_API_KEY"
```

## What happens when it is idle

After five minutes without connections the database stops, and so do the endpoints once their
`keep_warm_seconds` pass. The next request starts the endpoint container, whose first query starts
the database: allow for a few seconds, which is why `connect_timeout=60` is set. Keep it running
with `tb db scale notes --always-on`.

## Look at the data

```sh
tb db connect notes        # psql, with the password filled in
```

```sql
SELECT count(*) FROM notes;
```

## Rotate the password

```sh
tb db rotate notes
```

The endpoints restart on their next request with the new URL; nothing to redeploy. See
[Databases](/storage/databases/) for sizes, backups and Redis.

---
title: Errors
description: Every error has the same shape, an HTTP status and a stable code.
---

```json
{
  "error": {
    "code": "NOT_FOUND",
    "status": 404,
    "message": "deployment not found"
  }
}
```

Match on `code`; `message` is for people and can change.

| Status | `code` | Meaning |
| --- | --- | --- |
| 400 | `INVALID_ARGUMENT` | A field is missing or wrong; `message` says which |
| 400 | `FAILED_PRECONDITION` | The request is valid but not now, for example a name that does not exist |
| 400 | `GPU_UNAVAILABLE` | GPUs are turned off for this account or region |
| 401 | `UNAUTHENTICATED` | No token, or an expired or revoked one |
| 402 | `RESOURCE_EXHAUSTED` | The workspace has no credits left |
| 403 | `PERMISSION_DENIED` | Your role does not allow this |
| 404 | `NOT_FOUND` | It does not exist, or you cannot see it |
| 409 | `ALREADY_EXISTS` | A resource with that name exists |
| 409 | `FAILED_PRECONDITION` | The resource is in the wrong state, for example deleting a volume that is mounted |
| 413 | `RESOURCE_EXHAUSTED` | Too large: a file, a body or a volume over its limit |
| 429 | `RESOURCE_EXHAUSTED` | A workspace limit is reached, such as concurrent containers |
| 500 | `INTERNAL` | An internal error; check the operation before retrying |
| 503 | `UNAVAILABLE` | No capacity or a worker is offline; retry with backoff |
| 504 | `DEADLINE_EXCEEDED` | The call took longer than its timeout |

## From the SDKs

- Python raises `tb.TensorbaseError` with `.status`, `.code` and `.message`.
- JavaScript throws `TensorbaseError` with `status` and `code`.
- An exception inside your own function arrives as `tb.RemoteError` (Python) or `RemoteError`
  (JavaScript), with the original type and traceback.

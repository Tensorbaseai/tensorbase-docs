---
title: Input and output schemas
description: Validate what functions and endpoints receive and return with dataclasses or pydantic models.
---

`inputs=` and `outputs=` take a dataclass or a pydantic model (v1 or v2). The handler gets one
validated instance, and what it returns is checked against `outputs` and sent as JSON.

```python
from dataclasses import dataclass
import tensorbase as tb

app = tb.App("shop")

@dataclass
class Order:
    customer: str
    items: list[str]
    rush: bool = False

@dataclass
class Receipt:
    customer: str
    count: int

@app.endpoint(inputs=Order, outputs=Receipt)
def checkout(order: Order) -> Receipt:
    return Receipt(order.customer, len(order.items))
```

Functions and task queues take the same options.

## Invalid input

An endpoint answers an invalid body with `422`:

```sh
curl -X POST https://checkout-….tensorbase.run/ -H "Authorization: Bearer $TB_API_KEY" -d '{"customer": 1}'
```

```json
{
  "error": "invalid input: customer: expected a string; items: field required",
  "details": [
    { "loc": "customer", "msg": "expected a string" },
    { "loc": "items", "msg": "field required" }
  ]
}
```

A function or task queue fails the call with the error type `ValidationError` and the same
`details` (on the [invocation](/api-reference/invocations/invoke-function/) or task `error`).
From Python, `remote()` raises `tb.RemoteError` with `.type == "ValidationError"` and `.details`;
from JavaScript, `RemoteError` has `details` too.

If the function returns something that does not match `outputs`, the call fails with
`OutputValidationError` (endpoints answer `500`), so callers never get a malformed result.

## Calling

```python
receipt = checkout_fn.remote(Order("ann", ["a", "b"]))   # a Receipt
receipt = checkout_fn.remote(customer="ann", items=[])  # the fields as keywords
```

Python checks the input before sending it. With an `outputs` schema, `remote()`, `spawn().result()`
and local calls return an `Outputs` instance.

## What dataclass fields understand

`str`, `int`, `float`, `bool`, `Any`, `Optional[...]` and unions, `Literal[...]`, `list[X]`,
`dict[str, X]`, `tuple`, and nested dataclasses or pydantic models. Fields without a default are
required, and unknown fields are rejected. Pydantic models validate with pydantic's own rules;
install pydantic in the [image](/compute/images/) for those.

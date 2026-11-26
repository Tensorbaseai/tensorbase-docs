---
title: JavaScript SDK
description: The @tensorbase/sdk package for Node.js.
---

```sh
npm install @tensorbase/sdk       # Node.js 20+
```

```ts
import { Tensorbase } from "@tensorbase/sdk";

const tb = new Tensorbase({ apiKey: process.env.TB_API_KEY, workspace: "acme" });

const square = tb.fn("hello", "square");
await square.remote(5);              // 25
await square.map([1, 2, 3]);         // [1, 4, 9]
const task = await tb.fn("hello", "total").spawn(10);
await task.result();
```

Failed calls throw `TensorbaseError` (with `status` and `code`) or `RemoteError` (an exception in
your function). Source: [github.com/Tensorbaseai/tensorbase-js](https://github.com/Tensorbaseai/tensorbase-js).

# Tensorbase docs

The public documentation at [docs.tensorbase.ai](https://docs.tensorbase.ai), built with
[Astro Starlight](https://starlight.astro.build).

```sh
npm install
npm run dev            # http://localhost:8856
npm run build          # static site in dist/
npm run contract:pull  # refresh api/openapi.yaml from tensorbase-backend
```

| Path | What |
| --- | --- |
| `src/content/docs/` | Pages (Markdown and MDX) |
| `src/nav.mjs` | Header tabs and the sidebar of each tab |
| `api/openapi.yaml` | The public API contract; the API reference is generated from it. Never edit by hand |
| `src/lib/openapi.mjs`, `src/components/api/` | API reference pages: parameters, examples, Try it |
| `src/components/` | MDX components: `Card`, `Cards`, `Param`, `Accordion` (and Starlight's `Steps`, `Tabs`) |
| `src/overrides/` | Header (tabs), sidebar (per tab), page title (Copy page menu), footer |
| `src/pages/[...slug].md.ts`, `llms.txt`, `llms-full.txt` | Every page as Markdown, for agents |

`scripts/pull-contract.mjs` drops administrator and GPU operations from the contract and fails if
an infrastructure provider is named. Callouts use Starlight's `:::note`, `:::tip`, `:::caution`
and `:::danger`.

Every example must run against the current SDKs and CLI. When the API changes, pull the contract
and update the pages here in the same week.

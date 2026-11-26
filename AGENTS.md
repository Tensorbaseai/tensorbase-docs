# Tensorbase docs: rules for agents

Public repo: the documentation at docs.tensorbase.ai (Astro Starlight, Node 24+).

- Document only what exists. Check every option, command and field against tensorbase-backend
  (`api/openapi.yaml`, `cmd/tb`, `sdk/python`) and tensorbase-js before writing it down.
- Never name infrastructure providers, server hosts or internal hostnames. Workloads live on
  `*.tensorbase.run`; the API is `https://gateway.tensorbase.ai`.
- GPUs are not available yet; do not document GPU options.
- Short, plain sentences; code first, then the table of options.

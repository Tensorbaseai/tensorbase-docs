---
title: Deploy from GitHub
description: Build a repository, deploy an HTTP service, and manage automatic deployments and previews.
---

Deploy a repository as an HTTP service using the console or the CLI. A public repository URL can
be deployed without connecting GitHub. To use private repositories, automatic deployments, CI
checks and pull request previews, a workspace admin connects the Tensorbase GitHub App in the
console and grants access to the repositories.

## Inspect and deploy

```sh
tb github inspect https://github.com/OWNER/REPO --branch main
tb github deploy https://github.com/OWNER/REPO --branch main --port 8080
```

Replace the URL and port with your own. `inspect` shows the detected build and start settings.
The deploy command links the repository, follows the build and prints its URL when ready. Your
application must listen on `0.0.0.0:$PORT`. A service URL is public by default; pass `--private`
to require an API key. Add application authentication before serving sensitive data publicly.

Tensorbase uses a Dockerfile when present, or detects supported Node.js and Python projects and
generates a build. Override the working directory, Dockerfile, build command, start command or port
with `--dir`, `--dockerfile`, `--build`, `--start` and `--port`. Use `tb github help` for all flags.
Set workspace secrets first, then pass `--secret NAME`; use `--env KEY=VALUE` for non-secret values.

## Deploy updates and previews

```sh
tb github deploy OWNER/REPO --branch main --wait-for-ci --pr-previews
tb github links
tb github runs
tb logs ghr_EXAMPLE -f
tb github redeploy ghl_EXAMPLE
```

With the GitHub App connected, a link can deploy pushes to its branch. `--wait-for-ci` waits for
checks before deploying; `--pr-previews` creates a separate preview for pull requests into the
linked branch. Previews from forks are not deployed. Closing a pull request removes its preview.
Use `--no-auto-deploy` to disable push deployments. These automation features require the App;
a public URL alone does not provide push events.

Each run has a `ghr_` ID and records its status and logs. `tb github cancel RUN` cancels a run.
`tb github unlink LINK` stops following a repository but leaves its deployment running. Manage the
resulting deployment as described in [Deployment lifecycle](/compute/deployments/).

## Source and build limits

The repository is fetched as a GitHub source archive of the commit, limited to 256 MiB and 100,000
files; non-regular entries such as symlinks are rejected, so a repository containing one fails
before the build, and Git LFS files arrive as pointer files. A `.tbignore` at the repository root is
applied to the fetched bundle: each line is a glob matched against the path from the root
(`*.log`, `logs/*.log`, `dist/`), `#` starts a comment, and a matching directory excludes everything
under it. `*` does not cross `/`; `**` and `!` are not supported. The ignore file cannot rescue a
repository over the fetch limits, which are checked first. If a build fails, inspect its run log
and check that the working directory contains the required files. For deployments from your own CI,
use a workspace API key and `tb deploy`; see [Authentication](/start/authentication/).

## Run your CI on Tensorbase too

The same GitHub connection can run your workflow jobs on Tensorbase VMs with Docker: set
`runs-on: tensorbase-4vcpu-ubuntu-2404`. See [GitHub Actions runners](/compute/github-actions/).

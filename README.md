# dockdock web

Product website for [dockdock](https://github.com/Agilbay04/dockdock), an open-source Docker and Compose TUI. Built with React, TypeScript and Vite. The site's terminal screenshots are real captures used with permission from the dockdock project; it does not connect to Docker from the browser.

## Development

Use Node.js **24.22.1** and pnpm **12.23.0**.

```bash
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm test` and `pnpm build` before publishing. `dist/` is the static build. The hero replays a captured Linux installer transcript; the browser never runs installer commands. See [DESIGN.md](DESIGN.md) for design references.

## Deployment

The GitHub Actions workflow tests pull requests to `main`. On a push or manual run on `main`, it also publishes `ghcr.io/agilbay04/dockdock-web` and deploys the commit-specific image over Tailscale and verified SSH. It uses the `dockdock-web` Compose project and defaults to `~/apps/dockdock-web`.

Set the following repository **Actions secrets** before deployment:

- Tailscale: `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_SECRET`, and optionally `TS_TAGS` (default: `tag:ci`).
- SSH: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` (or `DEPLOY_KNOWN_HOST`), and optionally `DEPLOY_PORT` (default: `22`) and `DEPLOY_PATH` (must end in `/dockdock-web`).
- Registry pull: `GHCR_USERNAME` (or `GHCR_USRNAME`) and `GHCR_TOKEN` with read access to the package. CI pushes with the built-in `GITHUB_TOKEN`.

The service binds to `127.0.0.1:54783` by default. Set the repository **Actions variable** `APP_PORT` to override it. Point a reverse proxy on the same host at the loopback address rather than exposing the container port directly.

#!/usr/bin/env bash
set -euo pipefail
export TS_OAUTH_CLIENT_ID=test TS_OAUTH_SECRET=test DEPLOY_HOST=server.example DEPLOY_USER=deploy
export DEPLOY_SSH_KEY=test DEPLOY_KNOWN_HOSTS=test GHCR_USERNAME=Agilbay04 GHCR_TOKEN=test
export DEPLOY_PATH='~/apps/dockdock-web' DEPLOY_PORT=22 APP_PORT=54783
bash scripts/deploy-guard.sh
reject() {
  if env "$1=$2" bash scripts/deploy-guard.sh >/dev/null 2>&1; then
    echo "Guard unexpectedly accepted $1" >&2; exit 1
  fi
}
for key in TS_OAUTH_CLIENT_ID TS_OAUTH_SECRET DEPLOY_HOST DEPLOY_USER DEPLOY_SSH_KEY DEPLOY_KNOWN_HOSTS GHCR_USERNAME GHCR_TOKEN; do reject "$key" ''; done
for key in DEPLOY_PORT APP_PORT; do
  for value in 0 65536 22x '22;id' -1 ''; do reject "$key" "$value"; done
done
reject DEPLOY_HOST 'server;id'
reject DEPLOY_USER '-root'
reject GHCR_USERNAME "user'"
for path in '~/apps/other-website' '/apps/../dockdock-web' '/apps//dockdock-web' '/apps/dockdock-web;id' '/apps/./dockdock-web'; do reject DEPLOY_PATH "$path"; done
echo 'PASS: deployment guard accepts valid settings and rejects missing secrets, injection and unsafe paths/ports'

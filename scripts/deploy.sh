#!/usr/bin/env bash
set -euo pipefail
bash scripts/deploy-guard.sh
[[ ${DOCKDOCK_WEB_IMAGE:-} =~ ^ghcr\.io/agilbay04/dockdock-web:[a-f0-9]{40}$ ]] || { echo 'Expected immutable dockdock-web SHA image' >&2; exit 1; }
install -d -m 700 "$HOME/.ssh"
printf '%s\n' "$DEPLOY_SSH_KEY" > "$HOME/.ssh/dockdock-web-key"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$HOME/.ssh/dockdock-web-known-hosts"
chmod 600 "$HOME/.ssh/dockdock-web-key" "$HOME/.ssh/dockdock-web-known-hosts"
opts=(-i "$HOME/.ssh/dockdock-web-key" -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$HOME/.ssh/dockdock-web-known-hosts" -o BatchMode=yes -o ConnectTimeout=15)
target="$DEPLOY_USER@$DEPLOY_HOST"
ssh "${opts[@]}" -p "$DEPLOY_PORT" "$target" "mkdir -p $DEPLOY_PATH"
scp "${opts[@]}" -P "$DEPLOY_PORT" docker-compose.prod.yml "$target:$DEPLOY_PATH/docker-compose.yml"
printf '%s\n' "$GHCR_TOKEN" | ssh "${opts[@]}" -p "$DEPLOY_PORT" "$target" "docker login ghcr.io -u '$GHCR_USERNAME' --password-stdin"
ssh "${opts[@]}" -p "$DEPLOY_PORT" "$target" "bash -s -- $DEPLOY_PATH '$DOCKDOCK_WEB_IMAGE' '$APP_PORT'" <<'REMOTE'
set -euo pipefail
cd "$1"
umask 077
printf 'DOCKDOCK_WEB_IMAGE=%s\nAPP_PORT=%s\n' "$2" "$3" > .env
docker compose -p dockdock-web pull
docker compose -p dockdock-web up -d --wait --wait-timeout 120
curl --fail --silent --show-error --retry 10 --retry-delay 2 --retry-connrefused "http://127.0.0.1:$3/" >/dev/null
REMOTE

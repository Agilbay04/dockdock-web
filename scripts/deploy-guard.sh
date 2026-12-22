#!/usr/bin/env bash
set -euo pipefail
fail() { printf 'Deployment configuration error: %s\n' "$*" >&2; exit 1; }
for key in TS_OAUTH_CLIENT_ID TS_OAUTH_SECRET DEPLOY_HOST DEPLOY_USER DEPLOY_SSH_KEY DEPLOY_KNOWN_HOSTS GHCR_USERNAME GHCR_TOKEN; do
  [[ -n "${!key:-}" ]] || fail "missing required secret $key"
done
[[ ${DEPLOY_HOST} =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]] || fail 'invalid DEPLOY_HOST'
[[ ${DEPLOY_USER} =~ ^[a-z_][a-z0-9_-]*$ ]] || fail 'invalid DEPLOY_USER'
[[ ${GHCR_USERNAME} =~ ^[a-zA-Z0-9][a-zA-Z0-9-]*$ ]] || fail 'invalid GHCR_USERNAME'
[[ ${DEPLOY_PATH:-} =~ ^(~/|/)[a-zA-Z0-9_/-]+/dockdock-web$ ]] || fail 'DEPLOY_PATH must be a safe absolute or ~/ path ending /dockdock-web'
[[ ${DEPLOY_PATH} != *'//'* && ${DEPLOY_PATH} != *'/../'* && ${DEPLOY_PATH} != *'/./'* ]] || fail 'non-canonical DEPLOY_PATH'
for key in DEPLOY_PORT APP_PORT; do
  value=${!key:-}
  if [[ ! $value =~ ^[0-9]{1,5}$ ]] || (( 10#$value < 1 || 10#$value > 65535 )); then
    fail "invalid $key (expected 1-65535)"
  fi
done

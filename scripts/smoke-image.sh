#!/usr/bin/env bash
set -euo pipefail
image=${1:?Usage: bash scripts/smoke-image.sh IMAGE}
name="dockdock-web-smoke-$$"
docker run -d --name "$name" --read-only --tmpfs /tmp:rw,noexec,nosuid,size=32m --cap-drop ALL --security-opt no-new-privileges:true -p 127.0.0.1::8080 "$image" >/dev/null
trap 'docker rm -f "$name" >/dev/null' EXIT
for ((i=0; i<40; i++)); do
  status=$(docker inspect --format '{{.State.Health.Status}}' "$name")
  [[ $status != healthy ]] || break
  sleep 1
done
[[ $status == healthy ]] || { docker logs "$name"; exit 1; }
binding=$(docker port "$name" 8080/tcp)
[[ $binding =~ ^127\.0\.0\.1:[0-9]+$ ]]
url="http://$binding"
html=$(curl --noproxy '*' -fsS "$url/")
[[ $html == *'<div id="root">'* ]]
asset=$(printf '%s\n' "$html" | sed -n 's/.*src="\.\/\(assets\/[^" ]*\.js\)".*/\1/p')
[[ -n $asset ]]
headers=$(curl --noproxy '*' -fsSI "$url/$asset")
[[ ${headers,,} == *'immutable'* ]]
js=$(curl --noproxy '*' -fsS "$url/$asset")
[[ $js == *'© 2026 Agil'* ]]
for file in public/images/* public/licenses/* public/favicon.ico public/apple-touch-icon.png public/theme.js; do
  curl --noproxy '*' -fsS "$url/${file#public/}" | cmp "$file" -
done
headers=$(curl --noproxy '*' -fsSI "$url/favicon.ico")
[[ ${headers,,} == *'cache-control: no-cache'* && ${headers,,} == *'x-content-type-options: nosniff'* ]]
headers=$(curl --noproxy '*' -fsSI "$url/theme.js")
[[ ${headers,,} == *'cache-control: no-cache'* && ${headers,,} == *'x-content-type-options: nosniff'* ]]
[[ $(curl --noproxy '*' -s -o /dev/null -w '%{http_code}' "$url/.env") == 404 ]]
[[ $(curl --noproxy '*' -s -o /dev/null -w '%{http_code}' -X POST "$url/favicon.ico") == 405 ]]
[[ $(docker exec "$name" id -u) != 0 ]]
docker stop -t 10 "$name" >/dev/null
echo 'PASS: non-root healthy Nginx, loopback, copyright and matching public assets, cache headers, blocked .env and POST'

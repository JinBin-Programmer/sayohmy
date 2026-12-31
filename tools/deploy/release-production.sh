#!/usr/bin/env bash
# Run only from the isolated production artifact with dashboard bindings intact.
set -Eeuo pipefail
umask 077
: "${CLOUDFLARE_API_TOKEN:?Missing Cloudflare token}"
: "${CLOUDFLARE_ACCOUNT_ID:?Missing Cloudflare account ID}"
: "${GITHUB_SHA:?Missing release commit}"
: "${RUNNER_TEMP:?Missing runner working directory}"
[[ "${GITHUB_REF:-}" == refs/heads/main ]] || { echo 'Refusing non-main production deploy'; exit 1; }
[[ "${GITHUB_REPOSITORY:-}" == JinBin-Programmer/sayohmy ]] || exit 1
test -f site/release-build.json && test -f release-config.json && test -f functions/api/pay.js && test -f lib/server.js
test ! -e wrangler.toml && test ! -e wrangler.json && test ! -e wrangler.jsonc
test ! -e site/functions && test ! -e site/lib && test ! -e site/api
jq -e --arg sha "$GITHUB_SHA" '.production == true and .mode == "production" and .commit == $sha' site/release-build.json >/dev/null
jq -e --arg sha "$GITHUB_SHA" '.commit == $sha and .view == "https://for.sayohmy.com" and (.kv|test("^[0-9a-f]{32}$"))' release-config.json >/dev/null
cf="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/sayohmy"
temp="$(mktemp -d "$RUNNER_TEMP/som-release.XXXXXX")"
attempted=0
old_id=''
api_get(){ curl -fsS --max-time 25 -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "$cf" -o "$1"; }
cleanup(){
  rc=$?
  trap - EXIT
  if [[ $rc -ne 0 && "$attempted" == 1 && -n "$old_id" ]]; then
    echo 'Release verification failed. Checking for a deployment from this exact commit.'
    if api_get "$temp/current.json" && jq -e --arg sha "$GITHUB_SHA" --arg old "$old_id" '.success == true and .result.canonical_deployment.id != $old and .result.canonical_deployment.deployment_trigger.metadata.commit_hash == $sha and .result.canonical_deployment.environment == "production"' "$temp/current.json" >/dev/null; then
      if curl -fsS --max-time 60 -X POST -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "$cf/deployments/$old_id/rollback" -o "$temp/rollback.json" && jq -e '.success == true' "$temp/rollback.json" >/dev/null; then
        echo 'Rollback to the previous production deployment succeeded.'
      else
        echo 'ROLLBACK FAILED: check the Cloudflare Pages dashboard immediately.'
      fi
    else
      echo 'No new production deployment belonging to this commit confirmed. No other deployment was rolled back.'
    fi
  fi
  rm -rf "$temp"
  exit "$rc"
}
trap cleanup EXIT
api_get "$temp/before.json"
kv="$(jq -r .kv release-config.json)"
view="$(jq -r .view release-config.json)"
# Dashboard remains the source of truth: refuse to change or create bindings,
# domains or secrets. A missing or different KV must never ship.
jq -e --arg kv "$kv" --arg view "$view" '
  .success == true and .result.name == "sayohmy" and .result.production_branch == "main"
  and (.result.domains|index("sayohmy.com") != null)
  and .result.deployment_configs.production.kv_namespaces.PAGES_KV.namespace_id == $kv
  and .result.deployment_configs.production.env_vars.VIEW_URL.value == $view
  and .result.canonical_deployment.environment == "production"
  and .result.canonical_deployment.latest_stage.status == "success"
' "$temp/before.json" >/dev/null || { echo 'Production project, bindings or current deployment do not match. No deployment performed.'; exit 1; }
old_id="$(jq -er '.result.canonical_deployment.id | select(type=="string" and length>0)' "$temp/before.json")"
jq -S '.result.deployment_configs.production' "$temp/before.json" > "$temp/bindings-before.json"
# A read-only API probe captures live payment availability, prices and viewer URL.
site_url=https://sayohmy.com
curl -fsSL --max-time 25 "$site_url/api/pay?release_check=$GITHUB_SHA" -o "$temp/pay-before.json"
jq -e --arg view "$view" '.orders == true and (.enabled|type=="boolean") and .view == $view and (.prices|type=="object")' "$temp/pay-before.json" >/dev/null
jq -S '{enabled,orders,price,prices,mode,view}' "$temp/pay-before.json" > "$temp/pay-baseline.json"
echo 'Verified current production deployment, customer KV, viewer and payment API. Existing dashboard configuration will be reused.'
attempted=1
"$RUNNER_TEMP/wrangler-deps/node_modules/.bin/wrangler" pages deploy site --project-name=sayohmy --branch=main --commit-hash="$GITHUB_SHA" --commit-message="SayOhMy tested production release"
verified=0
for n in $(seq 1 15); do
  if curl -fsSL --max-time 15 "$site_url/release-build.json?sha=$GITHUB_SHA" -o "$temp/marker.json" &&
     jq -e --arg sha "$GITHUB_SHA" '.commit == $sha and .mode == "production" and .production == true' "$temp/marker.json" >/dev/null &&
     curl -fsSL --max-time 15 "$site_url/api/pay?sha=$GITHUB_SHA" -o "$temp/pay-after.json" &&
     jq -S '{enabled,orders,price,prices,mode,view}' "$temp/pay-after.json" > "$temp/pay-current.json" &&
     cmp -s "$temp/pay-baseline.json" "$temp/pay-current.json"; then verified=1; break; fi
  sleep 5
done
[[ "$verified" == 1 ]] || { echo 'New release or payment API could not be verified.'; exit 1; }
for rel in / /editor.html /my-surprises.html /guide.html /admin.html /sitemap.xml /shop/preview-posters.js; do
  curl -fsSL --max-time 20 "$site_url$rel?release=$GITHUB_SHA" -o /dev/null
done
api_get "$temp/after.json"
jq -e --arg sha "$GITHUB_SHA" '.success == true and .result.canonical_deployment.environment == "production" and .result.canonical_deployment.deployment_trigger.metadata.commit_hash == $sha and .result.canonical_deployment.latest_stage.status == "success"' "$temp/after.json" >/dev/null
jq -S '.result.deployment_configs.production' "$temp/after.json" > "$temp/bindings-after.json"
cmp -s "$temp/bindings-before.json" "$temp/bindings-after.json" || { echo 'Production configuration changed unexpectedly'; exit 1; }
attempted=0
echo "Verified production: $site_url"
printf '## Production deployment verified\n\n[%s](%s)\n\nRelease: `%s`\n\nExisting payment API response and dashboard bindings unchanged. Viewer project not redeployed.\n' "$site_url" "$site_url" "$GITHUB_SHA" >> "$GITHUB_STEP_SUMMARY"

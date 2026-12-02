#!/bin/bash
# =========================================================
#  一条命令发布到 Cloudflare Pages（免费）
#
#  ./publish.sh                      把整个网站发布上去（改了价格、模板之后用）
#  ./publish.sh stripe               设置 Stripe 在线付款（付完自动解锁）
#  ./publish.sh stripe off           关掉在线付款，只用 WhatsApp + 收款码
#  ./publish.sh online               看看客人放上网的页面
#  ./publish.sh takedown 码          拿掉某个客人放上网的页面（链接最后那 9 个字）
#  ./publish.sh admin                重新生成店主后台的密码（旧的登录全部失效）
#  ./publish.sh admin-link           印出（并复制）网上后台的登录链接：手机打开一次就登录好了
#  ./publish.sh check                开张前检查：收款、联络资料、在线付款都准备好了没有
#  ./publish.sh test                 只跑模板测试（每款模板真的打开、点一遍）；发布前也会自动跑，有错就不发布
#                                    （紧急情况不想等：SKIP_TEST=1 ./publish.sh）
#  （旧的）./publish.sh add / list / remove：把客人导出的 HTML 放在 网站/p/ 底下。现在客人用订单码自己放上网，一般用不到
#
#  第一次用会打开浏览器让你登录 Cloudflare（免费注册），之后就不用了。
# =========================================================
set -euo pipefail

PROJECT="sayohmy"                         # Cloudflare 上的项目名 → https://sayohmy.pages.dev
VIEW="${PROJECT}-for-you"                 # 客人自己放上网的页面放在这里 → https://sayohmy-for-you.pages.dev/xxxx
# 买了域名、在 Cloudflare 接好以后（看 README「接上自己的域名」）填这里，例 DOMAIN="sayohmy.com"：
#   网站 → https://sayohmy.com，客人的页面 → https://for.sayohmy.com/xxxx
# 留空就用 Cloudflare 免费给的 .pages.dev 网址
DOMAIN="sayohmy.com"
if [ -n "$DOMAIN" ]; then SITE="https://$DOMAIN"; VIEW_SITE="https://for.$DOMAIN"
else SITE="https://${PROJECT}.pages.dev"; VIEW_SITE="https://${VIEW}.pages.dev"; fi

cd "$(dirname "$0")"
pink() { printf '\033[38;5;204m%s\033[0m\n' "$*"; }
gray() { printf '\033[38;5;245m%s\033[0m\n' "$*"; }
fail() { printf '\033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ---- 找一个够新的 Node：最新版 wrangler 要 Node 22+；没有的话退回一个支持 Node 20 的版本 ----
node_major() { node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || echo 0; }
if [ "$(node_major)" -lt 22 ] && [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$HOME/.nvm/nvm.sh" >/dev/null
  for v in 24 22; do nvm use "$v" >/dev/null 2>&1 && break; done
fi
command -v node >/dev/null || fail "没找到 Node.js。请先装：https://nodejs.org"
if [ "$(node_major)" -ge 22 ]; then WRANGLER="wrangler@4"; else WRANGLER="wrangler@4.80.0"; fi
wr() { npx --yes "$WRANGLER" "$@"; }

ensure_login() {
  if ! wr whoami 2>/dev/null | grep -q "You are logged in"; then
    pink "第一次用：浏览器会打开 Cloudflare 登录页，登录后点 Allow。"
    wr login
  fi
}
ensure_project() {
  local list; list="$(wr pages project list 2>/dev/null || true)"
  for p in "$PROJECT" "$VIEW"; do
    if ! grep -qE "(^|[^a-z0-9-])${p}([^a-z0-9-]|\$)" <<<"$list"; then   # sayohmy 不能误认成 sayohmy-for-you
      pink "在 Cloudflare 上创建项目 $p …"
      wr pages project create "$p" --production-branch main
    fi
  done
}

# ---- 存客人网页的地方（Cloudflare KV，免费 1GB）：第一次自动建好，写进 wrangler.toml ----
KV_TITLE="${PROJECT}-pages"
kv_id() { [ -f wrangler.toml ] && sed -nE 's/^id = "([0-9a-f]{32})"/\1/p' wrangler.toml | head -1; }
find_kv() {
  wr kv namespace list 2>/dev/null </dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const a=JSON.parse(s.slice(s.indexOf("[")));const n=a.find(x=>x.title===process.argv[1]);if(n)process.stdout.write(n.id)}catch(e){}})' "$KV_TITLE"
}
ensure_kv() {
  [ -n "$(kv_id)" ] && return
  local id; id="$(find_kv)"
  if [ -z "$id" ]; then
    pink "建一个存客人网页的地方（Cloudflare KV，免费）…"
    wr kv namespace create "$KV_TITLE" </dev/null >/dev/null
    id="$(find_kv)"
  fi
  [ -n "$id" ] || fail "建 KV 失败了。可以到 Cloudflare 后台 Storage & Databases → KV 看看"
  # 两个项目用同一个 KV：主网站写进去，客人页面那边读出来
  cat > wrangler.toml <<TOML
# 由 publish.sh 自动生成：Cloudflare Pages 的设置（主网站）
name = "$PROJECT"
pages_build_output_dir = ".dist"
compatibility_date = "2025-01-01"

[vars]
VIEW_URL = "$VIEW_SITE"

[[kv_namespaces]]
binding = "PAGES_KV"
id = "$id"
TOML
  cat > viewer/wrangler.toml <<TOML
# 由 publish.sh 自动生成：客人页面那个项目的设置
name = "$VIEW"
pages_build_output_dir = "public"
compatibility_date = "2025-01-01"

[[kv_namespaces]]
binding = "PAGES_KV"
id = "$id"
TOML
}

# ---- 店主后台（jts_admin）开订单码用的密码：存在 Cloudflare（ADMIN_TOKEN）和 jts_admin/admin-token.js ----
# 第一次 deploy 自动生成；文件不见了或想换密码：./publish.sh admin
ADMIN_FILE="../jts_admin/admin-token.js"
new_admin_token() {
  local tok; tok="$(openssl rand -hex 20)"   # 40 个字；不用 tr | head，pipefail 下会因 SIGPIPE 失败
  printf '%s' "$tok" | wr pages secret put ADMIN_TOKEN --project-name "$PROJECT" >/dev/null
  mkdir -p "$(dirname "$ADMIN_FILE")"
  ( umask 077; printf "// 由 publish.sh 自动生成：店主后台开订单码用的密码。不要上传、不要给别人\nwindow.JTS_ADMIN = { site: '%s', token: '%s' };\n" "$SITE" "$tok" > "$ADMIN_FILE" )
  unset tok
  pink "✓ 店主后台的密码已生成：双击 jts_admin/index.html 就能开订单码"
}
ensure_admin() {
  if [ -f "$ADMIN_FILE" ] && grep -q "token: '[A-Za-z0-9]\{40\}'" "$ADMIN_FILE"; then
    # 换了域名：后台连的网址跟着改
    sed -i.bak "s#site: '[^']*'#site: '$SITE'#" "$ADMIN_FILE" && rm -f "$ADMIN_FILE.bak"
  else new_admin_token; fi
}

# ---- 结束时收拾：删临时文件夹；add 没成功的话，把刚放进 p/ 的文件撤回 ----
DIST=""; PENDING=""; OK=0
cleanup() {
  [ -n "$DIST" ] && rm -rf "$DIST"
  if [ -n "$PENDING" ] && [ "$OK" != 1 ]; then rm -f "$PENDING"; gray "（已撤回 $PENDING）"; fi
}
trap cleanup EXIT

# ---- 模板测试：Node 22+ 和 Chrome 都有才跑；没有的话提醒一下，不挡发布 ----
run_tests() {
  if [ "${SKIP_TEST:-}" = 1 ]; then gray "（SKIP_TEST=1：这次跳过模板测试）"; return 0; fi
  if [ "$(node_major)" -lt 22 ]; then gray "（Node 太旧，跳过模板测试：装 Node 22+ 就会自动跑）"; return 0; fi
  pink "模板测试中（每一款打开、点一遍，大约 1 分钟）…"
  node tools/test/templates.mjs || fail "模板测试没过，先不发布。上面列了哪一款、哪一步出问题"
}

# ---- 打包：只上传网站本身，不上传说明文件和脚本 ----
deploy() {
  run_tests
  ensure_login
  ensure_project
  ensure_kv
  ensure_admin
  # DOMAIN 改过的话，客人页面的网址（VIEW_URL）也要跟着改
  [ -f wrangler.toml ] && sed -i.bak "s#^VIEW_URL = .*#VIEW_URL = \"$VIEW_SITE\"#" wrangler.toml && rm -f wrangler.toml.bak
  DIST=".dist"
  rm -rf "$DIST"; mkdir -p "$DIST"
  # functions/ 和 lib/ 是服务器代码：wrangler 会自己从这里读，不当成网页放上去
  rsync -a --exclude 'README.md' --exclude 'serve.sh' --exclude 'publish.sh' --exclude '.DS_Store' \
    --exclude '/functions' --exclude '/lib' --exclude '/viewer' --exclude '/tools' --exclude '/wrangler.toml' --exclude '/.dist' --exclude '/.wrangler' --exclude '/.taste-skill' --exclude '/.impeccable' --exclude '/PRODUCT.md' --exclude '/DESIGN.md' ./ "$DIST/"
  # Cloudflare Pages 单个文件最大 25MB
  local big
  big="$(find "$DIST" -type f -size +25M)"
  [ -z "$big" ] || fail "这些文件超过 25MB，Cloudflare 放不下（照片少一点或换短一点的歌）：$big"
  # 给搜索引擎的网站地图（网址跟着 SITE 走）
  printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>%s/</loc></url>\n<url><loc>%s/guide.html</loc></url>\n<url><loc>%s/legal.html</loc></url>\n</urlset>\n' "$SITE" "$SITE" "$SITE" > "$DIST/sitemap.xml"
  printf '\nSitemap: %s/sitemap.xml\n' "$SITE" >> "$DIST/robots.txt"
  # 分享预览（WhatsApp / Facebook）里的网址跟着 SITE 走
  sed -i.bak -E "s#(property=\"og:(url|image)\" content=\")https://[^/\"]+#\\1$SITE#" "$DIST/index.html" && rm -f "$DIST/index.html.bak"
  # 客人页面那个网站的首页：直接转去主网站
  printf '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Say Oh My!</title>\n<meta http-equiv="refresh" content="0; url=%s/"><a href="%s/">Say Oh My!</a>\n' "$SITE" "$SITE" > viewer/public/index.html
  pink "发布中…"
  wr pages deploy "$DIST" --project-name "$PROJECT" --branch main --commit-dirty=true
  ( cd viewer && wr pages deploy public --project-name "$VIEW" --branch main --commit-dirty=true )
}

random_code() { LC_ALL=C tr -dc 'abcdefghjkmnpqrstuvwxyz23456789' </dev/urandom | head -c 8; }

case "${1:-}" in
  ""|deploy)
    deploy
    pink "✓ 网站已更新：$SITE"
    ;;

  add)
    file="${2:-}"
    [ -n "$file" ] || fail "用法：./publish.sh add 客人的文件.html [码]"
    [ -f "$file" ] || fail "找不到文件：$file"
    case "$file" in *.html|*.htm) ;; *) fail "要 .html 文件（客人从编辑器导出的那个）" ;; esac
    # 还带着水印 = 客人还没解锁就导出了
    if grep -q 'class="jts-wm"' "$file"; then
      fail "这个文件还有水印，客人没解锁就导出了。请客人输入解锁码后重新导出。"
    fi
    code="${3:-$(random_code)}"
    [[ "$code" =~ ^[a-z0-9-]{4,40}$ ]] || fail "码只能用小写字母、数字、横线"
    [ ! -e "p/$code.html" ] || fail "p/$code.html 已经有了，换一个码"
    mkdir -p p
    cp "$file" "p/$code.html"
    PENDING="p/$code.html"
    deploy
    OK=1
    link="$SITE/p/$code.html"
    printf '%s' "$link" | pbcopy 2>/dev/null || true
    echo
    pink "✓ 客人的专属链接（已复制，可以直接贴到 WhatsApp）："
    pink "  $link"
    gray "  先用手机打开看一遍再发给客人。刚发布的话，等几秒再开。"
    ;;

  list)
    found=0
    for f in p/*.html; do
      [ -e "$f" ] || continue
      [ "$(basename "$f")" = "index.html" ] && continue
      found=1
      printf '%s  %s/%s\n' "$(date -r "$f" '+%Y-%m-%d')" "$SITE" "$f"
    done
    [ "$found" = 1 ] || gray "还没有客人页面"
    ;;

  remove)
    code="${2:-}"
    [ -n "$code" ] || fail "用法：./publish.sh remove 码"
    [ -f "p/$code.html" ] || fail "没有 p/$code.html"
    rm "p/$code.html"
    deploy
    pink "✓ 已拿掉 $SITE/p/$code.html"
    ;;

  stripe)
    ensure_login
    ensure_project
    if [ "${2:-}" = "off" ]; then
      wr pages secret delete STRIPE_SECRET_KEY --project-name "$PROJECT" || true
      deploy
      pink "✓ 在线付款已关掉，客人只会看到 WhatsApp + 收款码"
      exit 0
    fi
    echo
    pink "1) 贴上 Stripe 的 Secret key，然后按 Enter（打字时不会显示出来）"
    gray "   dashboard.stripe.com → Developers → API keys → Secret key"
    gray "   先用测试的 sk_test_…（不扣真钱）；测好了再跑一次，贴 sk_live_…"
    read -r -s -p "   Secret key: " key; echo
    [[ "$key" =~ ^(sk|rk)_(test|live)_ ]] || fail "这不像 Stripe 的 Secret key（sk_test_… 或 sk_live_…）"
    mode=test; [[ "$key" =~ _live_ ]] && mode=live
    printf '%s' "$key" | wr pages secret put STRIPE_SECRET_KEY --project-name "$PROJECT" >/dev/null
    unset key
    echo
    pink "2) 在 Stripe 后台加一个 Webhook（付完款 Stripe 通知我们，客人不用等你确认）"
    gray "   dashboard.stripe.com → Developers → Webhooks → Add destination（${mode} 模式）"
    gray "   网址：$SITE/api/stripe-webhook"
    gray "   事件：checkout.session.completed、checkout.session.async_payment_succeeded"
    gray "   建好后点开它，复制 Signing secret（whsec_…）贴在这里"
    read -r -s -p "   Signing secret: " whsec; echo
    [[ "$whsec" =~ ^whsec_ ]] || fail "Signing secret 是 whsec_ 开头的"
    printf '%s' "$whsec" | wr pages secret put STRIPE_WEBHOOK_SECRET --project-name "$PROJECT" >/dev/null
    unset whsec
    deploy
    pink "✓ 在线付款已开启（${mode}）。打开 $SITE/editor.html ，按「导出」就会看到「立即付款」"
    [ "$mode" = "live" ] || gray "  测试模式用卡号 4242 4242 4242 4242、随便一个未来的日期和 CVC 付款。测好了再跑一次 ./publish.sh stripe 贴 live 的 key。"
    ;;

  online)
    ensure_login; ensure_kv
    wr kv key list --namespace-id "$(kv_id)" --prefix "page:" --remote </dev/null 2>/dev/null | node -e '
      let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
        let a=[];try{a=JSON.parse(s.slice(s.indexOf("[")))}catch(e){}
        if(!a.length){console.log("还没有客人放上网的页面");return}
        a.sort((x,y)=>((x.metadata||{}).at||0)-((y.metadata||{}).at||0));
        for(const k of a){const m=k.metadata||{};const d=m.at?new Date(m.at).toISOString().slice(0,10):"";
          const code=m.code?m.code.slice(0,3)+"-"+m.code.slice(3,6)+"-"+m.code.slice(6):(m.ref||"");
          console.log(d+"  "+process.argv[1]+"/"+k.name.slice(5)+"  "+(m.names||((m.boy||"")+" ♥ "+(m.girl||"")))+"  "+(m.tpl||"")+"  "+((m.size||0)/1048576).toFixed(1)+"MB  "+code)}
        console.log("\n共 "+a.length+" 个（免费额度 1GB）")});' "$VIEW_SITE"
    ;;

  takedown)
    code="${2:-}"
    [[ "$code" =~ ^[0-9a-z]{9}$ ]] || fail "用法：./publish.sh takedown 码（链接最后那 9 个字）"
    ensure_login; ensure_kv
    wr kv key delete "page:$code" --namespace-id "$(kv_id)" --remote </dev/null
    for k in seen yes tally reply; do wr kv key delete "$k:$code" --namespace-id "$(kv_id)" --remote </dev/null >/dev/null 2>&1 || true; done
    # 邀请函的出席回复（rsvp:码:编号）、一起签的卡的签名（sig:码:编号）一笔一笔删
    for pre in rsvp sig; do
      wr kv key list --prefix "$pre:$code:" --namespace-id "$(kv_id)" --remote </dev/null 2>/dev/null | grep -o "\"name\": *\"$pre:[^\"]*\"" | sed "s/.*\"\($pre:[^\"]*\)\"/\1/" | while read -r k; do
        wr kv key delete "$k" --namespace-id "$(kv_id)" --remote </dev/null >/dev/null 2>&1 || true
      done
    done
    pink "✓ 已拿掉 $VIEW_SITE/$code（最多 1 分钟后完全消失）"
    ;;

  admin)
    ensure_login; ensure_project
    new_admin_token
    deploy
    pink "✓ 已换新密码并重新发布。之前登录过的手机、电脑都要用新的登录链接再登录一次："
    "$0" admin-link
    ;;

  admin-link)
    # 后台在网上：$SITE/admin。登录链接 = 网址 # 后台密码（# 后面的不会传到服务器，打开后页面马上把它从网址拿掉）
    [ -f "$ADMIN_FILE" ] || fail "还没有后台密码：先跑一次 ./publish.sh"
    tok="$(sed -nE "s/.*token: '([A-Za-z0-9]+)'.*/\1/p" "$ADMIN_FILE")"
    [ -n "$tok" ] || fail "读不到 $ADMIN_FILE 里的密码"
    link="$SITE/admin#t=$tok"
    printf '%s' "$link" | pbcopy 2>/dev/null || true
    pink "店主后台的登录链接（已复制）："
    echo "  $link"
    gray "  用手机打开一次就登录好了（之后直接开 $SITE/admin）。这条链接等于密码：别发给别人、别贴在群里。"
    gray "  手机丢了或链接外流：跑 ./publish.sh admin 换新密码，旧的登录全部失效。"
    ;;

  test)
    SKIP_TEST= run_tests
    ;;

  check)
    # 开张前检查：先看本地的设置，再（登录了的话）看 Cloudflare 上的在线付款
    ok() { printf '\033[32m  ✓ %s\033[0m\n' "$*"; }
    warn() { printf '\033[33m  ⚠ %s\033[0m\n' "$*"; WARN=$((WARN+1)); }
    WARN=0
    cfg() { node -e 'const vm=require("vm"),c={window:{}};vm.runInNewContext(require("fs").readFileSync("shop/config.js","utf8"),c);const v=c.window.SHOP[process.argv[1]];process.stdout.write(v==null?"":String(v))' "$1"; }
    pink "【购买页设置 shop/config.js】"
    wa="$(cfg whatsapp)"; [[ "$wa" =~ ^[0-9]{9,15}$ ]] && ok "WhatsApp：$wa" || warn "WhatsApp 号码没填对（国家码开头、只要数字）"
    [ -n "$(cfg payee)" ] && ok "收款人：$(cfg payee)" || warn "收款人名字（payee）没填"
    [ -n "$(cfg ssm)" ] && ok "SSM：$(cfg ssm)" || warn "SSM 注册号码（ssm）还没填：拿到后填上，购买页最下面会显示，客人比较放心"
    [ -n "$(cfg email)" ] && ok "Email：$(cfg email)" || warn "联络 email（email）还没填：条款、隐私政策里要有一个联络方式"
    qr="$(cfg qr)"; [ -f "$qr" ] && ok "收款码：$qr" || warn "还没有 DuitNow / TNG 收款码（${qr}）：截图存成这个文件，WhatsApp 下单的客人才有码可以扫"
    [ -f og.png ] && ok "分享预览图 og.png" || warn "缺 og.png"
    echo
    pink "【在线付款（Stripe）】"
    if wr whoami 2>/dev/null | grep -q "You are logged in"; then
      secrets="$(wr pages secret list --project-name "$PROJECT" 2>/dev/null || true)"
      if echo "$secrets" | grep -q STRIPE_SECRET_KEY; then ok "Stripe 已设置（付完自动解锁、一键放上网）"
      else warn "Stripe 还没设置：跑 ./publish.sh stripe（先贴 sk_test_ 测试，再贴 sk_live_）"; fi
      echo "$secrets" | grep -q STRIPE_SECRET_KEY && ! echo "$secrets" | grep -q STRIPE_WEBHOOK_SECRET && warn "Stripe 的 Webhook 还没设置：付完款要等你在后台确认。跑一次 ./publish.sh stripe"
      [ -n "$(kv_id)" ] && ok "订单、客人作品的储存（KV）已建好" || warn "KV 还没建：跑一次 ./publish.sh 就会自动建"
      echo "$secrets" | grep -q ADMIN_TOKEN && [ -f "$ADMIN_FILE" ] && ok "店主后台（jts_admin）可以开订单码" || warn "店主后台还没有密码：跑一次 ./publish.sh 就会自动生成"
    else
      warn "还没登录 Cloudflare，跳过在线付款的检查（跑一次 ./publish.sh 会叫你登录）"
    fi
    echo
    if [ "$WARN" = 0 ]; then pink "全部准备好了，可以开张 ♥"
    else
      pink "还有 $WARN 项要处理。没处理之前："
      gray "  · 没有 Stripe：客人照样能免费做、在购买页用 WhatsApp 下单；你用 jts_admin 开订单码回给他们。"
      gray "  · 没有收款码：WhatsApp 下单那里会显示「收款码还没放上来」，客人可以先私讯你问付款方式。"
    fi
    ;;

  *)
    sed -n '3,19p' "$0" | sed 's/^# \{0,1\}//'
    ;;
esac

#!/bin/bash
# bash pack-web.sh  ← يجهز kanz-game.zip للرفع على vercel.com/drop (بدون أي مكتبات تنزل وقت النشر)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p "$T/npm" "$T/site/api"
(cd "$T/npm" && npm init -y >/dev/null && npm i --silent esbuild@0.25 @vercel/functions@4)
NODE_PATH="$T/npm/node_modules" "$T/npm/node_modules/.bin/esbuild" web/api/state.js --bundle --platform=node --target=node22 --format=esm --outfile="$T/site/api/state.js" --log-level=warning --banner:js="import{createRequire as __cr}from'module';const require=__cr(import.meta.url);"
cp -r web/index.html web/space web/one web/trip web/vercel.json "$T/site/"; echo '{"name":"kanz-game","private":true,"type":"module","engines":{"node":"22.x"}}' > "$T/site/package.json"
rm -f ../kanz-game.zip; (cd "$T/site" && python3 -c "import shutil;shutil.make_archive('$T/kanz-game','zip','.')"); mv "$T/kanz-game.zip" ../kanz-game.zip

#!/usr/bin/env bash
set -euo pipefail
# Run on a Linux build host with Node, Python, make, autoconf and libtool.
# Every downloaded source/toolchain archive must be pinned and checksummed.
task_root="$(pwd)"
task_lock="${1:-engine/source-lock.json}"
python3 - "$task_lock" <<'PY'
import json,re,sys
from urllib.parse import urlparse
lock=json.load(open(sys.argv[1],encoding='utf-8'))
for key in ('sourceSha256','emsdkSha256'):
    if not re.fullmatch('[a-fA-F0-9]{64}',lock[key]): raise SystemExit('Pin exact source/toolchain SHA-256 checksums first.')
for key in ('version','emsdkVersion'):
    if not re.fullmatch(r'\d+\.\d+\.\d+',lock[key]): raise SystemExit('Use exact stable release/SDK versions.')
for key in ('sourceUrl','emsdkUrl'):
    url=urlparse(lock[key])
    if url.scheme!='https' or url.hostname!='github.com' or url.username: raise SystemExit('Use official HTTPS GitHub release archives.')
if '/liblouis/liblouis/' not in lock['sourceUrl'] or '/emscripten-core/emsdk/' not in lock['emsdkUrl']: raise SystemExit('Use official source repositories.')
PY
task_build="$task_root/.engine-build"
mkdir -p "$task_build/source" "$task_build/sdk" "$task_root/engine/generated"
task_source_url="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["sourceUrl"])' "$task_lock")"
task_sdk_url="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["emsdkUrl"])' "$task_lock")"
curl --fail --location --proto '=https' "$task_source_url" -o "$task_build/source.tar.gz"
curl --fail --location --proto '=https' "$task_sdk_url" -o "$task_build/sdk.tar.gz"
python3 - "$task_lock" "$task_build" <<'PY'
import hashlib,json,sys
from pathlib import Path
lock=json.load(open(sys.argv[1]));root=Path(sys.argv[2])
for filename,key in [('source.tar.gz','sourceSha256'),('sdk.tar.gz','emsdkSha256')]:
    if hashlib.sha256((root/filename).read_bytes()).hexdigest()!=lock[key].lower(): raise SystemExit('Archive checksum mismatch: '+filename)
PY
tar -xf "$task_build/source.tar.gz" -C "$task_build/source" --strip-components=1
tar -xf "$task_build/sdk.tar.gz" -C "$task_build/sdk" --strip-components=1
task_sdk_version="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["emsdkVersion"])' "$task_lock")"
"$task_build/sdk/emsdk" install "$task_sdk_version"
"$task_build/sdk/emsdk" activate "$task_sdk_version"
source "$task_build/sdk/emsdk_env.sh"
cd "$task_build/source"
if [ ! -f configure ]; then ./autogen.sh; fi
emconfigure ./configure --host=wasm32-unknown-emscripten --disable-shared --enable-static --enable-ucs4
emmake make -C gnulib -j2
emmake make -C liblouis -j2
emcc liblouis/.libs/liblouis.a -O3 -o "$task_root/engine/generated/liblouis.js" \
  -s MODULARIZE=1 -s EXPORT_NAME=createLiblouis -s ENVIRONMENT=web,worker,node \
  -s ALLOW_MEMORY_GROWTH=1 -s FORCE_FILESYSTEM=1 -s STACK_SIZE=5242880 -s STACK_OVERFLOW_CHECK=2 \
  -s EXPORTED_FUNCTIONS='["_malloc","_free","_lou_version","_lou_charSize","_lou_translateString","_lou_backTranslateString","_lou_setDataPath"]' \
  -s EXPORTED_RUNTIME_METHODS='["ccall","getValue","setValue","FS","HEAPU16","HEAPU32"]'
cp -R tables "$task_root/engine/generated/"
for task_notice in COPYING COPYING.LESSER AUTHORS README; do
  if [ -f "$task_notice" ]; then cp "$task_notice" "$task_root/engine/generated/"; fi
done
cd "$task_root"
cp "$task_lock" engine/generated/source-lock.json
cp "$task_build/source.tar.gz" engine/generated/upstream-source.tar.gz
node scripts/verify-modern-engine.cjs
python3 - <<'PY'
import hashlib,json
from pathlib import Path
root=Path('engine/generated')
checksums={str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(root.rglob('*')) if p.is_file() and p.name!='SHA256SUMS.json'}
(root/'SHA256SUMS.json').write_text(json.dumps(checksums,indent=2)+'\n',encoding='utf-8')
PY

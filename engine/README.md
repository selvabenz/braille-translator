# Pinned current Liblouis engine

Production requires the committed `bundle/` built from Liblouis 3.40.0 and Emscripten 7.0.5. `source-lock.json` records the upstream source commit, release archive SHA-256, SDK commit/archive digest and SDK version. Every bundled file is checksummed; missing, changed or unlisted files stop the build. The full corresponding Liblouis source archive and runtime/upstream licenses are included.

## Rebuild

On a Linux build host with Node 22+, Python, curl, make, autoconf, automake and libtool:

```sh
npm ci
bash scripts/build-liblouis.sh
node scripts/check-rebuild.cjs
```

The build uses a 32-bit character ABI, explicit character-buffer checks, exported heap views and a guarded 5 MiB compiler stack. Runtime verification compiles all 20 profile samples and checks developer fixtures. The rebuild check compares the resulting JS/WASM and selected tables byte for byte with the committed bundle. GitHub's manual engine-build workflow runs the rebuild, tests and browser/Word/offline checks. The app does not fall back to the removed legacy npm engine.

Passing software checks does not approve language rules: every profile still awaits independent review. A changed upstream release requires a new source lock, rebuild, checksums and full regression checks; never overwrite an old release tag.

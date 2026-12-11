# Current Liblouis engine build

`scripts/build-liblouis.sh` builds a modular JavaScript/WASM engine from exact upstream release and Emscripten source archives. Copy source-lock.example.json to source-lock.json and populate a verified current stable release, exact SDK version, official archive URLs and SHA-256 checksums. Never use latest/master refs or bypass checksum failures.

The build verifies the runtime version against the lock, compiles with 32-bit characters, checks each language profile, and emits source/toolchain provenance and SHA-256 checksums. `safe-engine.js` supports both the legacy 16-bit build and the new 32-bit API. Generated assets are local and redistributable alongside upstream notices.

**Status:** build tooling and the runtime adapter are developed; a current upstream source/toolchain snapshot has not been fetched or compiled. Approval-review quota prevented the upstream lookup and build setup. The app continues to identify its legacy 3.2.0 engine truthfully. Issue #2 stays open until the pinned current build and browser/node checks actually pass. This directory is not evidence of a completed engine upgrade.

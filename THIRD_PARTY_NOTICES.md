# Third-party notices

This application is GPL-3.0-or-later. Dependencies are locked in `package-lock.json`.

- [liblouis JavaScript bindings 0.4.0](https://github.com/liblouis/liblouis-js): GPL-3.0. Corresponding source is distributed in the npm package and available at its upstream repository.
- [Liblouis JavaScript build 3.2.0-rc](https://github.com/liblouis/js-build): generated from Liblouis; runtime reports 3.2.0. [Liblouis source](https://github.com/liblouis/liblouis) is LGPL-2.1-or-later. Table-specific licenses and copyright notices appear in each table header and must be retained. The deployed vendor directory includes the unmodified npm distribution, tables, license files where supplied, and repository metadata.
- Emscripten runtime: MIT / University of Illinois NCSA licenses; see upstream build source and headers.
- docx: MIT; mammoth: BSD-2-Clause; Vite: MIT. Transitive dependency notices remain in their distributions. `npm ci` reproduces the exact dependency tree.

Engine upgrades must preserve source availability and redistributable licensing. See the current-engine milestone for replacing this legacy JavaScript build with a reproducible modern build.

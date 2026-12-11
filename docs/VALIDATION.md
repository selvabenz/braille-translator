# Alpha validation

Local verification on Windows / Edge Chromium:

- 18 automated translation checks pass: all 13 profile samples, exact English case/numeral output, Hindi/Tamil basic vowel fixtures, input rejection, line endings, and a 5,000-word expansion/completeness check.
- Production build passes.
- Browser smoke checks pass for 13 profile samples, exact English output, Word export XML, Word re-import, unsupported input, no page JavaScript errors, and no horizontal overflow at 390px.
- Desktop and mobile screenshots were visually reviewed.
- Dependency audit: zero known vulnerabilities at initial implementation.

Browser reproduction: install Python 3.12 and `playwright==1.63.0`; on Linux install Chromium with `python -m playwright install --with-deps chromium`. On Windows the test uses installed Edge. Serve `dist` on port 4173, then run `python tests/browser_smoke.py`. An optional first argument selects another URL, including the deployed Pages site.

These checks prove basic software operation. They do not establish complete linguistic accuracy, Microsoft Word native rendering, screen-reader compatibility, embosser compatibility or Bridge integration. No independent expert review has been completed. CI repeats translation, build, audit and browser checks on main and pull requests.

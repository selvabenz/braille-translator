"""Build release archives and SHA-256 checksums from a verified dist directory."""
import hashlib
import json
import os
import re
import shutil
import subprocess
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'package.json').read_text(encoding='utf-8'))['version']
if not re.fullmatch(r'\d+\.\d+\.\d+', version):
    raise SystemExit('Full releases require a stable semantic version.')
if os.environ.get('GITHUB_REF_TYPE') == 'tag' and os.environ.get('GITHUB_REF_NAME') != f'v{version}':
    raise SystemExit('Release tag does not match package.json.')
dist = root / 'dist'
subprocess.run(['node', '-e', "require('./scripts/engine.cjs').verifyBundle(require('path').resolve('dist/vendor/modern-engine'))"], cwd=root, check=True)
lock = json.loads((root / 'engine/source-lock.json').read_text(encoding='utf-8'))
engine = json.loads((dist / 'vendor/engine-manifest.json').read_text(encoding='utf-8'))
if engine.get('kind') != 'modular' or engine.get('version') != lock['version'] or engine.get('source') != lock:
    raise SystemExit('Release must contain the pinned modular engine.')
ns = {'o':'http://schemas.microsoft.com/office/appforoffice/1.1'}
manifest = ET.parse(dist / 'word-addin/manifest.xml')
if manifest.findtext('o:Version',namespaces=ns) != version + '.0':
    raise SystemExit('Manifest and package versions do not match.')
for name in ['index.html','word.html','translator-worker.js','safe-engine.js','vendor/tables.json']:
    if not (dist / name).is_file(): raise SystemExit(f'Missing release file: {name}')
out = root / 'release-artifacts' / version
out.mkdir(parents=True,exist_ok=True)
site = out / f'braille-translator-{version}-site.zip'
addon = out / f'braille-translator-{version}-word-addin.zip'
with zipfile.ZipFile(site,'w',zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(dist.rglob('*')):
        if path.is_file(): archive.write(path,Path('dist') / path.relative_to(dist))
    for name in ['LICENSE','THIRD_PARTY_NOTICES.md','README.md']:
        archive.write(root / name,name)
    for path in sorted((root / 'docs').rglob('*')):
        if path.is_file(): archive.write(path,path.relative_to(root))
with zipfile.ZipFile(addon,'w',zipfile.ZIP_DEFLATED) as archive:
    for name in ['manifest.xml','INSTALL.md','Install-WordAddin.ps1','Uninstall-WordAddin.ps1']:
        archive.write(dist / 'word-addin' / name,name)
    archive.write(root / 'LICENSE','LICENSE')
standalone = out / 'braille-translator-word-manifest.xml'
shutil.copyfile(dist / 'word-addin/manifest.xml',standalone)
review = out / f'braille-translator-{version}-independent-review-kit.json'
subprocess.run(['node', 'scripts/review-kit.cjs', str(review)], cwd=root, check=True)
files = [site,addon,standalone,review]
(out / 'SHA256SUMS.txt').write_text(''.join(f'{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n' for path in files),encoding='utf-8')
print('\n'.join(str(path) for path in files + [out / 'SHA256SUMS.txt']))

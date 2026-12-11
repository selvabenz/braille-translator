"""Run against a served production build: python tests/browser_smoke.py [base URL]."""
import io
import os
import json
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, **({'channel': 'msedge'} if os.name == 'nt' else {}))
    page = browser.new_page(viewport={'width': 1366, 'height': 1100})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    page.wait_for_function("window.BrailleCore && document.querySelector('#language').options.length === BrailleCore.languages.length && !document.querySelector('#translate').disabled")
    page.locator('#source').fill('abc 123\nHello')
    page.locator('#translate').click()
    page.wait_for_function("document.querySelector('#output').value.length > 0")
    assert page.locator('#output').input_value() == '⠁⠃⠉ ⠼⠁⠃⠉\n⠠⠓⠑⠇⠇⠕'
    with page.expect_download() as download:
        page.locator('#word').click()
    docx = download.value
    xml = zipfile.ZipFile(docx.path()).read('word/document.xml')
    assert '⠁⠃⠉' in xml.decode('utf-8')
    ET.fromstring(xml)
    # Round-trip the generated Word document back through the import path.
    page.locator('#file').set_input_files({'name': 'roundtrip.docx', 'mimeType': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'buffer': Path(docx.path()).read_bytes()})
    page.wait_for_function("document.querySelector('#source').value.includes('⠁⠃⠉')")
    for lang in ['hi','ta','te','kn','ml','bn','gu','mr','pa','or','as','sa']:
        page.locator('#language').select_option(lang)
        page.locator('#sample').click()
        page.locator('#translate').click()
        page.wait_for_function("document.querySelector('#output').value.length > 0")
        assert not page.locator('#word').is_disabled(), lang
    page.locator('#source').fill('😀')
    page.locator('#translate').click()
    page.wait_for_function("document.querySelector('#status').classList.contains('error')")
    assert page.locator('#word').is_disabled()
    page.locator('#language').select_option('en')
    page.locator('#sample').click()
    page.locator('#translate').click()
    page.wait_for_function("document.querySelector('#output').value.length > 0")
    Path('test-results').mkdir(exist_ok=True)
    page.screenshot(path='test-results/desktop.png', full_page=True)
    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='test-results/mobile.png', full_page=True)
    assert not errors, errors
    print(json.dumps({'browser': 'Chromium', 'language_profiles': 13, 'word_export_xml': 'passed', 'word_import': 'passed', 'unsupported_input': 'passed', 'mobile_overflow': False, 'page_errors': errors}))
    browser.close()

"""Real service-worker upgrade, tab preservation and browser-restart checks."""
import functools
import http.server
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time
from playwright.sync_api import sync_playwright

Path('test-results').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(prefix='offline-upgrade-',dir='test-results') as directory:
    task=Path(directory).resolve()
    v1,v2=task/'v1',task/'v2'
    shutil.copytree('dist',v1)
    shutil.copytree('dist',v2)
    index=v2/'index.html'
    index.write_text(index.read_text(encoding='utf-8').replace('LANGUAGE TO TOUCH','OFFLINE CACHE VERSION TWO'),encoding='utf-8')
    subprocess.run(['node','-e',"require('./scripts/offline.cjs').buildOffline(process.argv[1])",str(v2)],check=True)
    old='braille-app-'+json.loads((v1/'offline-assets.json').read_text())['revision']
    new='braille-app-'+json.loads((v2/'offline-assets.json').read_text())['revision']
    assert old != new
    state={'root':v1}
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):
            super().__init__(*args,directory=str(state['root']),**kwargs)
        def log_message(self,*args):
            pass
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as playwright:
            options={'headless':True,**({'channel':'msedge'} if os.name=='nt' else {})}
            profile=task/'profile'
            context=playwright.chromium.launch_persistent_context(str(profile),**options)
            page=context.new_page()
            page.goto(base)
            page.wait_for_function('navigator.serviceWorker.controller !== null')
            page.wait_for_function('!document.querySelector("#translate").disabled')
            private_sample='private validation sample'
            page.locator('#source').fill(private_sample)
            page.locator('#translate').click()
            page.wait_for_function('document.querySelector("#output").value.length > 0')
            state['root']=v2
            page.evaluate('async()=>{await (await navigator.serviceWorker.getRegistration()).update();}')
            page.wait_for_function('navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)',timeout=30000)
            assert page.locator('#source').input_value()==private_sample
            assert 'OFFLINE CACHE VERSION TWO' not in page.locator('.eyebrow').inner_text()
            page.wait_for_function('document.querySelector("#offline-status").textContent.includes("Update ready")')
            caches=page.evaluate('caches.keys()')
            assert old in caches and new in caches
            html=page.evaluate('''async()=>{const c=await caches.open(await caches.keys().then(keys=>keys.find(k=>k.startsWith('braille-app-'))));return (await c.match(new URL('index.html',location.href))).text();}''')
            assert private_sample not in html
            page.close()
            deadline=time.monotonic()+20
            activated=False
            while time.monotonic()<deadline and not activated:
                for worker in context.service_workers:
                    try:
                        if worker.evaluate('CACHE_NAME')==new:
                            activated=worker.evaluate('self.registration.waiting===null && self.registration.active?.state==="activated"')
                    except Exception:
                        pass
                if not activated:
                    time.sleep(.1)
            assert activated,'Updated service worker did not activate after old app tabs closed.'
            context.close()
            context=playwright.chromium.launch_persistent_context(str(profile),**options)
            context.set_offline(True)
            page=context.new_page()
            page.goto(base)
            page.wait_for_function('!document.querySelector("#translate").disabled')
            assert 'OFFLINE CACHE VERSION TWO' in page.locator('.eyebrow').inner_text()
            assert page.locator('#source').input_value()==''
            page.locator('#language').select_option('ta')
            page.locator('#sample').click()
            page.locator('#translate').click()
            page.wait_for_function('document.querySelector("#output").value.length > 0')
            keys=page.evaluate('caches.keys()')
            assert new in keys and old not in keys
            context.close()
        print(json.dumps({'waiting_update_keeps_tab':'passed','activate_after_close':'passed','offline_browser_restart':'passed','new_worker_translation':'passed','user_text_not_cached':'passed'}))
    finally:
        server.shutdown()
        server.server_close()

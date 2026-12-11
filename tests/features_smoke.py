"""Built-app regression checks for publishing, document jobs and offline reloads."""
import json
import os
import sys
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,**({'channel':'msedge'} if os.name=='nt' else {}))
    context=browser.new_context()
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base)
    page.wait_for_function('window.BrailleCore && !document.querySelector("#translate").disabled')
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=60000)
    # Test the distributed adapter entry, not only its unbundled source helpers.
    bridge_result=page.evaluate('''async () => {
      const {loadBridgeBraille}=await import(new URL('bridge/adapter.js',location.href));
      let saved;
      const adapter=await loadBridgeBraille({
        bridge:{chapterVerseData:async()=>({verses:{'1':{text:'abc',display:{plain:'abc'},alignment:[]}}}),chapterVerses:async()=>({verses:['1']})},
        authorizeExport:async()=>({allowed:true}),
        saveDocument:async document=>{saved=JSON.parse(document.content);return true;}
      });
      const result=await adapter.export({book:'GEN',chapters:['1'],language:'en',format:'json'});
      return {saved:result.saved,profiles:adapter.profiles.length,reference:saved.records[0].source.reference,output:saved.output};
    }''')
    assert bridge_result['saved'] and bridge_result['profiles']==20
    assert bridge_result['reference']=={'book':'GEN','chapter':'1','verse':'1'}
    assert bridge_result['output']=='\u2801\u2803\u2809'
    # Avoid native text entry/caret layout dominating the large-job check.
    page.locator('#source').evaluate("element => { element.value = ('abc '.repeat(25)+'\\n').repeat(5000); element.dispatchEvent(new Event('input', {bubbles:true})); }")
    page.locator('#translate').click()
    page.locator('#cancel').click()
    assert 'cancelled' in page.locator('#status').inner_text()
    assert page.locator('#word').is_disabled()
    source={'schema':'braille-translator/source@1','records':[
        {'id':'GEN.1.1','reference':{'book':'GEN','chapter':'1','verse':'1'},'text':'abc 123','metadata':{'notes':['unchanged']}},
        {'id':'GEN.1.2a','reference':{'book':'GEN','chapter':'1','verse':'2a'},'text':'Hello','metadata':{'alignment':{'preserved':True}}}
    ]}
    page.locator('#file').set_input_files({'name':'bridge-source.json','mimeType':'application/json','buffer':json.dumps(source).encode()})
    page.wait_for_function('document.querySelector("#source").value.includes("abc 123")')
    page.locator('#translate').click()
    page.wait_for_function('!document.querySelector("#json").disabled')
    with page.expect_download() as download:page.locator('#json').click()
    exported=json.loads(open(download.value.path(),encoding='utf-8').read())
    assert [record['source'] for record in exported['records']]==source['records']
    page.locator('.publishing summary').click()
    page.locator('#cols').fill('8');page.locator('#rows').fill('4');page.locator('#number-pages').check()
    with page.expect_download() as download:page.locator('#brf').click()
    brf=open(download.value.path(),'rb').read()
    assert brf.isascii() and b'ABC #ABC' in brf
    with page.expect_download() as download:page.locator('#pef').click()
    document=ET.parse(download.value.path())
    ns={'p':'http://www.daisy.org/ns/2008/pef'}
    rows=document.findall('.//p:row',ns)
    assert rows and all(all(0x2800<=ord(cell)<=0x283f for cell in (row.text or '')) for row in rows)
    page.locator('#language').select_option('en-g2');page.locator('#direction').select_option('backward')
    page.locator('#source').fill('⠮');page.locator('#translate').click()
    page.wait_for_function('document.querySelector("#output").value === "the"')
    assert page.locator('#brf').is_disabled()
    context.set_offline(True)
    page.reload()
    page.wait_for_function('window.BrailleCore && !document.querySelector("#translate").disabled')
    page.locator('#language').select_option('ur');page.locator('#sample').click();page.locator('#translate').click()
    page.wait_for_function('document.querySelector("#output").value.length > 0')
    assert not page.locator('#word').is_disabled()
    assert not errors,errors
    print(json.dumps({'bridge_bundle':'passed','cancellation':'passed','reference_json_roundtrip':'passed','brf':'passed','pef_xml':'passed','back_translation':'passed','offline_reload_and_new_worker':'passed'}))
    browser.close()

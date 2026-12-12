"""Automated axe and keyboard checks; not a real screen-reader certification."""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, **({'channel':'msedge'} if os.name=='nt' else {}))
    page = browser.new_page(viewport={'width':1280,'height':960})
    page.goto(base)
    page.wait_for_function('window.BrailleCore && !document.querySelector("#translate").disabled')
    page.locator('#source').fill('abc 123')
    page.locator('#source').focus()
    page.keyboard.press('Control+Enter')
    page.wait_for_function('document.querySelector("#output").value.length > 0')
    page.locator('.publishing summary').focus()
    page.keyboard.press('Enter')
    assert page.locator('#cols').is_visible()
    page.locator('#source').focus()
    reached = set()
    for _ in range(35):
        page.keyboard.press('Tab')
        reached.add(page.evaluate('document.activeElement.id'))
    assert {'language','direction','sample','file','source','output','translate','copy','txt','word','json','cols','rows','brf','pef'} <= reached, reached
    page.add_script_tag(path=str(Path('node_modules/axe-core/axe.min.js').resolve()))
    result = page.evaluate('''async()=>{
      const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
      return {violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>n.target)})),incomplete:result.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),passes:result.passes.length};
    }''')
    Path('test-results').mkdir(exist_ok=True)
    assert not result['violations'], result['violations']
    page.route('https://appsforoffice.microsoft.com/**',lambda route:route.fulfill(content_type='application/javascript',body="""
      window.Office={HostType:{Word:'Word'},onReady:async()=>({host:'Word'}),context:{requirements:{isSetSupported:()=>true}}};
      window.Word={run:async callback=>callback({document:{getSelection:()=>({text:'abc 123',load(){},insertText(){return {font:{}}}})},sync:async()=>{}})};
    """))
    page.goto(base.rstrip('/')+'/word.html')
    page.wait_for_function('!document.querySelector("#read").disabled')
    page.locator('#read').focus();page.keyboard.press('Enter')
    page.wait_for_function('!document.querySelector("#translate").disabled')
    page.locator('#translate').focus();page.keyboard.press('Enter')
    page.wait_for_function('!document.querySelector("#insert").disabled')
    page.add_script_tag(path=str(Path('node_modules/axe-core/axe.min.js').resolve()))
    word=page.evaluate('''async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),passes:r.passes.length};}''')
    Path('test-results/accessibility.json').write_text(json.dumps({'web':result,'word_host_double':word},indent=2),encoding='utf-8')
    assert not word['violations'],word['violations']
    print(json.dumps({'keyboard_translation':'passed','keyboard_controls':'passed','axe_web_violations':len(result['violations']),'axe_word_host_double_violations':len(word['violations']),'axe_manual_review_items':len(result['incomplete'])+len(word['incomplete'])}))
    browser.close()

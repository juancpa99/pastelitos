from playwright.sync_api import sync_playwright
w=sync_playwright().start()
b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
p=b.new_page(viewport={'width':390,'height':844})
p.on('pageerror',lambda e: print('ERROR',e))
p.set_default_timeout(3000)
p.goto('http://127.0.0.1:8111/')
p.wait_for_selector('.hero')
p.screenshot(path='/tmp/mobile.png')
p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
def audit():
 p.add_script_tag(path="node_modules/axe-core/axe.min.js")
 print('axe',p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target])"""))
def click(sel):p.locator(sel).first.click()
def act(a):click('[data-a="'+a+'"]')
def tab(a):
 assert not p.locator('nav').is_visible()
 click('#menuToggle')
 click('nav a[href="#'+a+'"]')
import json,subprocess,tempfile
from pathlib import Path
with tempfile.TemporaryDirectory() as work:
 source=Path(work)/'demo.json'
 source.write_bytes(subprocess.check_output(['node','simulate.mjs']))
 data=json.loads(source.read_text())
 assert len(data['log'])==1800
 p.on('dialog',lambda dialog:dialog.accept())
 tab('ajustes');p.set_input_files('#file',str(source));p.get_by_text('Copia restaurada').wait_for()
 for width,height in [(320,568),(390,844),(430,932)]:
  p.set_viewport_size(dict(width=width,height=height))
  for route,selector in [('progreso','.grid'),('biblioteca','#list')]:
   tab(route);p.wait_for_selector(selector)
   assert p.evaluate("document.body.scrollWidth<=innerWidth")
   print(width,route,p.evaluate('document.body.scrollHeight'))
   assert p.evaluate('document.body.scrollHeight')<1600
 p.set_viewport_size(dict(width=390,height=844))
 assert p.locator('.line').count()==0
 click('.shelf summary');assert p.locator('.line').count()==5
 click('button[data-delta="1"]');third=p.locator('.line').nth(2)
 key=third.get_attribute('data-k')
 third.click();act('back');assert p.locator('.line').nth(2).get_attribute('data-k')==key
 click('[data-level="U"] summary')
 assert p.locator('.line').count()==5
 click('button[data-delta="1"]');assert '2 / 9' in p.inner_text('.pager')
 p.fill('#search','schaffen');assert p.locator('.line').count()>=2
 tab('progreso');act('history');p.wait_for_selector('#issues')
 assert p.input_value('#errorStatus')=='pending'
 pending=sum(bool(e['error']) for e in {row['id']:row for row in data['log']}.values())
 assert p.locator('.issue').count()==min(pending,5)
 audit()
 p.select_option('#errorStatus','solved');click('[data-move=issues][data-delta="1"]')
 p.select_option('#errorStatus','all')
 seen=0
 while True:
  seen+=p.locator('.issue').count()
  if p.locator('[data-move=issues][data-delta="1"]').is_disabled():break
  click('[data-move=issues][data-delta="1"]')
 assert seen==len(set(e['id'] for e in data['log'] if e['error']))
 oldest=next(e for e in data['log'] if e['error'])
 p.fill('#findError',oldest['q']);assert p.locator('.issue').count()
 p.fill('#findError','')
 click('.issue summary');p.wait_for_selector('.event');assert p.locator('.event').count()<=3
 p.screenshot(path='/tmp/issues.png')
 audit()
 tab('ajustes')
 with p.expect_download() as e:act('export')
 out=Path(work)/'backup.json'
 e.value.save_as(str(out))
 assert json.loads(out.read_text())==data
 print('PASS 90 días, navegación y copia idéntica')
 p.goto('http://127.0.0.1:8111/?demo=90#progreso')
 p.wait_for_selector('.demo');p.wait_for_selector('.grid')
 assert "errores (429)" in p.inner_text("main")
 assert '5 tarjetas pendientes' in p.inner_text("main")
 tab("ajustes");p.wait_for_selector('#prefs')
 assert not p.locator('[data-a=import]').count()
 p.fill('#goal','33');click('#prefs button');p.get_by_text("Ajustes guardados").wait_for()
 p.reload();p.wait_for_selector('#goal');assert p.input_value('#goal')=='20'
 p.context.set_offline(True)
 p.reload();p.wait_for_selector('.demo')
 click('.demo a');p.wait_for_selector('.hero');assert not p.locator('.demo').count()
 tab("ajustes")
 with p.expect_download() as e:act("export")
 e.value.save_as(str(out))
 assert json.loads(out.read_text())==data
 print("PASS demo aislada, datos reales intactos, offline")

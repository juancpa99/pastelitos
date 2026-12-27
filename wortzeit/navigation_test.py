from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport=dict(width=320,height=660))
 p.set_default_timeout(4500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto('http://127.0.0.1:8111/')
 p.wait_for_selector('aside')
 def tab(route):
  p.click('#menuToggle');p.click('nav a[href="#'+route+'"]')
 def check():
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 assert [x.strip() for x in p.locator('aside .row').all_inner_texts()]==['Elegir entre dos','Completar frases','Escribir frases completas','Escuchar y escribir']
 check()
 p.click('[data-a=mix]')
 p.select_option('#mode','10');assert p.locator('#ct').is_hidden()
 p.select_option('#mode','13');p.select_option('#lv','C2')
 p.check('#exact');assert p.locator('[data-a=go]').is_disabled()
 p.uncheck('#exact');assert p.locator('[data-a=go]').is_enabled()
 check()
 p.click('[data-a=go]');p.wait_for_selector('.dual');p.click('[data-a=skip]')
 p.wait_for_selector('.contrast mark')
 assert p.locator('.contrast mark').count()==2
 assert p.locator('.contrast mark').first.inner_text()==p.inner_text('#response h2')
 check()
 tab('biblioteca');p.click('[data-a=guide]')
 p.fill('#findTopic','davon')
 p.locator('details:visible').first.locator('summary').click()
 assert 'pregunta indirecta' in p.inner_text('main')
 check()
 tab('ajustes');p.get_by_text('Acerca de',exact=True).click()
 assert p.locator('details[open] p').all_inner_texts()==['App didáctica para complementar tus clases de alemán.']
 check()
 assert not errors,errors
 print('PASS acciones, filtros compatibles, contraste, gramática y Acerca de')

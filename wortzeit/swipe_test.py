from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(4000)
 p.goto('http://127.0.0.1:8111/')
 p.click('dialog .primary')
 def track():
  p.evaluate("""()=>{const el=document.querySelector('main .study'); window.offsets=[];
   function measure(){if(!el.isConnected||el.classList.contains('again')||el.classList.contains('right'))return;
    window.offsets.push(new DOMMatrix(getComputedStyle(el).transform).m41);requestAnimationFrame(measure)}
   measure()}""")
 track()
 p.click('[data-a=skip]')
 assert p.locator('section[inert]').evaluate("x=>x.getAnimations()[0].effect.getKeyframes().at(-1).transform.includes('translateX(-')")
 p.wait_for_selector('section[inert]',state='detached')
 p.wait_for_selector('[data-a=grade]')
 assert p.evaluate("Math.min(...offsets)") < -150
 p.click('[data-a=grade]');p.click('[data-a=home]')
 p.click('[data-a=sides]');p.wait_for_selector('main .dual')
 track()
 p.wait_for_selector('main .dual:not(.swing)')
 limits=p.evaluate("[Math.min(...offsets),Math.max(...offsets)]")
 print('Movimiento lateral en px',limits)
 assert limits[0]<-10 and limits[1]>10
 assert p.locator('main .dual').count()==1
 p.click('[data-a=home]');p.click('[data-a=sides]')
 p.wait_for_selector('main .swing')
 p.screenshot(path='/tmp/dual.png')
 c=p.context.new_cdp_session(p)
 def drag(dx,dy=0):
  box=p.locator('main .dual .prompt').bounding_box()
  x,y=box['x']+box['width']/2,box['y']+box['height']/2
  for i in range(7):
   c.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[dict(x=x+i*dx/6,y=y+i*dy/6)]))
  c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 drag(22)
 assert not p.locator('main .swing').count()
 drag(8,50)
 assert p.locator('main .dual').count()
 for i in range(10):
  p.wait_for_selector('main .dual')
  p.wait_for_selector('section[inert]',state='detached')
  p.set_viewport_size(dict(width=[320,390,430][i%3],height=750))
  assert p.evaluate("document.body.scrollWidth<=innerWidth")
  assert not p.locator('.swing').count()
  n=i%2
  btn=p.locator('main .direction').nth(n)
  chosen=btn.locator('b').inner_text()
  if i==0:choices=[]
  choices.append(chosen)
  if i==4:p.emulate_media(reduced_motion="reduce")
  if i==6:p.context.set_offline(True)
  if i<6:drag(106 if n else -106)
  elif i<8:p.keyboard.press("ArrowRight" if n else "ArrowLeft")
  else:btn.tap()
  p.wait_for_selector("main [data-a=grade]")
  assert chosen in p.inner_text("main [role=status]").split('Ejemplo')[0]
  assert p.locator('main [role=status] .example').count()==1
  p.locator("main [data-a=grade]").first.click()
 p.wait_for_selector('.end')
 assert not errors,errors
 log=p.evaluate("import('./data.js').then(async m=>(await m.read()).log)")
 assert len(log)==11 and all(e['id'].startswith('pair:') for e in log[1:])
 assert choices==[e["input"] for e in log[1:]]
 p.click('[data-a=home]');p.click('[data-a=sides]')
 p.wait_for_selector('main .dual')
 assert not p.locator('.swing').count()
 print('PASS 10 contrastes, gestos, botones, teclado, offline y registro')

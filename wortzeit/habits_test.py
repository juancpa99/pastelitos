from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 ctx=b.new_context(permissions=['notifications'],has_touch=True,is_mobile=True,viewport=dict(width=390,height=844),user_agent="iPhone Safari",timezone_id="Europe/Madrid")
 p=ctx.new_page()
 p.set_default_timeout(4500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 url='http://127.0.0.1:8111/'
 ctx.grant_permissions(['notifications'],origin=url)
 p.goto(url)
 p.wait_for_selector('dialog')
 assert 'Compartir' in p.inner_text('dialog')
 p.wait_for_timeout(350);p.screenshot(path='/tmp/install15.png')
 p.click('dialog .primary')
 p.reload();p.wait_for_selector('.hero');assert not p.locator('dialog').count()
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 # Simulated push subscription and gateway. The service worker runs in Chromium.
 p.add_init_script("""window.fakeSub=null;PushManager.prototype.getSubscription=async()=>window.fakeSub;
 PushManager.prototype.subscribe=async(opts)=>{if(opts.applicationServerKey.length!==65)throw Error();return window.fakeSub={endpoint:"mock",unsubscribe:async()=>window.fakeSub=null}}""")
 ops=[]
 def api(route):
  if route.request.method=='POST':ops.append(route.request.post_data_json)
  route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'})
 p.route("https://wortzeit-push.vercel.app/**",api)
 p.reload();p.wait_for_selector('.hero')
 p.click('.heat');assert '2 de 2' in p.inner_text('dialog');p.click('dialog .primary')
 p.click('#menuToggle');p.click('[href="#ajustes"]');p.click('#reminder summary')
 p.click('#alarmToggle');p.wait_for_selector('#testNotice');p.get_by_text('Aviso activado. Saludo enviado.').wait_for();p.click('#testNotice')
 p.get_by_text('Prueba enviada.').wait_for()
 assert [x['op'] for x in ops]==['enable','test','test']
 sw=ctx.service_workers[0]
 sw.evaluate("""async()=>{let job;self.registration.showNotification=async(title,x)=>{if(title!=="holaaa todo bien??"||x.tag!=="wortzeit-test")throw Error("notification");self.called=true};const ev=new PushEvent("push",{data:"test"});ev.waitUntil=x=>job=x;self.dispatchEvent(ev);await job;if(!self.called)throw Error("no push")}""")
 print("SW payload OK (simulated display)")
 p.click('#menuToggle');p.click('[href="#hoy"]')
 p.fill('#word','depender');p.click('#write button.primary')
 assert p.locator('#response [role=status]>b').evaluate("x=>getComputedStyle(x).animationName")=='bloom'
 p.click('[data-a=grade][data-k="3"]')
 p.wait_for_function("localStorage.getItem('wortzeit.sent')")
 p.emulate_media(reduced_motion="reduce")
 p.click('[data-a=skip]');assert p.locator('#response [role=status]>b').evaluate("x=>getComputedStyle(x).animationName")=='none'
 p.click('[data-a=grade]');p.wait_for_selector('#word')
 p.goto(url+'#reiniciar');p.click('dialog [value=no]')
 p.click('[data-a=reset]');assert '2 respuestas' in p.inner_text('dialog')
 p.click('dialog .primary');p.wait_for_selector('.hero')
 assert [x['op'] for x in ops]==['enable','test','test','done','disable']
 p.reload();p.wait_for_selector('.hero')
 assert p.input_value('#quick')=='B1.2'
 assert '0 de 10' in p.locator('.goal').get_attribute('aria-label')
 assert p.evaluate("import('./data.js').then(async m=>JSON.stringify(await m.read())===JSON.stringify(m.initial))")
 assert not errors,errors
 print("PASS intro, streak, push flow (mock transport), reduced motion, cancel, reset, reload")

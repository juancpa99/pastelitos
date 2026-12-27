from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 url="http://127.0.0.1:8111/"
 ctx=b.new_context(viewport=dict(width=393,height=852),user_agent="iPhone CriOS/123",is_mobile=True,has_touch=True)
 p=ctx.new_page()
 p.set_default_timeout(6000)
 p.add_init_script("""Object.defineProperty(navigator,'standalone',{value:true});
 localStorage.setItem("wortzeit.reminder","1");
 PushManager.prototype.getSubscription=async()=>({endpoint:"mock"})""")
 ops=[]
 def api(route):
  if route.request.method=="POST":ops.append(route.request.post_data_json)
  route.fulfill(status=204,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type"})
 p.route('https://wortzeit-push.vercel.app/**',api)
 p.goto(url)
 p.wait_for_selector('#helloName')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 assert p.inner_text('#helloTitle')=='Wie heißt du?'
 p.fill('#helloName','  Pablo  ')
 p.click('dialog .primary')
 p.wait_for_function("localStorage.getItem('wortzeit.welcome')")
 p.wait_for_timeout(450)
 assert p.locator('header').bounding_box()['y']>=32
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 p.screenshot(path='/tmp/stand.png')
 sw=ctx.service_workers[0]
 def payload(kind):
  return sw.evaluate("""async kind=>{let job,body;self.registration.showNotification=async(t,x)=>{if(!x.icon.endsWith("/wortzeit-512.png"))throw Error("icon");body=t+" "+x.body};
  const e=new PushEvent('push',{data:kind});e.waitUntil=x=>job=x;self.dispatchEvent(e);await job;return body}""",kind)
 assert payload('test')=='holaaa todo bien?? ¡Bienvenido, Pablo!'
 assert 'Pablo' in payload('daily') and payload('daily').startswith('Hallo! ')
 p.reload();p.wait_for_selector('.hero');assert not p.locator('dialog').count()
 assert len(ops)==1 and ops[0]['op']=='test' and 'Pablo' not in str(ops)
 p.goto(url+'#ajustes');p.wait_for_selector('#firstName');assert p.input_value('#firstName')=='Pablo'
 p.fill('#firstName','José');p.click('#prefs button')
 p.wait_for_timeout(300)
 assert 'José' in payload('daily')
 p.fill('#firstName','');p.click('#prefs button');p.wait_for_timeout(350)
 assert 'racha' in payload('daily')
 print('PASS iOS layout simulation, welcome once, local name, rename, neutral fallback')

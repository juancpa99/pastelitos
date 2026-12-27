from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 for case in ['accept','later','blocked','existing']:
  ctx=b.new_context(viewport=dict(width=320,height=660),has_touch=True,is_mobile=True,user_agent="iPhone Safari")
  p=ctx.new_page()
  p.set_default_timeout(6000)
  p.add_init_script("""Object.defineProperty(navigator,'standalone',{value:true});
  window.calls=0;
  Object.defineProperty(Notification,'permission',{get:()=>'%s'});
  Notification.requestPermission=async()=>{if(!navigator.userActivation.isActive) throw Error();window.calls++;return 'granted'};
  PushManager.prototype.getSubscription=async()=>localStorage.getItem('wortzeit.reminder')?{endpoint:'fake'}:null;
  PushManager.prototype.subscribe=async()=>({endpoint:"fake"});"""%('denied' if case=='blocked' else 'default'))
  if case=='existing':p.add_init_script("localStorage.setItem('wortzeit.reminder','1');localStorage.setItem('wortzeit.introduced','1');localStorage.setItem('wortzeit.welcome','1')")
  ops=[]
  def api(route):
   if route.request.method=='POST':ops.append(route.request.post_data_json['op'])
   route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'})
  p.route('https://wortzeit-push.vercel.app/**',api)
  p.goto('http://127.0.0.1:8111/');p.wait_for_selector('.hero')
  if case!='existing':
   p.click('dialog [value=skip]');p.wait_for_selector('#askTitle')
   assert p.evaluate("window.calls")==0
   if case=='accept':
    p.click('[data-enable]');p.get_by_text("Aviso activado. Saludo enviado.").wait_for()
    assert ops==['enable','test'] and p.evaluate("window.calls")==1
   else:
    assert p.locator('[data-enable]').count()==int(case!='blocked')
    p.click('[data-close]');assert not ops and not p.evaluate('window.calls')
  p.reload();p.wait_for_selector('.hero');p.wait_for_timeout(450)
  assert not p.locator('dialog').count()
  ctx.close();print("PASS",case)

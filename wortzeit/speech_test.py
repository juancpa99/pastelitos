from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport=dict(width=320,height=700))
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""(()=>{
 const voices=['Compact','Anna (mejorada)','Neural','Premium ES'].map((name,i)=>({name,voiceURI:name,localService:i!==2,lang:i===3?'es-ES':'de-DE'}));
 const synth=new EventTarget();
 window.log=[];
 window.loadVoices=()=>{synth.getVoices=()=>voices;synth.dispatchEvent(new Event('voiceschanged'))};
 synth.getVoices=()=>[];synth.speak=u=>{window.last=u;log.push([u.voice.name,u.rate,u.text])};synth.cancel=()=>{};
 Object.defineProperty(window,'speechSynthesis',{value:synth});
 window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 })()""")
 url='http://127.0.0.1:8111/'
 p.goto(url+'#ajustes');p.click('#voicePanel summary')
 assert p.is_disabled('#germanVoice')
 p.evaluate('loadVoices()')
 assert p.locator('#germanVoice option').count()==4
 assert p.evaluate("document.body.scrollWidth<=innerWidth")
 p.click('#previewVoice')
 assert p.evaluate('log.at(-1).slice(0,2)')==['Anna (mejorada)',1]
 p.select_option('#germanVoice',index=1)
 p.select_option('#speechRate','0.9');p.click('#previewVoice')
 assert p.evaluate('log.at(-1).slice(0,2)')==['Neural',0.9]
 p.evaluate('last.onerror({error:"network"})')
 assert p.evaluate('log.at(-1)[0]')=='Anna (mejorada)'
 p.reload();p.click('#voicePanel summary');p.evaluate('loadVoices()')
 assert p.input_value('#speechRate')=='0.9'
 p.click('#previewVoice');assert p.evaluate('log.at(-1)[0]')=='Neural'
 p.context.set_offline(True)
 p.click('#previewVoice');assert p.evaluate('log.at(-1)[0]')=='Anna (mejorada)'
 p.click('.brand');p.click('[data-a=audio]')
 assert p.evaluate('log.at(-1)')==['Anna (mejorada)',0.9,'abhängen']
 p.click('[data-a=practice][data-k="8"]')
 p.click('[data-a=audio]')
 assert len(p.evaluate('log.at(-1)[2]'))>8
 p.goto(url+'#reiniciar');p.click('dialog .primary');p.wait_for_selector('.hero')
 assert p.evaluate("localStorage.getItem('wortzeit.speech')")==None
 assert not errors,errors
 print('PASS selección diferida, prueba, velocidad, persistencia, fallo de red, dictado, offline y borrado con voces simuladas')

"""Install v1 -> change an isolated /repo/ copy -> detect waiting v2 -> keep user data."""
import functools,http.server,json,os,shutil,subprocess,sys,tempfile,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-cache' if self.path.endswith(('sw.js','offline.json')) else 'max-age=3600')
        super().end_headers()
with tempfile.TemporaryDirectory(prefix='dpia-lifecycle-') as tmp:
    repo=Path(tmp)/'repo';shutil.copytree(ROOT,repo)
    handler=functools.partial(QuietHandler,directory=tmp)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/repo/'
    try:
        with sync_playwright() as pw:
            options={'headless':True}
            if os.environ.get('DPIA_CHROMIUM'):options['executable_path']=os.environ['DPIA_CHROMIUM']
            browser=pw.chromium.launch(**options);context=browser.new_context();page=context.new_page()
            page.goto(base);page.wait_for_load_state('networkidle');expect(page.locator('#offline-state')).to_contain_text('Pripravené offline',timeout=30000)
            page.get_by_role('button',name='Začať novú DPIA',exact=True).click();page.get_by_label('Názov DPIA').fill('Zachovaná DPIA po aktualizácii')
            page.locator('dialog input[name=scope-ai][value=yes]').check()
            page.locator('dialog input[name=scope-capabilities][value=read]').check()
            page.locator('dialog input[name=scope-capabilities][value=act]').check()
            page.locator('dialog input[name=scope-capabilities][value=generate]').check()
            page.get_by_role('button',name='Začať posúdenie').click()
            page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for();page.locator('#field-F01 textarea[data-answer="text"]').fill('Vlastné údaje prežijú aktualizáciu');expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
            page.evaluate("""async()=>{const c=await caches.open('foreign-test-cache');await c.put(new URL('/outside.txt',location.href),new Response('foreign kept'));const db=await new Promise((ok,no)=>{const q=indexedDB.open('foreign-test-db',1);q.onupgradeneeded=()=>q.result.createObjectStore('foreign');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});await new Promise((ok,no)=>{const t=db.transaction('foreign','readwrite');t.objectStore('foreign').put('kept','key');t.oncomplete=ok;t.onabort=no});db.close()}""")
            old_sw=(repo/'sw.js').read_bytes();old_manifest=json.loads((repo/'data/offline.json').read_text())
            app=repo/'assets/app.js';text=app.read_text();assert "head(phrase('Moje DPIA')," in text;app.write_text(text.replace("head(phrase('Moje DPIA'),","head(phrase('Moje DPIA v2'),"))
            subprocess.run([sys.executable,str(repo/'scripts/update_cache.py')],check=True,capture_output=True,text=True)
            new_manifest=json.loads((repo/'data/offline.json').read_text());assert new_manifest['version']!=old_manifest['version']
            await_marker=(repo/'sw.js').read_bytes()!=old_sw
            page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();window.__testreg=r;await r.update()}")
            try:page.wait_for_function("() => !!window.__testreg.waiting",timeout=12000)
            except Exception:raise AssertionError(f'Nová waiting verzia nevznikla; zmenené bajty sw.js={await_marker}')
            assert await_marker,'update_cache musí zmeniť aj bajty sw.js'
            page.evaluate("async()=>{const m=await import('./assets/pwa.js');await m.refreshOfflineStatus()}")
            page.get_by_role('link',name='Ochrana dát a inštalácia',exact=True).click()
            with page.expect_navigation(wait_until='networkidle',timeout=22000):
                page.get_by_role('button',name='Použiť pripravenú aktualizáciu',exact=True).click()
            page.locator('.brand').click()
            try:expect(page.get_by_role('heading',name='Moje DPIA v2',exact=True)).to_be_visible(timeout=5000)
            except Exception:
                print('UPDATE_DEBUG',page.evaluate("""async()=>({url:location.href,main:document.querySelector('main')?.innerText.slice(0,1600),status:document.querySelector('#offline-state')?.textContent,caches:await caches.keys(),hasNewApp:(await(await fetch('./assets/app.js')).text()).includes("head(phrase('Moje DPIA v2'),"),regState:(await navigator.serviceWorker.getRegistration())?.active?.state})"""));raise
            page.get_by_role('button',name='Otvoriť DPIA',exact=True).click();page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for();assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()=='Vlastné údaje prežijú aktualizáciu'
            foreign=page.evaluate("""async()=>{const c=await caches.open('foreign-test-cache');return await(await c.match(new URL('/outside.txt',location.href))).text()}""");assert foreign=='foreign kept'
            db_names=page.evaluate('async()=>(await indexedDB.databases()).map(x=>x.name)');assert 'foreign-test-db' in db_names
            context.set_offline(True);page.reload();page.wait_for_load_state('networkidle')
            expect(page.locator('#field-F01 textarea[data-answer="text"]')).to_have_value('Vlastné údaje prežijú aktualizáciu')
            page.locator('.brand').click()
            expect(page.get_by_role('heading',name='Moje DPIA v2',exact=True)).to_be_visible();browser.close()
            print('PASS: /repo/ v1 -> waiting v2 -> explicit activation -> changed app + retained DPIA + foreign cache/DB + offline v2')
    finally:server.shutdown();server.server_close()

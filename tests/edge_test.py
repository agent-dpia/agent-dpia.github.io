"""Storage failure recovery, readme navigation and cold-worker offline restart."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('DPIA_BASE_URL','http://127.0.0.1:8768/')
OUT=Path(os.environ.get('DPIA_TEST_OUTPUT','/tmp/dpia-pwa-tests'));OUT.mkdir(parents=True,exist_ok=True)
failed=[]
with sync_playwright() as pw:
    options={'headless':True}
    if os.environ.get('DPIA_CHROMIUM'):options['executable_path']=os.environ['DPIA_CHROMIUM']
    browser=pw.chromium.launch(**options)
    def run(name,fn):
        try:fn();print('PASS',name)
        except Exception as error:failed.append((name,str(error)));print('FAIL',name,str(error)[:250])
    def create(page,name):
        page.get_by_role('button',name='Začať novú DPIA',exact=True).click();page.get_by_label('Názov DPIA').fill(name)
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        page.get_by_role('button',name='Začať posúdenie').click()
    def readme():
        context=browser.new_context();page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle');expect(page.locator('#offline-state')).to_contain_text('Pripravené offline',timeout=30000)
        doc=context.new_page();doc.goto(BASE+'README.md');doc.wait_for_load_state('networkidle');assert '# AgentDPIA' in doc.locator('body').inner_text() and doc.locator('#navigation').count()==0,'SW nesmie nahradiť README aplikáciou';context.close()
    run('README remains an actual file',readme)
    def unavailable():
        context=browser.new_context(accept_downloads=True);context.add_init_script("window.__nativeIDB=window.indexedDB; Object.defineProperty(window,'indexedDB',{configurable:true,value:null});")
        page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle');create(page,'Dočasná nedostupnosť');expect(page.locator('#save-error')).to_be_visible()
        page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for();page.locator('#field-F01 textarea[data-answer="text"]').fill('RAM návrh pri nedostupnom úložisku')
        with page.expect_download() as downloaded:page.get_by_role('button',name='Exportovať neuložený návrh',exact=True).click()
        downloaded.value.save_as(OUT/'unavailable.json');assert json.loads((OUT/'unavailable.json').read_text())['projects'][0]['fields']['F01']['text']=='RAM návrh pri nedostupnom úložisku'
        page.evaluate("Object.defineProperty(window,'indexedDB',{configurable:true,value:window.__nativeIDB})")
        page.get_by_role('button',name='Skúsiť uložiť znova',exact=True).click();expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači');context.close()
    run('Unavailable IDB preserves draft and retry recovers',unavailable)
    def abort():
        context=browser.new_context(accept_downloads=True);page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle');create(page,'Prerušenie transakcie');expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
        page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for()
        page.evaluate("() => { window.__put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value){return this.add(value)}; }")
        page.locator('#field-F01 textarea[data-answer="text"]').fill('Zachovaný návrh po abort');expect(page.locator('#save-error')).to_be_visible();assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()=='Zachovaný návrh po abort'
        saved=page.evaluate("""async()=>{const {openStore}=await import('./assets/db.js');const s=await openStore();const records=await s.list();s.close();return records[0].fields.F01.text}""");assert saved==''
        page.evaluate('() => { IDBObjectStore.prototype.put=window.__put; }');page.get_by_role('button',name='Skúsiť uložiť znova',exact=True).click();expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači');context.close()
    run('Aborted transaction never reports success and retry recovers',abort)
    def cold():
        import tempfile,shutil
        profile=tempfile.mkdtemp(prefix='dpia-cold-')
        try:
            persistent=pw.chromium.launch_persistent_context(profile,**options)
            page=persistent.pages[0];page.goto(BASE);page.wait_for_load_state('networkidle');expect(page.locator('#offline-state')).to_contain_text('Pripravené offline',timeout=30000);persistent.close()
            persistent=pw.chromium.launch_persistent_context(profile,**options)
            persistent.set_offline(True)
            page=persistent.pages[0];page.goto(BASE);page.wait_for_load_state('networkidle');expect(page.get_by_role('button',name='Začať novú DPIA',exact=True)).to_be_visible();expect(page.locator('#offline-state')).to_contain_text('Pripravené offline',timeout=30000);persistent.close()
        finally:shutil.rmtree(profile,ignore_errors=True)
    run('Cold service worker restores required cache offline',cold)
    browser.close()
print(json.dumps({'failures':failed},ensure_ascii=False));raise SystemExit(bool(failed))

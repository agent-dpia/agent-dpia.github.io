"""Semantic schema binding recovery and keyboard skip-link regression."""
import os,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('DPIA_BASE_URL','http://127.0.0.1:8773/')
with sync_playwright() as pw:
    options={'headless':True}
    if os.environ.get('DPIA_CHROMIUM'):options['executable_path']=os.environ['DPIA_CHROMIUM']
    browser=pw.chromium.launch(**options);failures=[]
    def run(name,fn):
        try:fn();print('PASS',name)
        except Exception as e:failures.append((name,str(e)));print('FAIL',name,str(e)[:250])
    def incompatible():
        context=browser.new_context(accept_downloads=True);page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle')
        original=page.evaluate("""async()=>{const {createProject}=await import('./assets/model.js'),{openStore}=await import('./assets/db.js');const schema=await(await fetch('./data/schema.json')).json();const p=createProject(schema,'Nekompatibilná pôvodná kópia');p.fields.F01.choices=[schema.fields[0].options[0].id];p.fields.F01.text='Pôvodný text ostane bez reinterpretácie';delete p.binding;const db=await openStore();await db.insertMany([p]);const saved=await db.get(p.id);db.close();return saved}""")
        page.reload();page.wait_for_load_state('networkidle');expect(page.locator('#incompatible-projects')).to_be_visible();assert page.get_by_role('button',name='Otvoriť DPIA',exact=True).count()==0
        with page.expect_download() as downloaded:page.get_by_role('button',name='Exportovať pôvodné dáta bez reinterpretácie',exact=True).click()
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'recovery.json';downloaded.value.save_as(path);recovered=json.loads(path.read_text());assert recovered['rawProjects']==[original]
        remains=page.evaluate("""async()=>{const {openStore}=await import('./assets/db.js');const db=await openStore();const records=await db.list();db.close();return records}""");assert remains==[original]
        context.close()
    run('incompatible original remains untouched and raw exportable',incompatible)
    def skip():
        context=browser.new_context();page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle');page.get_by_role('button',name='Začať novú DPIA',exact=True).click();page.get_by_label('Názov DPIA').fill('Klávesnicový priechod')
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        page.get_by_role('button',name='Začať posúdenie').click();page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/1.1.a/F13"]').evaluate('(a)=>a.click()');expect(page.locator('#field-F13')).to_be_visible();before=page.url
        page.locator('.skip-link').focus();page.locator('.skip-link').press('Enter');assert page.url==before;expect(page.locator('#field-F13')).to_be_visible();assert page.evaluate('document.activeElement.id')=='content';context.close()
    run('keyboard skip link keeps F13 and focuses main',skip)
    def stale_reload():
        context=browser.new_context();page=context.new_page();page.goto(BASE);page.wait_for_load_state('networkidle');page.get_by_role('button',name='Začať novú DPIA',exact=True).click();page.get_by_label('Názov DPIA').fill('Kontrola načítania inej verzie')
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        page.get_by_role('button',name='Začať posúdenie').click();expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
        page.evaluate("""async()=>{const {openStore}=await import('./assets/db.js');const db=await openStore();const p=(await db.list())[0];p.binding.sourceId='zmenený podklad';p.fields.F01.text='Iná nezlučiteľná verzia';await db.save(p,p.revision);db.close()}""")
        page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for();page.locator('#field-F01 textarea[data-answer="text"]').fill('Miestny zachovaný návrh');expect(page.locator('#save-error')).to_be_visible()
        page.get_by_role('button',name='Načítať uloženú kópiu',exact=True).click();page.get_by_role('dialog').get_by_role('button',name='Načítať uloženú kópiu',exact=True).click();expect(page.locator('#notice')).to_contain_text('inej verzii schémy');assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()=='Miestny zachovaný návrh';context.close()
    run('reload after conflict also refuses incompatible binding',stale_reload)
    browser.close();print(failures);raise SystemExit(bool(failures))

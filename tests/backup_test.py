"""Q01/Q02: true recoverable bytes, batches, oversized data rescue and named dialog."""
import json,os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('DPIA_BASE_URL','http://127.0.0.1:8777/')
OUT=Path(os.environ.get('DPIA_TEST_OUTPUT','/tmp/dpia-pwa-tests'))/'backup-budget';OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    options={'headless':True}
    if os.environ.get('DPIA_CHROMIUM'):options['executable_path']=os.environ['DPIA_CHROMIUM']
    browser=pw.chromium.launch(**options);failures=[]
    def run(name,fn):
        try:fn();print('PASS',name)
        except Exception as e:failures.append((name,str(e)));print('FAIL',name,str(e)[:350])
    def page_for():
        context=browser.new_context(accept_downloads=True);page=context.new_page();page.set_default_timeout(12000);page.goto(BASE);page.wait_for_load_state('networkidle');return context,page
    def seed(page,targets):
        return page.evaluate("""async targets=>{const core=await import('./assets/model.js'),{openStore}=await import('./assets/db.js'),{projectAtBudget}=await import('./tests/budget-fixture.mjs');const schema=await(await fetch('./data/schema.json')).json();const projects=targets.map((target,i)=>projectAtBudget(core,schema,target,{name:'Hranica '+(i+1)}));const store=await openStore();await store.insertMany(projects);const result=(await store.list()).map(p=>({id:p.id,name:p.name,revision:p.revision}));store.close();return result}""",targets)
    def valid_download(page,path):
        text=path.read_text();assert path.stat().st_size<=20*1024*1024
        assert json.loads(text)['appVersion']==release
        return page.evaluate("""async text=>{const core=await import('./assets/model.js');const schema=await(await fetch('./data/schema.json')).json();return core.validateBackup(text,schema).projects.map(p=>p.id)}""",text)
    release=json.loads((Path(__file__).resolve().parents[1]/'package.json').read_text())['version']
    def version_check(lang):
        context=browser.new_context(accept_downloads=True)
        page=context.new_page()
        try:
            page.goto(BASE+'?lang='+lang)
            def tr(sk,en):return sk if lang=='sk' else en
            assert release=='0.3.4-beta'
            expect(page.locator('.footline > span').first).to_have_text('AgentDPIA 0.3.4 beta')
            def click(sk,en):
                page.get_by_role('button',name=tr(sk,en),exact=False).first.click()
            def upload(data):
                page.locator('#import-file').set_input_files({
                    'name':'example.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
            data=page.evaluate("""async()=>{
                const core=await import('./assets/model.js');
                const schema=await (await fetch('./data/schema.json')).json();
                return JSON.parse(core.serializeBackup([core.createProject(schema,'Gate')],schema));
            }""")
            assert data['appVersion']==release
            click('Obnoviť zo zálohy','Restore from backup')
            future=dict(data,appVersion='0.3.4')
            upload(dict(future,futureSetting=True))
            warning=page.locator('.import-error')
            expect(warning).to_contain_text(tr('aktualizujte AgentDPIA','update AgentDPIA'))
            upload(dict(future,projects=[None]))
            expect(warning).to_contain_text(tr('Neplatná záloha','Invalid backup'))
            expect(warning).not_to_contain_text(tr('aktualizujte AgentDPIA','update AgentDPIA'))
            expect(page.locator('.project-card')).to_have_count(0)
            upload(future)
            expect(page.locator('dialog[open]').last).to_contain_text('AgentDPIA 0.3.4')
            expect(page.locator('dialog[open]').last).not_to_contain_text('beta')
            click('Potvrdiť import','Confirm import')
            expect(page.locator('.project-card')).to_have_count(1)
            with page.expect_download() as job:
                click('Zálohovať všetky DPIA','Back up all DPIAs')
            saved=json.loads(job.value.path().read_bytes())
            assert saved['appVersion']==release and len(saved['projects'])==1
            click('Obnoviť zo zálohy','Restore from backup')
            upload(saved)
            prompt=page.locator('dialog[open]').last
            expect(prompt).to_contain_text(tr('Vytvorené v AgentDPIA 0.3.4 beta','Created in AgentDPIA 0.3.4 beta'))
            expect(prompt).not_to_contain_text(release)
            click('Potvrdiť import','Confirm import')
            expect(page.locator('.project-card')).to_have_count(2)
            del saved['appVersion']
            click('Obnoviť zo zálohy','Restore from backup')
            upload(saved)
            expect(page.locator('dialog[open]').last).to_contain_text('Gate')
            expect(page.locator('dialog[open]').last).not_to_contain_text('undefined')
            click('Potvrdiť import','Confirm import')
            expect(page.locator('.project-card')).to_have_count(3)
        finally:
            context.close()
    for locale in ['sk','en']:
        run(locale+' beta footer, backup stamp, import label, future writer, update prompt and invalid input',lambda:version_check(locale))
    def dialog_name():
        context,page=page_for();page.get_by_role('button',name='Začať novú DPIA',exact=True).click();expect(page.get_by_role('dialog',name='Nové posúdenie',exact=True)).to_be_visible();page.keyboard.press('Escape');expect(page.get_by_role('dialog')).to_have_count(0);context.close()
    run('dialog has programmatic purpose and Escape still works',dialog_name)
    def guarded_store():
        context,page=page_for()
        result=page.evaluate("""async()=>{const core=await import('./assets/model.js'),{openStore}=await import('./assets/db.js'),{projectAtBudget}=await import('./tests/budget-fixture.mjs');const schema=await(await fetch('./data/schema.json')).json();const db=await openStore('budget-guard-'+crypto.randomUUID(),schema);const big=projectAtBudget(core,schema,core.MAX_BACKUP_BYTES+1);let save=false,batch=false;try{await db.save(big,0)}catch(e){save=e.name==='ProjectBudgetError'}try{await db.insertMany([core.createProject(schema,'Platný riadok pred chybou'),big])}catch(e){batch=e.name==='ProjectBudgetError'}const count=(await db.list()).length;db.close();return {save,batch,count}}""");assert result=={'save':True,'batch':True,'count':0};context.close()
    run('schema-bound storage rejects oversize after metadata and rolls back batch',guarded_store)
    def old_oversize():
        context,page=page_for();original=seed(page,[20*1024*1024+1]);page.reload();page.wait_for_load_state('networkidle');expect(page.locator('#incompatible-projects')).to_be_visible();assert page.get_by_role('button',name='Otvoriť DPIA',exact=True).count()==0
        with page.expect_download() as downloaded:page.get_by_role('button',name='Exportovať pôvodné dáta bez reinterpretácie',exact=True).click()
        path=OUT/'old-oversize-recovery.json';downloaded.value.save_as(path);raw=json.loads(path.read_text());assert raw['format']=='agentdpia-recovery';assert raw['rawProjects'][0]['id']==original[0]['id']
        assert raw['appVersion']==release and raw['version']==1
        same=page.evaluate("""async raw=>{const {openStore}=await import('./assets/db.js');const db=await openStore();const records=await db.list();db.close();return JSON.stringify(records)===JSON.stringify(raw.rawProjects)}""",raw);assert same;context.close()
    run('old oversized IDB record stays untouched and raw exportable',old_oversize)
    def ram_rescue():
        context,page=page_for();seed(page,[20*1024*1024-4]);page.reload();page.wait_for_load_state('networkidle');page.get_by_role('button',name='Otvoriť DPIA',exact=True).click();page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for();page.locator('#field-F01 textarea[data-answer="text"]').fill('NADLIMIT');expect(page.locator('#save-error')).to_contain_text('rozpočet')
        page.get_by_role('button',name='Uložiť návrh ako novú kópiu',exact=True).click();expect(page.locator('#notice')).to_contain_text('rozpočet');assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()=='NADLIMIT'
        state=page.evaluate("""async()=>{const {openStore}=await import('./assets/db.js');const db=await openStore();const records=await db.list();db.close();return {count:records.length,text:records[0].fields.F01.text}}""");assert state=={'count':1,'text':''}
        page.get_by_role('button',name='Exportovať neuložený návrh',exact=True).click();expect(page.get_by_role('dialog',name='Surová obnova nadlimitného návrhu',exact=True)).to_be_visible()
        with page.expect_download() as downloaded:page.get_by_role('button',name='Stiahnuť raw recovery JSON',exact=True).click()
        path=OUT/'ram-oversize-recovery.json';downloaded.value.save_as(path);raw=json.loads(path.read_text());assert raw['format']=='agentdpia-recovery';assert raw['rawProjects'][0]['fields']['F01']['text']=='NADLIMIT';context.close()
        assert raw['appVersion']==release and raw['version']==1
    run('oversized RAM survives and rescueCopy cannot bypass budget',ram_rescue)
    def batches():
        context,page=page_for();original=seed(page,[8*1024*1024]*3);page.reload();page.wait_for_load_state('networkidle');page.get_by_role('button',name='Otvoriť DPIA',exact=True).first.click();page.get_by_role('link',name='Dokument',exact=True).click();downloads=[];page.on('download',lambda d:downloads.append(d));page.get_by_role('button',name='Zálohovať všetky DPIA',exact=True).click();expect(page.get_by_role('dialog',name='Stiahnutie zálohy po častiach',exact=True)).to_be_visible();assert not downloads
        ids=[]
        for i in [1,2]:
            with page.expect_download() as downloaded:page.get_by_role('button',name=f'Stiahnuť časť {i} z 2',exact=True).click()
            path=OUT/f'part-{i}.json';downloaded.value.save_as(path);ids.extend(valid_download(page,path))
        assert sorted(ids)==sorted(p['id'] for p in original);context.close()
    run('all-project backup requires separate conscious valid downloads',batches)
    def valid_ram():
        context,page=page_for();page.get_by_role('button',name='Začať novú DPIA',exact=True).click();page.get_by_label('Názov DPIA').fill('Platný RAM návrh')
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        page.get_by_role('button',name='Začať posúdenie').click();expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači');page.get_by_role('link',name='Odborný prehľad',exact=True).click();page.locator('a[href="#fields/0.1/F01"]').evaluate('(a)=>a.click()');page.locator('#field-F01').wait_for()
        page.evaluate("() => {window.__nativePut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value){return this.add(value)}}")
        page.locator('#field-F01 textarea[data-answer="text"]').fill('Platný obsah pri chybe úložiska');expect(page.locator('#save-error')).to_be_visible()
        with page.expect_download() as downloaded:page.get_by_role('button',name='Exportovať neuložený návrh',exact=True).click()
        path=OUT/'valid-ram-standard.json';downloaded.value.save_as(path);assert json.loads(path.read_text())['format']=='agentdpia-app';valid_download(page,path);context.close()
    run('ordinary IDB failure still exports standard restorable draft',valid_ram)
    browser.close();print(failures);raise SystemExit(bool(failures))

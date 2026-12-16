"""Real browser IndexedDB / Markdown security tests. Run with a local static server."""
import os
from playwright.sync_api import sync_playwright
BASE=os.environ.get('DPIA_BASE_URL','http://127.0.0.1:8765/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("DPIA_CHROMIUM"))
    page=browser.new_page()
    page.goto(BASE);page.wait_for_load_state('networkidle')
    present=page.evaluate("""async()=>{try{return typeof (await import('./assets/db.js')).openStore==='function'}catch(e){return e.message}}""")
    assert present is True, 'Modul IndexedDB úložiska nie je dostupný.'
    result=page.evaluate("""async()=>{
      const {openStore}=await import('./assets/db.js');const {createProject}=await import('./assets/model.js');const schema=await(await fetch('./data/schema.json')).json();
      const name='dpia-test-'+crypto.randomUUID(), a=await openStore(name),b=await openStore(name);
      let p=createProject(schema,'Test transakcií'); p.fields.F01.text='Pôvodné'; p=await a.save(p,0);
      const loaded=await b.get(p.id);if(loaded.fields.F01.text!=='Pôvodné'||loaded.revision!==1)throw Error('Persistence');
      const left=structuredClone(p),right=structuredClone(p);left.fields.F01.text='Ľavá karta';right.fields.F01.text='Pravá karta';
      const results=await Promise.allSettled([a.save(left,1),b.save(right,1)]);
      if(results.filter(r=>r.status==='fulfilled').length!==1||results.find(r=>r.status==='rejected').reason.name!=='ConflictError')throw Error('CAS lost update');
      const winner=await a.get(p.id);if(winner.revision!==2)throw Error('Revision');
      let conflict=false;try{await a.delete(p.id,1)}catch(e){conflict=e.name==='ConflictError'}if(!conflict||!(await a.get(p.id)))throw Error('Delete CAS');
      const fresh=createProject(schema,'Nový záznam');let aborted=false;try{await a.insertMany([fresh,p])}catch{aborted=true}
      if(!aborted||await a.get(fresh.id))throw Error('Non atomic import');
      a.close();b.close();await new Promise(r=>{const q=indexedDB.deleteDatabase(name);q.onsuccess=r});
      const {renderMarkdown}=await import('./assets/markdown.js');const host=document.createElement('div');host.innerHTML=renderMarkdown('<script>window.__xss=1</script><img src=x onerror="window.__xss=2">\\n\\n[x](javascript:alert(1)) ![image](https://bad.invalid/pixel)');document.body.append(host);
      if(window.__xss||host.querySelector('script,img,[onerror]')||[...host.querySelectorAll('a')].some(a=>a.protocol==='javascript:'))throw Error('Unsafe Markdown');
      return {persistence:true,cas:true,deleteCAS:true,atomicRollback:true,markdownSafe:true};
    }""")
    print(result)
    browser.close()

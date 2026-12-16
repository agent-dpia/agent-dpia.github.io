"""User journeys in real headless Chromium. BASE may be a GitHub Pages-style /repo/ URL."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('DPIA_BASE_URL','http://127.0.0.1:8768/')
OUT=Path(os.environ.get('DPIA_TEST_OUTPUT','/tmp/dpia-pwa-tests'));OUT.mkdir(parents=True,exist_ok=True)
SECRET='SUKROMNY_RETAZEC_7d2ab1'
with sync_playwright() as pw:
    options={'headless':True}
    if os.environ.get('DPIA_CHROMIUM'):options['executable_path']=os.environ['DPIA_CHROMIUM']
    browser=pw.chromium.launch(**options)
    context=browser.new_context(accept_downloads=True)
    page=context.new_page(); requests=[];errors=[]
    context.on('request',lambda r:requests.append({'method':r.method,'url':r.url,'body':r.post_data}))
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE);page.wait_for_load_state('networkidle')
    assert page.get_by_role('heading',name='Moje DPIA',exact=True).count()==1,'Zoznam DPIA sa nenačítal.'
    page.get_by_role('button',name='Vytvoriť DPIA',exact=True).click()
    page.get_by_label('Názov DPIA').fill('Overovacia DPIA '+SECRET)
    page.get_by_role('button',name='Vytvoriť prázdnu DPIA').click()
    page.get_by_role('link',name='Začať otázkami F01–F57').click()
    page.get_by_label('Sekcia DPIA').select_option('0.1')
    assert page.locator('#field-F01 input[type=checkbox]:checked').count()==0
    assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()==''
    checks=page.locator('#field-F01 input[type=checkbox]');checks.nth(0).check();checks.nth(1).check()
    answer=page.locator('#field-F01 textarea[data-answer="text"]');answer.fill(SECRET+' <img src=https://bad.invalid/x onerror=alert(1)> ![x](https://bad.invalid/y)')
    checks.nth(0).uncheck();assert SECRET in answer.input_value();checks.nth(0).check()
    page.locator('#field-F01 select[data-answer="status"]').select_option('na')
    page.get_by_role('link',name='Kontrola podkladov',exact=True).click()
    expect(page.locator('.issue-list li').filter(has_text='F01: N/A nemá skutkové a právne odôvodnenie.')).to_be_visible()
    page.get_by_role('link',name='Otázky F01–F57',exact=True).click();page.get_by_label('Sekcia DPIA').select_option('0.1')
    page.locator('#field-F01 textarea[data-answer="reason"]').fill('Skutkový a právny dôvod na overenie')
    expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
    page.reload();page.wait_for_load_state('networkidle');page.get_by_role('button',name='Otvoriť DPIA').first.click()
    page.get_by_role('link',name='Otázky F01–F57',exact=True).click();page.get_by_label('Sekcia DPIA').select_option('0.1')
    assert page.locator('#field-F01 input:checked').count()==2;assert SECRET in page.locator('#field-F01 textarea[data-answer="text"]').input_value()
    page.screenshot(path=str(OUT/'desktop-editor.png'),full_page=True)
    page.get_by_role('link',name='Export a zálohy',exact=True).click()
    with page.expect_download() as downloaded:page.get_by_role('button',name='Zálohovať túto DPIA (JSON)',exact=True).click()
    backup=downloaded.value;backup.save_as(OUT/'roundtrip.json');data=json.loads((OUT/'roundtrip.json').read_text());assert len(data['projects'])==1
    with page.expect_download() as downloaded:page.get_by_role('button',name='Exportovať Markdown',exact=True).click()
    downloaded.value.save_as(OUT/'filled.md');md=(OUT/'filled.md').read_text();assert SECRET.replace('_',r'\_') in md and 'F57' in md and 'REF' in md
    page.get_by_role('button',name='Zobraziť tlačový dokument',exact=True).click();expect(page.locator('#print-document')).to_be_visible();assert page.locator('#print-document img').count()==0
    assert not any('bad.invalid' in r['url'] for r in requests)
    page.get_by_role('link',name='Moje DPIA',exact=True).click()
    page.locator('#import-file').set_input_files(str(OUT/'roundtrip.json'))
    page.get_by_role('button',name='Importovať 1 kópií',exact=True).click()
    expect(page.locator('.project-card')).to_have_count(2)
    bad=json.loads((OUT/'roundtrip.json').read_text());bad['projects'][0]['fields']['F01']['choices']=['BAD'];(OUT/'invalid.json').write_text(json.dumps(bad))
    page.locator('#import-file').set_input_files(str(OUT/'invalid.json'));expect(page.locator('#notice')).to_contain_text('Neplatná záloha');assert page.locator('.project-card').count()==2
    page.get_by_role('button',name='Otvoriť DPIA').first.click()
    page.get_by_role('link',name='Podmienky a rozhodnutie',exact=True).click();expect(page.get_by_text('Aplikácia neudeľuje povolenie štartu ani potvrdenie súladu.',exact=True)).to_be_visible()
    # Two independent tabs open the same persisted revision; stale draft must remain exportable.
    page.get_by_role('link',name='Otázky F01–F57',exact=True).click();page.get_by_label('Sekcia DPIA').select_option('0.1')
    second=context.new_page();second.goto(BASE);second.wait_for_load_state('networkidle');second.get_by_role('button',name='Otvoriť DPIA').first.click();second.get_by_role('link',name='Otázky F01–F57',exact=True).click();second.get_by_label('Sekcia DPIA').select_option('0.1')
    page.locator('#field-F01 textarea[data-answer="text"]').fill('Prvá karta');expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
    second.locator('#field-F01 textarea[data-answer="text"]').fill('Neuložený návrh druhej karty');expect(second.locator('#save-error')).to_contain_text('iná karta')
    assert second.locator('#field-F01 textarea[data-answer="text"]').input_value()=='Neuložený návrh druhej karty'
    with second.expect_download() as downloaded:second.get_by_role('button',name='Exportovať neuložený návrh',exact=True).click()
    downloaded.value.save_as(OUT/'conflict.json');assert 'Neuložený návrh druhej karty' in (OUT/'conflict.json').read_text()
    second.close()
    # Offline readiness means the whole mandatory working set exists, then a real reload works.
    expect(page.locator('#offline-state')).to_contain_text('Pripravené offline',timeout=30000)
    context.set_offline(True);page.reload();page.wait_for_load_state('networkidle');expect(page.get_by_role('heading',name='Moje DPIA',exact=True)).to_be_visible();page.get_by_role('button',name='Otvoriť DPIA').first.click();page.get_by_role('link',name='Otázky F01–F57',exact=True).click();page.get_by_label('Sekcia DPIA').select_option('0.1');assert page.locator('#field-F01 textarea[data-answer="text"]').input_value()=='Prvá karta'
    context.set_offline(False)
    mobile=context.new_page();mobile.set_viewport_size({'width':375,'height':812});mobile.goto(BASE);mobile.wait_for_load_state('networkidle');assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth')
    mobile.get_by_role('button',name='Otvoriť menu',exact=True).click();expect(mobile.locator('#sidebar')).to_be_visible();mobile.get_by_role('link',name='Moje DPIA',exact=True).click();mobile.get_by_role('button',name='Otvoriť DPIA').first.click();mobile.get_by_role('button',name='Otvoriť menu',exact=True).click();mobile.get_by_role('link',name='Otázky F01–F57',exact=True).click();mobile.get_by_label('Sekcia DPIA').select_option('0.1');assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth');mobile.screenshot(path=str(OUT/'mobile-editor.png'),full_page=True)
    assert all(SECRET not in r['url'] and SECRET not in (r['body'] or '') for r in requests)
    assert all(r['method']=='GET' for r in requests), requests
    assert all(r['url'].startswith(BASE) for r in requests),requests
    assert not errors,errors
    (OUT/'request-log.json').write_text(json.dumps(requests,indent=2));(OUT/'result.json').write_text(json.dumps({'browser':'Chromium local headless','base':BASE,'passed':True,'requests':len(requests)},indent=2))
    browser.close();print('PASS: empty / choices+text / N-A / save+reload / export-import / invalid import / print-XSS / CAS conflict / offline / 375px / static GET only')

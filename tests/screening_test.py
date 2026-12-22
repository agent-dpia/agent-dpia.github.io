"""Walk through a fictional case as a DPO. Use the visible controls, including when information is missing."""
import json
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(7000)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    context.on('request', lambda req: requests.append((req.method,req.url)))
    base = os.environ['DPIA_BASE_URL']
    page.goto(base)
    element = page.locator
    paper = element('#print-document')

    def click(text):
        page.get_by_role('button', name=text, exact=True).click()

    def link(text):
        page.get_by_role('link', name=text, exact=True).click()

    def layout(label):
        for width in (320,390,780,1280):
            page.set_viewport_size({'width':width,'height':850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (label,width)
            if os.environ.get('DPIA_SCREEN_PREVIEW') and width in (390,1280):
                page.screenshot(path=os.path.join(os.environ['DPIA_SCREEN_PREVIEW'],label+str(width)+'.png'))

    def fill(key,value):
        element('#screen-'+key).fill(value)

    def answer(name,code,why):
        block=element('[data-question="'+name+'"]')
        block.get_by_role('radio', name={'yes':'Áno','no':'Nie','open':'Preverujeme'}[code],exact=True).check()
        block.get_by_label('Prečo?',exact=True).fill(why)

    def country(i,city):
        click('Pridať štát alebo úrad')
        prefix='#country-'+str(i)+'-'
        for key,value in [('country',city),('authority','Fiktívny úrad '+city),('scope','Každá prevádzka'),
                          ('source','Fiktívne zoznamy '+city),('date','2026-09-10'),('reason','Skúšobný podklad '+city)]:
            element(prefix+key).fill(value)
        element(prefix+'required').select_option('open' if i else 'yes')
        element(prefix+'excluded').select_option('absent')

    def save(name):
        with page.expect_download() as job:
            click(name)
        return job.value.path().read_bytes()

    expect(element('#offline-state')).to_contain_text('Pripravené offline',timeout=20000)
    layout('home')
    click('Potrebujem DPIA?')
    page.get_by_label('Názov screeningu').fill('EnerGo ukážka')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať screening')
    expect(element('#screen-controller')).to_have_value('')
    fill('controller','EnerGo zákaznícky tím')
    fill('operation','Spracovanie žiadostí o splátky pre domácnosti. Podklady od IT ešte čakajú.')
    fill('sector','Dodávka energie')
    layout('context')
    click('Pokračovať')
    expect(element('.screen-item')).to_have_count(9)
    expect(element('.screen-item input:checked')).to_have_count(0)
    answers = [
        ('scoring','no','Systém neprideľuje skóre.'),
        ('decision','yes','Pribudne zmluvný záväzok.'),
        ('monitoring','no','Bez sledovania osôb.'),
        ('sensitive','yes','Správy môžu obsahovať finančné údaje.'),
        ('scale','yes','Týka sa všetkých našich pobočiek.'),
        ('matching','no','Iba podklady k žiadosti.'),
        ('vulnerable','yes','Ľudia vo finančnej tiesni.'),
        ('innovation','yes','Zavedenie automatizácie.'),
        ('access','no','Vybavenie aj na pobočke.')]
    for key,code,reason in answers:
        answer('criteria-'+key,code,reason)
    layout('criteria')
    click('Pokračovať')
    expect(element('[data-question=legal-prior]')).not_to_be_visible()
    expect(element('[data-offer-case=c]')).to_be_visible()
    element('[data-manual-cases]').click()
    answer('legal-law','yes','Predbežne skúšame zákonnú úpravu.')
    expect(element('[data-question=legal-prior]')).to_be_visible()
    answer('legal-prior','open','Čakám na overenie právnikom.')
    answer('legal-law','no','Operácia vychádza zo zmluvy.')
    click('Vymazať nadväzujúce odpovede k výnimke')
    click('Zrušiť')
    expect(element('#legal-prior-reason')).to_have_value('Čakám na overenie právnikom.')
    click('Vymazať nadväzujúce odpovede k výnimke')
    click('Vymazať odpovede')
    expect(element('[data-question=legal-prior]')).not_to_be_visible()
    for key,code,reason in [('high','yes','Dopad na záväzky domácností.'),('a','no','Bez hodnotenia osoby.'),
                            ('b','no','Nejde o rozsiahle spracúvanie údajov o zdraví.'),
                            ('c','no','Bez kamier.'),('previous','no','Prvé posúdenie.')]:
        answer('legal-'+key,code,reason)
    layout('law')
    click('Pokračovať')
    country(0,'Slovensko')
    country(1,'Rakúsko')
    layout('countries')
    click('Pokračovať')
    expect(element('#screen-outcome')).to_have_value('')
    element('#screen-outcome').select_option('required')
    for key,value in [('author','Právne oddelenie'),('date','2026-09-11'),('dpo','Odporúčam vykonať DPIA.'),
                      ('owner','Vedenie'),('review','Pri novom nástroji'),('reason','Dôsledky pre domácnosti a zmena záväzku.')]:
        fill(key,value)
    layout('outcome')
    click('Zobraziť výsledok')
    expect(paper).to_contain_text('Rozpracované')
    expect(paper).to_contain_text('Rakúsko')
    expect(paper).not_to_contain_text('Čakám na overenie právnikom.')
    expect(paper).to_contain_text('WP248')
    assert paper.locator('a[href^="#library/"]').count() >= 3
    layout('result')
    backup = save('Záloha JSON')
    obj=json.loads(backup)
    assert obj['version'] == 7 and obj['projects'][0]['screenOnly'] is True
    assert len(obj['projects'][0]['screening']['countries'])==2
    context.set_offline(True)
    page.reload()
    click('Otvoriť screening')
    expect(paper).to_contain_text('Rakúsko')
    link('Upraviť odpovede')
    expect(element('#country-1-required')).to_have_value('open')
    element('#country-1-required').select_option('no')
    click('Pozrieť výsledok')
    expect(paper).to_contain_text('Podklady sa zmenili')
    link('Upraviť záver')
    expect(element('#screen-outcome')).to_have_value('required')
    click('Potvrdiť po kontrole')
    click('Zobraziť výsledok')
    expect(paper).to_contain_text('Záznam je vyplnený')
    assert len(page.pdf(format='A4')) > 10000
    md=save('Stiahnuť Markdown').decode()
    assert 'Rakúsko' in md and 'WP248' in md and 'Posúdenie potreby DPIA' in md and 'Rozpracované' not in md
    click('Pokračovať do úplnej DPIA')
    click('Zrušiť')
    expect(paper).to_be_visible()
    click('Pokračovať do úplnej DPIA')
    click('Pokračovať do DPIA')
    page.locator('#simple-full').click()
    expect(element('#purpose-result')).to_be_visible()
    expect(element('#purpose-result')).to_have_value('')
    element('summary').filter(has_text='Opis operácie zo screeningu').click()
    click('Prevziať opis')
    expect(element('.answer-form textarea[data-answer=text]')).to_have_value(obj['projects'][0]['screening']['operation'])
    link('Všetky témy')
    page.get_by_label('Hľadať v témach').fill('F09')
    element('.topics a[href="#guide/F09"]').click()
    expect(element('.paper')).to_contain_text('EnerGo zákaznícky tím')
    element('a[href="#worksheets/k02/F09"]').click()
    expect(element('.editor')).to_contain_text('Fiktívne zoznamy Rakúsko')
    expect(element('.editor')).to_contain_text('Pribudne zmluvný záväzok.')
    expect(element('.editor .compact-row select')).to_have_value('answered')
    link('Upraviť screening')
    element('.screen-nav a[href="#screening/4"]').click()
    element('#country-1-required').select_option('open')
    link('Späť k DPIA')
    expect(element('.paper')).to_contain_text('zoznamy ešte preverujeme')
    element('a[href="#worksheets/k02/F09"]').click()
    expect(element('.editor .compact-row select')).to_have_value('working')
    link('Upraviť screening')
    element('#country-1-required').select_option('no')
    link('Späť k DPIA')
    expect(element('.paper')).not_to_contain_text('zoznamy ešte preverujeme')
    link('Dokument')
    expect(paper).to_contain_text('Dôsledky pre domácnosti')
    link('Auditná príloha')
    expect(paper).to_contain_text('Pribudne zmluvný záväzok.')
    converted=json.loads(save('Záloha JSON'))['projects'][0]
    assert converted['id']==obj['projects'][0]['id'] and 'screenOnly' not in converted
    assert converted['screening']['countries'][1]['required']=='no'
    element('.brand').click()
    page.get_by_role('button',name='Obnoviť zo zálohy').click()
    element('#import-file').set_input_files({'name':'test.json','mimeType':'application/json','buffer':backup})
    click('Potvrdiť import')
    expect(element('.project-card')).to_have_count(2)
    click('Otvoriť screening')
    expect(paper).to_contain_text('Rozpracované')
    assert not errors,errors
    assert all(verb=='GET' and url.startswith(base) and 'EnerGo' not in url for verb,url in requests),requests[-3:]
    print('PASS standalone screening, reasons, law branch, two countries, partial and completed export, local restart, same record in DPIA, K02 and audit, import')
    browser.close()

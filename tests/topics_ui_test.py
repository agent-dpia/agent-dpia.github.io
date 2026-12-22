"""Six-topic workflow. Real controls, fresh local browser data and an offline reload."""
import json
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect

base=os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost','::1','127.0.0.1')

def journey(browser,lang):
    c=browser.new_context(viewport={'width':1260,'height':920},accept_downloads=True)
    p=c.new_page()
    p.set_default_timeout(10000)
    bad=[]
    p.on('pageerror',lambda e:bad.append(str(e)))
    c.on('request',lambda r:bad.append(r.url) if not r.url.startswith(base) or r.method!='GET' else None)
    L=p.locator
    say=lambda sk,en:en if lang=='en' else sk
    def button(sk,en):return p.get_by_role('button',name=say(sk,en),exact=True).first
    def step(n):
        L('#simple-pick').click()
        expect(L('.topic-section')).to_have_count(6)
        L('.simple-row[href="#simple/'+str(n)+'"]').click()
        expect(L('.topic-jump')).to_have_count(6)
    try:
        p.goto(base+'?lang='+lang,wait_until='domcontentloaded')
        expect(L('#offline-state')).to_contain_text(say('Pripravené offline','Ready offline'),timeout=65000)
        p.wait_for_function('()=>!!navigator.serviceWorker.controller')
        c.set_offline(True)
        p.reload()
        expect(L('.screen-intro')).to_contain_text(say('šesť tém','six topics'))
        button('Začať novú DPIA','Start a new DPIA').click()
        p.get_by_label(say('Názov DPIA','DPIA name'),exact=True).fill('Pilot 42')
        p.locator('dialog input[name=scope-ai][value=yes]').check()
        p.locator('dialog input[name=scope-capabilities][value=read]').check()
        p.locator('dialog input[name=scope-capabilities][value=act]').check()
        p.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Začať posúdenie','Start assessment').click()
        expect(L('.topic-jump[aria-current]')).to_contain_text(say('Účel','Purpose'))
        L('#simple-next').click()
        expect(L('.simple-error').first).to_be_visible()
        L('#simple-text').fill(say('Podľa čísla objednávky ukážeme kupujúcemu termín dodania.',
            'Show the buyer the expected delivery date using their order number.'))
        button('Potvrdiť a pokračovať','Confirm and continue').click()
        expect(L('.topic-part[aria-current]')).to_contain_text(say('Priebeh úlohy','A typical task'))
        L('#simple-text').fill('Case 42')
        L('#simple-skip').click()
        expect(L('.topic-jump[aria-current]')).to_contain_text(say('Ľudia','People'))
        step(4)
        L('[data-supplier-add]').click()
        expect(L('[data-supplier-answer=region]')).to_have_value('')
        L('[data-supplier-input=name]').fill('Service 42')
        L('[data-supplier-input=scope]').fill('Pilot A')
        L('[data-supplier-answer=region]').select_option('eea')
        L('[data-supplier-answer=training]').select_option('no')
        L('#simple-skip').click()
        expect(L('[data-supplier-hint=F20]')).to_contain_text('Service 42')
        L('#simple-skip').click()
        expect(L('.screen-panel')).to_be_visible()
        step(14)
        expect(L('.admin-sheet .simple-extra')).to_have_count(5)
        L('#simple-text').fill('Pilot 42, v0.9')
        expect(L('[data-offer=revision]')).to_be_visible()
        expect(L('[data-shared=revision]')).to_have_value('')
        L('[data-offer=revision]').click()
        L('[data-offer=date]').click()
        L('[data-offer=method]').click()
        L('#simple-F08').fill('Manual QA procedure 42')
        L('[data-field=F08] .topic-next-detail').click()
        expect(L('.simple-extra[open][data-field=F12]')).to_be_visible()
        step(16)
        L('.condition-overview > summary').click()
        expect(L('[data-condition]')).to_have_count(6)
        row=L('[data-condition=G03]')
        row.locator(':scope > summary').click()
        row.locator('[data-condition-key=result]').select_option('blocked')
        row.locator('[data-condition-key=reason]').fill('QA-42')
        expect(L('.condition-alert')).to_be_visible()
        for width in [320,390,780,1024,1260]:
            p.set_viewport_size({'width':width,'height':900})
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        L('#navigation a[href="#document"]').click()
        with p.expect_download() as job:button('Záloha JSON','JSON backup').click()
        project,=json.loads(job.value.path().read_text(encoding='utf-8-sig'))['projects']
        assert len(project['fields'])==57
        assert project['fields']['F14']['status']=='answered'
        assert project['fields']['F19']['status']=='working'
        assert project['fields']['F08']['status']=='answered'
        assert project['fields']['F06']['status']!='answered'
        assert not project['decision']['state']
        assert project['gates']['G03']['result']=='blocked'
        assert not project['gates']['G04']['result']
        assert not project['guide']['suppliers'][0]['facts']['support']['answer']
        assert not bad,bad
        print('PASS',lang,'six topics, explicit confirmations, source record, separate scope and launch checks')
    finally:
        c.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,executable_path=os.environ.get('DPIA_CHROMIUM'))
    for lang in ['sk','en']:journey(b,lang)
    b.close()

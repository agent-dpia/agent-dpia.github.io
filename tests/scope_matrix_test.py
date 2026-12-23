"""Twelve processing profiles, in each language, from screening to draft and backup."""
from pathlib import Path
import json
import os
import re
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost','::1','127.0.0.1')
cases = {
    'camera': ('monitoring', 'R10', 'C01'),
    'staff': ('monitoring vulnerable', '', ''),
    'gps': ('monitoring', 'R03', 'C06'),
    'hiring': ('vulnerable', '', ''),
    'health': ('sensitive vulnerable', 'R22', 'C22'),
    'biometric': ('sensitive', 'R18', 'C20'),
    'support': ('', '', ''),
    'marketing': ('scoring decision', '', ''),
    'decision': ('scoring decision', '', ''),
    'children': ('vulnerable', 'R07', 'C26'),
    'it': ('', '', ''),
    'other': ('', '', '')
}


def matrix(browser, lang):
    ctx = browser.new_context(viewport={'width': 1280,'height': 850}, accept_downloads=True)
    p = ctx.new_page()
    p.set_default_timeout(5800)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    ctx.on('request', lambda r: errors.append(r.url) if not r.url.startswith(base) or r.method!='GET' else None)
    loc = p.locator
    def tr(sk, en):
        return en if lang=='en' else sk

    def button(sk, en):
        p.get_by_role('button', name=tr(sk,en), exact=True).first.click()

    def no(key):
        item=loc('[data-question="'+key+'"]')
        item.get_by_role('radio',name=tr('Nie','No'),exact=True).check()
        item.get_by_label(tr('Prečo?','Why?'), exact=True).fill(tr(
            'V skúšobnej prevádzke sa kontroluje iba jedna lokalita.',
            'The test covers a single site only.'))

    # A missing optional node must never become visible placeholder text.
    def check_step(n):
        for width in (1280,360):
            p.set_viewport_size({'width':width,'height':880})
            text = loc('body').inner_text()
            leaked = re.search(r'(?<!\w)(?:null|undefined|NaN)(?!\w)|\[object Object\]',text)
            assert not leaked,(lang,kind,n,width,leaked.group())
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),(lang,kind,n,width)
        p.set_viewport_size({'width':1280,'height':850})

    def move(n):
        loc('#simple-pick').click()
        loc(f'.simple-map .simple-row[href="#simple/{n}"]').click()
        expect(loc('.topic-help')).to_contain_text(tr(f'Krok {n} zo 16',f'Step {n} of 16'))

    def reveal(control):
        for _ in range(control.locator('xpath=ancestor::details[not(@open)]').count()):
            control.locator('xpath=ancestor::details[not(@open)]').first.locator(':scope > summary').click()
        expect(control).to_be_visible()
        return control

    def download(sk, en):
        with p.expect_download() as job:
            button(sk,en)
        return job.value.path().read_text(encoding='utf-8-sig')

    samples = set()
    app_version=json.loads((Path(__file__).resolve().parents[1]/'package.json').read_text())['version']
    p.goto(base+'?lang='+lang,wait_until='networkidle')
    expect(loc('#offline-state')).to_contain_text(tr('Pripravené offline','Ready offline'),timeout=85000)
    p.wait_for_function('()=>!!navigator.serviceWorker.controller')
    ctx.set_offline(True)
    try:
        for index,(kind,(conflicts,risk,control)) in enumerate(cases.items()):
            if index:
                p.goto(base+'?lang='+lang,wait_until='domcontentloaded')
                p.reload()
            button('Potrebujem DPIA?','Do I need a DPIA?')
            name = 'Test '+kind
            p.get_by_label(tr('Názov screeningu','Screening name')).fill(name)
            loc('dialog input[name=scope-types][value='+kind+']').check()
            loc('dialog input[name=scope-ai][value=no]').check()
            button('Začať screening','Start screening')
            loc('#screen-controller').fill('Test')
            operation = tr('Výpis z registra trestov','Criminal records check') if kind=='other' else tr('Príklad na overenie rozsahu','Scope test')+' '+kind
            loc('#screen-operation').fill(operation)
            loc('#screen-sector').fill('Test')
            button('Pokračovať','Continue')
            expect(loc('.screen-item')).to_have_count(9)
            cue=loc('[data-question="criteria-sensitive"] [data-art10]')
            expect(cue).to_have_count(int(kind=='other'))
            if kind=='other':
                expect(cue).to_be_visible()
                expect(cue).to_have_attribute('href',re.compile(r'#page=11$'))
                expect(loc('[data-question="criteria-sensitive"] input:checked')).to_have_count(0)
            for item in loc('.screen-item').all():
                no(item.get_attribute('data-question'))
            visible=loc('[data-scope-warning]:visible').evaluate_all('xs=>xs.map(x=>x.dataset.scopeWarning)')
            assert sorted(visible)==sorted(conflicts.split()),(kind,visible)
            button('Pokračovať','Continue')
            loc('[data-use-shared]').click()
            for rule in ['law','previous','high']:
                no('legal-'+rule)
            button('Pokračovať','Continue')
            button('Pridať štát alebo úrad','Add country or authority')
            sk=kind in ['camera','staff','health','biometric','gps','it']
            for key, value in [('country','Slovakia' if sk else 'Ireland'),('authority','Test authority'),('scope',kind),
                    ('source','Test register for '+kind),('date','2026-12-23'),('reason','Artificial negative test for '+kind)]:
                loc('#country-0-'+key).fill(value)
            for key in ('required','excluded'):
                loc('#country-0-'+key).select_option('no')
            assert loc('.country-guide').is_visible()==sk
            button('Pokračovať','Continue')
            expect(loc('.screen-advice')).to_have_attribute('data-kind','unclear' if conflicts else 'none')
            expect(loc('#screen-outcome')).to_have_value('')
            expect(loc('.screen-advice [data-art10]')).to_have_count(int(kind=='other'))
            button('Pokračovať do úplnej DPIA','Continue to full DPIA')
            expect(loc('dialog[open] input[name=transfer]:checked')).to_have_count(0)
            button('Pokračovať do DPIA','Continue to DPIA')
            expect(loc('#simple-text')).to_have_value('')
            example = loc('[data-purpose-sample]').text_content()
            assert example and example not in samples, (kind,example)
            samples.add(example)
            loc('[data-use-purpose]').click()
            expect(loc('#simple-text')).to_have_value(example)
            check_step(1)
            move(2)
            expect(loc('[data-flow-key]')).to_have_count(5)
            check_step(2)
            if kind!='camera':
                for row in loc('[data-flow-key]').all():
                    reveal(row.locator(f'input[value=scope{kind}]')).check()
                loc('[data-use-flow]').click()
                assert loc('#simple-text').input_value().strip()
            for n in range(3,17):
                move(n)
                assert loc('.simple-card h1').inner_text().strip()
                if n in [3,7]:
                    special=kind in ('biometric','health')
                    expect(loc('.special-check')).to_have_count(int(special))
                    if special and n==3:
                        loc('[data-signal=F13] input[value=no]').check()
                        loc('#simple-text').fill('Test '+kind)
                        loc('#simple-next').click()
                        expect(loc('.simple-error:visible').first).to_contain_text(tr('citlivých','sensitive'))
                        loc('[data-signal=F13] input[value=yes]').check()
                if n==10:
                    expect(loc('.standard-check')).to_have_count(int(sk))
                if n==11 and risk:
                    reveal(loc(f'[data-use-scenario="{risk}"]')).click()
                    expect(loc('.inline-record')).to_have_count(1)
                if n==12 and control:
                    reveal(loc(f'[data-use-safeguard="{control}"]')).click()
                    expect(loc('.inline-record [data-key=verifier]')).to_have_value('')
                if n==13:
                    expect(loc('.workplace-check')).to_have_count(int(kind in ['camera','staff','biometric','gps']))
                    expect(loc('.country-missing')).to_have_count(0)
                check_step(n)
            loc('.simple-side a[href="#simple/review"]').click()
            expect(loc('.review-item')).to_have_count(41)
            loc('.simple-review a[href="#document"]').first.click()
            expect(loc('#print-document')).to_be_visible()
            backup=json.loads(download('Záloha JSON','JSON backup'))
            assert backup['appVersion']==app_version
            data=backup['projects'][0]
            assert data['profile']==dict(ai='no',types=[kind],capabilities=[])
            assert not data['decision']['state'] and not data['screening']['outcome']
            if risk:
                assert data['risks'][0]['sourceId']==risk and data['controls'][0]['sourceId']==control
            for doc in ['brief','dpia']:
                loc('.output-grid a[href="#document/'+doc+'"]').first.click()
                expect(loc('#print-document.mode-'+doc)).to_be_visible()
                md=download('Stiahnuť Markdown','Download Markdown')
                assert 'undefined' not in md and '[object Object]' not in md
                if doc=='dpia':
                    assert len(re.findall(r'^##+ \d',md,re.M))==45
                    assert not re.search(r'dpia-agenticka-ai%2F0[23]-katalog',md)
                    assert ('339/2026' in md)==sk
                elif conflicts:
                    # Explicit selections take precedence over a generic scope hint.
                    if kind in ('biometric','health'):
                        assert tr('v kroku 3 DPIA uvádzate citlivé údaje',
                                  'step 3 of the DPIA indicates sensitive data') in md
                    if conflicts != 'sensitive':
                        assert tr('Porovnajte „Nie“','Check “No”') in md
            assert not errors,errors[:3]
            print('PASS',lang,kind,'steps=16 followups=41 headings=45, scope flags',len(visible),flush=True)
    except Exception:
        print(lang,kind,p.url,errors,loc('body').inner_text()[:750],flush=True)
        raise
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('DPIA_CHROMIUM'))
    for lang in ['sk','en']:
        matrix(browser,lang)
    browser.close()

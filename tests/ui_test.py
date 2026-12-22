"""Exercise the public Slovak UI using synthetic, disposable records only."""
import json
import re
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('DPIA_BASE_URL', 'http://127.0.0.1:8080/')
OUT = Path(os.environ.get('DPIA_TEST_OUTPUT', '/tmp/agentdpia-ui'))
OUT.mkdir(parents=True, exist_ok=True)
DATA = json.loads((Path(__file__).resolve().parents[1]/'data/schema.json').read_text())
SENTINEL = 'KontrolnyPripad2876'
errors, requests = [], []


def goto(route, selector):
    page.evaluate('(route) => location.hash=route', route)
    page.locator(selector).first.wait_for(state='attached')


def button(name):
    return page.get_by_role('button', name=name, exact=True)


def link(name):
    return page.get_by_role('link', name=name, exact=True)


def saved():
    expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')


def records():
    return page.evaluate("""async()=>{const {openStore}=await import('./assets/db.js');
      const db=await openStore();const records=await db.list();db.close();return records}""")


def download(name):
    with page.expect_download() as job:
        button(name).click()
    dest = OUT/job.value.suggested_filename
    job.value.save_as(dest)
    return dest


def responsive(widths=(320, 390, 768, 1024, 1440)):
    for width in widths:
        page.set_viewport_size(dict(width=width, height=850))
        page.evaluate('() => document.fonts.ready')
        scroll = page.evaluate('document.documentElement.scrollWidth')
        assert scroll <= width, (page.url, width, scroll)
    page.set_viewport_size(dict(width=1360, height=900))


def start():
    expect(page.locator('#offline-state')).to_contain_text('Pripravené offline', timeout=30000)
    responsive()
    link('Pozrieť ukážku').click()
    page.locator('[name=example][value=agent]').check()
    expect(page.locator('.question-side')).to_contain_text('Ako sa overí príjemca?')
    assert records() == []
    button('Začať vlastnú DPIA').click()
    name = page.get_by_label('Názov DPIA')
    name.fill(SENTINEL)
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    name.press('Enter')
    page.locator('#simple-full').click()
    expect(page.locator('#purpose-result')).to_be_visible()
    saved()
    assert page.locator('#content input:checked').count() == 0
    assert not page.locator('#purpose-result').input_value()
    responsive()
    print('PASS empty home, unsaved interactive example, new local assessment, responsive widths')


def guide():
    button('Pokračovať').click()
    expect(page.locator('.inline-error')).to_contain_text('Doplňte')
    button('Vybrať príklad').first.click()
    page.locator('dialog .pick-sample').first.click()
    expect(page.locator('#purpose-result')).to_have_value('pripraviť návrh odpovede na reklamáciu')
    page.locator('#purpose-people').fill('pre pracovníkov podpory')
    page.locator('#purpose-data').fill('číslo objednávky')
    page.locator('#purpose-why').fill('Číslo je potrebné na vyhľadanie prípadu.')
    expect(page.locator('.paper')).to_contain_text('pre pracovníkov podpory')
    assert 'pre pre ' not in page.locator('.paper').inner_text()
    button('Pokračovať').click()
    page.locator('[name=sending][value=person]').check()
    page.locator('[name=worker][value=edit]').check()
    page.locator('[name=worker][value=stop]').check()
    expect(page.locator('.paper')).to_contain_text('zastaviť')
    expect(page.locator('#guide-assessed')).not_to_be_checked()
    page.locator('#guide-assessed').check()
    expect(page.locator('.answer-state')).to_have_text('Posúdené')
    button('Pokračovať').click()
    page.locator('input[name=F10]').first.wait_for()
    link('Späť').click()
    page.locator('[name=sending][value=agent]').click()
    button('Zmeniť postup').click()
    page.locator('[name=recipient][value=account]').check()
    expect(page.locator('.paper')).not_to_contain_text('zastaviť')
    button('Pokračovať').click()
    page.locator('input[name=F10]').first.wait_for()
    button('Zatiaľ neviem').click()
    page.get_by_label('Kto to overí?').fill('Správca aplikácie')
    page.get_by_label('Dokedy?').fill('2027-01-03')
    button('Uložiť úlohu').click()
    page.locator('[name=F01]').first.wait_for()
    page.locator('#navigation a[href="#todo"]').click()
    expect(page.locator('.task [data-key=owner],.task input[type=text]')).to_have_value('Správca aplikácie')
    expect(page.locator('.task input[type=date]')).to_have_value('2027-01-03')
    page.locator('summary').filter(has_text='Čo bolo uvedené pred zmenou?').first.click()
    expect(page.locator('#content')).to_contain_text('zastaviť')
    page.get_by_label('Čo ste preverili a aký je výsledok?').fill('Oprávnenia sa budú kontrolovať pred pilotom.')
    button('Zaznamenať kontrolu').click()
    page.get_by_label('Výsledok overenia').fill('Posudzujeme len skúšobnú fázu.')
    button('Označiť ako vybavené').click()
    saved()
    assert records()[0]['guide']['tasks'][0]['done']
    goto('guide/F23', 'input[name=F23]')
    button('Netýka sa nás').click()
    button('Pokračovať').click()
    expect(page.locator('.inline-error')).to_contain_text('Vysvetlite')
    page.get_by_label('Prečo sa vás to netýka?').fill('Preverený rozsah nezahŕňa uchovávanie medzi reláciami.')
    button('Pokračovať').click()
    page.locator('[name=F02]').first.wait_for()
    goto('guide/F16','input[name=F16]')
    page.locator('[name=F16]').first.check()
    page.locator('[name=F16]').last.check()
    button('Pokračovať').click()
    page.locator('[name=F17]').first.wait_for()
    goto('guide/F13', 'input[name=F13]')
    page.locator('[value=F13-13]').check()
    page.locator('[value=F13-09]').check()
    page.locator('[data-answer=text]').fill('Objednávky zákazníkov. <img src=x> [test](javascript:void) #test')
    button('Pokračovať').click()
    page.locator('[name=F16]').first.wait_for()
    link('Všetky témy').click()
    expect(page.locator('.topics a[href^="#guide/F"]')).to_have_count(57)
    responsive()
    page.get_by_label('Hľadať v témach').fill('F25')
    page.locator('.topics a[href="#guide/F25"]').click()
    page.locator('[name=F25]').first.check()
    button('Pokračovať').click()
    expect(page.locator('.inline-error')).to_contain_text('Doplňte')
    saved()
    print('PASS interactive purpose, sender branches, change review, tasks, exclusions, choices, search')


def catalogue():
    goto('risks','[data-catalog=R13]')
    expect(page.locator('[data-catalog]')).to_have_count(24)
    responsive()
    item = page.locator('[data-catalog=R13]')
    item.locator('summary').first.click()
    item.locator('select').select_option('yes')
    item.locator('textarea').fill('Objednávky môžu patriť rôznym ľuďom.')
    button('Pridať toto riziko').click()
    page.locator('[data-key=title]').fill('Zámena objednávok')
    page.locator('[data-key=cause]').fill('Nesprávne priradenie zákazníka k objednávke.')
    page.locator('[data-key=harm]').fill('Cudzí príjemca sa dozvie o nákupe.')
    responsive()
    page.locator('summary').filter(has_text='Návrhy ochrany pre toto riziko').click()
    expect(page.locator('.pick-control')).to_have_count(4)
    button('Pridať a prepojiť').first.click()
    page.locator('[data-key=description]').fill('Prístup len k aktuálnemu prípadu.')
    page.locator('[data-key=title]').fill('Kontrola prístupu')
    page.locator('[data-key=state]').select_option('planned')
    button('Pridať a prepojiť podklad').click()
    page.locator('[data-key=code]').fill('Skúška prístupu')
    page.locator('[data-key=content]').fill('Plán skúšky oddelenia účtov')
    page.locator('[data-key=status]').select_option('requested')
    saved()
    p = records()[0]
    assert p['risks'][0]['sourceId'] == 'R13' and p['controls'][0]['sourceId'] == 'C08'
    assert len(p['guide']['links']) == 2
    goto('controls','[data-catalog=C08]')
    expect(page.locator('[data-catalog]')).to_have_count(26)
    goto('gates/decision','.narrow [data-key=state]')
    panel = page.locator('details[open]').filter(has=page.locator('[data-key=state]')).first
    panel.locator('summary').filter(has_text='Prepojiť · Podklady').click()
    panel.get_by_label('Skúška prístupu',exact=True).check()
    saved()
    assert records()[0]['guide']['links'][-1]['from'] == 'decision'
    responsive()
    print('PASS all risk/control entries, scenario, matching controls, linked evidence and decision')


def report():
    page.locator('#navigation a[href="#document"]').click()
    paper = page.locator('#print-document')
    expect(paper).to_contain_text('Zámena objednávok')
    expect(paper).to_contain_text('Kontrola prístupu')
    expect(paper).not_to_contain_text('undefined')
    assert paper.locator('img,script,iframe,a[href^="javascript:"]').count() == 0
    responsive()
    link('Iba hlavná časť').click()
    expect(paper).to_have_class(re.compile(r'\bmode-full\b'))
    expect(paper.locator('a[data-target]')).to_have_count(57)
    assert paper.locator('h2,h3,h4').count() == 45
    assert 'SYN' not in paper.inner_text(), [line for line in paper.inner_text().splitlines() if 'SYN' in line][:4]
    paper.locator('a[data-target=F14]').click()
    page.locator('#purpose-why').fill('Na dohľadanie reklamácie je potrebné číslo.')
    button('Späť do dokumentu').click()
    expect(paper).to_contain_text('Na dohľadanie reklamácie')
    link('Auditná príloha').click()
    expect(paper).to_contain_text('SYN znamená')
    expect(paper).to_contain_text('Skúška prístupu')
    assert paper.locator('a[href^="#library/"]').count() > 57
    link('Celý dokument').click()
    expect(paper).to_contain_text('Zhrnutie pre rozhodnutie')
    body = download('Stiahnuť Markdown').read_text()
    assert all(t in body for t in ('Zámena objednávok','Kontrola prístupu','Skúška prístupu','Auditná príloha','F14','R13','C08'))
    assert 'undefined' not in body
    data = download('Záloha JSON').read_bytes()
    assert len(json.loads(data)['projects']) == 1
    page.evaluate('() => {window.print=()=>window.printCalled=true}')
    button('Tlačiť alebo uložiť PDF').click()
    page.wait_for_function('() => window.printCalled===true')
    page.emulate_media(media='print')
    expect(page.locator('.mast')).not_to_be_visible()
    expect(page.locator('.foot')).not_to_be_visible()
    expect(paper.locator('.doc-edit').first).not_to_be_visible()
    assert page.pdf(path=OUT/'posudenie.pdf',prefer_css_page_size=True).startswith(b'%PDF')
    page.emulate_media(media='screen')
    paper.locator('a[href^="#library/"]').first.click()
    page.locator('#content .markdown').first.wait_for()
    expect(page.locator('#content')).to_contain_text('Register zdrojov')
    print('PASS summary, 45 sections, jump to edit and back, audit links, Markdown, print, PDF, JSON')
    return data


def all_questions():
    for field in DATA['fields']:
        key = field['id']
        goto('guide/'+key, 'input[name='+key+']' if key not in ('F23','F57') else '.answer-form textarea')
        assert 'null' not in page.locator('.answer-form').inner_text().splitlines(), key
        if key == 'F57':
            expect(page.locator('.guided-box a[href="#simple/16"]')).to_be_visible()
            expect(page.locator('input[name=F57]')).to_have_count(0)
        elif key == 'F23':
            expect(page.locator('.question-block h1')).to_contain_text('uložené')
        else:
            assert page.locator('input[name='+key+']').count() == len(field['options']), key
        if key in ['F13','F19','F25','F45','F47','F51','F56']:
            responsive((320,390,768,1024))
    print('PASS every guide screen, option counts and mobile layouts')


def copies(data):
    page.locator('.brand').click()
    row = page.locator('.project-card')
    expect(row).to_have_count(1)
    button('Možnosti').click()
    button('Premenovať').click()
    page.get_by_label('Názov DPIA').fill('Druhá verzia')
    button('Premenovať').click()
    expect(row).to_contain_text('Druhá verzia')
    button('Možnosti').click()
    button('Duplikovať').click()
    button('Vytvoriť kópiu').click()
    expect(row).to_have_count(2)
    button('Možnosti').first.click()
    button('Vymazať').click()
    button('Vymazať DPIA').click()
    expect(row).to_have_count(1)
    page.get_by_role('button',name='Obnoviť zo zálohy').click()
    file = page.locator('#import-file')
    file.set_input_files({'name':'error.json','mimeType':'application/json','buffer':b'{}'})
    expect(page.locator('dialog .import-error')).to_be_visible()
    assert len(records()) == 1
    file.set_input_files({'name':'backup.json','mimeType':'application/json','buffer':data})
    button('Potvrdiť import').click()
    expect(row).to_have_count(2)
    p = next(p for p in records() if p['name'].startswith(SENTINEL))
    src = json.loads(data)['projects'][0]
    assert p['id'] != src['id']
    for k in ['guide','fields','risks','controls','evidence','dispositions','gates','worksheets']:
        assert p[k] == src[k], k
    context.set_offline(True)
    page.reload()
    expect(row).to_have_count(2)
    button('Otvoriť DPIA').first.click()
    page.locator('#navigation a[href="#document"]').click()
    expect(page.locator('#print-document')).to_contain_text('Zámena objednávok')
    link('Zdroje').click()
    page.locator('.library-list a[href^="#library/"]').first.click()
    page.locator('#content .editor article .markdown').first.wait_for()
    print('PASS rename, duplicate, delete, invalid import, non-destructive restore, offline document and sources')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(6000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    context.on('request', lambda req: requests.append((req.url,req.method,req.post_data)))
    page.goto(BASE)
    start()
    guide()
    catalogue()
    backup = report()
    all_questions()
    copies(backup)
    assert not errors, errors
    assert all(urlparse(url).netloc==urlparse(BASE).netloc and SENTINEL not in url and method=='GET'
               and not body for url,method,body in requests), 'Unexpected network request'
    print('PASS no page exceptions, third-party calls, uploads or user values in network requests')
    browser.close()

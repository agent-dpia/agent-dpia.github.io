"""Follow the visible workflow in each language, including missing facts and a failed test."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def journey(browser, lang):
    ctx = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = ctx.new_page()
    page.set_default_timeout(5500)
    errors, unexpected = [], []
    base = os.environ['DPIA_BASE_URL']
    page.on('pageerror', lambda e: errors.append(str(e)))
    ctx.on('request', lambda r: unexpected.append(r.url) if not r.url.startswith(base) or r.method != 'GET' else None)
    loc = page.locator
    paper = loc('#print-document')

    def tr(en, sk):
        return en if lang == 'en' else sk

    def click(en, sk):
        page.get_by_role('button', name=tr(en, sk), exact=True).first.click()

    def next_step():
        click('Continue', 'Pokračovať')

    def layout(label):
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (label, width)
            if os.environ.get('DPIA24_SHOTS') and width in (390, 1280):
                page.screenshot(path=str(Path(os.environ['DPIA24_SHOTS']) / f'{label}-{lang}-{width}.png'))

    def nav(path):
        loc(f'#navigation a[href="#{path}"]').click()

    def question(code):
        nav('topics')
        loc('input[type=search]').fill(code)
        loc(f'.topics a[href="#guide/{code}"]').click()

    def key(k):
        return loc(f'[data-key="{k}"]')

    def output(mode):
        loc(f'a[href="#document/{mode}"]').first.click()
        loc('#print-document.mode-' + mode).wait_for()

    def download(en, sk):
        with page.expect_download() as job:
            click(en, sk)
        return job.value.path().read_text(encoding='utf-8-sig')

    page.goto(base + '?lang=' + lang)
    expect(loc('#offline-state')).to_contain_text(tr('Ready offline', 'Pripravené offline'), timeout=20000)
    click('Do I need a DPIA?', 'Potrebujem DPIA?')
    page.get_by_label(tr('Screening name', 'Názov screeningu')).fill(tr('Returns assistant', 'Asistent reklamácií'))
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Start screening', 'Začať screening')
    op = tr('Look up orders and draft replies for staff.', 'Dohľadať objednávky a pripraviť návrh odpovede pre kolegov.')
    loc('#screen-controller').fill('Harbour Books')
    loc('#screen-operation').fill(op)
    loc('#screen-sector').fill(tr('Online retail', 'Internetový predaj'))
    next_step()
    expect(loc('.screen-item')).to_have_count(9)
    reason = tr('No customer scores are produced.', 'Zákazníkom nepriraďujeme skóre.')
    scoring = loc('[data-question="criteria-scoring"]')
    scoring.get_by_role('radio', name=tr('No', 'Nie'), exact=True).check()
    scoring.locator('#criteria-scoring-reason').fill(reason)
    next_step()
    expect(loc('[data-offer-case=a]')).to_be_visible()
    loc('[data-manual-cases]').click()
    expect(loc('.screen-number:visible')).to_have_text([f'{i:02}' for i in range(1, 7)])
    next_step()
    country = tr('Ireland', 'Slovensko')
    click('Add country or authority', 'Pridať štát alebo úrad')
    loc('#country-0-country').fill(country)
    for code in ('required', 'excluded'):
        loc('#country-0-' + code).select_option('open')
    next_step()
    loc('#screen-outcome').select_option(index=1)
    click('Show result', 'Zobraziť výsledok')
    click('Continue to full DPIA', 'Pokračovať do úplnej DPIA')
    expect(loc('.transfer-choice input')).to_have_count(4)
    expect(loc('.transfer-choice input:checked')).to_have_count(0)
    expect(loc('input[name=transfer][value=F10]')).to_have_count(0)
    for code in ('F01', 'F14', 'F18'):
        loc(f'input[name=transfer][value={code}]').check()
    click('Continue to DPIA', 'Pokračovať do DPIA')
    page.locator('#simple-full').click()
    expect(loc('[data-answer=text]')).to_have_value(op)
    expect(loc('#purpose-result')).to_have_value('')
    for name, value in [
        ('result', tr('draft a reply', 'pripraviť návrh odpovede')),
        ('people', tr('support staff', 'pracovníkov podpory')),
        ('data', tr('order reference', 'číslo objednávky')),
        ('why', tr('To identify the order.', 'Na dohľadanie objednávky.'))
    ]:
        loc('#purpose-' + name).fill(value)
    next_step()
    question('F01')
    expect(loc('[data-answer=text]')).to_have_value('Harbour Books')
    loc('[data-answer=text]').fill('Harbour Services')
    expect(loc('main')).to_contain_text('Harbour Books')
    expect(loc('[data-answer=text]')).to_have_value('Harbour Services')
    click('Keep and explain a difference', 'Ponechať rozdiel a vysvetliť ho')
    expect(loc('textarea:focus')).to_have_count(1)
    loc('textarea:focus').fill(tr('Confirm the legal entity.', 'Preveriť právnickú osobu.'))
    question('F01')
    loc('[data-answer=text]').fill('Harbour Books')
    question('F09')
    click('I don’t know yet', 'Zatiaľ neviem')
    expect(loc('dialog textarea')).to_have_value(re.compile(country))
    assert tr('35(4)', '35 ods. 4') in loc('dialog textarea').input_value()
    loc('dialog input:not([type=date])').first.fill(tr('Legal', 'Právne oddelenie'))
    click('Save task', 'Uložiť úlohu')
    question('F20')
    click('Add data flow step', 'Pridať krok toku údajov')
    cells = loc('.flow-grid input')
    cells.nth(1).fill('PRIVATE-CONTENT')
    cells.nth(3).fill('DraftBox')
    click('Save and continue with a task', 'Uložiť a pokračovať s úlohou')
    click('For IT', 'Pre IT')
    click('Save task', 'Uložiť úlohu')
    nav('todo')
    expect(loc('#request-recipient')).to_have_value('')
    loc('#request-recipient').select_option(label='IT (1)')
    click('Review questions', 'Skontrolovať otázky')
    area = loc('dialog textarea')
    expect(area).to_have_value(re.compile('DraftBox'))
    assert 'PRIVATE-CONTENT' not in area.input_value() and country not in area.input_value()
    area.fill(area.input_value() + '\nQA-preview')
    assert download('Save as TXT', 'Uložiť ako TXT').strip() == area.input_value().strip()
    click('Close', 'Zavrieť')
    nav('topics')
    loc('.metrics a[href="#risks"]').click()
    row = loc('[data-catalog=R13]')
    row.locator('summary').first.click()
    row.locator('select').select_option('yes')
    row.locator('textarea').fill(tr('Order reference entered in error.', 'Zadanie nesprávneho čísla objednávky.'))
    click('Add this risk', 'Pridať toto riziko')
    key('title').fill(tr('Order shown to the wrong account', 'Objednávka zobrazená cudziemu účtu'))
    key('residualBasis').select_option('projected')
    key('residualLevel').select_option('medium')
    key('legalHigh').select_option('no')
    key('legalHighReason').fill(tr('Only if the test passes.', 'Len po úspešnej skúške.'))
    loc('summary').filter(has_text=tr('Suggested safeguards for this risk', 'Návrhy ochrany pre toto riziko')).click()
    click('Add and link', 'Pridať a prepojiť')
    key('critical').select_option('yes')
    key('owner').fill('IT lead')
    key('state').select_option('implemented')
    key('results').fill(tr('QA-17 account A read an order for B.', 'QA-17 účet A prečítal objednávku účtu B.'))
    key('validation').select_option('fail')
    key('remediation').fill(tr('Disable lookup by 8 January.', 'Vypnúť vyhľadávanie do 8. januára.'))
    key('retest').fill(tr('Repeat both test cases.', 'Zopakovať obidve skúšky.'))
    failed = tr('Test failed', 'Skúška zlyhala')
    advice = tr('Do not use live orders before a successful retest.', 'Do úspešnej skúšky nepoužívajte reálne objednávky.')
    response = tr('We will only use synthetic examples.', 'Použijeme iba fiktívne príklady.')
    for code, text in [('F51', advice), ('F52', response)]:
        question(code)
        loc('[data-answer=text]').fill(text)
    nav('topics')
    expect(loc('main')).to_contain_text(failed)
    layout('overview')
    loc('.metrics a[href="#gates"]').click()
    expect(loc('.decision-checks')).to_contain_text(failed)
    decision = loc('[data-gate=decision]')
    if not decision.locator('[data-key=state]').is_visible():
        decision.locator('summary').first.click()
    decision.locator('[data-key=state]').select_option('rework')
    decision.locator('[data-key=actor]').fill(tr('Operations Director', 'Prevádzkový riaditeľ'))
    decision.locator('[data-key=scope]').fill(tr('No pilot with real orders.', 'Pilot so skutočnými objednávkami sa nespustí.'))
    decision.locator('[data-key=review]').fill(tr('11 January 2027 or after the retest.', '11. januára 2027 alebo po opakovanej skúške.'))
    nav('document')
    loc('#print-document.mode-dpia').wait_for()
    expect(paper).to_contain_text(reason)
    expect(paper).to_contain_text('QA-17')
    doc = download('Download Markdown', 'Stiahnuť Markdown')
    assert reason in doc and 'QA-17' in doc and 'QA-preview' not in doc
    assert doc.count(op) == 1 and '](podklady' not in doc
    assert f'https://agent-dpia.github.io/?lang={lang}#library/' in doc
    expect(loc('main')).to_contain_text(tr('JSON backups are unencrypted','Záloha JSON je nešifrovaná'))
    assert 'The assessment found no remaining high risk to people.' not in doc
    # Open an exported citation as a reader outside the project on a fresh page.
    cited = next(url for url in re.findall(r'\]\((https://agent-dpia\.github\.io/[^)]+)\)', doc)
                 if '/wp248/' in url)
    reader = ctx.new_page()
    reader.goto(cited.replace('https://agent-dpia.github.io/', base))
    expect(reader.locator('article .cited-section')).to_be_in_viewport()
    expect(reader.locator('article .cited-section')).to_contain_text('WP248')
    expect(reader.locator('article')).to_have_attribute('lang', lang)
    reader.close()
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    expect(paper.locator('a[href^="https://agent-dpia.github.io/"]').first).to_have_attribute('href', re.compile('#library/'))
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    expect(paper.locator('a[href^="#library/"]').first).to_be_visible()
    output('brief')
    expect(paper).to_contain_text(failed)
    expect(paper).to_contain_text('QA-17')
    layout('brief')
    brief = download('Download Markdown', 'Stiahnuť Markdown')
    assert 'QA-17' in brief and 'IT lead' in brief and 'PRIVATE-CONTENT' not in brief
    assert advice in brief and response in brief
    assert country in brief and 'DraftBox' in brief and '2027' in brief
    pdf = page.pdf(format='A4', prefer_css_page_size=True)
    total = len(re.findall(rb'/Type\s*/Page\b', pdf))
    assert total == 1, total
    if os.environ.get('DPIA24_SHOTS'):
        (Path(os.environ['DPIA24_SHOTS']) / f'brief-{lang}.pdf').write_bytes(pdf)
        (Path(os.environ['DPIA24_SHOTS']) / f'brief-{lang}.md').write_text(brief)
    output('plan')
    expect(paper).to_contain_text('IT lead')
    expect(paper).to_contain_text('DraftBox')
    expect(paper).to_contain_text(country)
    ctx.set_offline(True)
    output('audit')
    expect(paper).to_contain_text('SYN')
    expect(paper).to_contain_text('QA-17')
    assert not errors and not unexpected, (errors, unexpected)
    ctx.close()
    print('PASS', lang, 'screening to decision, selective drafts, recipient isolation, TXT, QA-17, schedules, A4, plan and offline audit')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    for language in ('en', 'sk'):
        journey(browser, language)
    browser.close()

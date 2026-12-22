"""Screening stays open while drafting. Each missing purpose field can be reached directly."""
import os
from playwright.sync_api import sync_playwright, expect


def journey(browser, lang):
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(6000)
    loc = page.locator

    def tr(en, sk):
        return en if lang == 'en' else sk

    def click(en, sk):
        page.get_by_role('button', name=tr(en, sk), exact=True).click()

    def visit(code):
        loc('#navigation a[href="#topics"]').click()
        loc('input[type=search]').fill(code)
        loc('.topics a[href="#guide/' + code + '"]').click()
        loc('.question-block').wait_for()

    def layout():
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, width, page.url)

    page.goto(os.environ['DPIA_BASE_URL'] + '?lang=' + lang)
    expect(loc('#offline-state')).to_contain_text(tr('Ready offline', 'Pripravené offline'), timeout=20000)
    click('Do I need a DPIA?', 'Potrebujem DPIA?')
    page.get_by_label(tr('Screening name', 'Názov screeningu')).fill('EnerGo')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Start screening', 'Začať screening')
    loc('#screen-controller').fill('EnerGo s.r.o.')
    loc('#screen-operation').fill(tr('Instalment plans', 'Splátky'))
    loc('#screen-sector').fill(tr('Energy', 'Energetika'))
    for _ in range(4):
        click('Continue', 'Pokračovať')
    loc('#screen-outcome').select_option('required')
    click('Show result', 'Zobraziť výsledok')
    click('Continue to full DPIA', 'Pokračovať do úplnej DPIA')
    loc('input[name=transfer][value=F01]').check()
    click('Continue to DPIA', 'Pokračovať do DPIA')
    page.locator('#simple-full').click()
    loc('#purpose-result').wait_for()
    visit('F01')
    field = loc('[data-answer=text]')
    mismatch = tr('The controller details differ', 'Označenie prevádzkovateľa sa líši')
    explain = page.get_by_role('button', name=tr('Keep and explain a difference', 'Ponechať rozdiel a vysvetliť ho'))
    expect(explain).not_to_be_visible()
    field.fill('EnerGo Services sro')
    expect(loc('.paper')).to_contain_text(mismatch)
    expect(explain).to_be_visible()
    field.fill('EnerGo sro, Mlynské nivy 1, Bratislava')
    expect(loc('.paper')).not_to_contain_text(mismatch)
    expect(explain).not_to_be_visible()
    visit('F09')
    expect(loc('.answer-state')).to_have_text(tr('Ready for assessment', 'Pripravené na posúdenie'))
    layout()
    click('Continue with open items', 'Pokračovať s otvorenými bodmi')
    page.wait_for_url('**/#guide/F11')
    visit('F09')
    expect(loc('.answer-state')).to_have_text(tr('Ready for assessment', 'Pripravené na posúdenie'))
    expect(loc('.screen-panel a[href="#screening/2"]')).to_be_visible()
    visit('F25')
    cards = loc('.purpose-card')
    for i, name in enumerate(['Claims', 'Instalments', 'Support']):
        click('Add a purpose', 'Pridať účel')
        cards.nth(i).locator('[data-purpose-field=name]').fill(name)
    extra = loc('input[value="F25-03"]')
    notes = loc('.answer-form > details').filter(has=extra)
    notes.locator('summary').first.click()
    extra.check()
    notes.locator('summary').first.click()
    click('Continue', 'Pokračovať')
    review = loc('.purpose-review')
    expect(review.locator('summary')).to_be_focused()
    groups = review.locator('.purpose-group')
    expect(groups).to_have_count(4)
    layout()
    for i in range(2):
        groups.last.locator('button').first.click()
        law = notes.locator('.guided-box textarea').nth(i)
        expect(law).to_be_focused()
        law.fill('Reference ' + str(i))
    expect(groups).to_have_count(3)
    for i in [2, 0, 1]:
        for key in ['why', 'result', 'basis']:
            control = cards.nth(i).locator('[data-purpose-field=' + key + ']')
            link = groups.nth(i).locator('button[aria-controls="' + control.get_attribute('id') + '"]')
            expect(link).to_be_visible()
            link.click()
            expect(control).to_be_focused()
            expect(control).to_have_attribute('aria-invalid', 'true')
            if key == 'basis':
                control.select_option('c' if i == 2 else 'b')
            else:
                control.fill('Evidence ' + str(i))
            expect(link).to_have_count(0)
            assert control.get_attribute('aria-invalid') is None
    for i in reversed(range(3)):
        for key in ['data', 'phase', 'role', 'owner', 'reason', 'conditions', 'source']:
            cards.nth(i).locator('[data-purpose-field=' + key + ']').fill('Detail ' + str(i))
    expect(review).not_to_be_visible()
    click('Continue', 'Pokračovať')
    page.wait_for_url('**/#guide/F26')
    assert not errors, errors
    context.close()
    print('PASS', lang, 'controller, open screening, complete overview of three purposes and direct keyboard focus')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    for language in ['en', 'sk']:
        journey(browser, language)
    browser.close()

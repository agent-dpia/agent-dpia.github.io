"""A DPO records three purposes, revises one test and checks the same content after an offline restart."""
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(os.environ['DPIA_BASE_URL'])

    def click(name):
        page.get_by_role('button', name=name, exact=True).click()

    def visit(path):
        existing = page.locator('.purpose-editor').first.element_handle()
        page.evaluate('path => location.hash = path', path)
        page.wait_for_function('element => !element.isConnected', arg=existing)
        if path != 'document':
            page.locator('.purpose-editor').first.wait_for()

    def layout():
        for width in (320, 390, 780, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page.url, width)

    cards = page.locator('.purpose-card')

    def at(index, key):
        return cards.nth(index).locator('[data-purpose-field="'+key+'"]')

    def expand(index):
        card = cards.nth(index)
        if card.get_attribute('open') is None:
            card.locator('summary').first.click()

    expect(page.locator('#offline-state')).to_contain_text('Pripravené offline', timeout=20000)
    click('Začať novú DPIA')
    page.get_by_label('Názov DPIA').fill('Kontrola troch účelov')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať posúdenie')
    page.locator('#simple-full').click()
    page.locator('#purpose-result').fill('Vybavenie reklamácie')
    page.locator('#purpose-people').fill('pracovníkov podpory')
    page.locator('#purpose-data').fill('číslo objednávky')
    page.locator('#purpose-why').fill('Spojenie so správnou objednávkou')
    expect(cards).to_have_count(0)
    click('Prevziať úvodný opis')
    expect(at(0, 'name')).to_have_value('Vybavenie reklamácie')
    click('Prevziať úvodný opis')
    expect(cards).to_have_count(1)
    for i, name in enumerate(['Dohoda o splátkach', 'Hodnotenie pracovníkov'], 1):
        click('Pridať účel')
        expect(at(i, 'name')).to_have_value('')
        at(i, 'name').fill(name)
        at(i, 'data').fill('Doplnkové údaje '+str(i))
        at(i, 'why').fill('Údaje potrebné pre '+name)
    expect(page.locator('.paper')).to_contain_text('Dohoda o splátkach')
    layout()
    visit('guide/F25')
    at(0, 'basis').wait_for(state='attached')
    expect(cards).to_have_count(3)
    for i, basis in enumerate(['b', 'c', 'f']):
        expand(i)
        expect(at(i, 'basis')).to_have_value('')
        at(i, 'phase').fill('Overenie žiadosti')
        at(i, 'role').fill('Naša organizácia je prevádzkovateľ')
        at(i, 'owner').fill('Vedúca tímu')
        at(i, 'basis').select_option(basis)
        at(i, 'reason').fill('Dôvod '+str(i))
        at(i, 'conditions').fill('Podmienky '+str(i))
        at(i, 'source').fill('Podklad '+str(i))
        at(i, 'result').fill('Záver '+str(i))
    expect(page.locator('[data-purpose-field="interest"]')).to_have_count(1)
    at(2, 'interest').fill('Konkrétny záujem')
    at(2, 'necessity').fill('Iná možnosť')
    at(2, 'balance').fill('Predbežný výsledok')
    layout()
    at(2, 'basis').select_option('b')
    click('Zrušiť')
    expect(at(2, 'basis')).to_have_value('f')
    expect(at(2, 'balance')).to_have_value('Predbežný výsledok')
    visit('guide/F26')
    expect(cards).to_have_count(1)
    expect(at(0, 'balance')).to_have_value('Predbežný výsledok')
    at(0, 'balance').fill('Revidované vyváženie')
    expect(page.locator('.paper')).to_contain_text('Revidované vyváženie')
    expect(page.locator('.paper')).not_to_contain_text('Dohoda o splátkach')
    visit('worksheets/k03')
    expect(cards).to_have_count(3)
    expect(at(0, 'reason')).to_have_value('Dôvod 0')
    expect(at(1, 'source')).to_have_value('Podklad 1')
    expect(at(2, 'balance')).to_have_value('Revidované vyváženie')
    layout()
    visit('document')
    document = page.locator('#print-document')
    for answer in ['Vybavenie reklamácie', 'Dohoda o splátkach', 'Hodnotenie pracovníkov', 'Revidované vyváženie']:
        expect(document).to_contain_text(answer)
    expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')
    context.set_offline(True)
    page.reload()
    click('Otvoriť DPIA')
    page.locator('#navigation a[href="#simple/1"]').wait_for()
    page.evaluate('location.hash = "guide/F25"')
    expect(cards).to_have_count(3)
    expect(at(2, 'balance')).to_have_value('Revidované vyváženie')
    expand(2)
    at(2, 'basis').select_option('unknown')
    click('Zmeniť a odstrániť pôvodné údaje')
    expect(page.locator('[data-purpose-field="interest"]')).to_have_count(0)
    expect(at(2, 'reason')).to_have_value('')
    expect(at(1, 'reason')).to_have_value('Dôvod 1')
    assert not errors, errors
    print('PASS three purposes, legal bases, interest steps, expert view, summary and offline edit')
    browser.close()

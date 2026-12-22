"""Test both risk estimates, explicit scale choice, task links and catalogue tallies."""
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    page = browser.new_page(viewport={'width': 1280, 'height': 850})
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(os.environ['DPIA_BASE_URL'])

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def visit(path, selector):
        page.evaluate('(path) => location.hash = path', path)
        page.locator(selector).first.wait_for(state='visible')

    def key(name):
        return page.locator('[data-key="' + name + '"]')

    def layout():
        for width in [320, 390, 680, 681, 760, 768, 1280]:
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, page.url)

    button('Začať novú DPIA').click()
    page.get_by_label('Názov DPIA', exact=True).fill('Skúšobný splátkový kalendár')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    button('Začať posúdenie').click()
    page.locator('#simple-full').click()
    page.locator('#purpose-result').wait_for()
    visit('risks', '.catalog-count')
    counts = page.locator('.catalog-count')
    expect(counts).to_contain_text('Bez výberu · 24')
    for rid, selected, reason in [
        ('R12', 'yes', 'Samostatné vystavenie splátok.'),
        ('R06', 'uncertain', ''),
        ('R02', 'no', ''),
        ('R04', 'no', 'Podmienky vždy stanoví človek.')
    ]:
        row = page.locator('[data-catalog=' + rid + ']')
        row.locator('summary').first.click()
        row.locator('select').select_option(selected)
        if reason:
            row.locator('textarea').fill(reason)
        row.locator('summary').first.click()
    expect(counts).to_contain_text('Bez výberu · 20')
    expect(counts).to_contain_text('Na overenie · 1')
    expect(counts).to_contain_text('Chýba dôvod · 1')
    expect(counts).to_contain_text('Treba pridať riziko · 1')
    expect(counts).to_contain_text('23 z 24')
    row = page.locator('[data-catalog=R12]')
    before = row.locator('.catalog-title').inner_text()
    search = page.get_by_label('Hľadať v katalógu')
    search.fill('R12')
    expect(counts).to_contain_text('23 z 24')
    assert before == row.locator('.catalog-title').inner_text()
    row.locator('summary').first.click()
    button('Pridať toto riziko').click()
    expect(key('title')).to_have_value('Agent zmení alebo vymaže niečo, čo nemal')
    key('title').fill('Neoprávnené splátky')
    expect(key('cause')).to_have_value('')
    for stage in ['inherent', 'residual']:
        for field in ['Severity', 'Likelihood', 'Level']:
            expect(key(stage + field)).to_be_visible()
            expect(key(stage + field)).to_have_value('')
    layout()
    key('inherentSeverity').select_option('Z4')
    key('inherentLikelihood').select_option('P4')
    expect(key('inherentLevel')).to_have_value('')
    button('Použiť návrh stupnice').click()
    expect(key('inherentLevel')).to_have_value('critical')
    key('residualSeverity').select_option('Z2')
    key('residualLikelihood').select_option('P2')
    expect(key('residualLevel')).to_have_value('')
    button('Použiť návrh stupnice').click()
    expect(key('residualLevel')).to_have_value('medium')
    expect(key('inherentLevel')).to_have_value('critical')
    expect(key('legalHigh')).to_have_value('')
    key('residualSeverity').select_option('unknown')
    expect(button('Použiť návrh stupnice')).to_have_count(0)
    expect(key('residualLevel')).to_have_value('medium')
    layout()
    visit('controls', '[data-catalog=C12]')
    page.locator('[data-catalog=C12] summary').first.click()
    button('Pridať toto opatrenie').click()
    picker = page.locator('.risk-picker')
    checkbox = picker.get_by_label('Neoprávnené splátky')
    expect(checkbox).not_to_be_checked()
    checkbox.check()
    expect(page.locator('.linked-items')).to_contain_text('Neoprávnené splátky')
    checkbox.uncheck()
    expect(page.locator('.linked-items')).not_to_contain_text('Neoprávnené splátky')
    checkbox.check()
    layout()
    visit('gates/G01', '.gate-gaps')
    gap = page.locator('.gate-gaps a[href="#simple/3/F27"]')
    expect(gap).to_have_count(1)
    if not gap.is_visible():
        gap.locator('xpath=ancestor::details[1]').locator('summary').first.click()
    gap.click()
    expect(page.locator('.simple-extra[data-field="F27"][open]')).to_be_visible()
    layout()
    assert not errors, errors
    print('PASS explicit scale choice and unknown values, visible estimates, catalogue counters, risk links and decision context')
    browser.close()

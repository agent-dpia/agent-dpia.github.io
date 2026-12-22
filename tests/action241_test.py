"""Verify that choosing a risk offers its safeguards without adopting or testing them."""
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    page = browser.new_page(viewport={'width': 1280, 'height': 850})
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(os.environ['DPIA_BASE_URL'] + '?lang=sk', wait_until='networkidle')
    loc = page.locator

    def click(name):
        page.get_by_role('button', name=name, exact=True).click()

    def visit(path, selector):
        page.evaluate('path => location.hash = path', path)
        loc(selector).first.wait_for()

    def panel(key):
        loc('[data-action-panel=' + key + '] > summary').click()

    def form(key):
        return loc('[data-action-field=' + key + ']')

    def layout():
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page.url, width)

    click('Začať novú DPIA')
    page.get_by_label('Názov DPIA').fill('EnerGo')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať posúdenie')
    page.locator('#simple-full').click()
    loc('#purpose-result').wait_for()
    visit('risks', '[data-catalog=R12]')
    risk = loc('[data-catalog=R12]')
    risk.locator('summary').first.click()
    risk.locator('select').select_option('yes')
    risk.locator('textarea').fill('Duplicitné splátky')
    click('Pridať toto riziko')
    loc('[data-key=title]').fill('Duplicitné splátky')
    click('Pridať vlastné opatrenie')
    loc('.risk-picker').wait_for()
    loc('[data-key=title]').fill('Jedna zmena na účet')
    visit('guide/F19', '.system-editor')
    click('Pridať úkon')
    form('type').select_option('finance')
    form('authority').select_option('automatic')
    form('description').fill('Zápis splátok do 300 €')
    panel('access')
    form('permission').select_option('write')
    for key in ('people', 'tool', 'scope', 'enforcement'):
        form(key).fill('Test ' + key)
    panel('oversight')
    form('timing').select_option('after')
    form('operator').fill('Referent')
    form('reversal').select_option('yes')
    form('remedy').fill('Odstrániť druhý zápis')
    panel('tests')
    control = loc('[name=controlIds]')
    related = loc('.action-suggestions')
    alert = loc('.action-notice')
    totals = loc('.action-counts b')
    expect(related).to_have_count(0)
    loc('[name=riskIds]').check()
    expect(alert).to_contain_text('K úkonu doplňte opatrenie a skúšku.')
    expect(related).to_contain_text('Týka sa rizika 1')
    expect(related).to_contain_text('Jedna zmena na účet')
    expect(control).not_to_be_checked()
    expect(totals).to_have_text(['1', '0', '0'])
    layout()
    visit('todo', 'a[href="#guide/F19/tests/1"]')
    loc('a[href="#guide/F19/tests/1"]').first.click()
    expect(related).to_be_visible()
    loc('#ui-language').select_option('en')
    expect(related).to_contain_text('Linked to risk 1')
    expect(alert).to_contain_text('Add a safeguard and a test')
    expect(control).not_to_be_checked()
    layout()
    related.locator('input').check()
    expect(alert).to_contain_text('Add a test to this action.')
    expect(totals).to_have_text(['1', '1', '0'])
    expect(loc('.action-test')).to_have_count(0)
    click('Add test')
    form('name').fill('Repeated request')
    expect(form('controlId')).to_have_value('')
    form('controlId').select_option(index=1)
    loc('[name=riskIds]').uncheck()
    expect(related).to_have_count(0)
    expect(control).to_be_checked()
    expect(totals).to_have_text(['0', '1', '1'])
    expect(alert).to_contain_text('Add a risk to this action.')
    loc('[name=riskIds]').check()
    expect(related.locator('input')).to_be_checked()
    expect(form('name')).to_have_value('Repeated request')
    expect(form('controlId')).to_have_value(control.input_value())
    control.click()
    expect(control).to_be_checked()
    expect(loc('.action-controls')).to_contain_text('First unlink this record')
    assert not errors, errors
    print('PASS bilingual action prompts, explicit safeguard selection and preserved test links')
    browser.close()

"""Verify a financial action, its linked risks, and three distinct test cases in an isolated profile."""
import json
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

    def visit(path, selector):
        page.evaluate('path => location.hash = path', path)
        page.locator(selector).first.wait_for()

    def layout():
        for width in (320, 390, 780, 1280):
            page.set_viewport_size({'width':width, 'height':850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page.url, width)

    def form(key, container=page):
        return container.locator('[data-action-field="' + key + '"]')

    def panel(name):
        page.locator('[data-action-panel="'+name+'"] > summary').click()

    expect(page.locator('#offline-state')).to_contain_text('Pripravené offline', timeout=20000)
    click('Začať novú DPIA')
    page.get_by_label('Názov DPIA').fill('Skúšky splátok')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať posúdenie')
    page.locator('#simple-full').click()
    click('Pridať účel')
    page.locator('[data-purpose-field=name]').fill('Dohoda o splátkach')
    visit('risks','[data-catalog=R12]')
    catalog = page.locator('[data-catalog=R12]')
    catalog.locator('summary').first.click()
    catalog.locator('select').select_option('yes')
    catalog.locator('textarea').fill('Opakovaný zápis môže spôsobiť dva dlhy.')
    click('Pridať toto riziko')
    page.locator('[data-key=title]').fill('Duplicitný zápis')
    click('Pridať vlastné opatrenie')
    page.locator('[data-key=title]').fill('Jedna zmena na účet')
    page.locator('[data-key=state]').select_option('planned')
    click('Pridať a prepojiť podklad')
    page.locator('[data-key=code]').fill('Protokol A')
    page.locator('[data-key=status]').select_option('requested')

    visit('guide/F19','.system-editor')
    click('Pridať úkon')
    form('type').select_option('finance')
    form('authority').select_option('automatic')
    form('description').fill('Zápis splátok pri dlhu do 300 €')
    page.locator('[name=sending][value=person]').check()
    page.locator('[name=worker][value=stop]').check()
    panel('access')
    expect(page.locator('[name=purposeIds]')).not_to_be_checked()
    page.locator('[name=purposeIds]').check()
    form('people').fill('Zákazníci s nedoplatkom')
    form('tool').fill('Fakturačná aplikácia')
    form('permission').select_option('write')
    form('scope').fill('Jedna zmena na účet')
    form('enforcement').fill('Kontrola pri zápise')
    panel('oversight')
    form('timing').select_option('after')
    form('operator').fill('Referent po zápise')
    form('reversal').select_option('partial')
    form('remedy').fill('Zrušenie duplicity')
    panel('tests')
    for key in ('riskIds','controlIds','evidenceIds'):
        item = page.locator('[name='+key+']')
        expect(item).not_to_be_checked()
        item.check()

    for i, (name, state) in enumerate([('Hranica sumy', 'pass'), ('Zámena účtu', 'planned'), ('Druhý zápis', 'fail')]):
        click('Pridať skúšku')
        trial = page.locator('.action-test').nth(i)
        expect(form('name', trial)).to_have_value('')
        form('name', trial).fill(name)
        form('expected', trial).fill('Nesprávny pokus zastaviť')
        form('controlId', trial).select_option(index=1)
        form('evidenceId', trial).select_option(index=1)
        form('status', trial).select_option(state)
        if state != 'planned':
            form('actual', trial).fill('Zastavený' if state == 'pass' else 'Vznikli dve splátky')
    expect(page.locator('.action-test').first).to_contain_text('Preverte zavedenie')
    page.locator('[name=evidenceIds]').click()
    expect(page.locator('[name=evidenceIds]')).to_be_checked()
    expect(page.locator('.action-assurance')).to_contain_text('Najprv odpojte')
    expect(page.locator('.paper')).to_contain_text('Pracovník môže odoslanie zastaviť')
    expect(page.locator('.paper')).to_contain_text('Zatiaľ iba plán')
    layout()
    visit('document','#print-document')
    for text in ['Hranica sumy', 'Zámena účtu', 'Druhý zápis', 'Vznikli dve splátky',
                 'Dohoda o splátkach', 'Jedna zmena na účet', 'Protokol A', 'Referent po zápise']:
        expect(page.locator('#print-document')).to_contain_text(text)
    with page.expect_download() as job:
        click('Záloha JSON')
    data=json.loads(job.value.path().read_text())
    project=data['projects'][0]
    detail=project['system']['actions'][0]['details']
    assert data['version'] == 7 and len(detail['tests'])==3
    assert detail['tests'][0]['evidenceId']==project['evidence'][0]['id']
    assert detail['purposeIds']==[project['purposes'][0]['id']]
    assert project['controls'][0]['state']=='planned' and project['controls'][0]['validation']!='pass'
    context.set_offline(True)
    page.reload()
    click('Otvoriť DPIA')
    page.locator('#navigation a[href="#simple/1"]').wait_for()
    visit('guide/F19','.system-editor')
    panel('tests')
    expect(page.locator('.action-test')).to_have_count(3)
    expect(form('status',page.locator('.action-test').last)).to_have_value('fail')
    expect(page.locator('[name=controlIds]')).to_be_checked()
    panel('access')
    expect(page.locator('[name=purposeIds]')).to_be_checked()
    expect(form('tool')).to_have_value('Fakturačná aplikácia')
    assert not errors, errors
    print('PASS action scope, purpose and risk links, planned control, three distinct trials, offline retention')
    browser.close()

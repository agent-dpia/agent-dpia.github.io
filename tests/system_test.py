"""One fictional business handles replies and instalments with different authorisations."""
import json
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(6200)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(os.environ['DPIA_BASE_URL'])
    expect(page.locator('#offline-state')).to_contain_text('Pripravené offline', timeout=20000)

    def click(label):
        page.get_by_role('button', name=label, exact=True).click()

    def visit(path, selector):
        page.evaluate('path => location.hash = path', path)
        page.locator(selector).first.wait_for()

    def layout():
        for w in (320,390,780,1280):
            page.set_viewport_size({'width':w,'height':850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page.url, w)

    page.get_by_text('Pozrieť ukážku', exact=True).click()
    page.locator('[name=example][value=person]').check()
    expect(page.locator('.paper')).to_contain_text('opraviť alebo zastaviť')
    page.locator('[name=example][value=agent]').check()
    expect(page.locator('.paper')).to_contain_text('pokyn na zmenu príjemcu')
    expect(page.locator('.paper')).not_to_contain_text('opraviť alebo zastaviť')
    click('Začať vlastnú DPIA')
    page.get_by_label('Názov DPIA').fill('EnerGo skúška')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať posúdenie')
    page.locator('#simple-full').click()
    page.locator('#purpose-result').fill('Pripraviť vyjadrenie a založiť splátky')
    page.locator('#purpose-people').fill('zákazníkov')
    page.locator('#purpose-data').fill('e-mail a stav účtu')
    page.locator('#purpose-why').fill('Overenie dlhu')
    click('Pokračovať')
    page.get_by_role('combobox',name='Typ systému AI',exact=True).select_option('agent')
    click('Pridať úkon')
    row = page.locator('.system-step')
    row.locator('[data-action-field=type]').select_option('finance')
    row.locator('[data-action-field=authority]').select_option('automatic')
    page.locator('[name=sending][value=person]').check()
    page.locator('[name=worker][value=stop]').check()
    click('Pokračovať')
    expect(page.locator('.inline-error')).to_contain_text('Pri úkone 1')
    row.locator('[data-action-field=description]').fill('Pri dlhu do 300 € vzniknú zákazníkovi splátky.')
    expect(page.locator('.paper')).to_contain_text('Finančný úkon')
    expect(page.locator('.paper')).to_contain_text('Pracovník môže odoslanie zastaviť')
    layout()
    click('Pokračovať')
    page.locator('.question-block h1').filter(has_text='činnosti a verzie').wait_for()
    visit('guide/F33','.answer-form [name=F33]')
    expect(page.locator('.answer-form')).to_contain_text('Kontrola správy sama osebe nemusí stačiť')
    visit('guide/F22','.answer-form [name=F22]')
    expect(page.locator('.answer-form')).to_contain_text('technicky overuje')
    visit('risks','[data-catalog=R12]')
    row12 = page.locator('[data-catalog=R12]')
    row12.locator('summary').first.click()
    expect(row12).to_contain_text('záväzky')
    row12.locator('select').select_option('yes')
    row12.locator('textarea').fill('Automatický zápis do systému')
    click('Pridať toto riziko')
    page.locator('[data-key=harm]').fill('Chybná splátka')
    visit('todo','.priorities')
    expect(page.locator('.priorities')).to_contain_text('Riziká s chýbajúcim hodnotením · 1')
    for key in ('F46','F48'):
        visit('guide/'+key,'.risk-overview')
        expect(page.locator('.risk-overview')).to_contain_text('Chybná splátka')
        expect(page.locator('.risk-overview')).to_contain_text('Treba posúdiť')
        layout()
    visit('document','#print-document')
    expect(page.locator('#print-document')).to_contain_text('do 300 €')
    expect(page.locator('#print-document')).to_contain_text('nemá určený stupeň')
    with page.expect_download() as job:
        click('Záloha JSON')
    data = json.loads(job.value.path().read_text())
    assert data['version'] == 7 and data['projects'][0]['system']['actions'][0]['authority'] == 'automatic'
    assert 'EnerGo' not in job.value.suggested_filename
    context.set_offline(True)
    page.reload()
    click('Otvoriť DPIA')
    page.locator('#navigation a[href="#simple/1"]').wait_for()
    visit('guide/F19','.system-editor')
    expect(row.locator('[data-action-field=description]')).to_have_value('Pri dlhu do 300 € vzniknú zákazníkovi splátky.')
    expect(page.locator('[name=sending][value=person]')).to_be_checked()
    # A classification tool can be assessed without messaging or autonomous decisions.
    page.get_by_role('combobox',name='Typ systému AI',exact=True).select_option('classifier')
    page.locator('[name=sending][value=none]').check()
    click('Zmeniť postup')
    row.locator('[data-action-field=type]').select_option('classify')
    row.locator('[data-action-field=authority]').select_option('proposal')
    row.locator('[data-action-field=description]').fill('Návrh kategórie upraví referent.')
    expect(page.locator('.paper')).to_contain_text('Klasifikácia alebo predikcia')
    expect(page.locator('.paper')).to_contain_text('Systém iba pripraví návrh')
    expect(page.locator('.paper')).not_to_contain_text('Finančný úkon')
    expect(page.locator('.paper')).not_to_contain_text('Pracovník môže odoslanie zastaviť')
    assert not errors,errors
    print('PASS two distinct authorisations, risk suggestions and open tasks, document, v7 backup, offline restart')
    browser.close()

"""Fictional two-country screening. Exercise both languages, offline sources and restore."""
import json
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(viewport={'width': 390, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(8000)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    context.on('request', lambda req: requests.append((req.method, req.url)))
    base = os.environ['DPIA_BASE_URL']
    page.goto(base + '?lang=en')
    find = page.locator
    paper = find('#print-document')
    title = 'Assessment of the need for a DPIA'

    def click(text):
        page.get_by_role('button', name=text, exact=True).click()

    def save(text):
        with page.expect_download() as job:
            click(text)
        return job.value.path().read_bytes()

    expect(find('#offline-state')).to_contain_text('Ready offline', timeout=30000)
    expect(find('#ui-language')).to_have_value('en')
    click('Do I need a DPIA?')
    page.get_by_label('Screening name').fill('LumiShop trial')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Start screening')
    expect(find('#screen-controller')).to_have_value('')
    page.get_by_label('Who is the controller?', exact=True).fill('LumiShop')
    find('#screen-operation').fill('Sort billing complaints and draft replies for staff.')
    find('#screen-sector').fill('Online retail')
    expect(find('.screen-sources a[href*="eur-lex"]')).to_have_attribute(
        'href', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng')
    click('Continue')
    expect(find('.screen-item')).to_have_count(9)
    expect(find('.screen-item input:checked')).to_have_count(0)
    question = find('[data-question="criteria-sensitive"]')
    question.get_by_role('radio', name='Yes', exact=True).check()
    question.get_by_label('Why?', exact=True).fill('Some invoices contain financial details.')
    # The DPO still needs input from colleagues. A partial report should be usable.
    click('Continue')
    click('Continue')
    expect(find('.screen-country')).to_have_count(0)
    for i, country in enumerate(['Ireland', 'Portugal']):
        click('Add country or authority')
        prefix = f'#country-{i}-'
        find(prefix + 'country').fill(country)
        find(prefix + 'authority').fill('Fictional authority for ' + country)
        find(prefix + 'source').fill('Test list for ' + country)
        find(prefix + 'required').select_option('open' if i else 'no')
    click('Continue')
    expect(find('#screen-outcome')).to_have_value('')
    click('Show result')
    expect(paper).to_have_attribute('lang', 'en')
    expect(paper).to_contain_text(title)
    expect(paper).to_contain_text('In progress')
    expect(paper).to_contain_text('Some invoices contain financial details.')
    expect(paper).to_contain_text('Portugal')
    assert paper.locator('a[href^="#library/"]').count() >= 3
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    backup = save('JSON backup')
    before = json.loads(backup)['projects'][0]
    assert before['screenOnly'] and len(before['screening']['countries']) == 2

    context.set_offline(True)
    find('#report-language').select_option('en')
    expect(find('#report-language')).to_have_value('en')
    find('#ui-language').select_option('sk')
    expect(find('html')).to_have_attribute('lang', 'sk')
    expect(paper).to_contain_text(title)
    md = save('Stiahnuť Markdown').decode()
    for snippet in [title, 'https://agent-dpia.github.io/?lang=en#library/dpia-agenticka-ai%2F01-dpia-sablona.md/f09/en/',
                    'WP248', 'Ireland', 'Test list for Portugal']:
        assert snippet in md, snippet
    find('#report-language').select_option('')
    expect(paper).to_contain_text('Posúdenie potreby DPIA')
    expect(paper).to_contain_text('Some invoices contain financial details.')
    assert json.loads(save('Záloha JSON'))['projects'][0]['screening'] == before['screening']
    page.reload()
    click('Otvoriť screening')
    expect(paper).to_have_attribute('lang', 'sk')
    find('#ui-language').select_option('en')
    expect(paper).to_contain_text(title)
    click('Continue to full DPIA')
    click('Continue to DPIA')
    page.locator('#simple-full').click()
    expect(find('#purpose-result')).to_have_value('')
    page.get_by_role('link', name='Document', exact=True).click()
    converted = json.loads(save('JSON backup'))['projects'][0]
    assert converted['id'] == before['id'] and not converted.get('screenOnly')
    assert converted['screening'] == before['screening']

    find('.brand').click()
    page.get_by_role('button', name='Restore from backup').click()
    find('#import-file').set_input_files({'name': 'screen.json', 'mimeType': 'application/json', 'buffer': backup})
    click('Confirm import')
    expect(find('.project-card')).to_have_count(2)
    click('Open screening')
    expect(paper).to_contain_text('Test list for Portugal')
    paper.locator('a[href*="04-register-zdrojov.md"]').first.click()
    expect(find('.editor article')).to_contain_text('Source register')
    expect(find('.editor article')).to_contain_text('English text on EUR-Lex')
    assert not errors, errors
    assert all(method == 'GET' and url.startswith(base) and 'LumiShop' not in url for method, url in requests)
    browser.close()
    print('PASS English screening, two countries, independent offline languages, conversion, import and sources')

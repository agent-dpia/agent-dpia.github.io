"""Follow a DPO's English assessment through linked safeguards, evidence and bilingual exports."""
import json
import os
import re
from playwright.sync_api import sync_playwright, expect

# Include a Slovak entry deliberately. A language change must leave user text untouched.
REASON = 'Objednávky patria rôznym ľuďom.'
RISK = 'Another customer sees the order'
SAFEGUARD = 'Restrict access to the current case'
EVIDENCE = 'Case isolation protocol'
SK_WORD = re.compile(r'\b(?:Riziká|Zatiaľ|Doplniť|Neisté|Podklady|Zdroje|Prehľad|Odpoveď|'
                     r'Vyberte|Otvorené|Rozhodnutie|Zodpovedá|Neurčené|Kontrola|Opatrenie)\b'
                     r'|\w*[äčďĺľňôŕšťž]\w*', re.I)


def english(text):
    text = re.sub(r'\]\(https://agent-dpia\.github\.io/\?lang=en#library/[^)]+\)', ']', text.replace(REASON, ''))
    unexpected = [m.group() for m in SK_WORD.finditer(text)]
    assert not unexpected, unexpected[:20]
    assert 'undefined' not in text


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    page = browser.new_page(viewport={'width': 1280, 'height': 850})
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(os.environ['DPIA_BASE_URL'] + '?lang=en')

    def click(name):
        page.get_by_role('button', name=name, exact=True).click()

    def key(name):
        return page.locator('[data-key="' + name + '"]')

    def catalogue(name, count):
        page.locator('#navigation a[href="#guide"]').click()
        page.get_by_role('link', name='All topics', exact=True).click()
        page.get_by_role('link', name=name, exact=True).first.click()
        items = page.locator('[data-catalog]')
        expect(items).to_have_count(count)
        # Includes text in closed disclosures, not just the current card.
        english(' '.join(items.all_text_contents()))

    def download(label):
        with page.expect_download() as job:
            click(label)
        return job.value.path().read_text(encoding='utf-8-sig')

    def layout():
        for width in (320, 390, 680, 681, 760, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, page.url)

    ui, language = page.locator('#ui-language'), page.locator('#report-language')
    expect(ui).to_have_value('en')
    click('Start a new DPIA')
    page.get_by_label('DPIA name', exact=True).fill('Customer service test')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Start assessment')
    page.locator('#simple-full').click()
    page.locator('#purpose-result').wait_for()
    catalogue('Risks', 24)
    expect(page.locator('.catalog-count')).to_contain_text('No selection · 24')
    page.get_by_label('Search the catalogue').fill('R13')
    row = page.locator('[data-catalog=R13]')
    row.locator('summary').first.click()
    row.locator('.details-source summary').click()
    expect(row.locator('.details-source')).to_contain_text('Data crossing boundaries')
    expect(row.locator('select')).to_have_value('')
    row.locator('select').select_option('yes')
    row.locator('textarea').fill(REASON)
    layout()
    click('Add this risk')
    expect(key('cause')).to_have_value('')
    key('title').fill(RISK)
    key('cause').fill('A request refers to the wrong account.')
    key('harm').fill('The customer loses confidentiality.')
    for stage, score, level in [('inherent', '4', 'critical'), ('residual', '2', 'medium')]:
        key(stage + 'Severity').select_option('Z' + score)
        key(stage + 'Likelihood').select_option('P' + score)
        expect(key(stage + 'Level')).to_have_value('')
        click('Use suggested rating')
        expect(key(stage + 'Level')).to_have_value(level)
    expect(key('legalHigh')).to_have_value('')
    page.locator('summary').filter(has_text='Suggested safeguards for this risk').click()
    expect(page.locator('.pick-control')).to_have_count(4)
    page.get_by_role('button', name='Add and link', exact=True).first.click()
    expect(page.locator('.risk-picker').get_by_label(RISK)).to_be_checked()
    key('title').fill(SAFEGUARD)
    key('description').fill('Bind the lookup to the verified account.')
    key('state').select_option('planned')
    english(page.locator('#content').text_content())
    click('Add and link evidence')
    key('code').fill(EVIDENCE)
    key('content').fill('Planned comparison of two synthetic accounts.')
    key('status').select_option('requested')
    expect(page.locator('#save-state')).to_have_text('Saved in this browser')
    english(page.locator('#content').text_content())
    catalogue('Safeguards', 26)
    row = page.locator('[data-catalog=C08]')
    row.locator('summary').first.click()
    row.locator('.details-source summary').click()
    expect(row.locator('.details-source')).to_contain_text('T08 — validation scenario')
    layout()
    page.locator('#navigation a[href="#document"]').click()
    paper = page.locator('#print-document')
    expect(paper).to_have_attribute('lang', 'en')
    expect(paper).to_contain_text(RISK)
    expect(paper).to_contain_text(SAFEGUARD)
    english(paper.inner_text())
    page.get_by_role('link', name='Main assessment only', exact=True).click()
    expect(paper.locator('a[data-target]')).to_have_count(57)
    expect(paper.locator('h2,h3,h4')).to_have_count(45)
    expect(paper).to_contain_text('0 Overview of processing')
    english(paper.inner_text())
    page.get_by_role('link', name='Audit annex', exact=True).click()
    expect(paper).to_contain_text('Source register')
    expect(paper).to_contain_text(REASON)
    assert paper.locator('a[href^="#library/"]').count() > 57
    english(paper.inner_text())
    page.get_by_role('link', name='Entire document', exact=True).click()
    layout()
    body = download('Download Markdown')
    english(body)
    assert all(v in body for v in (RISK, SAFEGUARD, EVIDENCE, REASON, 'F14', 'R13', 'C08', 'T08', 'Audit annex'))
    assert '](https://agent-dpia.github.io/?lang=en#library/' in body and '?lang=sk#library/' not in body
    assert '](podklady' not in body
    baseline = json.loads(download('JSON backup'))['projects'][0]
    assert baseline['risks'][0]['sourceId'] == 'R13' and baseline['controls'][0]['sourceId'] == 'C08'
    assert len(baseline['guide']['links']) == 2

    # Both UI/report combinations must keep the same record, text and identifiers.
    language.select_option('sk')
    expect(ui).to_have_value('en')
    expect(paper).to_have_attribute('lang', 'sk')
    slovak = download('Download Markdown')
    assert all(t in slovak for t in (REASON, RISK, SAFEGUARD, '0 Prehľad spracúvania', 'Auditná príloha'))
    assert '](https://agent-dpia.github.io/?lang=sk#library/' in slovak and '?lang=en#library/' not in slovak
    assert '](podklady' not in slovak
    language.select_option('en')
    expect(paper).to_have_attribute('lang', 'en')
    ui.select_option('sk')
    expect(paper).to_have_attribute('lang', 'en')
    expect(page.locator('html')).to_have_attribute('lang', 'sk')
    english(download('Stiahnuť Markdown'))
    again = json.loads(download('Záloha JSON'))['projects'][0]
    for field in ('id', 'risks', 'controls', 'evidence', 'dispositions'):
        assert again[field] == baseline[field], field
    assert again['guide']['links'] == baseline['guide']['links']
    assert not errors, errors
    browser.close()
    print('PASS English catalogues, linked risk, safeguard, evidence, assessment, audit and mixed-language exports')

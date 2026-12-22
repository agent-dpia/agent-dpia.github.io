"""Reproduce the two-account test and a management review in both languages."""
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as runtime:
    browser = runtime.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(os.environ['DPIA_BASE_URL'] + '?lang=en')
    find = page.locator

    def button(label):
        return page.get_by_role('button', name=label, exact=True)

    def visit(path, selector):
        page.evaluate('path => location.hash = path', path)
        find(selector).first.wait_for()

    def key(name):
        return find('[data-key="' + name + '"]')

    def check_layout():
        for width in (320, 390, 680, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page.url, width)

    def link_action():
        link = button('Link to Read or retrieve information')
        expect(link).to_be_visible()
        link.click()
        expect(find('.action-record-link')).to_contain_text('Linked')

    button('Start a new DPIA').click()
    page.get_by_label('DPIA name', exact=True).fill('Returns assistant')
    button('Start assessment').click()
    page.locator('#simple-full').click()
    find('#purpose-result').wait_for()
    visit('guide/F19', '.system-editor')
    button('Add an action').click()
    find('[data-action-field=type]').select_option('read')
    find('[data-action-field=authority]').select_option('automatic')
    find('[data-action-field=description]').fill('Retrieve one order')
    visit('risks', '[data-catalog=R13]')
    row = find('[data-catalog=R13]')
    row.locator('summary').first.click()
    row.locator('select').select_option('yes')
    row.locator('textarea').fill('Someone enters an incorrect order reference.')
    button('Add this risk').click()
    key('title').fill('Order shown to the wrong account')
    key('residualBasis').select_option('projected')
    key('residualLevel').select_option('medium')
    key('legalHigh').select_option('no')
    key('legalHighReason').fill('Only if the test succeeds.')
    link_action()
    find('summary').filter(has_text='Suggested safeguards for this risk').click()
    button('Add and link').first.click()
    for name in ('critical', 'owner', 'state', 'results', 'validation', 'date', 'remediation', 'retest'):
        expect(key(name)).to_have_count(1)
        expect(key(name)).to_be_visible()
        expect(key(name)).to_have_value('')
    key('critical').select_option('yes')
    key('owner').fill('IT lead')
    key('method').fill('Read two synthetic orders.')
    key('criterion').fill('Reject any account mismatch.')
    key('description').fill('Check ownership at the order service.')
    key('state').select_option('implemented')
    status = find('.safeguard-stages')
    expect(status).to_contain_text('Basic plan recorded')
    expect(status).to_contain_text('Implemented')
    expect(status).to_contain_text('No result yet')
    expect(find('.record-state')).to_contain_text('pending')
    expect(find('.test-followup')).not_to_be_visible()
    key('validation').select_option('fail')
    key('results').fill('Test account A could read an order for B.')
    key('remediation').fill('IT lead by 8 January')
    key('retest').fill('Repeat both cases after correction.')
    expect(status).to_contain_text('Failed')
    expect(find('.test-followup')).to_contain_text('IT lead')
    expect(find('.record-state')).to_contain_text('Reassess risk')
    expect(find('.record-state')).to_contain_text('Test failed')
    check_layout()
    link_action()
    button('Add and link evidence').click()
    key('code').fill('QA-17')
    key('status').select_option('verified')
    key('content').fill('The test record accurately describes the exposure.')
    link_action()
    find('.action-record-link a').click()
    for name in ('riskIds', 'controlIds', 'evidenceIds'):
        expect(find('[name=' + name + ']')).to_be_checked()
    expect(find('.action-review-links')).to_contain_text('Failed test')
    expect(find('.action-test')).to_have_count(0)
    check_layout()
    visit('gates/G03', '[data-gate=G03] .gate-gaps')
    important = find('.decision-checks')
    expect(important).to_contain_text('Test failed')
    expect(important).to_contain_text('IT lead by 8 January')
    expect(important).to_contain_text('Repeat both cases')
    expect(find('[data-gate=G03] .gate-gaps')).to_contain_text('Test failed')
    find('[data-gate=G03] [data-key=result]').select_option('blocked')
    expect(find('[data-gate=G03] .gate-state')).to_contain_text('Obstacle')
    check_layout()
    find('#ui-language').select_option('sk')
    expect(important).to_contain_text('Skúška zlyhala')
    check_layout()
    important.locator('a[href^="#risks/"]').first.click()
    expect(key('legalHigh')).to_have_value('no')
    expect(find('.record-state')).to_contain_text('Skúška zlyhala')
    find('.record-state a[href^="#controls/"]').first.click()
    expect(key('validation')).to_have_value('fail')
    expect(status).to_contain_text('Neúspech')
    check_layout()
    assert not errors, errors
    browser.close()
    print('PASS explicit action links, test results, critical failure and management review in English and Slovak')

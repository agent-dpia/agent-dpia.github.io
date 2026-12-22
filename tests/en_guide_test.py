"""Verify the English guide and offline library on an isolated local origin."""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

schema = json.loads(Path('data/schema.en.json').read_text())
base = os.environ['DPIA_BASE_URL']
out = Path(os.environ['DPIA_TEST_OUTPUT'])
unexpected = re.compile(r'\w*[äčďĺľňôŕšťž]\w*|\b(?:Zdroj|Zdroje|Riziko|Podklady|Odpoveď|Zatiaľ|Doplniť|Nastavenia)\b',re.I)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    context = browser.new_context()
    page = context.new_page()
    page.set_default_timeout(6000)
    errors, requests = [], []
    page.on('pageerror',lambda e: errors.append(str(e)))
    context.on('request',lambda r: requests.append((r.method,r.url)))
    loc = page.locator

    def english(selector):
        words = loc(selector).evaluate("""element => [element.textContent,
            ...Array.from(element.querySelectorAll('input, textarea, select, [aria-label], [title]'),
                n => [n.placeholder, n.title, n.getAttribute('aria-label')].join(' '))].join(' ')""")
        words = words.replace('Slovenčina','Slovak')
        assert not unexpected.search(words), (page.url,unexpected.findall(words)[:10])
        assert 'undefined' not in words and 'null' not in words.split()

    def screen(name, sizes=(320,390,768,1280)):
        for width in sizes:
            page.set_viewport_size(dict(width=width,height=870))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width)
            if name in ['home','guide','document'] and width in [390,1280]:
                page.screenshot(path=out/f'{name}-{width}.png')

    def click(name):
        page.get_by_role('button',name=name,exact=True).click()

    page.goto(base+'?lang=en')
    expect(loc('#offline-state')).to_have_text('Ready offline',timeout=30000)
    screen('home')
    english('#content')
    english('.mast')
    page.get_by_role('link', name='Settings',exact=True).click()
    loc('#settings-language').wait_for()
    english('#content')
    screen('settings')
    loc('#report-language').select_option('sk')
    expect(loc('#report-language')).to_have_value('sk')
    context.set_offline(True)
    page.goto(base+'?lang=en')
    page.get_by_role('link',name='Settings',exact=True).click()
    expect(loc('#report-language')).to_have_value('sk')
    loc('#report-language').select_option('')
    expect(loc('#report-language')).to_have_value('')
    loc('.brand').click()
    click('Start a new DPIA')
    page.get_by_label('DPIA name',exact=True).fill('Northwind trial')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Start assessment')
    page.locator('#simple-full').click()
    loc('#purpose-result').fill('to classify complaints')
    loc('#purpose-people').fill('for customer service agents')
    loc('#purpose-data').fill('the complaint and order number')
    loc('#purpose-why').fill('The order number locates the case')
    expect(loc('.paper')).to_contain_text('to classify complaints')
    expect(loc('.paper')).not_to_contain_text('to to classify')
    expect(loc('#save-state')).to_have_text('Saved in this browser')
    screen('guide')
    click('Use the introductory description')
    loc('.purpose-card').first.wait_for()
    page.evaluate('location.hash="guide/F25"')
    row = loc('.purpose-card').first
    row.locator('[data-purpose-field=basis]').select_option('f')
    for key,text in [('interest','Triage delays'),('necessity','Compare simpler routing'),('balance','Offer review')]:
        row.locator('[data-purpose-field='+key+']').fill(text)
    english('#content')
    expect(loc('#save-state')).to_have_text('Saved in this browser')
    for field in schema['fields']:
        key = field['id']
        old = loc('.question-block').element_handle()
        page.evaluate('id=>location.hash="guide/"+id',key)
        old.wait_for_element_state('hidden')
        loc('.question-block').wait_for()
        english('#content')
        if key == 'F57':
            expect(loc('.guided-box a[href="#simple/16"]')).to_be_visible()
            expect(loc('input[name=F57]')).to_have_count(0)
        elif key != 'F23':
            expect(loc('input[name='+key+']')).to_have_count(len(field['options']))
        if key in ['F13','F19','F25','F45','F47','F51','F56']:
            screen(key)
    loc('#navigation a[href="#document"]').click()
    paper = loc('#print-document')
    expect(paper).to_contain_text('Triage delays')
    english('#content')
    screen('document')
    page.get_by_role('link',name='Entire document',exact=True).click()
    expect(paper).to_contain_text('Offer review')
    expect(paper).to_contain_text('Compare simpler routing')
    assert page.pdf(format='A4').startswith(b'%PDF')
    loc('#report-language').select_option('en')
    loc('#ui-language').select_option('sk')
    expect(loc('html')).to_have_attribute('lang','sk')
    paper.locator('a[href*="04-register-zdrojov.md"]').first.click()
    expect(loc('.editor article')).to_have_attribute('lang','en')
    expect(loc('.editor article')).to_contain_text('English text on EUR-Lex')
    loc('#ui-language').select_option('en')
    page.get_by_role('link',name='Sources',exact=True).click()
    for doc in schema['materials']:
        if not doc['path'].endswith('.md'):
            continue
        page.get_by_role('link',name=doc['title'],exact=True).click()
        expect(loc('.editor article h1').first).to_have_text(doc['title'])
        assert loc('.editor article a[href^="javascript:"]').count()==0
        page.get_by_role('link',name='All materials',exact=True).click()
    assert not errors,errors
    assert all(verb=='GET' and url.startswith(base) and 'Northwind' not in url for verb,url in requests)
    browser.close()
    print('PASS 57 English guide questions, purpose details, 9 source documents, two languages, PDF and local offline preferences')

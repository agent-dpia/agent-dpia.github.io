"""Use the interview workflow offline in a fresh profile in each UI language."""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASE = os.environ['DPIA_BASE_URL']
assert urlsplit(BASE).hostname in ('127.0.0.1', 'localhost', '::1')


def check_backup(payload, fixture, edited_name):
    bundle = json.loads(payload)
    assert bundle['format'] == 'agentdpia-app'
    assert len(bundle['projects']) == 1
    project = bundle['projects'][0]
    screening = project['screening']
    assert not project.get('screenOnly')
    assert screening['controller'] == edited_name
    assert edited_name in project['fields']['F01']['text']
    assert screening['sector'] == ''
    assert screening['outcome'] in ('', 'open')
    assert len(screening['countries']) == 1
    assert screening['criteria']['scale']['answer'] == 'open'
    assert screening['criteria']['decision']['answer'] == 'open'
    assert project['fields']['F01']['status'] == 'working'
    assert not any(project['decision'].values())
    assert not any(gate['result'] for gate in project['gates'].values())
    assert not project['evidence']

    tasks = project['guide']['tasks']
    assert len(tasks) == 3 and not any(task['done'] for task in tasks)
    for item in fixture['items']:
        if item['kind'] in ('question', 'assumption'):
            task, = [task for task in tasks if task['field'] == item['to'][0]]
            assert item['text'] in task['question']
            assert item.get('owner', '') == task['owner']
            assert item['text'] not in project['fields'][task['field']]['text']
        elif 'S.sector' in item['to']:
            assert item['text'] not in payload
        elif 'F13' in item['to']:
            assert item['source'] in project['fields']['F13']['refs']

    risk, = project['risks']
    control, = project['controls']
    assert risk['sourceId'] == 'R13' and not risk['residualLevel']
    assert control['sourceId'] == 'C08' and control['validation'] != 'pass'
    assert control['state'] != 'implemented'
    assert {'from': risk['id'], 'to': control['id']} in project['guide']['links']
    return project


def journey(browser, lang):
    ctx = browser.new_context(accept_downloads=True, viewport={'width': 1280, 'height': 850})
    page = ctx.new_page()
    page.set_default_timeout(8000)
    # Keep the real clipboard untouched, including when a developer runs this locally.
    page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
      value: {writeText: async text => {window.copiedPrompt = text;}}
    })""")
    loc = page.locator
    errors, unexpected = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    ctx.on('request', lambda req: unexpected.append((req.method, req.url))
           if req.method != 'GET' or not req.url.startswith(BASE) else None)
    path = ROOT / 'ai' / f'example-{lang}.json'
    fixture = json.loads(path.read_text(encoding='utf-8'))
    count = len(fixture['items'])
    edited = 'QA Bookshop 27' if lang == 'en' else 'QA Knihy 27'

    def tr(en, sk):
        return en if lang == 'en' else sk

    def layout(stage):
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, stage, width)

    def download(label):
        with page.expect_download() as job:
            page.get_by_role('button', name=label, exact=True).first.click()
        return job.value.path().read_text(encoding='utf-8-sig')

    def draft_review():
        expect(loc('.ai-review')).to_be_visible()
        expect(loc('.ai-item')).to_have_count(count)
        expect(loc('.ai-item input[type=checkbox]')).to_have_count(count)
        expect(loc('.ai-item input[type=checkbox]:checked')).to_have_count(0)
        expect(loc('#ai-save')).to_be_disabled()

    try:
        page.goto(BASE + '?lang=' + lang)
        expect(loc('#offline-state')).to_contain_text(tr('Ready offline', 'Pripravené offline'), timeout=30000)
        page.wait_for_function('() => !!navigator.serviceWorker.controller')
        loc('a[href="#ai"]').first.click()
        prompt = loc('.ai-prompt textarea[readonly]')
        guide = f'https://agent-dpia.github.io/ai/guide-{lang}.md'
        loc('.ai-prompt summary').click()
        expect(prompt).to_have_value(re.compile(re.escape(guide)))
        page.get_by_role('button', name=tr('Copy prompt', 'Kopírovať zadanie'), exact=True).click()
        assert page.evaluate('window.copiedPrompt') == prompt.input_value()
        layout('instructions')

        # A fresh visit to the hash route must work without the host or any assistant.
        ctx.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        expect(page).to_have_url(re.compile('#ai$'))
        expect(prompt).to_have_value(re.compile(re.escape(guide)))
        paste = loc('#ai-paste')
        if not paste.is_visible():
            loc('.ai-paste-box summary').click()
        paste.fill('{"format":"agentdpia-app","projects":[]}')
        loc('#ai-preview').click()
        expect(loc('#ai-error')).to_be_visible()
        expect(loc('#ai-error')).to_have_text(re.compile(r'\S+'))
        expect(loc('.ai-review')).not_to_be_visible()
        paste.fill('')
        loc('#ai-demo').click()
        draft_review()
        layout('review')
        loc('#ai-discard').click()
        loc('dialog button.danger').click()
        expect(loc('.ai-review')).not_to_be_visible()
        loc('#ai-file').set_input_files(path)
        draft_review()

        page.set_viewport_size({'width': 390, 'height': 850})
        loc('#ai-all').click()
        expect(loc('.ai-item input[type=checkbox]:checked')).to_have_count(count)
        loc('.ai-item[data-to="S.sector"] input[type=checkbox]').uncheck()
        controller = loc('.ai-item[data-to="S.controller"]')
        controller.locator('.ai-edit').click()
        controller.locator('textarea').first.fill(edited)
        controller.locator('.ai-apply').click()
        expect(controller).to_contain_text(edited)
        expect(loc('.ai-item input[type=checkbox]:checked')).to_have_count(count - 1)
        expect(loc('#ai-save')).to_be_enabled()
        loc('#ai-save').click()
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        page.locator('dialog.profile-dialog button.primary').click()
        expect(page).to_have_url(re.compile('#ai-ready$'))
        expect(loc('.ai-created')).to_be_visible()
        expect(loc('.ai-links-list a[href="#guide/F14"]')).to_have_count(1)
        expect(loc('dialog[open]')).to_have_count(0)
        layout('created')

        loc('#navigation a[href="#document"]').click()
        expect(loc('#print-document.mode-dpia')).to_contain_text(edited)
        document = download(tr('Download Markdown', 'Stiahnuť Markdown'))
        assert edited in document and f'https://agent-dpia.github.io/?lang={lang}#library/' in document
        backup = download(tr('JSON backup', 'Záloha JSON'))
        project = check_backup(backup, fixture, edited)
        loc('.brand').first.click()
        page.reload(wait_until='domcontentloaded')
        expect(loc('.project-card')).to_have_count(1)
        expect(loc('.project-card')).to_contain_text(project['name'])
        assert not errors and not unexpected, (errors, unexpected)
        print('PASS', lang, 'offline AI instructions, reject, discard, file preview, edit, exclude, tasks, links and exports')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for language in ('sk', 'en'):
            journey(browser, language)
    finally:
        browser.close()

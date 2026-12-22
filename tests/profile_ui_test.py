"""Exercise scope selection, changes and local-only mode in a clean browser."""
import os, re, json
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect

base=os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ['localhost','127.0.0.1','::1']
engine=os.getenv('DPIA_TEST_ENGINE','chromium')
def journey(b,lang):
    c=b.new_context(viewport={'width':390,'height':820}, accept_downloads=True)
    p=c.new_page()
    p.set_default_timeout(8500)
    error=[]
    p.on('pageerror',lambda err:error.append(str(err)))
    c.on('request',lambda req:error.append(req.url) if req.method!='GET' or not req.url.startswith(base) else None)
    find=p.locator
    def select(group,value):
        find(f'dialog input[name=scope-{group}][value={value}]').check()
    def save():
        find('dialog.profile-dialog button.primary').click()
    def edit():
        find('.profile-bar button').click()
    def neutral():
        assert not re.search(r'\b(AI|agents?|agentov|CAISI|LLM|training|memor(?:y|ies))\b|tréning|pamä[ťt]',find('#content').inner_text(),re.I)
    def fits():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    try:
        p.goto(base+'?lang='+lang)
        expect(find('#offline-state')).to_contain_text('Ready offline' if lang=='en' else 'Pripravené offline',timeout=65000)
        p.wait_for_function('()=>!!navigator.serviceWorker.controller')
        if engine!='webkit':c.set_offline(True)
        p.reload()
        p.get_by_role('button',name='Start a new DPIA' if lang=='en' else 'Začať novú DPIA',exact=True).click()
        find('dialog input[type=text]').fill('Gate B')
        expect(find('dialog :checked')).to_have_count(0)
        save()
        expect(find('.profile-error')).to_be_visible()
        select('types','camera')
        select('types','staff')
        select('ai','unknown')
        expect(find('[data-profile=capabilities]')).to_be_hidden()
        save()
        expect(find('.profile-check')).to_be_visible()
        edit()
        select('ai','no')
        save()
        expect(find('.profile-check')).to_have_count(0)
        expect(find('#simple-text')).to_have_value('')
        neutral()
        fits()
        find('#simple-text').fill('Review a reported incident at Gate B.')
        find('#simple-next').click()
        expect(find('[data-flow-key=trigger]')).to_be_visible()
        neutral()
        edit()
        select('ai','yes')
        select('capabilities','classify')
        select('capabilities','read')
        save()
        expect(find('.profile-info')).to_contain_text('AI')
        edit()
        select('ai','no')
        save()
        expect(find('.profile-info')).not_to_contain_text('AI')
        expect(find('#save-state')).to_contain_text('Saved' if lang=='en' else 'Uložené')
        # A browser reload preserves the editor. Playwright's Firefox page.reload()
        # may start a fresh navigation, which must not auto-open a private case.
        with p.expect_navigation():
            p.evaluate('location.reload()')
        expect(find('.profile-bar')).to_be_visible()
        neutral()
        find('#navigation a[href="#document"]').first.click()
        expect(find('#print-document')).to_contain_text('Review a reported incident')
        neutral()
        with p.expect_download() as job:
            p.get_by_role('button',name='JSON backup' if lang=='en' else 'Záloha JSON',exact=True).first.click()
        obj=json.loads(job.value.path().read_text(encoding='utf-8-sig'))
        assert obj['version']==7
        case=obj['projects'][0]
        assert case['profile']=={'types':['camera','staff'],'ai':'no','capabilities':[]}
        assert len(case['guide']['changes'])>=3 and case['fields']['F14']['text'].endswith('Gate B.')
        assert not error,error
        print('PASS',engine,lang,'scope selection, change, reload, document, v7 backup')
    finally:
        c.close()

with sync_playwright() as pw:
    executable=os.getenv('DPIA_CHROMIUM') if engine=='chromium' else os.getenv('DPIA_BROWSER_EXECUTABLE')
    b=getattr(pw,engine).launch(headless=True,executable_path=executable)
    for lang in ['sk','en']:journey(b,lang)
    b.close()

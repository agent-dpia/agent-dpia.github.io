"""Same-tab reload, weekly export reminders and a real waiting worker update."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading
from playwright.sync_api import sync_playwright, expect


class Server(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def journey(browser, lang, base, repo):
    say = lambda sk, en: sk if lang == 'sk' else en
    # Exercises the Safari notice only. This does not simulate ITP deletion.
    safari = 'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15'
    ctx = browser.new_context(viewport={'width': 360, 'height': 850},
                              **({'user_agent': safari} if lang == 'en' else {}))
    page = ctx.new_page()
    find = page.locator
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    button = lambda sk, en: page.get_by_role('button', name=say(sk, en), exact=True)
    name = 'Case 471'
    step = find('#simple-text')
    stamp = find('.export-stamp')
    ready = say('Pripravené offline', 'Ready offline')
    try:
        page.goto(base + '?lang=' + lang)
        expect(find('#offline-state')).to_contain_text(ready, timeout=60000)
        page.wait_for_function('()=>!!navigator.serviceWorker.controller')
        expect(find('.safari-warning')).to_have_count(1 if lang == 'en' else 0)
        expect(find('.update-bar')).to_be_hidden()
        button('Začať novú DPIA', 'Start a new DPIA').click()
        page.get_by_label(say('Názov DPIA', 'DPIA name'), exact=True).fill(name)
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Začať posúdenie', 'Start assessment').click()
        expect(step).to_be_visible()
        page.evaluate("location.hash='simple/3'")
        expect(find('[data-context-step=F13]')).to_be_visible()
        step.fill('Edited text in the same tab')
        expect(find('#save-state')).to_have_attribute('data-state', 'ok')
        page.reload()
        expect(find('[data-context-step=F13]')).to_be_visible()
        expect(step).to_have_value('Edited text in the same tab')
        assert page.evaluate('!JSON.stringify(sessionStorage).includes("Edited text")')
        another = ctx.new_page()
        another.goto(page.url)
        expect(another.locator('.project-card')).to_have_count(1)
        with another.expect_download() as job:
            button_all = say('Zálohovať všetky DPIA', 'Back up all DPIAs')
            another.get_by_role('button', name=button_all).click()
        project = json.loads(job.value.path().read_text())['projects'][0]
        expect(another.locator('.export-stamp')).to_contain_text(say('Posledná žiadosť', 'Last JSON export'))
        assert project['fields']['F13']['text'] == 'Edited text in the same tab'
        assert project['id'] not in page.url
        key = another.evaluate("""() => Object.keys(localStorage).find(k=>k.startsWith('agentdpia:export:'))""")
        assert key.endswith(project['id'])
        another.evaluate('key=>localStorage.setItem(key, Date.now()-7*86400000)', key)
        expect(find('.backup-reminder')).to_be_visible()
        with page.expect_download() as job:
            button('Stiahnuť zálohu', 'Download backup').click()
        assert json.loads(job.value.path().read_text())['projects'][0]['id'] == project['id']
        expect(find('.backup-reminder')).to_be_hidden()

        # Publish a new cache on our isolated origin. Check another open tab
        # keeps its contents until its user explicitly chooses to reload.
        with (repo/'assets/updates.css').open('a') as f:
            f.write('\n/* test update ' + lang + ' */\n')
        subprocess.run([sys.executable, str(repo/'scripts/update_cache.py')], check=True)
        page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration(); await r.update()}")
        update = button('Uložiť a aktualizovať', 'Save and update')
        expect(update).to_be_visible(timeout=30000)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        # A stale second tab must not be reloaded when autosave conflicts.
        another.get_by_role('button', name=say('Otvoriť DPIA', 'Open DPIA'), exact=True).click()
        other_text = another.locator('#simple-text')
        expect(other_text).to_have_value('Edited text in the same tab')
        step.fill('New revision')
        expect(find('#save-state')).to_have_attribute('data-state', 'ok')
        other_text.fill('Conflicting draft')
        another.locator('.update-bar button').click()
        expect(another.locator('#save-error')).to_be_visible()
        expect(other_text).to_have_value('Conflicting draft')
        expect(update).to_be_visible()
        step.fill('Latest edit before update')
        with page.expect_navigation(wait_until='domcontentloaded', timeout=20000):
            update.click()
        expect(step).to_have_value('Latest edit before update')
        expect(find('.update-bar')).to_be_hidden()
        expect(another.locator('.update-bar')).to_be_visible()
        expect(other_text).to_have_value('Conflicting draft')
        another.close()
        page.locator('.brand').click()
        expect(stamp).to_be_visible()
        page.reload()
        expect(find('.project-card')).to_have_count(1)
        assert page.evaluate("!Object.keys(sessionStorage).some(k=>k.startsWith('agentdpia:resume:'))")
        assert not errors, errors
        print('PASS', lang, 'reload, privacy, weekly reminder, backup and explicit multi-tab update')
    except Exception:
        print('Page errors', errors)
        print(page.locator('body').inner_text()[:1000])
        raise
    finally:
        ctx.close()


with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    repo = Path(tmp)/'demo'
    shutil.copytree(Path(__file__).resolve().parents[1], repo)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=tmp)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(headless=True, executable_path=os.getenv('DPIA_CHROMIUM'))
        try:
            for lang in ('sk', 'en'):
                journey(browser, lang, f'http://127.0.0.1:{server.server_port}/demo/', repo)
        finally:
            browser.close()
            server.shutdown()

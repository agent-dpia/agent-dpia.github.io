"""Reuse, professional review, linked risk drafts and permission changes offline."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost', '::1', '127.0.0.1')


def journey(browser, lang):
    ctx = browser.new_context(viewport={'width': 1280, 'height': 890})
    page = ctx.new_page()
    page.set_default_timeout(9000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    ctx.on('request', lambda r: errors.append(r.url) if not r.url.startswith(base) or r.method != 'GET' else None)
    find = page.locator
    say = lambda sk, en: sk if lang == 'sk' else en
    profile = say('F14-07', 'F14-06')
    keys = ['trigger', 'source', 'action', 'review', 'fallback']
    ids = say(['email', 'orders', 'draft', 'staff', 'handoff'],
              ['topic', 'directory', 'contact', 'display', 'mailbox'])
    custom = say('Pracovník overí číslo objednávky.', 'The index excludes personal phone numbers.')

    def reveal(control):
        expect(control).to_have_count(1)
        closed = control.locator('xpath=ancestor::details[not(@open)]')
        for _ in range(closed.count()):
            closed.first.locator(':scope > summary').click()
        expect(control).to_be_visible()
        return control

    def layout():
        for width in (320, 390, 1280):
            page.set_viewport_size({'width': width, 'height': 890})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, page.url, width)

    def option(key, value):
        return find(f'[data-flow-key="{key}"] input[value="{value}"]')

    def button(sk, en):
        page.get_by_role('button', name=say(sk, en), exact=True).first.click()

    try:
        page.goto(base + '?lang=' + lang, wait_until='domcontentloaded')
        expect(find('#offline-state')).to_contain_text(say('Pripravené offline', 'Ready offline'), timeout=65000)
        page.wait_for_function('()=>!!navigator.serviceWorker.controller')
        ctx.set_offline(True)
        page.reload()
        button('Začať novú DPIA', 'Start a new DPIA')
        page.get_by_label(say('Názov DPIA', 'DPIA name'), exact=True).fill(say('Kuriérka', 'Staff Finder'))
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Začať posúdenie', 'Start assessment')
        answer = find('#simple-text')
        expect(answer).to_have_value('')
        reveal(find(f'[data-purpose-picker] input[value="{profile}"]')).check()
        expect(find('[data-purpose-sample]')).to_be_visible()
        expect(find('[data-purpose-sample]')).to_contain_text(say('zásielka', 'Dublin'))
        expect(answer).to_have_value('')
        layout()
        find('[data-use-purpose]').click()
        assert say('zásielka', 'Dublin') in answer.input_value()
        find('#simple-next').click()
        for key, value in zip(keys, ids):
            reveal(option(key, value)).check()
        reveal(find('[data-flow-custom="action"]')).fill(custom)
        find('[data-use-flow]').click()
        find('[data-signal="F19"] input[value=no]').check()
        find('#simple-next').click()
        panel = find('[data-context-step="F13"]')
        expect(panel).to_be_visible()
        expect(panel.locator('input:checked')).to_have_count(0)
        expect(answer).to_have_value('')
        fact = reveal(panel.locator('[data-pick-fact="flow:source"]'))
        fact.check()
        hint = say('recipient', 'role')
        panel.locator('[data-pick-hint="'+hint+'"]').check()
        preview = panel.locator('[data-context-preview]').inner_text()
        assert preview.strip() and custom not in preview
        expect(answer).to_have_value('')
        layout()
        panel.locator('[data-insert-context]').click()
        expect(answer).to_have_value(preview)
        fact.check()
        expect(panel.locator('[data-insert-context]')).to_be_disabled()
        find('#simple-next').click()

        def move(n):
            find('#simple-pick').click()
            find('.simple-map .simple-row[href="#simple/'+str(n)+'"]').click()
            expect(find('#simple-pick')).to_be_visible()

        move(7)
        find('[data-pick-hint]').first.check()
        find('[data-insert-context]').click()
        expect(find('[data-signal="F25"] input:checked')).to_have_count(0)
        find('#simple-next').click()
        expect(find('.simple-card>.simple-editor>.simple-error')).to_contain_text(
            say('Doplňte vlastné posúdenie', 'Add your own assessment'))
        move(11)
        risk = say('R13','R24')
        reveal(find('[data-use-scenario="'+risk+'"]')).click()
        expect(find('.inline-record')).to_have_count(1)
        expect(find('.inline-record [data-key=inherentSeverity]')).to_have_value('')
        expect(find('[data-use-scenario="'+risk+'"]')).to_have_count(0)
        layout()
        move(12)
        reveal(find('[data-use-safeguard="C08"]')).click()
        expect(find('.inline-record')).to_have_count(1)
        expect(find('.inline-record [data-key=validation]')).to_have_value('')
        assert find('.inline-record [data-key=criterion]').input_value().strip()
        expect(find('[data-use-safeguard="C08"]')).to_have_count(0)
        layout()
        move(2)
        find('[data-signal="F19"] input[value=yes]').check()
        find('#simple-next').click()
        expect(find('[data-context-review=F13]')).to_be_visible()
        expect(answer).to_have_value(preview)
        find('[data-context-review=F13] button').click()
        expect(find('[data-context-review=F13]')).to_have_count(0)
        expect(find('#simple-status')).to_have_value('working')
        find('#simple-next').click()
        move(11)
        expect(find('[data-context-review=F43]')).to_be_visible()
        expect(find('.inline-record')).to_have_count(1)
        move(12)
        expect(find('[data-context-review=F47]')).to_be_visible()
        move(16)
        expect(find('#decision-state')).to_have_value('')
        assert not errors, errors
        print('PASS', lang, 'offline reuse, explicit assessment, risk, safeguard, change review and no automatic decision')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    for lang in ('sk', 'en'):
        journey(browser, lang)
    browser.close()

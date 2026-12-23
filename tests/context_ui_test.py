"""Two fictional deployments, explicit draft insertion and saved choices offline."""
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
        original = answer.input_value()
        other = say('F14-06', 'F14-07')
        find(f'[data-purpose-picker] input[value="{other}"]').check()
        expect(find('[data-purpose-sample]')).to_have_count(0)
        find('[data-context-focus]').select_option(other)
        find('[data-use-purpose]').click()
        find('dialog button').first.click()
        expect(answer).to_have_value(original)
        find(f'[data-purpose-picker] input[value="{other}"]').uncheck()
        find('[name="cue-secondary"][value="yes"]').check()
        extra = find('[data-purpose-picker] input[value="F14-04"]')
        extra.check()
        no = find('[name="cue-secondary"][value="no"]')
        no.click()
        find('dialog button').first.click()
        expect(extra).to_be_checked()
        expect(find('[name="cue-secondary"][value="yes"]')).to_be_checked()
        no.click()
        find('dialog button').last.click()
        expect(no).to_be_checked()
        expect(extra).not_to_be_checked()
        expect(answer).to_have_value(original)
        find('#simple-next').click()

        expect(find('.context-outline')).to_be_visible()
        for width in (360,1280):
            page.set_viewport_size({'width':width,'height':880})
            assert not {'null','undefined','NaN'}.intersection(find('.context-outline').inner_text().split())
        for key, value in zip(keys, ids):
            control = reveal(option(key, value))
            expect(control).not_to_be_checked()
            control.check()
        reveal(find('[data-flow-custom="action"]')).fill(custom)
        preview = find('[data-flow-preview]')
        expect(preview).to_contain_text(custom)
        expect(preview).to_contain_text(say('návrh odpovede', 'approved work contact'))
        expect(preview).to_contain_text(say('pracovník podpory', 'team mailbox'))
        expect(answer).to_have_value('')
        expect(find('[data-signal="F19"] input:checked')).to_have_count(0)
        layout()
        reveal(find('[data-signal="F19"] input[value="no"]')).check()
        find('[data-use-flow]').click()
        prose = answer.input_value()
        assert prose.count(custom) == 1 and say('skontroluje a odošle', 'team mailbox') in prose
        find('#simple-next').click()
        expect(find('[data-context-tip]').first).to_contain_text(say('príjemcu zásielky', 'colleague'))
        expect(answer).to_have_value('')
        layout()
        find('#simple-back').click()
        expect(answer).to_have_value(prose)
        for key, value in zip(keys, ids):
            expect(option(key, value)).to_be_checked()
        expect(find('[data-flow-custom="action"]')).to_have_value(custom)
        detail = reveal(find('[data-flow-custom="fallback"]'))
        detail.fill('Extra detail.')
        find('[data-use-flow]').click()
        find('dialog .danger').click()
        expect(answer).to_have_value(prose + ' Extra detail.')
        detail.fill('')
        find('[data-use-flow]').click()
        find('dialog .danger').click()
        expect(answer).to_have_value(prose)
        if lang == 'sk':
            reveal(option('review', 'send')).check()
            expect(find('[data-use-flow]')).to_be_disabled()
            find('[data-signal="F19"] input[value=yes]').check()
            find('[data-use-flow]').click()
            find('dialog .danger').click()
            find('[data-signal="F19"] input[value=no]').check()
            find('#simple-next').click()
            expect(find('.simple-card > .simple-editor .simple-error').first).to_contain_text('samostatný úkon')
            answer.fill(prose)
        find('#simple-back').click()
        find(f'[data-purpose-picker] input[value="{profile}"]').uncheck()
        archived = reveal(find('.context-saved button'))
        archived.click()
        find('dialog .danger').click()
        expect(find('.context-saved button')).to_have_count(0)
        find(f'[data-purpose-picker] input[value="{profile}"]').check()
        expect(find('[data-context-review=F14]')).to_be_visible()
        find('[data-context-review=F14] button').click()
        find('#simple-next').click()
        expect(answer).to_have_value(prose)
        expect(find('[data-flow-key] input:checked')).to_have_count(0)
        expect(find('[data-flow-custom="action"]')).to_have_value('')
        assert not errors, errors
        print('PASS', lang, 'contextual choices, explicit drafts, custom wording, hints and back navigation offline')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    for lang in ('sk', 'en'):
        journey(browser, lang)
    browser.close()

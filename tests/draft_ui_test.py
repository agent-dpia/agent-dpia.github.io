"""Offline: protect uninserted camera suggestions and build a reviewable interest assessment."""
import json
import os
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright

base = os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost', '::1', '127.0.0.1')


def journey(browser, lang):
    ctx = browser.new_context(viewport={'width': 1280, 'height': 890}, accept_downloads=True)
    page = ctx.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    ctx.on('request', lambda r: errors.append(r.url) if not r.url.startswith(base) or r.method != 'GET' else None)
    find = page.locator

    def say(sk, en):
        return sk if lang == 'sk' else en

    def button(sk, en):
        page.get_by_role('button', name=say(sk, en), exact=True).first.click()

    def topic(n):
        find(f'.simple-map .simple-row[href="#simple/{n}"]').click()
        expect(find('#simple-pick')).to_be_visible()

    def move(n):
        find('#simple-pick').click()
        topic(n)

    def choose(step, keys, written):
        panel = find(f'[data-context-step="{step}"]')
        for key in keys:
            control = panel.locator(f'[data-pick-hint="{key}"]')
            for _ in range(control.locator('xpath=ancestor::details[not(@open)]').count()):
                control.locator('xpath=ancestor::details[not(@open)]').first.locator(':scope > summary').click()
            control.check()
        find('#simple-text').fill(written)
        preview = panel.locator('[data-context-preview]')
        expect(preview).to_be_visible()
        assert preview.text_content().strip()
        return written + '\n\n' + preview.text_content()

    def prompt(expected):
        preview = find('dialog[open] .draft-check .prose')
        expect(preview).to_be_visible()
        assert preview.text_content() == expected
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    def saved():
        expect(find('#save-state')).to_contain_text(say('Uložené', 'Saved'))

    def unload_guard():
        # Check cancellation without dismissing a browser-specific native dialog.
        return page.evaluate("() => !window.dispatchEvent(new Event('beforeunload', {cancelable: true}))")

    try:
        page.goto(base + '?lang=' + lang)
        expect(find('#offline-state')).to_contain_text(say('Pripravené offline', 'Ready offline'), timeout=65000)
        page.wait_for_function('()=>!!navigator.serviceWorker.controller')
        ctx.set_offline(True)
        page.reload()
        button('Začať novú DPIA', 'Start a new DPIA')
        find('dialog input[type=text]').fill(say('Sklad Breza', 'Birch warehouse'))
        find('dialog input[name=scope-types][value=camera]').check()
        find('dialog input[name=scope-ai][value=no]').check()
        find('dialog.profile-dialog button.primary').click()
        move(3)

        answer = find('#simple-text')
        own = say('Snímame len bránu B.', 'We record only gate B.')
        keys = ['employees', 'visitors', 'time', 'bystanders']
        checked = find('[data-context-step="F13"] [data-pick-hint]:checked')
        full = choose('F13', keys, own)
        saved()
        assert unload_guard()
        find('#simple-next').click()
        prompt(full)
        button('Vrátiť sa k úprave', 'Keep editing')
        expect(checked).to_have_count(4)
        expect(answer).to_have_value(own)
        find('#ui-language').select_option(say('en', 'sk'))
        prompt(full)
        button('Vrátiť sa k úprave', 'Keep editing')
        expect(find('#ui-language')).to_have_value(lang)
        expect(checked).to_have_count(4)

        # Discard only the suggestions. Navigation must leave the author's text intact.
        find('#simple-next').click()
        prompt(full)
        button('Pokračovať bez výberu', 'Continue without selections')
        expect(find('[data-context-step="F01"]')).to_be_visible()
        find('#simple-back').click()
        expect(answer).to_have_value(own)
        expect(checked).to_have_count(0)
        saved()
        assert not unload_guard()

        full = choose('F13', keys, own)
        find('#simple-pick').click()
        prompt(full)
        page.keyboard.press('Escape')
        expect(checked).to_have_count(4)
        assert urlsplit(page.url).fragment == 'simple/3'
        find('#simple-pick').click()
        prompt(full)
        button('Pokračovať bez výberu', 'Continue without selections')
        topic(3)
        expect(answer).to_have_value(own)
        expect(checked).to_have_count(0)

        full = choose('F13', keys, own)
        find('#simple-next').click()
        prompt(full)
        button('Pridať a pokračovať', 'Add and continue')
        who = choose('F01', ['service'], say('Prevádzkovateľ je Breza.', 'The controller is Birch.'))
        find('#simple-pick').click()
        prompt(who)
        button('Pridať a pokračovať', 'Add and continue')
        topic(4)
        expect(answer).to_have_value(who)
        find('#simple-back').click()
        expect(answer).to_have_value(full)
        saved()
        assert not unload_guard()
        page.reload()
        expect(answer).to_have_value(full)

        move(6)
        retention = find('.basis-help:visible').filter(has_text='72').first
        expect(retention).to_contain_text(say('Nejde o pevnú', 'neither a fixed'))
        expect(retention.locator('a[href$="#page=28"]')).to_be_visible()
        move(7)
        expect(find('.basis-grid input')).to_have_count(6)
        expect(find('.basis-grid input:checked')).to_have_count(0)
        expect(find('.basis-example')).to_contain_text(say('Súkromný sklad', 'private warehouse'))
        jump = find('.basis-tips a[href="#simple/7/F26"]')
        expect(jump).to_have_count(0)
        find('.basis-grid input[value="F25-06"]').check()
        expect(find('[data-signal="F25"]')).to_be_hidden()
        jump.click()
        area = find('#simple-F26')
        expect(area).to_be_visible()
        intro = say('Predbežný rozbor.', 'Initial assessment.')
        area.fill(intro)
        button('Rozpísať tri odpovede', 'Write three answers')
        parts = find('dialog[open] .basis-writing textarea')
        expect(parts).to_have_count(3)
        parts.first.fill('Test')
        button('Zrušiť', 'Cancel')
        expect(area).to_have_value(intro)
        button('Rozpísať tri odpovede', 'Write three answers')
        expect(parts.first).to_have_value('')
        labels = say(['Záujem', 'Nevyhnutnosť', 'Vyváženie a záruky'],
                     ['Interest', 'Necessity', 'Balance and safeguards'])
        values = say(['Ochrana zásob po dvoch krádežiach.', 'Zámky nezabránili vstupu.',
                      'Dosah na vodičov ešte preveríme.'],
                     ['Protect stock after two thefts.', 'Locks failed to prevent entry.',
                      'We still need to assess the impact on drivers.'])
        for i in range(2):
            parts.nth(i).fill(values[i])
        button('Pridať k posúdeniu', 'Add to assessment')
        expect(find('.basis-writing [role=alert]')).to_contain_text(
            say('Doplňte všetky tri odpovede', 'Complete all three answers'))
        expect(area).to_have_value(intro)
        parts.nth(2).fill(values[2])
        button('Pridať k posúdeniu', 'Add to assessment')
        interest = '\n\n'.join([intro] + [label + ' · ' + value for label, value in zip(labels, values)])
        expect(area).to_have_value(interest)
        saved()
        find('#navigation a[href="#document"]').first.click()
        expect(find('#print-document')).to_contain_text(values[2])
        with page.expect_download() as job:
            button('Záloha JSON', 'JSON backup')
        case = json.loads(job.value.path().read_text(encoding='utf-8-sig'))['projects'][0]
        fields = case['fields']
        assert fields['F13']['text'] == full and fields['F01']['text'] == who
        assert fields['F25']['choices'] == ['F25-06']
        assert fields['F26']['text'] == interest and fields['F26']['status'] == 'working'
        history = case['guide']['context']['history']
        assert [r['key'] for r in history if r['action'] == 'hint'] == [
            'hint:camera:' + key for key in keys + ['service']]
        assert not errors, errors
        print('PASS', lang, 'offline draft navigation, reload, camera retention, interest, backup')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for language in ('sk', 'en'):
            journey(browser, language)
    finally:
        browser.close()

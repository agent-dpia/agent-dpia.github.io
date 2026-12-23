"""A stale tab must never silently back up its old copy of a saved record."""
import json
import os
from playwright.sync_api import sync_playwright, expect


def check(browser, lang, screening):
    base = os.environ['DPIA_BASE_URL'] + '?lang=' + lang
    ctx = browser.new_context(accept_downloads=True)
    ctx.set_default_timeout(10000)
    errors = []

    def tr(sk, en):
        return sk if lang == 'sk' else en

    def tab():
        p = ctx.new_page()
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(base)
        return p

    def button(p, sk, en):
        return p.get_by_role('button', name=tr(sk, en), exact=True)

    def download(p, control):
        with p.expect_download() as job:
            control.click()
        [record] = json.loads(job.value.path().read_bytes())['projects']
        return record

    def content(record):
        return record['screening']['controller'] if screening else record['fields']['F14']['text']

    def menu_backup():
        button(home, 'Možnosti', 'Options').click()
        return button(home, 'Zálohovať screening', 'Back up screening') if screening else button(
            home, 'Zálohovať túto DPIA', 'Back up this DPIA')

    try:
        report = tab()
        if screening:
            button(report, 'Potrebujem DPIA?', 'Do I need a DPIA?').click()
            name, field = tr('Názov screeningu', 'Screening name'), '#screen-controller'
        else:
            button(report, 'Začať novú DPIA', 'Start a new DPIA').click()
            name, field = tr('Názov DPIA', 'DPIA name'), '#simple-text'
        report.get_by_label(name, exact=True).fill('Parallel editing')
        report.locator('dialog input[name=scope-types][value=support]').check()
        report.locator('dialog input[name=scope-ai][value=no]').check()
        if screening:
            button(report, 'Začať screening', 'Start screening').click()
        else:
            button(report, 'Začať posúdenie', 'Start assessment').click()
        report.locator(field).fill('Original answer')
        anchor = 'screening/6' if screening else 'document'
        report.locator(f'#navigation a[href="#{anchor}"]').click()
        export = button(report, 'Záloha JSON', 'JSON backup')
        original = download(report, export)
        assert content(original) == 'Original answer'

        # Leave one tab on the list and one on the document before editing elsewhere.
        home, writer = tab(), tab()
        expect(home.locator('.project-card')).to_have_count(1)
        if screening:
            button(writer, 'Otvoriť screening', 'Open screening').click()
            writer.locator('#navigation a[href="#screening/1"]').click()
        else:
            button(writer, 'Otvoriť DPIA', 'Open DPIA').click()
        expect(writer.locator(field)).to_have_value('Original answer')
        writer.locator(field).fill('Current saved answer')
        expect(writer.locator('#save-state')).to_have_attribute('data-state', 'ok')
        newest = download(home, menu_backup())
        assert newest['id'] == original['id'] and newest['revision'] > original['revision']
        assert content(newest) == 'Current saved answer'
        warning = tr('novšiu uloženú verziu', 'newer saved version')
        expect(home.locator('#notice')).to_contain_text(warning)
        assert download(report, export) == newest
        expect(report.locator('#notice')).to_contain_text(warning)
        assert download(home, home.get_by_role('button', name=tr(
            'Zálohovať všetky DPIA', 'Back up all DPIAs'))) == newest

        # A conflicting edit belongs to the explicit draft recovery flow only.
        if not screening:
            report.locator('#navigation a[href^="#simple/"]').filter(
                has_text=tr('Sprievodca', 'Guide')).first.click()
            report.locator(field).fill('Conflicting draft')
            expect(report.locator('#save-error')).to_be_visible()
            report.locator('#navigation a[href="#document"]').click()
            unexpected = []
            report.on('download', lambda d: unexpected.append(d))
            export.click()
            expect(report.locator('#notice')).to_contain_text(tr('Uloženie zlyhalo', 'Saving failed'))
            assert not unexpected
            draft = download(report, button(report, 'Exportovať neuložený návrh', 'Export unsaved draft'))
            assert content(draft) == 'Conflicting draft'
            assert download(home, menu_backup()) == newest

        # Do not recreate a removed record or mark it as successfully exported.
        writer.locator('.brand').click()
        button(writer, 'Možnosti', 'Options').click()
        button(writer, 'Vymazať', 'Delete').click()
        if screening:
            button(writer, 'Vymazať screening', 'Delete screening').click()
        else:
            button(writer, 'Vymazať DPIA', 'Delete DPIA').click()
        expect(writer.locator('.project-card')).to_have_count(0)
        stray = []
        home.on('download', lambda d: stray.append(d))
        menu_backup().click()
        expect(home.locator('#notice')).to_contain_text(tr('Záloha sa nevytvorila', 'No backup was created'))
        assert not home.evaluate("Object.keys(localStorage).some(k=>k.startsWith('agentdpia:export:'))")
        home.reload()
        expect(home.locator('.welcome')).to_be_visible()
        assert not stray and not errors, (stray, errors)
        print('PASS', lang, 'screening' if screening else 'DPIA', 'saved revisions in multiple tabs')
    except Exception:
        print('Page errors:', errors)
        for page in ctx.pages:
            print(page.url, page.locator('body').inner_text()[:320])
        raise
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.getenv('DPIA_CHROMIUM'))
    try:
        for language in ('sk', 'en'):
            for standalone in (False, True):
                check(browser, language, standalone)
    finally:
        browser.close()

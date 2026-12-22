"""Draft a DPIA offline in both languages and verify what reaches the actual report."""
import json
import os
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.environ['DPIA_BASE_URL']
assert urlsplit(BASE).hostname in ('127.0.0.1', 'localhost', '::1')


def journey(browser, lang):
    ctx = browser.new_context(accept_downloads=True, viewport={'width': 1280, 'height': 850})
    page = ctx.new_page()
    page.set_default_timeout(8000)
    loc = page.locator
    errors, unexpected = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    ctx.on('request', lambda req: unexpected.append((req.method, req.url))
           if req.method != 'GET' or not req.url.startswith(BASE) else None)

    def tr(en, sk):
        return en if lang == 'en' else sk

    def button(en, sk):
        return page.get_by_role('button', name=tr(en, sk), exact=True).first

    def download(en, sk):
        with page.expect_download() as job:
            button(en, sk).click()
        return job.value.path().read_text(encoding='utf-8-sig')

    def saved():
        expect(loc('#save-state')).to_have_text(tr('Saved in this browser', 'Uložené v tomto prehliadači'))

    def layout():
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, width, page.url)

    def step(n):
        expect(page).to_have_url(re.compile(f'#simple/{n}$'))
        expect(loc('.simple-step')).to_contain_text(tr(f'Step {n} of 16', f'Krok {n} zo 16'))

    def open_fold(item):
        if item.get_attribute('open') is None:
            item.locator(':scope > summary').click()

    name = tr('Delivery enquiries 82', 'Otázky o zásielkach 82')
    # Only an excerpt of an assessment. No screening conclusion or deployment approval.
    answers = [
        ('F14', tr('We look up parcel 82 for the customer using the order number.',
                   'Podľa čísla objednávky vyhľadáme zákazníkovi zásielku 82.')),
        ('F19', tr('A clerk reviews the delivery update before sending it.',
                   'Pracovník skontroluje správu o doručení pred odoslaním.')),
        ('F13', tr('Customer messages may contain details about a disability.',
                   'Správy zákazníkov môžu obsahovať údaje o zdravotnom postihnutí.')),
        ('F01', tr('Parcel Shop 82\nThe shop decides who may read customer messages.',
                   'Obchod 82\nObchod určuje, kto môže čítať správy zákazníkov.')),
        ('F09', None),
        ('F20', tr('Support receives messages through the shop account.',
                   'Podpora prijíma správy cez účet v obchode.')),
        ('F25', tr('The legal team is still checking the basis for using messages.',
                   'Právny tím ešte overuje základ použitia správ.')),
        ('F41', tr('We can check delivery without a purchase history.',
                   'Doručenie vieme preveriť aj bez histórie nákupov.')),
        ('F32', tr('Support accepts requests to correct addresses through the customer account.',
                   'Podpora prijíma žiadosti o opravu adresy cez zákaznícky účet.')),
        ('F38', tr('Only assigned staff can access the message.',
                   'K správe majú prístup len poverení pracovníci.')),
        ('F43', tr('A mix-up might reveal where another person lives.',
                   'Zámena objednávok môže odhaliť adresu cudzieho človeka.')),
        ('F47', tr('We plan to check the order against the signed-in account.',
                   'Plánujeme porovnať objednávku s prihláseným účtom.')),
        ('F51', tr('We are waiting for written advice.', 'Čakáme na písomné stanovisko.')),
        ('F03', tr('Delivery enquiries, processing record 82, pilot version 3.',
                   'Otázky o zásielkach, záznam 82, skúšobná verzia 3.')),
        ('F56', tr('We need test results to assess the need for consultation.',
                   'Na posúdenie potreby konzultácie potrebujeme výsledky skúšok.')),
        ('F57', tr('The shop has not decided whether to launch.',
                   'Obchod zatiaľ o spustení nerozhodol.')),
    ]
    extra = tr('The pilot excludes messages about health. The support team handles them separately.',
               'Pilot vylučuje správy o zdraví. Tím podpory ich rieši samostatne.')
    text = loc('#simple-text')
    review = loc('.simple-review')
    paper = loc('#print-document.mode-dpia')

    try:
        page.goto(BASE + '?lang=' + lang)
        expect(loc('#offline-state')).to_contain_text(tr('Ready offline', 'Pripravené offline'), timeout=30000)
        page.wait_for_function('() => !!navigator.serviceWorker.controller')
        ctx.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        button('Start a new DPIA', 'Začať novú DPIA').click()
        page.get_by_label(tr('DPIA name', 'Názov DPIA'), exact=True).fill(name)
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Start assessment', 'Začať posúdenie').click()

        for n in [1, 2, 3, 4, 6, 5, *range(7, 17)]:
            key, answer = answers[n - 1]
            step(n)
            if key == 'F09':
                expect(text).to_have_count(0)
                loc('#simple-skip').click()
                continue
            expect(text).to_have_value('')
            if n == 1:
                expect(loc('#simple-full')).to_be_visible()
                expect(loc('#simple-task')).to_be_visible()
                expect(loc('#simple-pick')).to_be_visible()
                layout()
            if key == 'F13':
                panel = loc('.simple-extra[data-field="F27"]')
                expect(loc('.simple-extra[data-field="F27"].is-focus')).to_have_count(0)
                sensitive = loc('input[value="F13-06"]')
                open_fold(loc('details.simple-options').filter(has=sensitive))
                expect(sensitive).not_to_be_checked()
                sensitive.check()
                expect(panel).to_have_class(re.compile(r'\bis-focus\b'))
                open_fold(panel)
                detail = loc('#simple-F27')
                expect(detail).to_have_value('')
                detail.fill(extra)
                confirm = panel.locator('.simple-sensitive input')
                expect(confirm).not_to_be_checked()
                confirm.check()
                panel.locator('.simple-confirm').click()
                layout()
            if key == 'F20':
                loc('#simple-pick').click()
                expect(loc('.topic-section')).to_have_count(6)
                expect(loc('.simple-map .simple-row')).to_have_count(16)
                expect(loc('.simple-map .simple-row.addressed')).to_have_count(4)
                expect(loc('.simple-map .simple-row[href="#simple/5"]')).not_to_have_class(re.compile('addressed'))
                layout()
                loc('.simple-map .simple-row[href="#simple/6"]').click()
                step(6)
                expect(text).to_have_value('')
            text.fill(answer)
            expect(loc('#simple-status')).to_have_value('working')
            if n in (7,13,15):
                open_fold(loc('details.simple-statusarea'))
                loc('#simple-status').select_option('waiting')
            if key == 'F20':
                reuse = loc('button[data-reuse="F19"]')
                open_fold(loc('details.simple-reuse').filter(has=reuse))
                expect(text).to_have_value(answer)
                reuse.click()
                expect(text).to_have_value(re.compile(re.escape(answer) + r'\s+' + re.escape(answers[1][1])))
            loc('#simple-skip' if n in (6,8,9,10,14) else '#simple-next').click()
            if n in (11,12,16):
                button('Leave open and continue','Ponechať otvorené a pokračovať').click()

        expect(page).to_have_url(re.compile('#simple/review$'))
        expect(review).to_be_visible()
        expect(review.locator('.review-score strong')).to_have_text('4 / 16')
        expect(review.locator('.next-groups')).to_be_visible()
        assert review.locator('.review-action-link').first.evaluate(r"""a => {
            const luminance = rgb => {
                const [r,g,b] = rgb.match(/\d+/g).map(n => n/255).map(v =>
                    v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
                return .2126*r + .7152*g + .0722*b
            }
            const fg = luminance(getComputedStyle(a).color)
            const bg = luminance(getComputedStyle(a.closest('section')).backgroundColor)
            return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05) >= 4.5
        }""")
        review.locator('.review-details > summary').click()
        expect(review).to_contain_text(tr('Note only', 'Iba poznámka'))
        expect(review.locator('details[data-progress=waiting] summary')).to_contain_text('3')
        expect(review.locator('details[data-progress=ready] summary')).to_contain_text('8')
        expect(review.locator('a[href="#simple/5"]').first).to_be_visible()
        expect(review.locator('a[href="#gates"]').first).to_be_visible()
        layout()
        review.locator('a[href="#document"]').click()
        expect(paper).to_contain_text(answers[0][1])
        expect(paper).to_contain_text(extra)
        expect(paper.locator('a[data-target]')).to_have_count(57)
        markdown = download('Download Markdown', 'Stiahnuť Markdown')
        assert f'https://agent-dpia.github.io/?lang={lang}#library/' in markdown
        assert extra in markdown and all(line in markdown for _, answer in answers if answer for line in answer.splitlines())
        project, = json.loads(download('JSON backup', 'Záloha JSON'))['projects']
        fields = project['fields']
        for key, answer in answers:
            if answer is not None:
                assert answer in fields[key]['text'], (lang, key, fields[key])
        assert fields['F13']['choices'] == ['F13-06']
        assert fields['F20']['text'].count(answers[1][1]) == 1
        # People/data and flows changed after confirming the special-data check.
        assert fields['F27']['status'] == 'working' and fields['F27']['text'] == extra
        trace = project['guide']['routing']['F27']
        assert trace['stale'] and trace['history'][0]['action']=='assess'
        assert any(e['action']=='change' and 'F13' in e['sources'] for e in trace['history'])
        assert project['guide']['facts']['sensitive'] == 'reviewed'
        assert fields['F09']['status'] in ('', 'working') and not fields['F09']['text']
        assert (project.get('screening') or {}).get('outcome') in (None, '', 'open')
        assert not any(project['decision'].values())
        assert not any(gate['result'] for gate in project['gates'].values())
        assert not project['risks'] and not project['controls'] and not project['evidence']
        assert not any(a['status'] == 'na' for a in fields.values())
        assert sum(a['status'] == 'answered' for a in fields.values()) == 4
        assert {k for k,v in fields.items() if v['status']=='waiting'} == {'F25','F51','F56'}

        loc('.output-grid a[href="#document/audit"]').click()
        expect(loc('#print-document.mode-audit')).to_be_visible()
        sources = loc('#print-document.mode-audit a[href^="#library/"]')
        expect(sources.first).to_be_visible()
        assert sources.count() > 57
        sources.first.click()
        expect(loc('#content .markdown').first).to_be_visible()

        # Leave the project and reopen it from local storage, still without the network.
        loc('.brand').first.click()
        saved_card = loc('.project-card .plain-name')
        expect(saved_card).to_have_text(name)
        page.reload(wait_until='domcontentloaded')
        saved_card.click()
        expect(review).to_be_visible()
        review.locator('a[href="#simple/list"]').first.click()
        loc('.simple-map .simple-row[href="#simple/1"]').click()
        step(1)
        expect(text).to_have_value(answers[0][1])
        updated = tr('The delivery desk checks order number 97 and the customer account.',
                     'Pracovník doručenia overuje objednávku 97 a zákaznícky účet.')
        text.fill(updated)
        loc('#simple-next').click()
        step(6)
        loc('#simple-pick').click()
        loc('.simple-map .simple-row[href="#simple/2"]').click()
        step(2)
        expect(text).to_have_value(answers[1][1])
        saved()
        loc('#navigation a[href="#document"]').click()
        expect(paper).to_contain_text(updated)
        expect(paper).not_to_contain_text(answers[0][1])
        assert updated in download('Download Markdown', 'Stiahnuť Markdown')
        # Open an embedded screening after writing the main answers. Taking
        # an excerpt is explicit, never a screening conclusion or a replacement.
        loc('.simple-return a').click()
        step(2)
        loc('#navigation a[href="#simple/list"]').click()
        loc('.simple-map .simple-row[href="#simple/5"]').click()
        loc('.screen-panel a[href="#screening/1"]').click()
        scope = loc('input[name="scope-copy"]')
        expect(scope).to_have_count(4)
        expect(loc('input[name="scope-copy"]:checked')).to_have_count(0)
        expect(loc('#screen-operation')).to_have_value('')
        expect(loc('label.transfer-choice:has([value="F01"]) p')).to_have_text(tr('Parcel Shop 82','Obchod 82'))
        loc('details:has(input[name="scope-copy"]) > summary').click()
        loc('input[name="scope-copy"][value="F14"]').check()
        loc('input[name="scope-copy"][value="F19"]').check()
        loc('#screen-controller').fill('Parcel Shop')
        expect(loc('input[name="scope-copy"][value="F01"]')).to_be_disabled()
        button('Insert selected details','Vložiť vybrané údaje').click()
        expect(loc('#screen-operation')).to_have_value(updated + '\n\n' + answers[1][1])
        expect(loc('#screen-controller')).to_have_value('Parcel Shop')
        loc('.simple-return a').click()
        step(5)
        loc('#simple-next').click()
        expect(loc('.simple-error').first).to_be_visible()
        step(5)
        assert not errors and not unexpected, (errors, unexpected)
        print('PASS', lang, 'offline 16 steps, focus, explicit reuse, skipped screening, review, exports, sources and reopening')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for language in ('sk', 'en'):
            journey(browser, language)
    finally:
        browser.close()

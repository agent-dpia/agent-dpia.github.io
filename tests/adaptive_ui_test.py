"""Exercise adaptive branches and verify the full trace without a network connection."""
import json
import os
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

    def step(n, detail=''):
        route = f'#simple/{n}' + ('/' + detail if detail else '')
        page.evaluate('route => location.hash = route', route)
        expect(loc('.simple-step')).to_contain_text(tr(f'Step {n} of 16', f'Krok {n} zo 16'))
        if detail:
            expect(loc(f'.simple-extra[data-field="{detail}"][open]')).to_be_visible()

    def panel(key):
        return loc(f'.simple-extra[data-field="{key}"]')

    def check_review():
        expect(loc('.simple-review')).to_be_visible()
        links = loc('.review-item')
        expect(links).to_have_count(41)
        assert len(set(links.evaluate_all("rows=>rows.map(r=>r.dataset.field)"))) == 41

    def review_item(key):
        check_review()
        overview = loc('details.review-details')
        if not overview.evaluate('d=>d.open'):
            overview.locator(':scope > summary').click()
        index = loc('details.review-index')
        if index.count() and not index.evaluate('d=>d.open'):
            index.locator(':scope > summary').click()
        link = loc(f'.review-item[data-field="{key}"]')
        group = loc('details.review-group').filter(has=link)
        if not group.evaluate('d=>d.open'):
            group.locator('summary').first.click()
        link.click()
        expect(panel(key)).to_have_attribute('open', '')
        expect(panel(key)).to_be_visible()

    def cue(key, value):
        radio = loc(f'[data-cue="{key}"] input[value="{value}"]')
        radio.click()
        expect(radio).to_be_checked()

    providers = panel('F02')
    contract = panel('F34')
    response = tr('Our hosting contract includes external support access.',
                  'Zmluva o hostingu zahŕňa externý prístup podpory.')
    first_reason = tr('Pilot runs on company equipment, verified against diagram 42.',
                      'Pilot používa firemné vybavenie podľa overenej schémy 42.')
    try:
        page.goto(BASE + '?lang=' + lang)
        expect(loc('#offline-state')).to_contain_text(tr('Ready offline', 'Pripravené offline'), timeout=30000)
        page.wait_for_function('() => !!navigator.serviceWorker.controller')
        ctx.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        button('Start a new DPIA', 'Začať novú DPIA').click()
        page.get_by_label(tr('DPIA name', 'Názov DPIA'), exact=True).fill('Directory 42')
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Start assessment', 'Začať posúdenie').click()
        expect(loc('#simple-text')).to_be_visible()
        step(4)
        expect(loc('.simple-priority')).to_be_hidden()
        loc('[data-signal="F01"] input[value="no"]').check()
        expect(loc('.adaptive-active > .simple-extra')).to_have_count(1)
        expect(providers).to_be_visible()
        expect(providers).to_have_attribute('data-kind','verify')
        providers.locator(':scope > summary').click()
        expect(providers.locator('input:checked')).to_have_count(0)
        providers.locator('.adaptive-why > summary').click()
        expect(providers.locator('.adaptive-why a[href^="#library/"]').first).to_be_visible()
        cue('hosting', 'unsure')
        expect(providers).to_have_attribute('data-kind','waiting')
        expect(providers.locator('.adaptive-exclude')).to_have_count(0)
        cue('hosting', 'no')
        expect(providers).to_have_attribute('data-kind','exclude')
        expect(contract).to_have_attribute('data-kind','exclude')
        layout()
        providers.locator('.adaptive-exclude').click()
        reason = loc('#adaptive-exclusion')
        expect(reason).to_have_value('')
        button('Confirm exclusion','Potvrdiť vylúčenie').click()
        expect(reason).to_be_visible()
        expect(reason).to_have_attribute('aria-invalid','true')
        expect(loc('#adaptive-exclusion-error')).to_be_visible()
        button('Use suggested reason','Použiť navrhnutý dôvod').click()
        expect(reason).not_to_have_value('')
        reason.fill(first_reason)
        button('Confirm exclusion','Potvrdiť vylúčenie').click()
        expect(providers).to_have_attribute('data-kind','na')
        # Changing a signal reopens the prior exclusion without destroying the reason.
        loc('[data-signal="F01"] input[value="yes"]').check()
        expect(providers).to_have_attribute('data-kind','review')
        loc('.simple-side a[href="#simple/review"]').click()
        review_item('F02')
        expect(providers).to_contain_text(first_reason)
        button('Reopen answer','Vrátiť sa k odpovedi').click()
        cue('hosting','yes')
        expect(loc('#simple-F02')).to_have_value('')
        loc('#simple-F02').fill(response)
        providers.locator('.simple-confirm').click()
        expect(providers).to_have_attribute('data-kind','done')
        expect(contract).not_to_have_attribute('data-kind','exclude')
        loc('#simple-task').click()
        loc('dialog textarea').first.fill(tr('What access does the host have?', 'Aký prístup má hosting?'))
        loc('dialog input').first.fill('IT')
        button('Save task','Uložiť úlohu').click()
        expect(loc('dialog')).not_to_be_visible()
        step(4,'F34')
        cue('processor','yes')
        contract.locator('.adaptive-link > summary').click()
        contract.locator('.adaptive-link select').select_option(index=1)
        extend=contract.locator('.reuse-extend')
        extend.click()
        button('Cancel','Zrušiť').click()
        expect(contract).not_to_have_attribute('data-kind','waiting')
        extend.click()
        button('Add and link','Doplniť a prepojiť').click()
        expect(contract).to_have_attribute('data-kind','waiting')
        contract.locator('.adaptive-task a').click()
        task = loc('.sheet.task').first
        expect(task.locator('a[href="#simple/4/F34"]')).to_be_visible()
        assert tr('Compare the contract','Porovnať zmluvu') in task.locator('textarea').first.input_value()
        task.locator('textarea').nth(1).fill(response)
        task.get_by_role('button', name=tr('Mark as completed','Označiť ako vybavené')).click()
        saved()
        step(4,'F34')
        expect(contract).to_have_attribute('data-kind','review')
        expect(contract.locator('.adaptive-task')).to_contain_text(response)
        expect(loc('#simple-F34')).to_have_value('')
        layout()

        # A change in the original text reopens only the linked conclusion.
        step(2,'F16')
        excerpt = tr('The adviser sends the reply.', 'Odpoveď odosiela pracovník.')
        original = excerpt + ' ' + tr('No other tools.', 'Žiadne ďalšie nástroje.')
        loc('#simple-text').fill(original)
        row = panel('F16')
        row.locator('[data-fact="field:F19"] .reuse-select').click()
        loc('#reuse-text').evaluate('(node,end)=>node.setSelectionRange(0,end)', len(excerpt))
        button('Use selection','Použiť označenú časť').click()
        button('Link information','Prepojiť údaj').click()
        expect(loc('#reuse-scope')).to_be_visible()
        loc('#reuse-scope').fill('Pilot 42')
        button('Link information','Prepojiť údaj').click()
        expect(row.locator('.is-linked .prose')).to_have_text(excerpt)
        expect(loc('#simple-F16')).to_have_value('')
        loc('#simple-F16').fill(tr('The adviser can edit or discard the draft.', 'Pracovník môže návrh zmeniť alebo odmietnuť.'))
        row.locator('.simple-confirm').click()
        expect(row).to_have_attribute('data-kind','done')
        loc('#simple-text').fill(tr('Direct sending enabled.', 'Zapnuté priame odosielanie.'))
        expect(row).to_have_attribute('data-kind','review')
        expect(row.locator('.needs-check .prose')).to_have_text(excerpt)
        layout()
        loc('.simple-side a[href="#simple/review"]').click()
        check_review()
        loc('.simple-review a[href="#document"]').first.click()
        expect(loc('#print-document.mode-dpia a[data-target]')).to_have_count(57)
        loc('.output-grid a[href="#document/audit"]').first.click()
        expect(loc('#print-document.mode-audit')).to_contain_text(first_reason)
        project, = json.loads(download('JSON backup','Záloha JSON'))['projects']
        guide = project['guide']
        assert guide['reuse']['refs']['F16'][0]['value']==excerpt
        assert guide['reuse']['refs']['F16'][0]['changed']
        assert guide['cues']=={'hosting':'yes','processor':'yes'}
        assert guide['routing']['F34']['stale'] and guide['tasks'][0]['done']
        assert guide['routing']['F34']['taskIds']==[guide['tasks'][0]['id']]
        assert project['fields']['F34']['status'] not in ['na','answered']
        trace = guide['routing']['F02']['history']
        assert any(e['action']=='exclude' and e['reason']==first_reason for e in trace)
        assert any(e['action']=='change' and 'F01' in e['sources'] for e in trace)
        assert not errors and not unexpected, (errors, unexpected)
        print('PASS', lang, 'offline 41 follow-ups, exclusion, change, task, human review and audit')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for language in ('sk', 'en'):
            journey(browser, language)
    finally:
        browser.close()

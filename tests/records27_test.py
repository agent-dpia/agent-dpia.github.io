"""Use the 16-step guide to record a failed critical safeguard and a conditional decision."""
import json
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.environ['DPIA_BASE_URL']
assert urlsplit(BASE).hostname in ('127.0.0.1', 'localhost', '::1')


def journey(browser, lang):
    ctx = browser.new_context(accept_downloads=True)
    page = ctx.new_page()
    page.set_default_timeout(6000)
    loc = page.locator
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    ctx.on('request', lambda req: errors.append(req.url)
           if req.method != 'GET' or not req.url.startswith(BASE) else None)

    def tr(en, sk):
        return en if lang == 'en' else sk

    def button(en, sk):
        return page.get_by_role('button', name=tr(en, sk), exact=True).first

    def download(en='Download Markdown', sk='Stiahnuť Markdown'):
        with page.expect_download() as job:
            button(en, sk).click()
        return job.value.path().read_text(encoding='utf-8-sig')

    def key(name):
        return loc(f'.inline-risk [data-key="{name}"]')

    def layout():
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, width, page.url)

    status = loc('#simple-status')
    note = loc('#simple-text')
    conditional = tr('Conditional decision without launch', 'Podmienečné rozhodnutie bez štartu')
    title = tr('Parcel shown to another account', 'Zásielka zobrazená inému účtu')
    cause = tr('Two customers share an order number.', 'Dvaja zákazníci majú rovnaké číslo objednávky.')
    harm = tr('A stranger could learn the home address.', 'Cudzí človek môže zistiť adresu bydliska.')
    safeguard = tr('Check the signed-in account', 'Overenie prihláseného účtu')
    result = tr('One incorrect match in twenty trials.', 'Jedna nesprávna zhoda v dvadsiatich pokusoch.')
    retest = tr('Repeat all twenty cases on build 29.', 'Zopakovať všetkých dvadsať skúšok vo verzii 29.')
    advice = tr('Keep the pilot on hold.', 'Pozastavte pilot.')
    reply = tr('The controller agreed to wait.', 'Prevádzkovateľ súhlasil s odkladom.')
    conditions = tr('Release manager must verify the fix.', 'Opravu musí preveriť vedúci nasadenia.')
    try:
        page.goto(BASE + '?lang=' + lang)
        button('Start a new DPIA', 'Začať novú DPIA').click()
        page.get_by_label(tr('DPIA name', 'Názov DPIA'), exact=True).fill('Parcel desk 27')
        page.locator('dialog input[name=scope-ai][value=yes]').check()
        page.locator('dialog input[name=scope-capabilities][value=read]').check()
        page.locator('dialog input[name=scope-capabilities][value=act]').check()
        page.locator('dialog input[name=scope-capabilities][value=generate]').check()
        button('Start assessment', 'Začať posúdenie').click()
        loc('#simple-pick').click()
        expect(loc('.simple-map .simple-row')).to_have_count(16)
        loc('.simple-map .simple-row[href="#simple/11"]').click()

        # A note is not a rated risk. Copy it deliberately, assess, then revise.
        note.fill(cause)
        if not loc('.simple-statusarea').evaluate('el=>el.open'):
            loc('.simple-statusarea > summary').click()
        status.select_option('answered')
        expect(status).to_have_value('working')
        expect(loc('.inline-record')).to_have_count(0)
        loc('#inline-add').click()
        expect(key('cause')).to_have_value('')
        loc('[data-copy-narrative="F43"]').click()
        expect(key('cause')).to_have_value(cause)
        key('title').fill(title)
        key('harm').fill(harm)
        key('owner').fill('IT')
        key('inherentSeverity').select_option('Z3')
        key('inherentLikelihood').select_option('P3')
        expect(key('inherentLevel')).to_have_value('')
        key('inherentLevel').select_option('high')
        key('inherentReason').fill(tr('Repeated order numbers.', 'Opakujúce sa čísla objednávok.'))
        if not loc('.simple-statusarea').evaluate('el=>el.open'):
            loc('.simple-statusarea > summary').click()
        status.select_option('answered')
        expect(status).to_have_value('answered')
        key('owner').fill('IT lead')
        expect(status).to_have_value('working')
        layout()
        loc('#simple-skip').click()

        expect(loc('#inline-target option:checked')).to_contain_text(title)
        loc('#inline-add').click()
        expect(loc('.inline-associated')).to_contain_text(title)
        key('title').fill(safeguard)
        key('description').fill(tr('Match the account to the order.', 'Porovnať účet s objednávkou.'))
        key('owner').fill('QA')
        key('deadline').fill('2027-01-18')
        key('critical').select_option('yes')
        key('method').fill(tr('Compare two synthetic accounts.', 'Porovnať dva fiktívne účty.'))
        key('criterion').fill(tr('No incorrect matches.', 'Žiadna nesprávna zhoda.'))
        key('state').select_option('implemented')
        expect(key('validation')).to_have_value('')
        key('validation').select_option('fail')
        expect(loc('.inline-warning')).to_contain_text(tr('Test failed', 'Skúška zlyhala'))
        if not loc('.simple-statusarea').evaluate('el=>el.open'):
            loc('.simple-statusarea > summary').click()
        status.select_option('answered')
        expect(status).to_have_value('working')
        key('date').fill('2026-10-11')
        key('results').fill(result)
        key('evidence').fill('QA27')
        key('remediation').fill('IT lead, 2027-01-15')
        key('retest').fill(retest)
        loc('#inline-residual > summary').click()
        key('residualSeverity').select_option('Z3')
        key('residualLikelihood').select_option('P2')
        key('residualLevel').select_option('medium')
        expect(key('residualBasis')).to_have_value('')
        key('residualBasis').select_option('projected')
        key('residualReason').fill(tr('Pending retest.', 'Čakáme na novú skúšku.'))
        key('legalHigh').select_option('uncertain')
        layout()
        loc('#simple-skip').click()

        loc('input[name="signal-F51"][value="yes"]').check()
        note.fill(advice)
        loc('#simple-skip').click()
        loc('#simple-skip').click()
        loc('input[name="signal-F56"][value="unsure"]').check()
        loc('#simple-next').click()
        state = loc('#decision-state')
        expect(state).to_have_value('')
        expect(loc('#decision-task')).to_be_visible()
        expect(loc('.inline-decision a[href="#gates"]')).to_be_visible()
        state.select_option('phase')
        expect(loc('.decision-alerts')).to_be_visible()
        state.select_option('conditional')
        loc('#decision-scope').fill(tr('No live pilot.', 'Bez živého pilotu.'))
        loc('#decision-actor').fill('COO')
        loc('#decision-authority').fill('Board mandate 27')
        loc('#decision-date').fill('2026-10-12')
        loc('#decision-conditions').fill(conditions)
        loc('#decision-review').fill('2027-01-19')
        expect(loc('#decision-dpo')).to_have_value('')
        loc('details:has(.decision-use[data-from=F51]) > summary').click()
        loc('.decision-use[data-from=F51]').click()
        dpo = loc('#decision-dpo')
        assert advice in dpo.input_value()
        if not loc('.simple-statusarea').evaluate('el=>el.open'):
            loc('.simple-statusarea > summary').click()
        status.select_option('answered')
        expect(status).to_have_value('working')
        dpo.fill(dpo.input_value() + '\n' + reply)
        layout()
        loc('#simple-skip').click()

        loc('.simple-review a[href="#document"]').click()
        paper = loc('#print-document.mode-dpia')
        expect(paper.locator('a[data-target]')).to_have_count(57)
        markdown = download()
        for text in (title, harm, safeguard, result, retest, advice, reply, conditions, conditional):
            assert text in markdown, (lang, text)
        assert f'?lang={lang}#library/' in markdown
        project, = json.loads(download('JSON backup', 'Záloha JSON'))['projects']
        risk, = project['risks']
        control, = project['controls']
        assert project['guide']['links'] == [{'from': risk['id'], 'to': control['id']}]
        assert risk['owner'] == 'IT lead' and risk['legalHigh'] == 'uncertain'
        assert risk['inherentLevel'] == 'high' and risk['residualBasis'] == 'projected'
        assert control['validation'] == 'fail' and control['evidence'] == 'QA27'
        assert project['decision']['state'] == 'conditional' and not project['fields']['F57']['choices']
        assert all(project['fields'][f]['status'] != 'answered' for f in ('F43', 'F47', 'F51', 'F56', 'F57'))
        assert not any(gate['result'] for gate in project['gates'].values())
        loc('.output-grid a[href="#document/brief"]').click()
        expect(loc('#print-document.mode-brief')).to_contain_text(conditional)
        brief = download()
        assert result in brief and conditions in brief
        assert tr('Failed test records', 'Záznamy o zlyhaní') in brief
        assert tr('Projection after changes only', 'Iba predpoklad po zmene') in brief
        loc('.output-grid a[href="#document/plan"]').click()
        expect(loc('#print-document.mode-plan')).to_contain_text(retest)
        assert retest in download()
        assert not errors, (lang, errors)
        print('PASS', lang, 'linked risk, failed critical test, projected estimate, conditional decision and exports')
    finally:
        ctx.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for language in ('en', 'sk'):
            journey(browser, language)
    finally:
        browser.close()

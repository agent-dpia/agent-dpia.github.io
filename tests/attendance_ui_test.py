"""Fictional false-negative attendance screening, evidence and review in both languages."""
import json
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect


base = os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost', '::1', '127.0.0.1')


def journey(browser, lang):
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    context.on('request', lambda r: errors.append(r.url) if not r.url.startswith(base) or r.method != 'GET' else None)
    find = page.locator

    def tr(sk, en):
        return en if lang == 'en' else sk

    def click(sk, en):
        page.get_by_role('button', name=tr(sk, en), exact=True).click()

    def advance(step):
        click('Pokračovať', 'Continue')
        expect(find('.screen-step[aria-current=step]')).to_have_attribute('href', f'#screening/{step}')

    def answer(name, yes, reason):
        item = find(f'[data-question="{name}"]')
        choice = tr('Áno', 'Yes') if yes else tr('Nie', 'No')
        item.get_by_role('radio', name=choice, exact=True).check()
        item.get_by_label(tr('Prečo?', 'Why?'), exact=True).fill(reason)

    def layout():
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({'width': width, 'height': 850})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (lang, page.url, width)

    page.goto(base + '?lang=' + lang)
    expect(find('#offline-state')).to_contain_text(tr('Pripravené offline', 'Ready offline'), timeout=60000)
    context.set_offline(True)
    click('Potrebujem DPIA?', 'Do I need a DPIA?')
    page.get_by_label(tr('Názov screeningu', 'Screening name')).fill(tr('Test dochádzky', 'Attendance test'))
    for kind in ('staff', 'biometric'):
        find(f'dialog input[name=scope-types][value={kind}]').check()
    find('dialog input[name=scope-ai][value=no]').check()
    click('Začať screening', 'Start screening')
    find('#screen-controller').fill('Demo Transit')
    find('#screen-operation').fill(tr('Dochádzka cez odtlačok prsta pre 140 zamestnancov.', 'Fingerprint attendance for 140 employees.'))
    find('#screen-sector').fill(tr('Sklad', 'Warehouse'))
    advance(2)
    expect(find('.screen-item')).to_have_count(9)
    # Deliberately contradictory answers. A keyword reminder alone cannot resolve them.
    for code, sk, en in [
        ('scoring', 'Dochádzku nebodujeme.', 'No scoring in attendance.'),
        ('decision', 'O mzde rozhodujú ľudia.', 'Payroll decisions are made by staff.'),
        ('monitoring', 'Evidujeme iba príchody a odchody.', 'We only log arrival and departure.'),
        ('sensitive', 'Odtlačok nie je údaj o zdraví.', 'A fingerprint is not health data.'),
        ('scale', 'Len 140 ľudí na jednom pracovisku.', 'Only 140 people on one site.'),
        ('matching', 'Používame iba dochádzku.', 'Only attendance logs are used.'),
        ('vulnerable', 'Všetci sú dospelí.', 'All are adults.'),
        ('innovation', 'Bežne dostupná čítačka.', 'A standard reader.'),
        ('access', 'Návštevy sa nezapisujú.', 'We do not log visitors.')]:
        answer('criteria-'+code, False, tr(sk, en))
    expect(find('[data-scope-warning]:visible')).to_have_count(3)
    proof = find('#criteria-sensitive-source')
    review = find('[data-scope-review=sensitive]')
    expect(proof).to_be_visible()
    expect(review).to_be_disabled()
    proof.fill('N/A')
    expect(review).to_be_disabled()
    proof.fill('List of fields section 2')
    review.check()
    expect(find('[data-scope-warning]:visible')).to_have_count(2)
    proof.fill('List of fields section 4')
    expect(review).not_to_be_checked()
    expect(find('[data-scope-warning]:visible')).to_have_count(3)
    layout()
    advance(3)
    expect(find('[data-linked-case]')).to_have_count(0)
    find('[data-use-shared]').click()
    expect(find('[data-linked-case]')).to_have_count(3)
    for key in ('a', 'b', 'c'):
        expect(find(f'[data-question="legal-{key}"]')).not_to_be_visible()
    for key in ('law', 'previous', 'high'):
        answer('legal-' + key, False, tr('Bežná evidencia príchodov v jednom sklade.', 'Routine attendance logs for one warehouse.'))
    layout()
    advance(4)
    click('Pridať štát alebo úrad', 'Add country or authority')
    find('#country-0-country').fill(tr('Slovensko', 'Slovakia'))
    expect(find('.screen-register a[href*="dataprotection.gov.sk"]')).to_be_visible()
    for key, value in [('country', tr('Slovensko', 'Slovakia')), ('authority', 'ÚOOÚ SR'), ('scope', 'Demo Transit'),
                       ('source', 'ÚOOÚ čl. 35 ods. 4, body 1 a 9 – fiktívny test nesprávnej odpovede'), ('date', '2026-12-23'),
                       ('reason', tr('Domnievame sa, že ide iba o dochádzku.', 'Assumed to cover attendance only.'))]:
        find('#country-0-' + key).fill(value)
    for key in ('required', 'excluded'):
        find('#country-0-' + key).select_option('no')
    expect(find('.country-guide')).to_contain_text('339/2026')
    expect(find('.country-guide')).to_contain_text(tr('Bod 1', 'Entry 1'))
    expect(find('.country-guide')).to_contain_text(tr('Bod 9', 'Entry 9'))
    find('#country-0-country').fill('Ireland')
    expect(find('.country-guide')).not_to_be_visible()
    find('#country-0-country').fill('Slovakia')
    layout()
    advance(5)
    outcome = find('#screen-outcome')
    expect(find('.screen-advice[data-kind=unclear]')).to_be_visible()
    expect(outcome).to_have_value('')
    expect(find('[data-zero-review]')).not_to_be_checked()
    expect(find('.screen-advice')).to_contain_text(tr('Článok 9', 'Article 9'))
    layout()
    find('[data-zero-review]').check()
    expect(outcome).to_have_value('')
    outcome.select_option('unnecessary')
    for key, sk, en in [
        ('author', 'Test', 'Test'), ('date', '2026-12-23', '2026-12-23'),
        ('dpo', 'Evidujeme iba dochádzku.', 'Only attendance is recorded.'),
        ('owner', 'Vedenie', 'Management'), ('review', 'Pri zmene účelu', 'If purpose changes'),
        ('reason', 'Evidencia príchodov na jednom pracovisku.', 'Arrival log at one site.')
    ]:
        find('#screen-' + key).fill(tr(sk, en))
    click('Zobraziť výsledok', 'Show result')
    paper = find('#print-document')
    expect(paper).to_be_visible()
    expect(paper).to_contain_text(tr('Treba preveriť', 'Review pending'))
    expect(paper).to_contain_text(tr('Článok 9', 'Article 9'))
    expect(paper).not_to_contain_text(tr('Záznam je vyplnený', 'Record complete'))
    find('.screen-result a[href="#screening/2"]').first.click()
    expect(find('[data-scope-warning]:visible')).to_have_count(3)
    # Explicit human confirmation is a record of checking, not validation of the facts.
    for k in ('sensitive', 'monitoring', 'vulnerable'):
        find(f'#criteria-{k}-source').fill('Form A detail '+k)
        find(f'[data-scope-review={k}]').check()
    find('.screen-step[href="#screening/3"]').click()
    find('[data-use-shared]').click()
    find('.screen-step[href="#screening/5"]').click()
    expect(find('.screen-advice[data-kind=none]')).to_be_visible()
    expect(find('[data-zero-review]')).not_to_be_checked()
    find('[data-zero-review]').check()
    click('Potvrdiť po kontrole', 'Confirm after review')
    click('Zobraziť výsledok', 'Show result')
    expect(paper).to_contain_text(tr('Záznam je vyplnený', 'Record complete'))
    expect(paper).to_contain_text(tr('potvrdil zápornú odpoveď', 'confirmed the negative answer'))
    with page.expect_download() as job:
        click('Záloha JSON', 'JSON backup')
    p = json.loads(job.value.path().read_bytes())['projects'][0]
    assert p['screening']['criteria']['sensitive']['scopeReview'] is True
    assert not errors, errors
    print('PASS', lang, 'offline fingerprint attendance, scope checks, review evidence and export')
    context.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    try:
        for lang in ('sk', 'en'):
            journey(browser, lang)
    finally:
        browser.close()

"""Revisit a fictional screening after a change in scope, in both languages."""
import json
import os
from playwright.sync_api import sync_playwright, expect


def journey(browser, lang):
    base = os.environ['DPIA_BASE_URL']
    context = browser.new_context(viewport={'width': 1280, 'height': 850})
    page = context.new_page()
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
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
    expect(find('#offline-state')).to_contain_text(tr('Pripravené offline', 'Ready offline'), timeout=30000)
    context.set_offline(True)
    click('Potrebujem DPIA?', 'Do I need a DPIA?')
    page.get_by_label(tr('Názov screeningu', 'Screening name')).fill('Demo Transit')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať screening', 'Start screening')
    find('#screen-controller').fill('Demo Transit')
    find('#screen-operation').fill(tr('Evidencia žiadostí cestujúcich.', 'Passenger requests register.'))
    find('#screen-sector').fill(tr('Doprava', 'Transport'))
    advance(2)
    expect(find('.screen-item')).to_have_count(9)
    for item in find('.screen-item').all():
        answer(item.get_attribute('data-question'), False,
               tr('Iba jednotlivé otázky k cestovnému poriadku.', 'Individual timetable enquiries only.'))
    advance(3)
    expect(find('[data-linked-case]')).to_have_count(0)
    find('[data-use-shared]').click()
    expect(find('[data-linked-case]')).to_have_count(3)
    for key in ('a', 'b', 'c'):
        expect(find(f'[data-question="legal-{key}"]')).not_to_be_visible()
    for key in ('law', 'previous', 'high'):
        answer('legal-' + key, False, tr('Bežné otázky, nový postup.', 'Routine enquiries, new process.'))
    layout()
    advance(4)
    click('Pridať štát alebo úrad', 'Add country or authority')
    find('#country-0-country').fill(tr('Slovensko', 'Slovakia'))
    expect(find('.screen-register a[href*="dataprotection.gov.sk"]')).to_be_visible()
    for key, value in [('country', 'Demo'), ('authority', 'Demo DPA'), ('scope', 'Demo Transit'),
                       ('source', 'Demo lists v1'), ('date', '2026-09-10'),
                       ('reason', tr('Žiadna zhoda.', 'No match.'))]:
        find('#country-0-' + key).fill(value)
    for key in ('required', 'excluded'):
        find('#country-0-' + key).select_option('no')
    advance(5)
    outcome = find('#screen-outcome')
    expect(find('.screen-advice[data-kind=none]')).to_be_visible()
    expect(outcome).to_have_value('')
    expect(find('[data-zero-review]')).not_to_be_checked()
    find('[data-zero-review]').check()
    expect(outcome).to_have_value('')
    find('.screen-step[href="#screening/1"]').click()
    find('#screen-operation').fill(tr('AI hodnotí uchádzačov, prideľuje im skóre a automaticky zamietne slabých.',
                                      'The AI scores applicants and automatically rejects weak candidates.'))
    find('.screen-step[href="#screening/5"]').click()
    expect(find('[data-zero-review]')).not_to_be_checked()
    expect(find('.screen-language-hint')).to_contain_text(tr('skórovanie', 'scoring'))
    click('Zobraziť výsledok', 'Show result')
    expect(find('#print-document')).to_contain_text(tr('neporovnala', 'has not checked'))
    expect(find('#print-document')).to_contain_text(tr('deviatich záporných', 'nine negative'))
    find('.screen-result a[href="#screening/5"]').first.click()
    layout()

    # A new monitoring operation invalidates the shared negative for Art. 35(3)(c).
    find('.screen-step[href="#screening/2"]').click()
    initial = find('[data-question="criteria-monitoring"]')
    initial.get_by_role('radio', name=tr('Áno', 'Yes'), exact=True).check()
    expect(initial.locator('[data-review-reason]')).to_be_visible()
    expect(initial.locator('textarea').first).to_have_value(tr('Iba jednotlivé otázky k cestovnému poriadku.', 'Individual timetable enquiries only.'))
    answer('criteria-monitoring', True, tr('Stále sledovanie.', 'Continuous monitoring.'))
    expect(initial.locator('[data-review-reason]')).to_be_hidden()
    answer('criteria-scale', True, tr('Všetky stanice v krajine.', 'All stations nationwide.'))
    advance(3)
    expect(find('[data-question="legal-c"]')).to_be_visible()
    expect(find('[data-question="legal-c"] input:checked')).to_have_count(0)
    public = tr('Verejne prístupné nástupištia.', 'Publicly accessible platforms.')
    answer('legal-c', True, public)
    answer('legal-high', True, tr('Sledovanie pohybu cestujúcich.', 'Tracking passenger journeys.'))
    advance(4)
    advance(5)
    expect(find('.screen-advice[data-kind=required]')).to_be_visible()
    expect(find('[data-zero-review]')).to_have_count(0)
    expect(outcome).to_have_value('')
    outcome.select_option('unnecessary')
    expect(find('.advice-warning')).to_be_visible()
    expect(outcome).to_have_value('unnecessary')
    layout()
    click('Zobraziť výsledok', 'Show result')
    expect(find('#print-document')).to_contain_text(public)
    expect(find('.screen-advice[data-kind=required]')).to_be_visible()
    expect(find('.advice-warning')).to_be_visible()
    layout()
    with page.expect_download() as job:
        click('Záloha JSON', 'JSON backup')
    screening = json.loads(job.value.path().read_bytes())['projects'][0]['screening']
    assert screening['outcome'] == 'unnecessary'
    assert screening['legal']['c']['answer'] == 'yes' and screening['legal']['c']['reason'] == public
    assert not errors, errors
    context.close()
    print('PASS', lang, 'offline shared answers, changed scope, advice and independent controller choice')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    for language in ('sk', 'en'):
        journey(browser, language)
    browser.close()

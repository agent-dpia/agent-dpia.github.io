"""Verify that missing facts can be deferred, recovered and explicitly resolved."""
import os
from playwright.sync_api import sync_playwright, expect


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('DPIA_CHROMIUM'))
    page = browser.new_page(viewport={'width': 390, 'height': 820})
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(os.environ['DPIA_BASE_URL'])

    def click(label):
        page.get_by_role('button', name=label, exact=True).click()

    def goto(question):
        page.evaluate('id => location.hash = "guide/" + id', question)
        page.locator(f'input[name={question}]').first.wait_for(state='attached')

    def saved():
        expect(page.locator('#save-state')).to_have_text('Uložené v tomto prehliadači')

    def tasks():
        page.locator('#navigation a[href="#todo"]').click()
        expect(page.locator('.task')).to_have_count(1)

    click('Začať novú DPIA')
    page.get_by_label('Názov DPIA').fill('Overenie toku údajov')
    page.locator('dialog input[name=scope-ai][value=yes]').check()
    page.locator('dialog input[name=scope-capabilities][value=read]').check()
    page.locator('dialog input[name=scope-capabilities][value=act]').check()
    page.locator('dialog input[name=scope-capabilities][value=generate]').check()
    click('Začať posúdenie')
    page.locator('#simple-full').click()
    page.locator('#purpose-result').wait_for()
    goto('F20')
    click('Pridať krok toku údajov')
    cells = page.locator('.flow-grid input')
    for cell, value in zip(cells.all(), ['E-mail', 'Objednávka', 'Overenie', 'Portál', 'Podpora']):
        cell.fill(value)
    click('Uložiť a pokračovať s úlohou')
    click('Pre IT')
    question = page.get_by_label('Čo treba zistiť?').input_value()
    assert 'V ktorej krajine?' in question and 'Ako dlho' in question
    assert 'Kto ich dostane?' not in question and 'Objednávka' not in question
    click('Zrušiť')
    expect(cells.first).to_have_value('E-mail')
    click('Uložiť a pokračovať s úlohou')
    click('Pre IT')
    click('Uložiť úlohu')
    expect(page.locator('.flow-grid')).to_have_count(0)
    saved()
    page.reload()
    expect(page.locator('#current-project')).to_have_text('Overenie toku údajov')
    tasks()
    expect(page.get_by_label('Čo treba zistiť?')).to_have_value(question)
    goto('F20')
    expect(cells.first).to_have_value('E-mail')
    expect(cells.nth(5)).to_have_value('')
    click('Uložiť a pokračovať s úlohou')
    expect(page.get_by_label('Kto to overí?')).to_have_value('IT')
    click('Uložiť úlohu')
    tasks()
    reply = 'Írsko, automatický výmaz po 30 dňoch.'
    page.get_by_label('Výsledok overenia').fill(reply)
    page.locator('.task input[type=checkbox]').check()
    click('Označiť ako vybavené')
    click('Pripojiť výsledok')
    saved()
    goto('F20')
    expect(page.locator('[data-answer=text]')).to_have_value(reply)
    expect(cells.nth(4)).to_have_value('Podpora')
    expect(cells.nth(5)).to_have_value('')
    expect(page.locator('.paper')).to_contain_text('na overenie')
    cells.nth(5).fill('Írsko')
    cells.nth(6).fill('Výmaz po 30 dňoch')
    click('Pokračovať')
    expect(page.locator('.flow-grid')).to_have_count(0)
    saved()
    print('PASS partial flow, cancellation, one retained task, reply without owner prefix and explicit completion')

    goto('F53')
    page.locator('[value=F53-04]').check()
    page.locator('[data-answer=text]').fill('Dôvod je zaznamenaný pri skúšobnej skupine.')
    expect(page.locator('#guide-assessed')).not_to_be_checked()
    page.locator('#guide-assessed').check()
    expect(page.locator('.answer-state')).to_have_text('Posúdené')
    click('Pokračovať')
    expect(page.locator('.guide-tip')).to_contain_text('názory nezískali')
    expect(page.locator('[data-answer=text]')).to_have_value('')
    click('Netýka sa nás')
    click('Pokračovať')
    expect(page.locator('.inline-error')).to_contain_text('Vysvetlite')
    page.get_by_label('Prečo sa vás to netýka?').fill('V tejto skupine sme žiadne názory nezískali.')
    click('Pokračovať')
    expect(page.get_by_label('Prečo sa vás to netýka?')).to_have_count(0)
    goto('F12')
    expect(page.locator('.answer-form')).to_contain_text('Aplikácia ich automaticky neodstráni')
    page.locator('#navigation a[href="#document"]').click()
    expect(page.locator('.doc-view')).to_contain_text('Pred zdieľaním skontrolujte celý súbor')
    assert not errors, errors
    print('PASS explicit exclusion with reason and export warning')
    browser.close()

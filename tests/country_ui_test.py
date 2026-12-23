"""A missing country can be supplied and changed without losing the consultation draft."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect

base = os.environ['DPIA_BASE_URL']
assert urlsplit(base).hostname in ('localhost','::1','127.0.0.1')

def tr(s,e):return s if lang=='sk' else e
def btn(s,e):p.get_by_role('button',name=tr(s,e),exact=True).first.click()
def see(n):
    loc('#simple-pick').click()
    loc(f'.simple-map .simple-row[href="#simple/{n}"]').click()
    expect(loc('.topic-help')).to_contain_text(tr(f'Krok {n} zo 16',f'Step {n} of 16'))
def taskstep():
    assert loc('.workplace-check').count()==0
    expect(loc('.country-missing')).to_be_visible()
    expect(loc('.country-missing')).to_contain_text(tr('V screeningu chýba štát','Country missing from screening'))
    loc('.country-missing a[href="#screening/4"]').click()
    expect(loc('.screen-register')).to_be_visible()
    expect(loc('.country-guide')).to_be_hidden()
def back():
    loc('.simple-return a[href="#simple/13"]').click()
    expect(loc('#simple-text')).to_have_value(memo)
def layout():
    for width in [320,390,1280]:
        p.set_viewport_size({'width':width,'height':895})
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),(p.url,width)
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,executable_path=os.environ.get('DPIA_CHROMIUM'))
    for lang in ['sk','en']:
        ctx=b.new_context(viewport={'width':1280,'height':920},accept_downloads=True)
        p=ctx.new_page()
        loc=p.locator
        p.set_default_timeout(6500)
        err=[]
        ctx.on('request',lambda r:err.append(r.url) if not r.url.startswith(base) or r.method!='GET' else None)
        p.on('pageerror',lambda e:err.append(str(e)))
        for kind in ['camera','staff','gps','biometric','health']:
            p.goto(base+'?lang='+lang,wait_until='domcontentloaded')
            expect(loc('#offline-state')).to_contain_text(tr('Pripravené offline','Ready offline'),timeout=85000)
            p.wait_for_function('()=>!!navigator.serviceWorker.controller')
            ctx.set_offline(True)
            p.reload()
            btn('Začať novú DPIA','Start a new DPIA')
            p.get_by_label(tr('Názov DPIA','DPIA name'),exact=True).fill('Test '+kind)
            loc('dialog input[name=scope-types][value='+kind+']').check()
            loc('dialog input[name=scope-ai][value=no]').check()
            btn('Začať posúdenie','Start assessment')
            see(13)
            memo=tr('Stanovisko DPO ','DPO advice ')+kind
            loc('#simple-text').fill(memo)
            if kind=='health':
                assert not loc('.country-missing,.workplace-check').count()
                print('PASS',lang,kind,'no irrelevant prompt')
                continue
            layout()
            taskstep()
            back()
            taskstep()
            btn('Pridať štát alebo úrad','Add country or authority')
            loc('#country-0-authority').fill('Review')
            back()
            taskstep()
            loc('#country-0-country').fill('Slovakia' if kind in ['camera','gps'] else 'Ireland')
            back()
            assert not loc('.country-missing').count()
            expect(loc('.workplace-check')).to_have_count(int(kind in ['camera','gps']))
            p.reload()
            expect(loc('#simple-text')).to_have_value(memo)
            assert not loc('.country-missing').count()
            expect(loc('.workplace-check')).to_have_count(int(kind in ['camera','gps']))
            print('PASS',lang,kind,'open screening, blank row, appropriate jurisdiction, no lost text')
        assert not err,err
        ctx.close()
    b.close()

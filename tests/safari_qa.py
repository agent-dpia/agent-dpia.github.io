"""Native Safari test for the macOS runner. Uses only Python's standard library."""
import json
import subprocess
import threading
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class LocalFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def call(path, body=None, method="POST"):
    req = urllib.request.Request("http://127.0.0.1:4444" + path,
                                 json.dumps(body).encode() if body is not None else None,
                                 {"Content-Type": "application/json"}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            return json.load(response)["value"]
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()[:900]) from error


def wait(check, description, timeout=18):
    until = time.monotonic() + timeout
    while time.monotonic() < until:
        result = check()
        if result:
            return result
        time.sleep(0.15)
    raise AssertionError(description)


def journey(language, js, navigate, refresh):
    def label(en, sk):
        return en if language == "en" else sk

    def button(en, sk):
        text = label(en, sk)
        wait(lambda: js("""
            const el = Array.from(document.querySelectorAll('button')).find(b =>
              b.innerText.trim() === arguments[0] && b.getClientRects().length && !b.disabled);
            if (!el) return false;
            el.click(); return true;
            """, text), text)

    def exists(css):
        wait(lambda: js("return !!document.querySelector(arguments[0])", css), css)

    def click(css):
        exists(css)
        js("document.querySelector(arguments[0]).click()", css)

    def fill(css, value):
        exists(css)
        js("""
            const el = document.querySelector(arguments[0]);
            el.value = arguments[1];
            for (const event of ['input','change']) el.dispatchEvent(new Event(event,{bubbles:true}));
        """, css, value)

    def contains(css, text, timeout=18):
        wait(lambda: js("return !!document.querySelector(arguments[0])?.innerText.includes(arguments[1])",
                        css, text), (css, text), timeout)

    with ThreadingHTTPServer(("127.0.0.1", 0), LocalFiles) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        navigate("http://127.0.0.1:%s/?lang=%s" % (server.server_port, language))
        contains(".footline", "AgentDPIA 0.3.3 beta")
        contains("#offline-state", label("Ready offline","Pripravené offline"), 75)
        contains(".beta-note","0.3.3 beta")
        button("Do I need a DPIA?", "Potrebujem DPIA?")
        fill("dialog input","Harbour Books " + language)
        click("dialog input[name=scope-types][value=support]")
        click("dialog input[name=scope-ai][value=no]")
        click("dialog button.primary")
        fill("#screen-controller","Harbour Books")
        fill("#screen-operation","Look up a return and prepare a reply")
        fill("#screen-sector","Retail")
        button("Continue","Pokračovať")
        exists("#criteria-scoring-reason")
        questions = js("return [...document.querySelectorAll('.screen-item')].map(e=>e.dataset.question)")
        assert len(questions) == 9
        def decline(key):
            click('[data-question="'+key+'"] input[value="no"]')
            fill('#'+key+'-reason','A single fictional retail location.')
        for key in questions:
            decline(key)
        button("Continue","Pokračovať")
        click('[data-use-shared]')
        for key in ['law','previous','high']:
            decline('legal-'+key)
        button("Continue","Pokračovať")
        button("Add country or authority","Pridať štát alebo úrad")
        for key, value in [('country','Ireland'),('authority','Test authority'),('scope','Returns'),
          ('source','Test register for retail'),('date','2026-12-23'),('reason','Fictional test of a negative result'),
          ('required','no'),('excluded','no')]:
            fill('#country-0-'+key,value)
        button("Continue","Pokračovať")
        click('[data-zero-review]')
        fill('#screen-outcome','unnecessary')
        for k,v in [('author','Test'),('date','2026-12-23'),('dpo','Routine retail support'),('owner','Management'),('review','If scope changes'),('reason','Ordinary data for a customer complaint.')]:
            fill('#screen-'+k,v)
        button("Continue to full DPIA","Pokračovať do úplnej DPIA")
        exists("dialog[open] input[name=transfer]")
        assert js("return document.querySelectorAll('dialog[open] input[name=transfer]:checked').length") == 0
        button("Continue to DPIA","Pokračovať do DPIA")
        exists("#simple-text")
        def step(n):
            click("#simple-pick")
            wait(lambda:js("return document.querySelectorAll('.simple-map .simple-row').length===16"),"16 steps")
            click('.simple-map .simple-row[href="#simple/'+str(n)+'"]')
            contains('.topic-help',label('Step '+str(n)+' of 16','Krok '+str(n)+' zo 16'))
        step(3)
        click('[data-signal=F13] input[value=yes]')
        click('input[value=F13-06]')
        fill('#simple-text','Fictional medical certificates in returns')
        assert js("return !document.querySelector('#simple-text').spellcheck")
        click('#simple-next')
        contains('.topic-help',label('Step 4 of 16','Krok 4 zo 16'))
        step(5)
        contains('main',label('Compare screening with the DPIA','Porovnajte screening s DPIA'))
        print(language, "PASS beta label, screening, sensitive data contradiction and 16 steps")
        step(7)
        click('.basis-grid input[value=F25-05]')
        fill('#simple-text','Example municipal service')
        click('#simple-next')
        wait(lambda:js("return [...document.querySelectorAll('.simple-error')].some(e=>e.getClientRects().length && e.innerText.trim())"),"Missing public task law")
        fill('.simple-law label:first-of-type textarea','Example fictitious law')
        fill('.simple-law label:last-of-type textarea','Example connection with purpose')
        click('#simple-next')
        contains('.topic-help',label('Step 8 of 16','Krok 8 zo 16'))
        click('#navigation a[href="#document"]')
        contains("#print-document.mode-dpia", "Example fictitious law")
        contains("#print-document.mode-dpia", "Harbour Books")
        print(language, "PASS legal basis check and report")
        # Inspect the generated file contents before handing off to native download UI.
        js("""
            window.generated = [];
            const files=new Map();
            const create=URL.createObjectURL.bind(URL);
            URL.createObjectURL=blob=>{
              const url=create(blob);
              files.set(url,blob);
              return url;
            };
            window.addEventListener('click', async event => {
              const a=event.target.closest('a[download]');
              if(!a) return;
              event.preventDefault();
              const data=await files.get(a.href).text();
              window.generated.push({name:a.download,data});
            },true)
        """)
        button("Download Markdown","Stiahnuť Markdown")
        wait(lambda: js("return window.generated.some(x=>x.name.endsWith('.md') && x.data.includes('Example fictitious law'))"),"Markdown")
        report=js("return window.generated.find(x=>x.name.endsWith('.md')).data")
        assert "](podklady" not in report and "https://agent-dpia.github.io/?lang="+language+"#library/" in report
        assert report.count("Look up a return and prepare a reply")==1
        button("JSON backup","Záloha JSON")
        wait(lambda: js("return window.generated.some(x=>x.name.endsWith('.json') && JSON.parse(x.data).projects[0].screening.controller==='Harbour Books')"),"JSON")
        for mode in ("plan","brief","audit"):
            click('a[href="#document/'+mode+'"]')
            exists("#print-document.mode-"+mode)
            if mode=="brief":
                contains("#print-document",label('Reassess the earlier conclusion.','Skorší záver treba znovu posúdiť.'))
            assert js("return document.documentElement.scrollWidth <= innerWidth")

        print(language, "PASS all four reports and generated Markdown and JSON")
        wait(lambda:js("return !!navigator.serviceWorker.controller"), "active offline worker")
        server.shutdown()
    refresh()
    wait(lambda:js("return !!document.querySelector('.project-card, #navigation a')"), "offline open")
    if js("return !!document.querySelector('.project-card')"):
        button("Open DPIA","Otvoriť DPIA")
    click('#navigation a[href="#document"]')
    contains("#print-document.mode-dpia","Example fictitious law")
    contains("#print-document.mode-dpia","Harbour Books")
    print(language, "PASS offline reopen after stopping the server")


if __name__ == "__main__":
    with subprocess.Popen(["/usr/bin/safaridriver", "-p", "4444"]) as driver:
        try:
            def ready():
                try:
                    return call("/status", method="GET") is not None
                except urllib.error.URLError:
                    return False
            wait(ready,"SafariDriver did not start")
            session=call("/session", {"capabilities":{"alwaysMatch":{"browserName":"safari"}}})
            caps=session["capabilities"]
            print("Browser", caps["browserName"],caps["browserVersion"],caps.get("platformName"))
            assert caps["browserName"].lower()=="safari"
            prefix="/session/"+session["sessionId"]
            def js(script,*args):
                return call(prefix+"/execute/sync", {"script":script, "args":list(args)})
            try:
                for lang in ("en","sk"):
                    journey(lang,js,lambda url: call(prefix+"/url",{"url":url}),lambda: call(prefix+"/refresh",{}))
            except Exception:
                print(js("return (document.body?.innerText || '').slice(0,700)"))
                raise
            finally:
                call(prefix, method="DELETE")
        finally:
            driver.terminate()

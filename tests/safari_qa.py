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
        contains(".footline", "AgentDPIA 2.4.1")
        contains("#offline-state", label("Ready offline","Pripravené offline"), 50)
        print(language, "PASS app and offline cache")
        button("Do I need a DPIA?", "Potrebujem DPIA?")
        fill("dialog input","Harbour Books " + language)
        click("dialog button.primary")
        fill("#screen-controller","Harbour Books")
        fill("#screen-operation","Look up a return and prepare a reply")
        fill("#screen-sector","Retail")
        button("Continue","Pokračovať")
        exists("#criteria-scoring-reason")
        assert js("return document.querySelectorAll('.screen-item').length") == 9
        click('[data-question="criteria-scoring"] input[value="no"]')
        fill("#criteria-scoring-reason","No score is created.")
        button("Continue","Pokračovať")
        wait(lambda: js("return !document.querySelector('#criteria-scoring-reason')"), "legal step")
        button("Continue","Pokračovať")
        button("Add country or authority","Pridať štát alebo úrad")
        fill("#country-0-country", "Ireland")
        fill("#country-0-required","open")
        assert js("""
            const select=document.querySelector('#country-0-required');
            const box=select.closest('.field');
            const prev=box.style.width;
            box.style.width='220px';
            const within=box.scrollWidth<=box.clientWidth+1;
            box.style.width=prev;
            return within;
        """),"Country dropdown exceeds a narrow field"
        print(language, "PASS narrow country list")
        button("Continue","Pokračovať")
        exists("#screen-outcome")
        button("Show result","Zobraziť výsledok")
        contains("#print-document","No score is created.")
        print(language, "PASS screening and reasons")
        button("Continue to full DPIA","Pokračovať do úplnej DPIA")
        exists(".transfer-choice")
        assert js("return document.querySelectorAll('.transfer-choice input:checked').length") == 0
        click('input[name=transfer][value=F01]')
        click('input[name=transfer][value=F14]')
        button("Continue to DPIA","Pokračovať do DPIA")
        exists("#purpose-result")
        assert js("return document.querySelector('[data-answer=text]').value") == "Look up a return and prepare a reply"
        fill("#purpose-result", "Draft a reply")
        fill("#purpose-people", "Shop staff")
        fill("#purpose-data", "Reference")
        fill("#purpose-why", "Find the order")
        button("Continue","Pokračovať")
        wait(lambda: js("return !document.querySelector('#purpose-result')"), "next question")
        contains("#save-state", label("Saved in this browser","Uložené v tomto prehliadači"))
        click('#navigation a[href="#topics"]')
        exists(".overview-board")
        click('.metrics a[href="#risks"]')
        click('[data-catalog=R13] summary')
        fill('[data-catalog=R13] select',"yes")
        fill('[data-catalog=R13] textarea',"Fictional order with the wrong reference")
        button("Add this risk","Pridať toto riziko")
        fill('[data-key=residualBasis]',"projected")
        fill('[data-key=residualLevel]',"medium")
        fill('[data-key=legalHigh]',"no")
        fill('[data-key=legalHighReason]',"Only if the test passes.")
        assert js("""
            let item=[...document.querySelectorAll('summary')].find(x=>x.innerText.includes(arguments[0]));
            if(!item) return false;
            item.click();return true;
        """,label("Suggested safeguards for this risk","Návrhy ochrany pre toto riziko"))
        button("Add and link","Pridať a prepojiť")
        fill('[data-key=critical]',"yes")
        fill('[data-key=state]',"implemented")
        fill('[data-key=results]',"QA-17 test accounts could read each other's orders.")
        fill('[data-key=validation]',"fail")
        failed=label("Test failed","Skúška zlyhala")
        contains(".record-state", failed)
        click('#navigation a[href="#topics"]')
        contains(".overview-board",failed)
        print(language, "PASS critical safeguard failure")
        click('#navigation a[href="#document"]')
        contains("#print-document.mode-dpia", "No score is created.")
        contains("#print-document.mode-dpia", "Harbour Books")
        print(language, "PASS selective transfer, save and report")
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
        wait(lambda: js("return window.generated.some(x=>x.name.endsWith('.md') && x.data.includes('No score is created.'))"),"Markdown")
        report=js("return window.generated.find(x=>x.name.endsWith('.md')).data")
        assert "](podklady" not in report and "https://agent-dpia.github.io/?lang="+language+"#library/" in report
        assert report.count("Look up a return and prepare a reply")==1
        button("JSON backup","Záloha JSON")
        wait(lambda: js("return window.generated.some(x=>x.name.endsWith('.json') && JSON.parse(x.data).projects[0].screening.controller==='Harbour Books')"),"JSON")
        for mode in ("plan","brief","audit"):
            click('a[href="#document/'+mode+'"]')
            exists("#print-document.mode-"+mode)
            if mode=="brief":
                contains("#print-document","QA-17")
                contains("#print-document",failed)
                contains("#print-document",label("Risks without a complete rating","Riziká s chýbajúcim hodnotením"))
                contains("#print-document",label("DPO advice","Rada DPO"))
            assert js("return document.documentElement.scrollWidth <= innerWidth")
        contains("#print-document","SYN")
        print(language, "PASS all four reports and generated Markdown and JSON")
        wait(lambda:js("return !!navigator.serviceWorker.controller"), "active offline worker")
        server.shutdown()
    refresh()
    button("Open DPIA","Otvoriť DPIA")
    click('#navigation a[href="#document"]')
    contains("#print-document.mode-dpia","No score is created.")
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

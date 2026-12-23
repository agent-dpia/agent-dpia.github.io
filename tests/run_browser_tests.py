"""Run the browser checks against an isolated, local static web server."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os, subprocess, sys, tempfile, threading

ROOT = Path(__file__).resolve().parents[1]
SUITES = ['country_ui_test.py', 'attendance_ui_test.py', 'scope_matrix_test.py', 'draft_ui_test.py', 'profile_ui_test.py', 'updates_ui_test.py', 'context_reuse_test.py', 'context_ui_test.py', 'advisory_ui_test.py', 'topics_ui_test.py', 'adaptive_ui_test.py', 'records27_test.py', 'simple_ui_test.py', 'interview_ui_test.py','journey24_test.py', 'records24_test.py', 'en_guide_test.py', 'en_screen_test.py', 'en_records_test.py', 'persistence_test.py', 'ui_test.py', 'edge_test.py',
          'recovery_test.py', 'backup_test.py', 'backup_tabs_test.py', 'lifecycle_test.py','dpo_test.py','flow_test.py','risk_ui_test.py','system_test.py',
          'screening_test.py','purposes_test.py','actions_test.py','guide241_test.py','action241_test.py']


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    suites = sys.argv[1:] or SUITES
    if not set(suites).issubset(SUITES):
        sys.exit('Unknown suite')
    handler = partial(Handler, directory=str(ROOT))
    with tempfile.TemporaryDirectory() as output, ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        env = dict(os.environ, DPIA_BASE_URL=f'http://127.0.0.1:{server.server_port}/',
                   DPIA_TEST_OUTPUT=output, PYTHONDONTWRITEBYTECODE='1')
        try:
            failed = []
            for name in suites:
                print('\nRunning ' + name, flush=True)
                result = subprocess.run([sys.executable, '-u', str(ROOT/'tests'/name)], env=env, cwd=ROOT, timeout=540 if name == "scope_matrix_test.py" else 250)
                if result.returncode:
                    failed.append(name)
            if failed:
                sys.exit('Failed suites: ' + ', '.join(failed))
            print('\nPASS: all selected browser suites', flush=True)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()

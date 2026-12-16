"""Run against an already-running local server; lifecycle uses its own isolated copy."""
from pathlib import Path
import subprocess,sys
ROOT=Path(__file__).resolve().parent
for name in ['persistence_test.py','ui_test.py','edge_test.py','recovery_test.py','backup_test.py','lifecycle_test.py']:
    print('\nRunning '+name,flush=True)
    subprocess.run([sys.executable,'-u',str(ROOT/name)],check=True)
print('\nPASS: all browser suites',flush=True)

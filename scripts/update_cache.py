#!/usr/bin/env python3
"""Regenerate after changing app files; no build/dependencies required for hosting."""
from pathlib import Path
import hashlib,json,re
R=Path(__file__).resolve().parents[1]
manifest=json.loads((R/'source-transform-manifest.json').read_text())
core=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./source-transform-manifest.json','./README.md','./LICENSE-APP.txt','./LICENSE','./LICENSE-CONTENT.md','./THIRD-PARTY-NOTICES.md','./licencia.html','./licenses/CC-BY-4.0.txt']
core+=['./'+p.relative_to(R).as_posix() for p in sorted((R/'assets').rglob('*')) if p.is_file()]
core+=['./'+p.relative_to(R).as_posix() for p in sorted((R/'ai').glob('*')) if p.is_file()]
core+=['./data/schema.json','./data/options.json']
core+=['./podklady/'+m['path'] for m in manifest['source_files'] ]
core+=['./README.en.md','./licence.html','./manifest.en.webmanifest','./LICENSE-CONTENT.en.md',
       './THIRD-PARTY-NOTICES.en.md','./data/schema.en.json','./data/options.en.json','./source-transform-manifest.en.json']
core+=['./podklady-en/'+m['path'] for m in manifest['source_files']]
h=hashlib.sha256()
for path in core:
 h.update(path.encode());h.update((R/('index.html' if path=='./' else path.removeprefix('./'))).read_bytes())
# Normalize only the release value, avoiding self-hashing/circular digests.
sw=(R/'sw.js').read_text()
marker=r"const RELEASE = '[^']+';"
if len(re.findall(marker,sw))!=1:raise SystemExit('Missing or duplicated worker release marker')
canonical_sw=re.sub(marker,"const RELEASE = '__DPIA_RELEASE__';",sw)
h.update(canonical_sw.encode())
version=json.loads((R/'package.json').read_text())['version']
release='v'+version+'-'+h.hexdigest()[:16]
(R/'sw.js').write_text(re.sub(marker,"const RELEASE = '"+release+"';",canonical_sw))
data={'version':release,'core':core,'materials':[path for path in core if path.startswith(('./podklady/','./podklady-en/'))]}
(R/'data/offline.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Offline:',data['version'],'mandatory files',len(core))

#!/usr/bin/env python3
"""Verify the included documents, generated schema and question contract."""
from pathlib import Path
import argparse,hashlib,json,re,subprocess,sys
p=argparse.ArgumentParser();p.add_argument('--lang',choices=['sk','en']);args=p.parse_args()
if args.lang is None:
 for lang in ['sk','en']:subprocess.run([sys.executable,__file__,'--lang',lang],check=True)
 sys.exit(0)
en=args.lang=='en'
suffix='.en' if en else ''
R=Path(__file__).resolve().parents[1];M=R/('podklady-en' if en else 'podklady')
manifest=json.loads((R/f'source-transform-manifest{suffix}.json').read_text());schema=json.loads((R/f'data/schema{suffix}.json').read_text());errors=[]
expected={x['path'] for x in manifest['source_files']};actual={x.relative_to(M).as_posix() for x in M.rglob('*') if x.is_file()}
if expected!=actual:errors.append('Zoznam podkladov sa nezhoduje s manifestom.')
for m in manifest['source_files']:
 f=M/m['path']
 if not f.exists():errors.append('Chýba '+m['path']);continue
 b=f.read_bytes()
 if len(b)!=m['bytes'] or hashlib.sha256(b).hexdigest()!=m['sha256']:errors.append('Zmenené bajty: '+m['path'])
 if len(b)>=25*1024*1024:errors.append('Súbor prekračuje limit 25 MiB webového uploadu: '+m['path'])
checks={'files':len(actual),'markdown':sum(x.endswith('.md') for x in actual),'nodes':len(schema['nodes']),'fields':len(schema['fields']),'K':sum(bool(re.match(r'^k\d\d$',x['id'])) for x in schema['worksheets']),'R':len(schema['risks']),'C_T':len(schema['controls']),'G':len(schema['gates']),'DT':len(schema['inventory']['semantic_items']),'DC':len(schema['inventory']['physical_cells'])}
if checks!=manifest['counts']:errors.append('Nesúhlasí kontrakt počtov.')
unsigned=dict(schema);unsigned.pop('sourceId',None)
expected_source_id=hashlib.sha256(json.dumps(unsigned,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
if schema.get('sourceId')!=expected_source_id or manifest.get('schema_source_id')!=expected_source_id:errors.append('Nesúhlasí stabilná identita schémy a zdrojov.')
compatibility=(R/'assets/compatibility.js').read_text()
target=re.search(r'targetSourceId: [\"\']([a-f0-9]{64})[\"\']',compatibility)
if not target or target[1]!=manifest.get('canonical_source_id',expected_source_id):errors.append('Cieľ kompatibility nezodpovedá schéme; pred zmenou posúďte dátový kontrakt.')
original=(M/'dpia-agenticka-ai/01-dpia-sablona.md').read_text()
heading=[m.group(2) for m in re.finditer(r'^(#{2,4}) (.+)$',original,re.M)]
if heading!=[n['title'] for n in schema['nodes']]:errors.append('Poradie alebo názvy sekcií sa zmenili.')
order=re.findall(r'^\*\*(F\d\d) — ',original,re.M)
if order!=[f['id'] for f in schema['fields']]:errors.append('Poradie F sa zmenilo.')
for f in schema['fields']:
 if f['markdown'] not in original:errors.append('Kontext F nezodpovedá podkladu: '+f['id'])
 if f['question'] not in original:errors.append('Otázka nezodpovedá podkladu: '+f['id'])
if en:
 original=json.loads((R/'data/schema.json').read_text())
 def contract(doc):
  def ids(name):return [item['id'] for item in doc[name]]
  return (doc['version'],doc['methodology'],doc['legalSourceStatus'],
    [(n['id'],n['level'],n['fields']) for n in doc['nodes']],
    [(f['id'],f['nodeId'],f['source'],f['dt'],[o['id'] for o in f['options']]) for f in doc['fields']],
    [(w['id'],w['source'],[p['id'] for p in w['prompts']],[(t['id'],len(t['headers'])) for t in w['tables']]) for w in doc['worksheets']],
    [(r['id'],r['type'],r['source']) for r in doc['risks']],
    [(c['id'],c['testId'],c['source']) for c in doc['controls']],ids('gates'),ids('sections09'),
    [m['path'] for m in doc['materials']])
 if contract(original)!=contract(schema):errors.append('The two editions differ in structure or identifiers.')
 for name in actual:
  if not name.endswith('.md'):continue
  sk=(R/'podklady'/name).read_text()
  translated=(M/name).read_text()
  for pattern in [r'<a id="([^"]+)"></a>',r'\]\(([^)#]*\.md(?:#[^)]+)?)\)']:
   if sorted(re.findall(pattern,sk))!=sorted(re.findall(pattern,translated)):errors.append('Check anchors and local links in '+name)
print(json.dumps({'language':args.lang,'counts':checks,'byte_identity':'PASS' if not errors else 'FAIL','errors':errors},ensure_ascii=False,indent=2))
raise SystemExit(bool(errors))

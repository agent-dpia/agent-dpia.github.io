#!/usr/bin/env python3
"""Zostavenie schémy z dodaných metodických podkladov. Bez siete."""
from pathlib import Path
import hashlib, json, re
ROOT=Path(__file__).resolve().parents[1]
M=ROOT/'podklady'
B=M/'dpia-agenticka-ai'
def digest(b):return hashlib.sha256(b).hexdigest()
def plain(s):
 return re.sub(r'[*`_]', '',re.sub(r'\[([^]]+)\]\([^)]*\)',r'\1',s)).strip()
def clean_tail(s):return re.sub(r'\s*<a id="[^"]+"></a>\s*$', '',s).strip()
def tables(md):
 result=[]
 for m in re.finditer(r'(^\|[^\n]+\n\|[\s:|\-]+\|\n(?:\|[^\n]+\n?)+)',md,re.M):
  rows=[[plain(v.strip()) for v in x.strip().strip('|').split('|')] for x in m[0].strip().splitlines()]
  result.append({'headers':rows[0],'rows':rows[2:]})
 return result
options=json.loads((ROOT/'data/options.json').read_text())
s=(B/'01-dpia-sablona.md').read_text()
tokens=list(re.finditer(r'^(#{2,4}) (.+)$|^\*\*(F\d{2}) — (.+?) \(SYN\)\*\*$',s,re.M))
nodes=[];fields=[];node=None
for i,m in enumerate(tokens):
 end=tokens[i+1].start() if i+1<len(tokens) else len(s)
 if m[1]:
  node={'id':m[2].split(' ')[0], 'level':len(m[1]),'title':m[2],'fields':[]}
  nodes.append(node)
 else:
  fid=m[3];md=clean_tail(s[m.start():end]);body=md.split('\n\n',1)[1]
  question=body.split('\n\n',1)[0].strip()
  f={'id':fid,'title':m[4],'nodeId':node['id'],'question':question,'markdown':md,
   'refs':re.findall(r'^\*\*REF[^\n]+',md,re.M),
   'source':'dpia-agenticka-ai/01-dpia-sablona.md#'+fid.lower(),
   'options':[{'id':f'{fid}-{j+1:02d}','label':v} for j,v in enumerate(options['fields'][fid])]}
  fields.append(f);node['fields'].append(fid)

s09=(B/'09-firemny-postup-a-prilohy.md').read_text()
anchors=list(re.finditer(r'<a id="([^"]+)"></a>',s09))
sections=[]
for i,m in enumerate(anchors):
 md=s09[m.end():anchors[i+1].start() if i+1<len(anchors) else len(s09)].strip()
 heading=re.search(r'^#{2,3} (.+)',md,re.M)
 sections.append({'id':m[1],'title':heading[1] if heading else 'Dôkazové triedy a hranice viditeľnosti','markdown':md,'source':'dpia-agenticka-ai/09-firemny-postup-a-prilohy.md#'+m[1]})
# Risk cards, C/T protocols, EVID and G have their own single editable register.
work_ids=['postup','dokazy','varianty']+[f'k{i:02d}' for i in range(1,10)]+['info-01','syn-m1']
worksheets=[]
for sec in sections:
 if sec['id'] not in work_ids: continue
 w={**sec,'tables':[],'prompts':[]}
 for ti,t in enumerate(tables(w['markdown'])):
  # Blank template rows become explicitly added repeatable rows. Fixed source
  # obligations become immutable prompts, never user answers or selected options.
  if any('[DOPLNIŤ' in r[0] for r in t['rows']):
   w['tables'].append({'id':f't{ti}','label':'Opakovateľný záznam '+str(ti+1),'headers':t['headers']})
  else:
   for ri,r in enumerate(t['rows']):
    if sec['id']=='syn-m1': continue # Published definitions/matrix are source help, not answers.
    label=' | '.join(v for v in r if '[DOPLNIŤ' not in v)
    w['prompts'].append({'id':f'p{ti}-{ri}','label':label})
 if sec['id']=='k02':
  for i,label in enumerate(['Štát, sektor, príslušný orgán a presné zdroje s dátumom','Všeobecná vetva 35(1)','Jednotlivé vetvy 35(3)(a)–(c)','Zoznamy 35(4)/(5) a overenie podmienok','Všetky kumulatívne podmienky 35(10)','Deväť kritérií WP248 samostatne','Použitie skoršej/spoločnej/dodávateľskej DPIA','Výsledok, rada DPO, vlastník a revízny spúšťač']):w['prompts'].append({'id':f'v{i}','label':label})
 if sec['id']=='syn-m1':
  for i,label in enumerate(['Vlastná alebo prispôsobená metóda a verzia','Definície závažnosti a pravdepodobnosti, spoločný horizont','Kontextové príklady, zraniteľné skupiny a neistoty','Pravidlá modulácie, eskalácie a samostatného čl. 36','Oprávnená osoba, vlastník a dátum prijatia metódy']):w['prompts'].append({'id':f'v{i}','label':label})
 worksheets.append(w)
def catalog(filename,prefix):
 text=(B/filename).read_text(); matches=list(re.finditer(r'^## ('+prefix+r'\d{2}) (.+)$',text,re.M));result=[]
 for i,m in enumerate(matches):
  md=clean_tail(text[m.start():matches[i+1].start() if i+1<len(matches) else len(text)])
  result.append({'id':m[1],'title':m[2],'markdown':md,'source':f'dpia-agenticka-ai/{filename}#{m[1].lower()}', 'refs':re.findall(r'^\*\*REF[^\n]+',md,re.M)})
 return result
risks=catalog('02-katalog-rizik.md','R')
for r in risks:r['type']=re.search(r'typ ([NU])\.',r['markdown'])[1]
controls=catalog('03-katalog-opatreni-a-testov.md','C')
for c in controls:c['testId']='T'+c['id'][1:]
materials=[]
for p in sorted(M.rglob('*')):
 if not p.is_file():continue
 raw=p.read_bytes(); item={'path':p.relative_to(M).as_posix(),'bytes':len(raw),'sha256':digest(raw)}
 if p.suffix=='.md':
  text=p.read_text();heading=re.search(r'^# (.+)',text,re.M);item['title']=heading[1] if heading else p.stem
 materials.append(item)
inv=json.loads((B/'zdroje/EDPB-inventar.json').read_text())
# Keep all inventory content and link each field to all original semantic items.
for f in fields:f['dt']=[x['id'] for x in inv['semantic_items'] if f['id'] in x['fields']]
gates=[{'id':f'G{i+1:02d}','title':t} for i,t in enumerate(['Zákonnosť','Nevyhnutnosť a proporcionalita','Potrebné opatrenia a dôkazy','Vysoké reziduálne riziko a čl. 36','Úplnosť a zapojenie','Platnosť rozsahu'])]
schema={'version':1,'methodology':'0.4','legalSourceStatus':'2.12.2026','optionsNotice':options['classification'],'nodes':nodes,'fields':fields,'worksheets':worksheets,'sections09':sections,'risks':risks,'controls':controls,'gates':gates,'inventory':inv,'materials':materials,'preamble':s[:tokens[0].start()].strip()}
schema['sourceId']=digest(json.dumps(schema,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode())
(ROOT/'data/schema.json').write_text(json.dumps(schema,ensure_ascii=False,indent=2)+'\n')
manifest={'application':'AgentDPIA','methodology':'0.4','legal_source_status':'2.12.2026','schema_source_id':schema['sourceId'],'source_root':'podklady/','source_files':materials,'transformation':{'01':'45 sekčných uzlov v poradí EDPB; 57 otázok F s kontextom a referenciami','09':'plné sekcie ako kontext; nemenné riadky slúžia ako popisy prázdnych odpovedí; opakovateľné tabuľky bez riadkov do výslovného pridania','02_03':'katalógy sú nemenné SYN hypotézy/návrhy; lokálne záznamy vznikajú iba výberom','07':'92 DT a 303 DC zostávajú v úplnom origináli a strojovom inventári','options':'data/options.json: nové SYN nevýlučné pomôcky odvodené z otázok, bez autority alebo právnych záverov; bez predvoľby','user_data':'žiadne odpovede sa nepreberajú zo zdrojov; metadata identifikácie a vytvorenia sú oddelené'},'counts':{'files':len(materials),'markdown':sum(x['path'].endswith('.md') for x in materials),'nodes':len(nodes),'fields':len(fields),'K':9,'R':len(risks),'C_T':len(controls),'G':len(gates),'DT':len(inv['semantic_items']),'DC':len(inv['physical_cells'])}}
(ROOT/'source-transform-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(manifest['counts']))

// Only bundled editions are registered. Backups cannot supply a language pack,
// a schema, a source path or a translation of a binding.
const editions = new WeakMap();
export const canonicalSchema = schema => editions.get(schema)?.sk ?? schema;
export const schemaFor = (schema, locale) => editions.get(schema)?.[locale] ?? schema;

function structure(s) {
  return JSON.stringify([
    s.version, s.methodology, s.legalSourceStatus,
    s.nodes.map(n => [n.id, n.level, n.fields]),
    s.fields.map(f => [f.id, f.nodeId, f.source, f.dt, f.options.map(o => o.id)]),
    s.worksheets.map(w => [w.id, w.source, w.prompts.map(p => p.id),
      w.tables.map(t => [t.id, t.headers.length])]),
    s.risks.map(r => [r.id, r.type, r.source]),
    s.controls.map(c => [c.id, c.testId, c.source]),
    s.gates.map(g => g.id), s.materials.map(m => m.path)
  ]);
}
export function registerEditions(sk, en) {
  if (structure(sk) !== structure(en) || en.canonicalSourceId !== sk.sourceId)
    throw Error('Language editions do not match. / Jazykové verzie sa nezhodujú.');
  const pair = Object.freeze({sk, en});
  editions.set(sk, pair);
  editions.set(en, pair);
  return pair;
}

// A display projection is never a backup schema or a new source edition.
const originals=new WeakMap();
export const originalSchema=s=>originals.get(s)??s;
export function bindProjection(view,source){
  originals.set(view,source);
  editions.set(view,editions.get(source)??{sk:source,en:source});
  return view;
}

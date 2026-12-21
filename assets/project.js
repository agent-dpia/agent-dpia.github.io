import {phrase} from './i18n.js';
// Shared deployment facts have no legal basis, decision, methodology scale or assumed assessment.
export function createDeployment(name) {
  if (typeof name !== 'string' || !name.trim() || name.length > 200)
    throw new TypeError(phrase('Zadajte názov nasadenia (najviac 200 znakov).'));
  const now = new Date().toISOString();
  return {id: 'p_' + crypto.randomUUID(), name: name.trim(), createdAt: now, updatedAt: now, revision: 0};
}
export const freshSystem = () => ({kind: '', actions: []});
export const systemKinds = Object.freeze(['agent', 'assistant', 'classifier', 'generator', 'other']);
export const actionTypes = Object.freeze(['read', 'classify', 'write', 'finance', 'contract', 'delete', 'other']);
export const authorities = Object.freeze(['proposal', 'approval', 'automatic', 'unknown']);
export const actionLimit = 100;
export const criticalAction = row => ['finance','contract','delete'].includes(row.type);
export const significantAutomation = system => system?.actions.some(row =>
  row.authority === 'automatic' && (criticalAction(row) || row.type === 'classify')) ?? false;

// Only explicitly registered modules can run. Never import code from a backup or infer
// a second assessment from an existing document. Each module owns its decision and scale.
export function assessmentRegistry(modules) {
  const available = new Map();
  for (const module of modules) {
    if (!/^[a-z][a-z0-9-]*$/.test(module.id) || available.has(module.id) ||
        !['create', 'review', 'report'].every(key => typeof module[key] === 'function'))
      throw new TypeError('Invalid assessment module');
    available.set(module.id, Object.freeze({...module}));
  }
  function lookup(id) {
    if (!available.has(id)) throw new RangeError('Assessment unavailable');
    return available.get(id);
  }
  function run(action, project, id, options) {
    const module = lookup(id);
    if (!Object.hasOwn(project.assessments, id)) throw new RangeError('Assessment not selected');
    // No implicit access to other modules' answers or conclusions.
    return module[action](project.shared, project.assessments[id], options);
  }
  return Object.freeze({
    create(shared, ids) {
      if (!ids.length || new Set(ids).size !== ids.length) throw new RangeError('Select distinct assessments');
      return {shared, assessments: Object.fromEntries(ids.map(id => [id, lookup(id).create(shared)]))};
    },
    review: (project, id) => run('review', project, id),
    report: (project, id, options) => run('report', project, id, options),
    scale: id => lookup(id).scale
  });
}

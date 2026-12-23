// Synthetic data only. No generated project is shipped with the application.
import { riskFields, riskEnums } from '../assets/definitions.js';
import {appVersion} from '../assets/version.js';
export const METADATA_RESERVE = 2048;
export const mutableMetadata = ['id', 'name', 'createdAt', 'updatedAt', 'revision'];
export const utf8Bytes = value => new TextEncoder().encode(value).byteLength;
export function rawBackup(projects, stamp = true) {
  return JSON.stringify({
    format: 'agentdpia-app',
    version: 3,
    ...(stamp ? {appVersion} : {}),
    methodology: '0.4',
    exportedAt: '2000-01-01T00:00:00.000Z',
    projects
  }, null, 2);
}
export function independentBudget(project) {
  // An old project exactly at the limit has the same budget after an app update.
  return utf8Bytes(rawBackup([project], false)) - mutableMetadata.reduce((sum, key) => sum + utf8Bytes(JSON.stringify(project[key])), 0) + METADATA_RESERVE;
}
export function projectAtBudget(core, schema, target, {
  char = 'x',
  name = 'Syntetická hranica'
} = {}) {
  const p = core.createProject(schema, name);
  for (let i = 0; i < 25; i++) p.risks.push(core.createRisk());
  let remaining = target - independentBudget(p);
  if (remaining < 0) throw Error('Target too small');
  const width = utf8Bytes(char);
  for (const risk of p.risks) for (const key of Object.keys(riskFields).filter(k => !riskEnums[k])) {
    const count = Math.min(30000, Math.floor(remaining / width));
    risk[key] = char.repeat(count);
    remaining -= count * width;
    if (remaining > 0 && remaining < width && risk[key].length < 30000) {
      risk[key] += 'x'.repeat(remaining);
      remaining = 0;
    }
  }
  if (remaining !== 0) throw Error('Fixture capacity insufficient');
  if (independentBudget(p) !== target) throw Error('Synthetic boundary is not exact');
  return p;
}

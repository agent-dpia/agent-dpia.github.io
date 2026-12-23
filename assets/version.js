// Release of the application that wrote the file. The backup format and
// the edition of the DPIA methodology are independent identifiers.
export const appVersion = '0.3.4-beta';
export const displayVersion = value => value.replace('-', ' ');
export const appLabel = 'AgentDPIA ' + displayVersion(appVersion);

// A bounded release number with an optional prerelease suffix. Use only
// the numeric core and prerelease identifiers to determine precedence.
function parseVersion(value) {
  if (typeof value !== 'string' || value.length > 64) return null;
  const match = /^((?:0|[1-9]\d{0,8})(?:\.(?:0|[1-9]\d{0,8})){2})(?:-([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*))?$/.exec(value);
  if (!match) return null;
  const pre = match[2]?.split('.') || [];
  if (pre.some(id => /^0\d+$/.test(id))) return null;
  return {core: match[1].split('.').map(Number), pre};
}
export const validAppVersion = value => parseVersion(value) !== null;

export function isNewerApp(value) {
  const here = parseVersion(appVersion);
  const there = parseVersion(value);
  if (!there) return false;
  const i = here.core.findIndex((part, index) => part !== there.core[index]);
  if (i !== -1) return there.core[i] > here.core[i];
  if (!there.pre.length || !here.pre.length) return !there.pre.length && !!here.pre.length;
  for (let j = 0; j < Math.min(here.pre.length, there.pre.length); j++) {
    const a = there.pre[j], b = here.pre[j];
    if (a === b) continue;
    const an = /^\d+$/.test(a), bn = /^\d+$/.test(b);
    if (an !== bn) return bn;
    if (an && a.length !== b.length) return a.length > b.length;
    return a > b;
  }
  return there.pre.length > here.pre.length;
}

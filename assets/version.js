// The release identifies the app that wrote the file. The separate integer
// backup version describes the data it contains.
export const appVersion = '3.2.1';

export function validAppVersion(value) {
  return typeof value === 'string' && /^(?:0|[1-9]\d{0,8})(?:\.(?:0|[1-9]\d{0,8})){2}$/.test(value);
}

export function isNewerApp(value) {
  if (!validAppVersion(value)) return false;
  const here = appVersion.split('.').map(Number);
  const there = value.split('.').map(Number);
  const i = here.findIndex((part, index) => part !== there[index]);
  return i !== -1 && there[i] > here[i];
}

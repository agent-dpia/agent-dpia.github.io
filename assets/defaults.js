import {phrase, isDefaultText} from './i18n.js';

export const dependencyNotes = {
  F48: 'Zmenili sa podklady alebo záver o zostávajúcom riziku. Preverte odhad, posúdenie podľa článku 36 a rozhodnutie.',
  F26: 'Zmenilo sa posúdenie oprávneného záujmu. Preverte dotknuté účely a rozhodnutie.',
  F14: 'Zmenil sa účel. Preverte použitý právny základ, rozsah údajov, alternatívy, riziká a rozhodnutie.',
  F19: 'Zmenil sa postup systému. Preverte povolené úkony, dohľad človeka, riziká, skúšky a rozhodnutie.',
  F22: 'Zmenili sa oprávnenia. Preverte tok údajov, možnú ujmu, skúšky a rozhodnutie.',
  F23: 'Zmenilo sa uchovávanie údajov. Preverte lehoty, výkon práv, oddelenie pamäte a skúšky.',
  F02: 'Zmenili sa dodávatelia. Preverte roly, zmluvy a cezhraničný prístup.',
  F13: 'Zmenili sa údaje alebo skupiny ľudí. Preverte potrebu DPIA, právny základ aj dopady.',
  F25: 'Zmenil sa právny základ. Preverte súvisiace podmienky a rozhodnutie.',
  F35: 'Zmenili sa údaje o prenosoch. Overte príjemcov, použiteľné záruky a rozhodnutie.'
};

export function changeMessage(change) {
  const source = dependencyNotes[change.field];
  return isDefaultText(change.message,source) ? phrase(source) : change.message;
}

const builtInRoles = ['Dodávateľ', 'Vedenie', 'Právne oddelenie'];
export function sameRole(a,b) {
  return a === b || builtInRoles.some(role => isDefaultText(a,role) && isDefaultText(b,role));
}

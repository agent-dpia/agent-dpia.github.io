import {schemaFor,bindProjection,originalSchema} from './editions.js';
import {scopedFields} from './universal-fields.js';
import {scopedCatalog} from './universal-risks.js';
import {t} from './i18n.js';
export function assessmentView(p,s,lang=t.locale){
  const source=schemaFor(originalSchema(s),lang);
  if(!p?.profile)return source;
  const fields=scopedFields(p,source,lang);
  return bindProjection({...fields,...scopedCatalog(p,source,lang)},source);
}

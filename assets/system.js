import {t} from './i18n.js';
import {describeAction} from './action-details.js';
export {validateActionDetails, actionIssues} from './action-details.js';
export const kindLabels = {
  '': 'Vyberte, ak viete',
  agent: t('system.kind.agent', 'AI agent'),
  assistant: t('system.kind.assistant', 'Konverzačný asistent'),
  classifier: t('system.kind.classifier', 'Klasifikácia alebo predikcia'),
  generator: t('system.kind.generator', 'Generovanie obsahu'),
  other: t('system.kind.other', 'Iný systém AI')
};
export const actionLabels = {
  '': 'Vyberte úkon',
  read: t('action.read', 'Čítanie alebo vyhľadávanie údajov'),
  classify: t('action.classify', 'Zatriedenie alebo bodové hodnotenie'),
  write: t('action.write', 'Zápis alebo zmena záznamu'),
  finance: t('action.finance', 'Finančný úkon'),
  contract: t('action.contract', 'Zmena zmluvy alebo nároku'),
  delete: t('action.delete', 'Vymazanie údajov'),
  other: t('action.other', 'Iný úkon')
};
export const authorityLabels = {
  '': 'Vyberte možnosť',
  proposal: t('authority.proposal', 'Systém iba pripraví návrh'),
  approval: t('authority.approval', 'Človek musí schváliť každý úkon'),
  automatic: t('authority.automatic', 'Systém koná samostatne'),
  unknown: t('authority.unknown', 'Ešte preverujeme')
};
export function systemDescription(system, translate = t, p) {
  if (!system) return '';
  const pending = translate('system.pending','treba preveriť');
  return [system.kind && translate('system.kind.' + system.kind, kindLabels[system.kind]),
    ...system.actions.map((row,i) => [[
      translate('system.step','Úkon {n}', {n: i+1}),
      row.type ? translate('action.' + row.type, actionLabels[row.type]) : pending,
      row.authority ? translate('authority.' + row.authority, authorityLabels[row.authority]) : pending,
      row.description.trim() || pending
    ].join(' · '), describeAction(p,row,translate)].filter(Boolean).join('\n'))
  ].filter(Boolean).join('\n');
}
export function actionGap(system) {
  const i = system?.actions.findIndex(row => !row.type || !row.authority || row.authority === 'unknown' || !row.description.trim());
  return i >= 0 ? t('system.gap','Pri úkone {n} doplňte činnosť, kto ju schvaľuje a aký má následok. Ak to ešte neviete, vyberte „Zatiaľ neviem“.',{n:i+1}) : '';
}

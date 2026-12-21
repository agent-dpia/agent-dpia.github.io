import {phrase, bindLabels, t} from './i18n.js';
import {describeAction} from './action-details.js';
export {validateActionDetails, actionIssues} from './action-details.js';
export let kindLabels;
bindLabels(() => {
  kindLabels = {
    '': phrase('Vyberte, ak viete'),
    agent: t('system.kind.agent', phrase('AI agent')),
    assistant: t('system.kind.assistant', phrase('Konverzačný asistent')),
    classifier: t('system.kind.classifier', phrase('Klasifikácia alebo predikcia')),
    generator: t('system.kind.generator', phrase('Generovanie obsahu')),
    other: t('system.kind.other', phrase('Iný systém AI'))
  };
});
export let actionLabels;
bindLabels(() => {
  actionLabels = {
    '': phrase('Vyberte úkon'),
    read: t('action.read', phrase('Čítanie alebo vyhľadávanie údajov')),
    classify: t('action.classify', phrase('Zatriedenie alebo bodové hodnotenie')),
    write: t('action.write', phrase('Zápis alebo zmena záznamu')),
    finance: t('action.finance', phrase('Finančný úkon')),
    contract: t('action.contract', phrase('Zmena zmluvy alebo nároku')),
    delete: t('action.delete', phrase('Vymazanie údajov')),
    other: t('action.other', phrase('Iný úkon'))
  };
});
export let authorityLabels;
bindLabels(() => {
  authorityLabels = {
    '': phrase('Vyberte možnosť'),
    proposal: t('authority.proposal', phrase('Systém iba pripraví návrh')),
    approval: t('authority.approval', phrase('Človek musí schváliť každý úkon')),
    automatic: t('authority.automatic', phrase('Systém koná samostatne')),
    unknown: t('authority.unknown', phrase('Ešte preverujeme'))
  };
});
export function systemDescription(system, translate = t, p) {
  if (!system) return '';
  const pending = translate('system.pending',phrase('treba preveriť'));
  return [system.kind && translate('system.kind.' + system.kind, kindLabels[system.kind]),
    ...system.actions.map((row,i) => [[
      translate('system.step',phrase('Úkon {n}'), {n: i+1}),
      row.type ? translate('action.' + row.type, actionLabels[row.type]) : pending,
      row.authority ? translate('authority.' + row.authority, authorityLabels[row.authority]) : pending,
      row.description.trim() || pending
    ].join(' · '), describeAction(p,row,translate)].filter(Boolean).join('\n'))
  ].filter(Boolean).join('\n');
}
export function actionGap(system) {
  const i = system?.actions.findIndex(row => !row.type || !row.authority || row.authority === 'unknown' || !row.description.trim());
  return i >= 0 ? t('system.gap',phrase('Pri úkone {n} doplňte činnosť, kto ju schvaľuje a aký má následok. Ak to ešte neviete, vyberte „Zatiaľ neviem“.'),{n:i+1}) : '';
}

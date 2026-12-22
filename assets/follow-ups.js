// Routing prompts only. No inference from free text and no automatic
// exclusion or approval. Answers are distinct from source-template choices.
export const signals = {
  F19: ['Môže systém niečo zmeniť alebo odoslať bez schválenia človekom?', 'Can the system change or send anything without human approval?', ['F22','F33']],
  F13: ['Môžu sa vyskytnúť aj údaje o zdraví alebo iné citlivé údaje?', 'Could the data include health or other sensitive information?', ['F27']],
  F01: ['Spracúva údaje aj externý dodávateľ?', 'Will an external supplier also process the data?', ['F02','F34','F35']],
  F20: ['Môže k údajom pristupovať niekto mimo EHP?', 'Could anyone outside the EEA access the data?', ['F35']],
  F25: ['Zvažujete pri niektorom účele oprávnený záujem?', 'Are you considering legitimate interests for any purpose?', ['F26']],
  F51: ['Máte už stanovisko zodpovednej osoby?', 'Have you received the DPO’s advice?', ['F52']],
  F56: ['Máte dostatok podkladov na záver o konzultácii?', 'Do you have enough evidence to decide on prior consultation?', ['F55']]
};
export const signalAnswers = {yes:['Áno','Yes'],no:['Nie','No'],unsure:['Neviem','Unsure']};
export function signalOpen(p,id) {
  const answer=p.guide?.signals?.[id];
  return answer==='unsure' || (['F51','F56'].includes(id) && answer==='no');
}
export function signalHint(p,id,lang) {
  const en=lang==='en';
  for (const [source,entry] of Object.entries(signals)) {
    if (!entry[2].includes(id) || p.fields[source]?.status==='na') continue;
    const value=p.guide?.signals?.[source];
    if (value==='unsure') return en?'The related answer is uncertain. Check the facts before concluding.':
      'Súvisiaca odpoveď je neistá. Pred záverom overte podklady.';
    if (value==='yes') return (en?'Follow up on your answer to “':'Nadväzuje na vašu odpoveď na otázku „')+entry[en?1:0]+(en?'”':'“');
  }
  return '';
}
export function signalText(p,id,lang) {
  const value=p.guide?.signals?.[id], index=lang==='en'?1:0;
  return value && signals[id] ? signals[id][index]+' – '+signalAnswers[value][index] : '';
}

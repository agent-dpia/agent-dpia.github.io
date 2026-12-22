// Completeness of the short record only. Neither an approval nor a test of
// the underlying risk, legal conclusion, or effectiveness of a safeguard.
const filled = value => Boolean(value?.trim());
export function recordGap(p,id,lang='sk') {
  const say = (sk,en) => lang === 'en' ? en : sk;
  const risks = p.risks || [], controls = p.controls || [];
  if (id === 'F43') {
    if (!risks.length) return say('Pridajte konkrétne riziko pre ľudí.', 'Add a specific risk to people.');
    for (const [i,r] of risks.entries()) {
      const prefix = say('Riziko ', 'Risk ') + (i+1) + ' · ';
      if (!filled(r.title) || !filled(r.cause) || !filled(r.harm))
        return prefix + say('Uveďte názov, čo sa môže stať a komu to uškodí.',
          'Name the risk, describe what can go wrong and who could be harmed.');
      if (!r.inherentSeverity || !r.inherentLikelihood || !r.inherentLevel)
        return prefix + say('Vyberte závažnosť, pravdepodobnosť a úroveň rizika. Môžete označiť aj chýbajúce podklady.',
          'Select severity, likelihood and risk level. You can indicate that evidence is missing.');
      if (!filled(r.inherentReason))
        return prefix + say('Vysvetlite odhad alebo uveďte, čo ešte potrebujete zistiť.',
          'Explain the estimate or describe what you still need to find out.');
    }
  }
  if (id === 'F47') {
    if (!risks.length) return say('V kroku 11 najprv pridajte riziko.', 'First add a risk in step 11.');
    if (!controls.length) return say('Pridajte opatrenie ku konkrétnemu riziku.', 'Add a safeguard to a specific risk.');
    const riskIds = new Set(risks.map(r=>r.id));
    const controlIds = new Set(controls.map(c=>c.id));
    const protectedBy = new Set(), linked = new Set();
    for (const {from,to} of p.guide?.links || []) {
      if (!riskIds.has(from) || !controlIds.has(to)) continue;
      protectedBy.add(from);
      linked.add(to);
    }
    for (const [i,c] of controls.entries()) {
      const prefix = say('Opatrenie ', 'Safeguard ') + (i+1) + ' · ';
      if (!linked.has(c.id)) return prefix + say('Prepojte opatrenie s rizikom.', 'Link the safeguard to a risk.');
      if (!filled(c.title) || !filled(c.description)) return prefix + say('Pomenujte a opíšte ochranu.',
        'Name and describe the safeguard.');
      if (!filled(c.owner) || !filled(c.deadline)) return prefix + say('Kto za to zodpovedá a dokedy?',
        'Who is responsible and by when?');
      if (!filled(c.method) || !filled(c.criterion)) return prefix + say('Ako ochranu vyskúšate a podľa čoho určíte úspech?',
        'How will you test the safeguard and determine success?');
      if (!c.critical || !c.state || !c.validation) return prefix + say('Posúďte nevyhnutnosť, stav zavedenia a stav skúšky.',
        'Assess criticality, implementation and test status.');
      if (c.validation==='pass' && (c.state!=='implemented' || !filled(c.results)))
        return prefix + say('Skontrolujte stav zavedenia a doložte výsledok skúšky.',
          'Check implementation and document the test result.');
      if (c.validation==='fail' && !filled(c.results))
        return prefix + say('Opíšte, čo pri skúške zlyhalo.', 'Describe what failed in the test.');
    }
    const missing = risks.findIndex(r=>!protectedBy.has(r.id));
    if (missing>=0) return say('Riziko ', 'Risk ') + (missing+1) + ' · ' +
      say('Priraďte existujúce opatrenie alebo pridajte ďalšie.', 'Link an existing safeguard or add another one.');
  }
  return '';
}

// The screening field can also explain why advice is missing. Its free text
// is shown for review, never interpreted as an appointment or an exemption.
export function dpoConflict(p, resolvingDuty=false) {
  const g=p.guide;
  return !!(p.decision?.dpo?.trim() || p.risks?.some(r=>r.dpo?.trim()) ||
    (g?.signals?.F51==='yes'||!resolvingDuty&&g?.signals?.F51==='unsure') ||
    ['F51','F52'].some(id=>{
      const field=p.fields?.[id];
      return field?.text?.trim() || field?.choices?.length || g?.tasks?.some(task=>
        !task.done && (task.field===id || g.routing?.[id]?.taskIds?.includes(task.id)));
    }));
}

const explained=field=>field?.status==='na' && !!field.reason?.trim();
export function dpoExcluded(p) {
  return explained(p.fields?.F51) && explained(p.fields?.F52) &&
    !p.guide?.context?.review?.F51?.length && !p.guide?.routing?.F52?.stale && !dpoConflict(p);
}

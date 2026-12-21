import test from 'node:test';
import assert from 'node:assert/strict';
import {setLanguages} from '../assets/i18n.js';
import {actionIssues, detailGaps, freshActionDetails, freshActionTest, safeguardsByRisk} from '../assets/action-details.js';

const action=()=>({
  type:'finance', authority:'automatic', description:'Set instalments',
  details:{...freshActionDetails(),people:'Customers',tool:'Billing',permission:'write',scope:'One contract',
    enforcement:'Billing service',timing:'after',operator:'Support',reversal:'yes',remedy:'Restore the schedule'}
});

test('Action prompts identify just the missing direct links in both languages',()=>{
  try {
    for (const [locale,words] of [['sk',['riziko','opatrenie','skúšku']],['en',['a risk','a safeguard','a test']]]) {
      setLanguages(locale);
      for (let mask=0;mask<8;mask++) {
        const row=action(),d=row.details;
        if (mask&1) d.riskIds.push('r1');
        if (mask&2) d.controlIds.push('c1');
        if (mask&4) d.tests.push({...freshActionTest(),status:'planned'});
        const gaps=detailGaps({},row);
        const missing=gaps.find(gap=>gap.startsWith(locale==='sk' ? 'K úkonu' : 'Add ')) || '';
        assert.equal(!!missing,mask!==7);
        words.forEach((word,index)=>assert.equal(missing.includes(word),!(mask & (1<<index)),missing+' / '+word));
        d.rationale='See the separately assessed part of this action.';
        assert.equal(detailGaps({},row).length,mask&4 ? 1 : 0,'A pending test stays open even with a rationale');
      }
    }
  } finally {setLanguages('sk');}
});

test('Each related safeguard appears once, with its source risks, without creating any links or tests',()=>{
  const row=action(),d=row.details;
  const p={risks:[{id:'r1'},{id:'r2'},{id:'r3'}],controls:[{id:'c1'},{id:'c2'},{id:'c3'}],
    guide:{links:[
      {from:'r3',to:'c2'},{from:'r2',to:'c1'},{from:'r1',to:'c2'},
      {from:'r1',to:'proof'},{from:'F19',to:'c1'},{from:'r3',to:'c3'}
    ]}};
  assert.equal(safeguardsByRisk(p,d).size,0);
  d.riskIds=['r3','r1'];
  const before=structuredClone({p,d});
  assert.deepEqual(safeguardsByRisk(p,d),new Map([['c2',[1,3]],['c3',[3]]]));
  assert.deepEqual({p,d},before);
  assert.match(detailGaps(p,row)[0],/opatrenie a\s+skúšku/);
  d.controlIds.push('c2');
  assert.match(detailGaps(p,row)[0],/doplňte skúšku/);
  d.riskIds=[];
  assert.equal(safeguardsByRisk(p,d).size,0);
  assert.deepEqual(d.controlIds,['c2']);
  assert.deepEqual(d.tests,[]);
});

test('Review links open the right action and section even when earlier actions have no issues',()=>{
  const complete=action(),access=action(),oversight=action(),tests=action();
  complete.details.rationale='Covered in the other assessment.';
  access.details.tool='';
  oversight.details.timing='';
  tests.details.riskIds=['r1'];
  const routes=[];
  const issues=actionIssues({system:{actions:[complete,access,oversight,tests]}},
    (message,i,route)=>routes.push([i,route,message]));
  assert.deepEqual(routes.map(([i,route])=>[i,route]),[
    [1,'guide/F19/access/2'],[2,'guide/F19/oversight/3'],[3,'guide/F19/tests/4']
  ]);
  assert.deepEqual(issues,routes.map(([, ,message])=>message));
});

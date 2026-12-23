import test from 'node:test';
import assert from 'node:assert/strict';
import {types} from '../assets/profile.js';
import {workplaceCountryMissing,workplaceCheck} from '../assets/jurisdiction.js';

test('A missing country only prompts relevant scopes, including skipped and blank screening',()=>{
  const relevant=['camera','staff','gps','biometric'];
  for (const id of Object.keys(types)) {
    const p={profile:{ai:'no',types:[id]}};
    for (const screening of [undefined,{}, {countries:[]}, {countries:[{country:'  ',authority:'Slovakia'}]}]) {
      p.screening=screening;
      assert.equal(workplaceCountryMissing(p),relevant.includes(id),id);
      assert.equal(workplaceCheck(p),false,id);
    }
    p.screening={countries:[{country:'Ireland'}]};
    assert.equal(workplaceCountryMissing(p),false,id);
    assert.equal(workplaceCheck(p),false,id);
    p.screening.countries.push({country:'Slovensko'});
    assert.equal(workplaceCountryMissing(p),false,id);
    assert.equal(workplaceCheck(p),relevant.includes(id),id);
  }
});

test('Country prompts respect mixed scopes and do not infer a country from language or free text',()=>{
  assert.equal(workplaceCountryMissing({}),false);
  for (const ai of ['yes','no','unknown']) {
    const p={profile:{ai,types:['support','biometric']},
      screening:{operation:'Slovakia',countries:[{country:'\t'}]}};
    const original=structuredClone(p);
    assert.equal(workplaceCountryMissing(p),true);
    assert.equal(workplaceCheck(p),false);
    assert.deepEqual(p,original);
    p.screening.countries.push({country:'Austria'});
    assert.equal(workplaceCountryMissing(p),false);
    assert.equal(workplaceCheck(p),false);
    p.screening.countries.push({country:' SK '});
    assert.equal(workplaceCheck(p),true);
    assert.equal(workplaceCountryMissing(p),false);
  }
});

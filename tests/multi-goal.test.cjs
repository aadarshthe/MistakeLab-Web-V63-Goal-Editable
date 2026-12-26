const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../js/44-exam-goal-model.js');
const goal=(id,date='2027-06-15')=>({id,title:id.toUpperCase(),date});
function legacy(){return {mocks:[{id:'upsc-mock'}],mistakes:[{id:'wrong'}],files:[{id:'pdf',blob:new Blob(['original'])}],tests:[{id:'paper'}],attempts:[{id:'attempt'}],plan35:{rows:[{id:'polity'}],done:{p:'2026-12-25'}},hours41:{manual:[{minutes:330}]},ml31:{notes:{p:'note'},coverage:{topic:true}},prep48:{track:[{topic:'Constitution'}]},smartResolved:{q:true}}}
test('legacy UPSC preserved in full; JEE, NEET and CAT start empty and each retains separate test, revision, hours and notes',()=>{
 let d=legacy();const initial=structuredClone(d);
 d=G.switchTo(d,goal('jee'));assert.equal(d.tests.length,0);assert.equal(d.plan35,undefined);assert.equal(d.ml31,undefined);assert.equal(G.saved(d).length,2);assert.equal(G.get(d).date,'2027-06-15');
 d.tests.push({id:'jee-p'});d.plan35={rows:[{id:'physics'}]};d.hours41={manual:[{minutes:120}]};d.ml31={notes:{j:'mechanics'}};
 d=G.switchTo(d,goal('neet','2027-05-10'));d.tests.push({id:'neet-p'});d.mistakes.push({id:'neet-mistake'});
 d=G.switchTo(d,goal('cat','2027-11-20'));d.tests.push({id:'cat-p'});assert.equal(G.saved(d).length,4);
 d=G.pick(d,'upsc');assert.deepEqual({...G.activeOnly(d),examGoal:undefined},{...initial,examGoal:undefined});assert.equal(d.examGoal.date,'2027-05-23');
 d=G.pick(d,'jee');assert.equal(d.tests[0].id,'jee-p');assert.equal(d.plan35.rows[0].id,'physics');assert.equal(d.hours41.manual[0].minutes,120);assert.equal(d.ml31.notes.j,'mechanics');
 d=G.pick(d,'neet');assert.equal(d.tests[0].id,'neet-p');assert.equal(d.mistakes[0].id,'neet-mistake');d=G.pick(d,'cat');assert.equal(d.tests[0].id,'cat-p');assert.equal(d.examGoal.date,'2027-11-20');
});
test('fresh account gets only chosen goal; editing a saved goal date retains all records',()=>{
 let d={mocks:[],mistakes:[],files:[],tests:[],attempts:[]};d=G.switchTo(d,goal('cat'));assert.equal(G.saved(d).length,1);
 d.tests.push({id:'a'});d=G.switchTo(d,goal('cat','2028-02-29'));assert.equal(d.tests[0].id,'a');assert.equal(G.archived(d).length,0);
 d=G.switchTo(d,goal('jee'));d=G.switchTo(d,goal('cat','2027-12-01'));assert.equal(d.tests[0].id,'a');assert.equal(G.archived(d).length,1);
});
test('reset only clears selected goal; archived PDFs are retained and mapped for cloud serialization',()=>{
 let d=G.switchTo(legacy(),goal('jee'));d.files.push({id:'jee-pdf',blob:new Blob(['jee']),cloudPath:'account/j'});d.tests.push({id:'j'});assert.equal(G.fileRefs(d).length,2);
 const payload=G.mapFiles(d,({blob,...f})=>f);assert.ok(G.fileRefs(payload).every(f=>!('blob' in f)));assert.equal(G.archived(payload)[0].files[0].id,'pdf');
 d=G.clearActive(d);assert.equal(d.files.length,0);assert.equal(d.tests.length,0);assert.equal(d.examGoal.id,'jee');d=G.pick(d,'upsc');assert.equal(d.tests[0].id,'paper');assert.equal(d.files[0].blob.size,8);
});
test('malformed and duplicate nested records rejected without modifying previous workspace',()=>{
 let d=G.switchTo(legacy(),goal('jee'));assert.ok(G.validAccount(d));const bad={...d,[G.archiveKey]:[G.archived(d)[0],G.archived(d)[0]]};assert.equal(G.validAccount(bad),false);assert.throws(()=>G.switchTo(bad,goal('cat')));assert.equal(d.examGoal.id,'jee');
 const nested={...G.archived(d)[0],[G.archiveKey]:[]};assert.equal(G.validAccount({...d,[G.archiveKey]:[nested]}),false);
});
test('cloud payload UPSC compatibility view does not lose current goal or saved tests',()=>{
 let d=G.switchTo(legacy(),goal('jee'));d.tests.push({id:'j'});let canonical=G.pick(G.mapFiles(d,({blob,...f})=>f),'upsc');assert.equal(canonical.tests[0].id,'paper');assert.equal(G.pick(JSON.parse(JSON.stringify(canonical)),'jee').tests[0].id,'j');
});

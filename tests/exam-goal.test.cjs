const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const folder=path.join(__dirname,'../js');
function model(){
 const c=vm.createContext({Date,Intl,console});
 for(const f of ['44-exam-goal-model.js','20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js'])vm.runInContext(fs.readFileSync(path.join(folder,f),'utf8'),c);
 vm.runInContext('let data={mocks:[],tests:[],mistakes:[],files:[],attempts:[]};',c);
 return s=>vm.runInContext(s,c);
}
test('fresh exam setup and legacy UPSC records retain existing date without migration',()=>{
 const e=model();assert.equal(e('ExamGoal.needsSetup(data)'),true);assert.equal(e('currentExamGoal().date'),'2027-05-23');
 e('data.tests.push({id:"existing"})');assert.equal(e('ExamGoal.needsSetup(data)'),false);
 assert.equal(e('currentExamGoal().id'),'upsc');assert.equal(e('data.tests.length'),1);
});
test('JEE/NEET/CAT profiles and calendar validation',()=>{
 const e=model();assert.equal(e('ExamGoal.profile("jee").subjects.join(",")'),'Physics,Chemistry,Mathematics');
 assert.match(e('ExamGoal.profile("neet").subjects.join(",")'),/Biology/);assert.match(e('ExamGoal.profile("cat").subjects.join(",")'),/VARC/);
 assert.equal(e('ExamGoal.validDate("2027-02-29")'),false);assert.equal(e('ExamGoal.validDate("2028-02-29")'),true);
});
test('custom exam countdown, cutoff and checkpoints follow editable date; no UPSC scheduled tests',()=>{
 const e=model();e('data.examGoal={id:"jee",title:"JEE Main",date:"2027-08-15"};data.plan35=Study35.empty("2027-06-01");Study35.insert(data.plan35,{id:"x",subject:"Physics",title:"Mechanics",custom:true},"2027-06-01")');
 assert.equal(e('ExamGoal.days(data,"2027-08-01")'),14);assert.equal(e('Study35.exam'),'2027-08-15');
 assert.equal(e('Study35.list(data.plan35).find(x=>x.stage===30).date'),'2027-06-30');
 assert.equal(e('Dashboard47.work(data,"2026-12-22").tests.length'),0);
 e('data.examGoal.date="2027-07-01"');assert.equal(e('Study35.list(data.plan35).every(x=>x.date<Study35.exam)'),true);
 assert.equal(e('data.plan35.rows.length'),1);
});
test('WebView compatibility restores missing methods and preserves Blob attachments',()=>{
 const c=vm.createContext({Blob,console});
 vm.runInContext('Object.hasOwn=undefined; Array.prototype.at=undefined;',c);
 vm.runInContext(fs.readFileSync(path.join(folder,'00-runtime-compat.js'),'utf8'),c);
 assert.equal(vm.runInContext('Object.hasOwn({a:1},"a")&&[1,2].at(-1)===2',c),true);
 const b=vm.runInContext('structuredClone({files:[{blob:new Blob(["PDF"])}]}).files[0].blob',c);
 assert.equal(b.size,3);assert.equal(b instanceof Blob,true);
});

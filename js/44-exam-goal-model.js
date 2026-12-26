/* Multiple isolated exam workspaces in one account payload. The active workspace remains the legacy top-level shape. */
(function(root){
 'use strict';
 const profiles=[
  ['upsc','UPSC CSE','Civil services',['Polity','Economy','History','Geography','Environment','Science & Technology','Art & Culture','Current Affairs','CSAT'],['GS I','CSAT']],
  ['jee','JEE Main / Advanced','Engineering entrance',['Physics','Chemistry','Mathematics'],['Practice paper']],
  ['neet','NEET UG','Medical entrance',['Physics','Chemistry','Botany','Zoology','Biology'],['Practice paper']],
  ['cat','CAT / MBA entrance','Management entrance',['VARC','DILR','Quantitative Aptitude'],['Practice paper']],
  ['gate','GATE / ESE','Engineering & postgraduate',['General Aptitude','Engineering Mathematics','Core subject'],['Practice paper']],
  ['ssc','SSC / Bank / Railway','Government recruitment',['Quantitative Aptitude','Reasoning','English','General Awareness'],['Practice paper']],
  ['clat','CLAT / law entrance','Law entrance',['English','Current Affairs','Legal Reasoning','Logical Reasoning','Quantitative Techniques'],['Practice paper']],
  ['net','UGC NET','Academic eligibility',['Teaching & Research Aptitude','Core subject'],['Practice paper']],
  ['ca','CA / CS / ACCA','Professional qualifications',['Accounting','Law','Taxation','Finance'],['Practice paper']],
  ['school','School / board exams','School studies',['Mathematics','Science','English','Social Science'],['Practice paper']],
  ['other','Other exam','Custom preparation',['General'],['Practice paper']]
 ].map(([id,name,description,subjects,papers])=>({id,name,description,subjects,papers}));
 const profile=id=>profiles.find(p=>p.id===id);
 const legacy={id:'upsc',title:'UPSC Prelims 2027',date:'2027-05-23'};
 function validDate(s){if(typeof s!=='string'||!/^20\d\d-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;}
 function normalize(g){if(!g||!profile(g.id)||!validDate(g.date)||typeof g.title!=='string'||!g.title.trim()||g.title.length>100)return null;return {id:g.id,title:g.title.trim(),date:g.date};}
 function get(state){return normalize(state?.examGoal)||{...legacy};}
 function hasRecords(d){return ['mocks','mistakes','files','tests','attempts'].some(k=>d?.[k]?.length)||Boolean(d&&Object.keys(d).some(k=>!['mocks','mistakes','files','tests','attempts','examGoal','goalWorkspaces62','version'].includes(k)&&d[k]&&typeof d[k]==='object'&&Object.values(d[k]).some(v=>Array.isArray(v)?v.length:v&&typeof v==='object'?Object.keys(v).length:typeof v==='number'||typeof v==='string'&&v.length)))||Boolean(d?.plan35?.rows?.length||d?.ml31?.customTopics?.length||d?.ml31?.notes&&Object.keys(d.ml31.notes).length||d?.hours41?.manual?.length||d?.tools40?.sessions?.length||d?.execution36?.logs?.length);}
 const archiveKey='goalWorkspaces62';
 function empty(g){return {mocks:[],mistakes:[],files:[],tests:[],attempts:[],examGoal:{...g}};}
 function activeOnly(d){const {[archiveKey]:ignored,...w}=d;return w;}
 function archived(d){return Array.isArray(d?.[archiveKey])?d[archiveKey]:[];}
 function all(d){return [d,...archived(d)];}
 function saved(d){return (normalize(d?.examGoal)||hasRecords(d)||archived(d).length?[d,...archived(d)]:[]).map(w=>({...get(w),tests:(w.tests||[]).length,mistakes:(w.mistakes||[]).length}));}
 function validWorkspace(w){return !!w&&['mocks','mistakes','files'].every(k=>Array.isArray(w[k]))&&['tests','attempts'].every(k=>w[k]===undefined||Array.isArray(w[k]));}
 function validAccount(d){if(!validWorkspace(d))return false;if(d[archiveKey]===undefined)return true;if(!Array.isArray(d[archiveKey]))return false;const ids=[get(d).id];for(const w of d[archiveKey]){if(!validWorkspace(w)||!normalize(w.examGoal)||Object.hasOwn(w,archiveKey)||ids.includes(w.examGoal.id))return false;ids.push(w.examGoal.id);}return true;}
 function switchTo(d,g){
  g=normalize(g);if(!g||!validAccount(d))throw Error('Invalid goal or workspace.');
  const old=get(d),existing=saved(d).length>0;
  if(existing&&old.id===g.id)return {...d,examGoal:g};
  const rest=archived(d).filter(w=>get(w).id!==g.id);
  if(existing)rest.push({...activeOnly(d),examGoal:old});
  const next=archived(d).find(w=>get(w).id===g.id);
  return {...(next||empty(g)),examGoal:g,[archiveKey]:rest};
 }
 function pick(d,id){const g=saved(d).find(w=>w.id===id);return g?switchTo(d,g):d;}
 function clearActive(d){return {...empty(get(d)),[archiveKey]:archived(d)};}
 function needsSetup(d){return !normalize(d?.examGoal)&&!hasRecords(d)&&!archived(d).length;}
 function fileRefs(d){return all(d).flatMap(w=>w.files||[]);}
 function mapFiles(d,fn){const map=w=>({...activeOnly(w),files:(w.files||[]).map(fn)});return {...map(d),...(d[archiveKey]!==undefined?{[archiveKey]:archived(d).map(map)}:{})};}

 function labels(d){return [...profile(get(d).id).subjects,'Other'];}
 function papers(d){return profile(get(d).id).papers.slice();}
 function days(d,day){return Math.round((Date.parse(get(d).date)-Date.parse(day))/86400000);}
 function dateLabel(d){return new Date(get(d).date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});}
 function score(paper,id='upsc'){return paper==='CSAT'?[2.5,.83]:paper==='GS I'?[2,.66]:['jee','neet'].includes(id)?[4,1]:id==='cat'?[3,1]:[1,0];}
 const api={profiles,profile,legacy,validDate,normalize,get,hasRecords,needsSetup,labels,papers,days,dateLabel,score,archiveKey,empty,activeOnly,archived,all,saved,validAccount,switchTo,pick,clearActive,fileRefs,mapFiles};
 root.ExamGoal=api;
 // Access current workspace lazily (the same module is also usable in Node tests).
 root.mlLiveKey=()=>{const base=root.__mlLiveKey||'ml-live';const id=typeof data==='undefined'?'upsc':get(data).id;return id==='upsc'?base:base+':'+id;};
 root.currentExamGoal=()=>get(typeof data==='undefined'?null:data);
 root.currentExamSubjects=()=>labels(typeof data==='undefined'?null:data);
 root.currentExamPapers=()=>papers(typeof data==='undefined'?null:data);
 root.isUpscGoal=()=>root.currentExamGoal().id==='upsc';
 if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);

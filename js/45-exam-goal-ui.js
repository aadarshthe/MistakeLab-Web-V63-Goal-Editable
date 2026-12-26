(() => {
 'use strict';
 const G=ExamGoal, gate=$('cloudGate'), landing=$('ml33Landing');
 const dialog=document.createElement('dialog');dialog.id='exam-goal-dialog';dialog.setAttribute('aria-labelledby','exam-goal-heading');document.body.append(dialog);
 let draft=null,busy=false,mode='setup',selected='',search='',pendingWelcome=false,saving=0,lastId=null;
 const visible=()=>window.__mlLocalReady&&gate.classList.contains('cloud-hidden');
 const current=()=>G.get(data);
 const oldSave=save;
 save=async function(...args){saving++;try{return await oldSave.apply(this,args)}finally{saving--}};
 function blocked(){
  return saving||active||pending||(typeof v16Busy!=='undefined'&&v16Busy)||(typeof mb!=='undefined'&&mb.mode==='quiz')||(typeof smart!=='undefined'&&smart.step===4)||window.mlBackupBusy||document.querySelector('dialog[open]:not(#exam-goal-dialog)')||localStorage.getItem(mlLiveKey())||!window.mlCanSwitchGoal?.();
 }
 function clearView(){
  ml32ClearTransient();editingMock=editingMistake=null;
  graphKind=graphSubject=graphPaper=mistKind=mistSubject=mistTopic=mistSub='All';mistStatus='Wrong';
  for(const id of ['mockForm','mistakeForm'])$(id)?.reset();
  setDefaults();$('filter').value='';window.mlResetGoalFilters?.();
 }
 function showModal(){if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 function close(){if(!busy)dialog.close();}
 function error(msg){const e=$('eg-error');if(e)e.textContent=msg;}
 async function commit(g){
  if(busy)return;
  if(blocked()){error('Finish the current quiz, import, save or sync first. If a test was paused, resume or discard it in Tests.');return;}
  const owner=data,changed=current().id!==g.id;let committed=false;
  busy=true;window.mlGoalTransition=true;
  for(const b of dialog.querySelectorAll('button'))b.disabled=true;
  try{
   data=G.switchTo(data,g);await save();committed=true;draft=null;pendingWelcome=false;
   dialog.close();if(changed)clearView();show('dashboard');window.scrollTo(0,0);
  }catch(err){if(!committed)data=owner;try{render()}catch(_){}if(committed)alert('Goal saved. Reload the workspace if necessary.');else error('Could not save goal. '+(err.message||err));}
  finally{busy=false;window.mlGoalTransition=false;for(const b of dialog.querySelectorAll('button'))b.disabled=false;}
 }
 function manager(){
  if(busy)return;
  mode='manage';
  const goals=G.saved(data),currentId=current().id;
  dialog.innerHTML='<div class="eg-top"><div><h2 id="exam-goal-heading">My goals</h2><p class="eg-desc">Switch between independent study workspaces.</p></div><button type="button" class="alt eg-close">Close</button></div><div class="eg-saved">'+goals.map(g=>'<div class="eg-saved-row '+(g.id===currentId?'is-current':'')+'"><button class="eg-switch" type="button" data-goal="'+g.id+'"><span class="eg-monogram">'+esc(g.id.toUpperCase().slice(0,4))+'</span><span><strong>'+esc(g.title)+'</strong><small>'+esc(G.dateLabel({examGoal:g}))+' · '+g.tests+' tests · '+g.mistakes+' mistakes</small></span><span class="eg-state">'+(g.id===currentId?'Active':'Switch ›')+'</span></button><button type="button" class="alt eg-edit" data-edit="'+g.id+'" aria-label="Edit '+esc(g.title)+' date">Edit</button></div>').join('')+'</div><p id="eg-error" role="alert"></p><button type="button" class="eg-submit" id="eg-add">+ Add another goal</button>';
  dialog.querySelector('.eg-close').onclick=close;
  $('eg-add').onclick=()=>open('add',true);
  for(const b of dialog.querySelectorAll('[data-goal]'))b.onclick=()=>{const g=goals.find(x=>x.id===b.dataset.goal);if(g.id===currentId){close();return;}commit(g)};
  for(const b of dialog.querySelectorAll('[data-edit]'))b.onclick=()=>open('edit',true,goals.find(x=>x.id===b.dataset.edit));
  showModal();
 }
 const open=(next='manage',inside=false,goal=null)=>{
  if(busy||(!inside&&dialog.open))return;
  if(next==='manage'){if(blocked()){alert('Finish or discard the current quiz/import, or wait for sync, before switching goals.');return;}manager();return;}
  mode=next;search='';
  const preflight=mode==='welcome',editing=mode==='edit',adding=mode==='add',optional=editing||adding;
  const g=editing?goal||current():preflight?draft:null;
  selected=g?.id||'';
  const available=G.profiles.filter(p=>!adding||!G.saved(data).some(x=>x.id===p.id));
  dialog.innerHTML='<form id="exam-goal-form"><div class="eg-top"><div><h2 id="exam-goal-heading">'+(editing?'Edit goal':adding?'Add another goal':'What are you preparing for?')+'</h2></div>'+(optional?'<button type="button" class="alt eg-close">Back</button>':'')+'</div><p class="eg-desc">'+(editing?'Change your exam name or date. Your study records stay with this goal.':'Choose an exam to start a separate workspace with its own study records.')+'</p>'+(editing?'':'<label>Find your exam<input type="search" id="eg-search" placeholder="Search exams" autocomplete="off"></label><div id="eg-choices" role="radiogroup" aria-label="Exam category"></div>')+'<div class="eg-details" '+(selected?'':'hidden')+'><label>Exam name<input name="title" maxlength="100" required></label><label>Your exam date<input name="date" type="date" required min="2000-01-01" max="2099-12-31"></label><p class="eg-desc">Enter your confirmed or planned date. You can change it anytime.</p></div><p id="eg-error" role="alert"></p>'+(preflight?'<button class="alt eg-signin" type="button">Already have an account? Sign in</button>':'')+'<button type="submit" class="eg-submit">'+(editing?'Save & open goal':adding?'Create workspace':'Continue')+'</button></form>';
  const form=dialog.querySelector('form'),title=form.elements.title,date=form.elements.date,detail=dialog.querySelector('.eg-details');
  const paint=()=>{
   const q=search.trim().toLowerCase();
   $('eg-choices').innerHTML=available.filter(p=>(p.name+' '+p.description).toLowerCase().includes(q)).map(p=>'<label class="eg-option"><input type="radio" name="category" value="'+p.id+'" '+(p.id===selected?'checked':'')+'><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.description)+'</small></span></label>').join('')||'<p>No additional matching exam categories.</p>';
  };
  title.disabled=date.disabled=!selected;if(g){title.value=g.title;date.value=g.date;}
  if(!editing){paint();$('eg-search').oninput=e=>{search=e.target.value;paint()};$('eg-choices').onchange=e=>{
   if(e.target.name!=='category')return;
   selected=e.target.value;const p=G.profile(selected);detail.hidden=false;title.disabled=date.disabled=false;
   title.value=selected==='upsc'?G.legacy.title:selected==='other'?'':p.name;
   date.value=selected==='upsc'?G.legacy.date:'';
  };}
  dialog.querySelector('.eg-signin')?.addEventListener('click',()=>{pendingWelcome=true;dialog.close();window.ml33View?.('login');});
  dialog.querySelector('.eg-close')?.addEventListener('click',manager);
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   const goal=G.normalize({id:selected,title:title.value,date:date.value});
   if(!goal){error('Select an exam, enter its name and a valid date.');return;}
   if(preflight){draft=goal;pendingWelcome=true;dialog.close();if(!visible())window.ml33View?.('login');return;}
   if(editing&&g.date!==goal.date&&!confirm('Change exam date? Existing records remain; checkpoints after the new date may be hidden.'))return;
   await commit(goal);
  };
  showModal();
 };
 dialog.addEventListener('cancel',e=>{if(['welcome','setup'].includes(mode)||busy)e.preventDefault()});
 window.mlEditExamGoal=()=>open('manage');
 window.mlSwitchExamGoal=window.mlEditExamGoal;
 function refreshProfile(){
  const g=current();
  // Move older non-UPSC paused quiz keys to the correct goal only if its test is present.
  if(g.id!=='upsc'&&!G.archived(data).length){try{const base=window.__mlLiveKey||'ml-live',raw=localStorage.getItem(base);if(raw&&!localStorage.getItem(mlLiveKey())&&data.tests?.some(t=>t.id===JSON.parse(raw).active?.test)){localStorage.setItem(mlLiveKey(),raw);localStorage.removeItem(base);}}catch(_){}}
  if(lastId!==null&&lastId!==g.id)clearView();lastId=g.id; document.title=g.title+' | MistakeLab';
  const actualSubjects=[...new Set([...G.labels(data),...(data.mistakes||[]).map(x=>x.subject).filter(Boolean),...(data.plan35?.rows||[]).map(x=>x.subject).filter(Boolean)])];
  subs.splice(0,subs.length,...actualSubjects);
  const librarySubjects=[...new Set([...actualSubjects,...(data.tests||[]).map(x=>x.librarySubject).filter(Boolean),'Mixed subjects','Unclassified'])];
  ml30Subjects.splice(0,ml30Subjects.length,...librarySubjects);
  for(const [id,all] of [['subjects',false],['filter',true]]){const el=$(id),old=el.value;const markup=(all?'<option value="">All subjects</option>':'')+actualSubjects.map(s=>'<option>'+esc(s)+'</option>').join('');if(el.innerHTML!==markup)el.innerHTML=markup;if([...el.options].some(o=>o.value===old))el.value=old;}
  const mock=$('mockForm').elements.paper,old=mock.value;
  mock.innerHTML=G.papers(data).map(s=>'<option>'+esc(s)+'</option>').join('');
  if([...mock.options].some(o=>o.value===old))mock.value=old;else mock.dispatchEvent(new Event('change'));
 }
 const original=render;
 render=function(...args){refreshProfile();const out=original.apply(this,args);const brand=document.querySelector('.wn-brand');if(brand){let sw=$('eg-side-switch');if(!sw){sw=document.createElement('button');sw.id='eg-side-switch';sw.type='button';sw.className='eg-side-switch';sw.onclick=window.mlSwitchExamGoal;brand.after(sw);}sw.textContent=current().title+'  ▾';sw.setAttribute('aria-label','Switch exam goal');}const foot=document.querySelector('.wn-foot');if(foot)foot.innerHTML=esc(current().title)+' <span>Workspace</span>';if(!isUpscGoal()&&tab==='dashboard'){for(const el of $('dashboard').querySelectorAll('h2,.metric small')){if(el.textContent==='CSAT performance'){el.closest('.panel')?.remove();continue;}if(el.textContent==='GS I performance')el.textContent='Practice paper performance';if(el.textContent==='GS average score')el.textContent='Average score';if(el.textContent==='GS accuracy')el.textContent='Accuracy';}}queue();return out};
 function queue(){if(!busy)setTimeout(check,0)}
 async function check(){
  if(busy||dialog.open||!window.__mlLocalReady)return;
  if(visible()){
   if(!G.needsSetup(data)){draft=null;pendingWelcome=false;return;}
   if(draft&&pendingWelcome){const previous=data.examGoal,owner=data;busy=true;window.mlGoalTransition=true;try{data.examGoal=draft;await save();draft=null;pendingWelcome=false;}catch(err){if(data===owner){if(previous===undefined)delete data.examGoal;else data.examGoal=previous;}console.warn('Goal save failed',err);openAfter=true;}finally{busy=false;window.mlGoalTransition=false;}if(openAfter){openAfter=false;open('setup')}return;}
   open('setup');return;
  }
  // New guest visitors choose their goal before deciding whether to sign in.
  if(window.__mlAuthBooted&&!landing.hidden&&G.needsSetup(data)&&!pendingWelcome)open('welcome');
 }
 let openAfter=false;
 const observer=new MutationObserver(queue);observer.observe(gate,{attributes:true,attributeFilter:['class']});observer.observe(landing,{attributes:true,attributeFilter:['hidden']});
 const choose=document.createElement('button');choose.type='button';choose.className='alt eg-landing';choose.textContent='Choose your exam';choose.onclick=()=>open('welcome');landing.querySelector('.m-intro')?.append(choose);
 window.addEventListener('ml-auth-ready',queue);
 // Offer edit in desktop header, even when away from the dashboard.
 const settings=document.createElement('button');settings.type='button';settings.className='alt';settings.id='exam-goal-settings';settings.textContent='My goals ▾';settings.onclick=()=>open('manage');$('cloudBar').append(settings);
 const previousShow=show;
 window.mlRouteError=(action,e)=>{
   const host=$('exam');
   if(!host||!['exam','tests'].includes(action))return;
   host.classList.remove('hide');
   const panel=document.createElement('div');panel.className='panel';
   const h=document.createElement('h2');h.textContent='Could not open this section';
   const p=document.createElement('p');p.textContent=String(e?.message||e);
   const retry=document.createElement('button');retry.textContent='Try again';retry.onclick=()=>show(action==='tests'?'exam':tabs[action]?action:'dashboard');
   const back=document.createElement('button');back.textContent='Home';back.onclick=()=>show('dashboard');
   panel.append(h,p,retry,back);host.replaceChildren(panel);
 };
 show=function(route){try{if(route==='exam'&&tab!=='exam'&&!active&&!pending){ml30State.subject='All';ml30State.kind='All';ml30State.search='';}return previousShow(route)}catch(e){console.error('Navigation failed',e);if(route==='exam'){window.mlRouteError(route,e);return;}throw e;}};
 window.mlOpenTests=()=>{if(!active&&!pending){window.mlSavedLibrary?.();window.mlSyncTests?.();}};
 const saveDraft=saveImport;
 saveImport=async function(...args){
  if(pending&&$('eg-import-subject')?.value){
   pending.librarySubject=$('eg-import-subject').value;
   for(const q of pending.qs||[])if(!q.subject||/^(other|unclassified|unknown|general)$/i.test(q.subject))q.subject=pending.librarySubject;
  }
  return saveDraft.apply(this,args);
 };
 const draw=drawExam;
 drawExam=function(...args){const r=draw.apply(this,args);if(!active){const paper=$('importpaper');if(paper&&!$('eg-import-subject')){const label=document.createElement('label');label.textContent='Subject (optional)';const select=document.createElement('select');select.id='eg-import-subject';select.innerHTML='<option value="">Auto-detect / classify during review</option>'+currentExamSubjects().map(s=>'<option>'+esc(s)+'</option>').join('');label.append(select);paper.closest('label').after(label);}const library=document.querySelector('.ml30-library');if(library&&!library.querySelector('.eg-sync')){const bar=document.createElement('div');bar.className='eg-sync';const line=document.createElement('small');line.textContent=$('cloudStatus').textContent+' · '+(data.tests||[]).length+' saved tests';const b=document.createElement('button');b.className='alt';b.textContent='Sync tests';b.onclick=()=>{window.mlSyncTests?.(true);};bar.append(line,b);library.prepend(bar);const obs=new MutationObserver(()=>{if(!bar.isConnected){obs.disconnect();return;}line.textContent=$('cloudStatus').textContent+' · '+(data.tests||[]).length+' saved tests';});obs.observe($('cloudStatus'),{childList:true,characterData:true,subtree:true});}}return r;};
 queue();
})();

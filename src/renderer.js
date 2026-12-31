
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let toastTimer=null;
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3800);}
function confirmDialog(title,message,label){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><p></p><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok"></button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('p').textContent=message;back.querySelector('[data-a="ok"]').textContent=label||'Confirm';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(false);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(false);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(true);if(a==='cancel')done(false);});document.body.appendChild(back);back.querySelector('[data-a="cancel"]').focus();});}
function promptDialog(title,label,initial){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><label><span></span><input></label><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok">OK</button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('label span').textContent=label;const input=back.querySelector('input');input.value=initial||'';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(null);if(e.key==='Enter')done(input.value);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(null);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(input.value);if(a==='cancel')done(null);});document.body.appendChild(back);input.focus();input.select();});}
function showView(name){$$('.view').forEach(v=>v.classList.toggle('is-active',v.id==='view-'+name));$$('.nav-item').forEach(n=>n.classList.toggle('is-active',n.dataset.view===name));closeDrawer();}
function openDrawer(){$('#drawer').classList.add('is-open');$('#backdrop').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');}
function closeDrawer(){$('#drawer').classList.remove('is-open');$('#backdrop').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');}
document.addEventListener('DOMContentLoaded',()=>{
 $('#menuBtn').addEventListener('click',openDrawer);
 $('#drawerClose').addEventListener('click',closeDrawer);
 $('#backdrop').addEventListener('click',closeDrawer);
 $$('.nav-item').forEach(n=>n.addEventListener('click',()=>showView(n.dataset.view)));
 $$('.arj-links a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(window.appApi)window.appApi.openExternal(a.href);}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
 if(typeof initApp==='function')initApp();
});
async function saveText(name,text){try{const r=await window.appApi.saveText({name,text});if(r&&r.ok)toast('Saved to '+r.path);else if(r&&!r.canceled)toast(r.error||'Save failed.');return r;}catch(err){toast('Save failed: '+err.message);return{ok:false,error:err.message};}}
async function copyText(text,label){try{const r=await window.appApi.copy(text);toast(r&&r.ok?(label||'Copied.'):((r&&r.error)||'Copy failed.'));}catch(err){toast('Copy failed: '+err.message);}}


const C=window.WorkoutCore;const KEY='arjo-workout-v1';let data;let lastDeleted=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));return true;}catch(_){toast('Could not autosave. Export JSON to keep your data.');return false;}}
function load(){let raw=null;try{raw=localStorage.getItem(KEY);if(raw){data=C.sanitize(JSON.parse(raw));return;}}catch(_){try{if(raw&&!localStorage.getItem(KEY+'-corrupt-backup'))localStorage.setItem(KEY+'-corrupt-backup',raw);}catch(__){}setTimeout(()=>toast('Saved data could not be read; a backup copy was kept and a fresh log started.'),300);}data={entries:[]};}
function render(){const today=C.todayKey();const s=C.stats(data.entries,today);
 $('#statWeek').textContent=s.weekWorkouts;$('#statVol').textContent=s.weekVolume.toLocaleString('en-US')+' kg';
 $('#statStreak').textContent=s.streak+(s.streak===1?' day':' days');$('#statTotal').textContent=s.total;
 const names=Array.from(new Set(data.entries.map(e=>e.exercise))).sort();
 $('#exList').innerHTML=names.map(n=>'<option value="'+esc(n)+'">').join('');
 const allPrs=C.personalRecords(data.entries);const prs=allPrs.slice(0,200);
 $('#prList').innerHTML=(prs.length?prs.map(r=>'<div class="card"><div class="row"><strong class="grow">'+esc(r.exercise)+'</strong>'+
  (r.bestWeight?'<span class="badge okb">best '+r.bestWeight+' kg</span><span class="badge">est. 1RM '+r.best1rm+' kg</span>':'<span class="badge">bodyweight</span>')+
  '<span class="muted">'+r.sessions+' session'+(r.sessions===1?'':'s')+(r.bestDate?' · '+esc(r.bestDate):'')+'</span></div></div>').join('')
  :'<p class="muted">No exercises logged yet.</p>')+(allPrs.length>prs.length?'<p class="muted">Showing first 200 of '+allPrs.length+' exercises.</p>':'');
 const q=$('#search').value.trim().toLowerCase();
 const allList=data.entries.filter(e=>!q||e.exercise.toLowerCase().includes(q)).slice()
  .sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);const list=allList.slice(0,300);
 $('#history').innerHTML=(list.length?list.map(e=>'<div class="card"><div class="row"><strong class="grow">'+esc(e.exercise)+'</strong>'+
  '<span>'+e.sets+' × '+e.reps+(e.weight?' @ '+e.weight+' kg':'')+(e.minutes?' · '+e.minutes+' min':'')+'</span>'+
  '<span class="muted">'+esc(e.date)+'</span><span class="badge">'+Math.round(C.volume(e))+' kg vol</span>'+
  '<button class="btn btn-ghost mini" data-del="'+esc(e.id)+'">Delete</button></div></div>').join('')
  :'<p class="muted">No entries'+(q?' matching the search':' yet')+'.</p>')+(allList.length>list.length?'<p class="muted">Showing first 300 of '+allList.length+' entries; search to narrow.</p>':'');
 $$('[data-del]').forEach(b=>b.addEventListener('click',async()=>{const e=data.entries.find(x=>x.id===b.dataset.del);if(!e)return;
  if(!await confirmDialog('Delete entry','Delete '+e.exercise+' on '+e.date+'?','Delete'))return;
  const idx=data.entries.indexOf(e);data.entries=data.entries.filter(x=>x.id!==e.id);lastDeleted={item:e,index:idx};if(save())toast('Entry deleted. Press Ctrl+Z to undo.');render();}));
 $('#status').textContent=data.entries.length+' entr'+(data.entries.length===1?'y':'ies')+' logged';}
function initApp(){load();document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&lastDeleted&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();data.entries.splice(Math.min(lastDeleted.index,data.entries.length),0,lastDeleted.item);lastDeleted=null;if(save())toast('Delete undone.');render();}});$('#wDate').value=C.todayKey();render();
 $('#search').addEventListener('input',render);
 $('#addEntry').addEventListener('click',()=>{const e={date:$('#wDate').value,exercise:$('#wExercise').value.trim(),
   sets:Number($('#wSets').value),reps:Number($('#wReps').value),weight:Number($('#wWeight').value),minutes:Number($('#wMinutes').value)};
  const errors=C.validate(e);if(errors.length){toast(errors[0]);return;}
  if(data.entries.length>=20000){toast('Entry limit reached (20,000). Export JSON first.');return;}
  e.exercise=e.exercise.slice(0,60);e.exercise=e.exercise.slice(0,60);e.exercise=e.exercise.slice(0,60);data.entries.push(Object.assign({id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)},e));
  const ok=save();render();if(ok)toast('Entry added.');});
 $('#exportCsv').addEventListener('click',()=>saveText('arjo-workout.csv',C.toCsv(data.entries)));
 $('#exportJson').addEventListener('click',()=>saveText('arjo-workout.json',JSON.stringify({app:'arjo-workout',version:1,data},null,2)));
 $('#importJson').addEventListener('click',async()=>{const r=await window.appApi.openText({filters:[{name:'JSON',extensions:['json']}]});
  if(!r.ok){if(!r.canceled)toast(r.error);return;}
  try{const parsed=JSON.parse(r.text);if(parsed&&parsed.app&&parsed.app!=='arjo-workout')throw new Error('That file belongs to a different app.');const rawCount=parsed&&parsed.data&&Array.isArray(parsed.data.entries)?parsed.data.entries.length:(parsed&&Array.isArray(parsed.entries)?parsed.entries.length:0);const next=C.sanitize(parsed.data||parsed);
   if(!await confirmDialog('Import workout log','Replace current data with '+next.entries.length+' imported entries?'+(rawCount>20000?' Only the first 20,000 of '+rawCount+' will be imported.':''),'Import'))return;
   data=next;lastDeleted=null;const ok=save();render();if(ok)toast('Workout log imported.');}
  catch(err){toast('Import rejected: '+err.message+' Current data unchanged.');}});}

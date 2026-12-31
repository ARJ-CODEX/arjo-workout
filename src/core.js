'use strict';
(function(root){
function esc(s){return String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));}
function isDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||'')))return false;const d=new Date(s+'T00:00:00Z');
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;}
function volume(e){return Math.max(0,Number(e.sets)||0)*Math.max(0,Number(e.reps)||0)*Math.max(0,Number(e.weight)||0);}
function epley(weight,reps){const w=Number(weight)||0,r=Number(reps)||0;if(w<=0||r<=0)return 0;return r===1?w:w*(1+r/30);}
function validate(e){const errors=[];if(!isDate(e&&e.date))errors.push('Date must be a real calendar date.');
 if(!String((e&&e.exercise)||'').trim())errors.push('Exercise name is required.');
 const sets=Number(e&&e.sets),reps=Number(e&&e.reps),weight=Number(e&&e.weight),minutes=Number((e&&e.minutes)||0);
 if(!Number.isInteger(sets)||sets<1||sets>100)errors.push('Sets must be a whole number from 1 to 100.');
 if(!Number.isInteger(reps)||reps<1||reps>1000)errors.push('Reps must be a whole number from 1 to 1000.');
 if(!Number.isFinite(weight)||weight<0||weight>2000)errors.push('Weight must be between 0 and 2000 kg.');
 if(!Number.isFinite(minutes)||minutes<0||minutes>1440)errors.push('Minutes must be between 0 and 1440.');
 return errors;}
function todayKey(now){const d=(now instanceof Date&&!Number.isNaN(now.getTime()))?now:new Date();
 const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
/* Date keys are abstract local calendar days (YYYY-MM-DD). Day arithmetic on
   keys uses UTC midnights only to stay DST-free; deriving "today" from the
   clock must use local components (todayKey), never toISOString (UTC). */
function dayMs(s){return Date.parse(s+'T00:00:00Z');}
function stats(entries,today){const t=dayMs(today);const weekStart=t-6*86400000;let weekDays=new Set(),weekVol=0;
 const days=new Set();(entries||[]).forEach(e=>{if(!isDate(e.date))return;const ms=dayMs(e.date);days.add(e.date);
  if(ms>=weekStart&&ms<=t){weekDays.add(e.date);weekVol+=volume(e);}});
 let streak=0;let cursor=days.has(today)?t:t-86400000;
 while(days.has(new Date(cursor).toISOString().slice(0,10))){streak++;cursor-=86400000;if(streak>3650)break;}
 return{weekWorkouts:weekDays.size,weekVolume:Math.round(weekVol*10)/10,streak,total:(entries||[]).length};}
function personalRecords(entries){const by=Object.create(null);(entries||[]).forEach(e=>{const key=String(e.exercise||'').trim();if(!key)return;
  const cur=by[key]||{exercise:key,bestWeight:0,best1rm:0,bestDate:'',sessions:0};cur.sessions++;
  if((Number(e.weight)||0)>cur.bestWeight){cur.bestWeight=Number(e.weight)||0;cur.bestDate=e.date;}
  cur.best1rm=Math.max(cur.best1rm,epley(e.weight,e.reps));by[key]=cur;});
 return Object.values(by).map(r=>({exercise:r.exercise,bestWeight:r.bestWeight,best1rm:Math.round(r.best1rm*10)/10,bestDate:r.bestDate,sessions:r.sessions}))
  .sort((a,b)=>b.bestWeight-a.bestWeight||a.exercise.localeCompare(b.exercise));}
function csvCell(v){let s=String(v==null?'':v);if(/^\s*[=+\-@\t\r]/.test(s))s="'"+s;return /[\",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}
function toCsv(entries){const rows=['date,exercise,sets,reps,weight_kg,minutes,volume_kg'];
 (entries||[]).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).forEach(e=>rows.push([e.date,csvCell(e.exercise),e.sets,e.reps,e.weight,e.minutes||0,Math.round(volume(e)*10)/10].join(',')));
 return rows.join('\n')+'\n';}
function sanitize(input){if(!input||typeof input!=='object'||Array.isArray(input)||!Array.isArray(input.entries))throw new Error('Invalid workout file.');
 const seen=new Set();
 const entries=input.entries.slice(0,20000).map((e,i)=>{let id=String((e&&e.id)||('w'+i)).slice(0,40);if(seen.has(id))id=(id+'-'+i).slice(0,40);let n=0;while(seen.has(id))id=(id.slice(0,36)+'-'+(++n)).slice(0,40);seen.add(id);
  return{id,date:isDate(e&&e.date)?e.date:'1970-01-01',exercise:String((e&&e.exercise)||'Exercise').trim().slice(0,60)||'Exercise',
  sets:Math.min(100,Math.max(1,Math.round(Number(e&&e.sets)||1))),reps:Math.min(1000,Math.max(1,Math.round(Number(e&&e.reps)||1))),
  weight:Math.min(2000,Math.max(0,Number(e&&e.weight)||0)),minutes:Math.min(1440,Math.max(0,Number(e&&e.minutes)||0))};});
 return{entries};}
const api={esc,isDate,todayKey,volume,epley,validate,stats,personalRecords,toCsv,sanitize};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WorkoutCore=api;
})(typeof window!=='undefined'?window:globalThis);

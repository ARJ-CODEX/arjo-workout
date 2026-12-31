'use strict';const test=require('node:test');const assert=require('node:assert');const C=require('../src/core.js');
test('volume and epley',()=>{assert.strictEqual(C.volume({sets:3,reps:8,weight:60}),1440);
 assert.strictEqual(C.epley(100,1),100);assert.ok(Math.abs(C.epley(60,10)-80)<1e-9);assert.strictEqual(C.epley(0,10),0);});
test('validate bounds',()=>{assert.strictEqual(C.validate({date:'2026-02-30',exercise:'',sets:0,reps:0,weight:-1}).length,5);
 assert.deepStrictEqual(C.validate({date:'2026-01-01',exercise:'Squat',sets:3,reps:8,weight:60,minutes:0}),[]);});
test('stats week window and streak across month',()=>{const entries=[
 {date:'2026-01-31',exercise:'A',sets:1,reps:1,weight:10},{date:'2026-02-01',exercise:'A',sets:2,reps:5,weight:10},
 {date:'2026-01-20',exercise:'A',sets:1,reps:1,weight:10}];
 const s=C.stats(entries,'2026-02-01');assert.strictEqual(s.weekWorkouts,2);assert.strictEqual(s.weekVolume,110);
 assert.strictEqual(s.streak,2);assert.strictEqual(s.total,3);});
test('streak counts yesterday when today empty, breaks on gap',()=>{const e=[{date:'2026-01-30'},{date:'2026-01-31'}];
 assert.strictEqual(C.stats(e,'2026-02-01').streak,2);assert.strictEqual(C.stats(e,'2026-02-03').streak,0);});
test('personal records best weight and 1rm',()=>{const pr=C.personalRecords([
 {exercise:'Squat',date:'2026-01-01',sets:3,reps:5,weight:100},{exercise:'Squat',date:'2026-01-08',sets:1,reps:1,weight:120},
 {exercise:'Push-up',date:'2026-01-02',sets:3,reps:20,weight:0}]);
 assert.strictEqual(pr[0].exercise,'Squat');assert.strictEqual(pr[0].bestWeight,120);assert.strictEqual(pr[0].sessions,2);
 assert.ok(pr[0].best1rm>=120);assert.strictEqual(pr[1].bestWeight,0);});
test('csv and sanitize caps',()=>{assert.match(C.toCsv([{date:'2026-01-01',exercise:'Row, bent',sets:3,reps:8,weight:50,minutes:0}]),/Row, bent/);
 assert.throws(()=>C.sanitize(null));const s=C.sanitize({entries:[{date:'bad',sets:9999,reps:-1,weight:99999}]});
 assert.strictEqual(s.entries[0].sets,100);assert.strictEqual(s.entries[0].reps,1);assert.strictEqual(s.entries[0].weight,2000);});

test('regression: proto exercise, csv formula, dup ids, negative volume',()=>{
 const pr=C.personalRecords([{exercise:'__proto__',weight:10,reps:1,date:'2026-01-01'}]);
 assert.strictEqual(pr.length,1);assert.strictEqual(pr[0].bestWeight,10);assert.strictEqual({}.sessions,undefined);
 assert.ok(C.toCsv([{date:'2026-01-01',exercise:'@SUM(1)',sets:1,reps:1,weight:0}]).includes("'@SUM(1)"));
 const imp=C.sanitize({entries:[{id:'a'},{id:'a'}]});assert.notStrictEqual(imp.entries[0].id,imp.entries[1].id);
 assert.strictEqual(C.volume({sets:-2,reps:5,weight:-10}),0);assert.throws(()=>C.sanitize({}));});

test('regression B1: todayKey is the LOCAL calendar day under multiple TZ (child processes)',()=>{
 const {execFileSync}=require('node:child_process');const path=require('node:path');
 const corePath=path.join(__dirname,'..','src','core.js');
 const script='const C=require(process.argv[1]);const key=C.todayKey(new Date(process.argv[2]));'+
  'const prev=new Date(Date.parse(key+"T00:00:00Z")-86400000).toISOString().slice(0,10);'+
  'const s=C.stats([{date:key,exercise:"A",sets:1,reps:1,weight:10},{date:prev,exercise:"A",sets:1,reps:1,weight:10}],key);'+
  'console.log(JSON.stringify({key,utcKey:new Date(process.argv[2]).toISOString().slice(0,10),streak:s.streak,weekWorkouts:s.weekWorkouts}));';
 const cases=[
  // Ahead of UTC: early local morning is still the previous UTC day.
  ['Asia/Tehran','2026-12-30T01:00:00+03:30','2026-12-30','2026-12-29'],
  ['Pacific/Auckland','2026-01-01T01:00:00+13:00','2026-01-01','2025-12-31'],
  // Behind UTC: local evening is already the next UTC day.
  ['America/New_York','2026-12-30T20:00:00-05:00','2026-12-30','2026-12-31'],
  ['UTC','2026-12-30T12:00:00Z','2026-12-30','2026-12-30']];
 for(const [tz,instant,expected,utcKey] of cases){
  const out=JSON.parse(execFileSync(process.execPath,['-e',script,corePath,instant],
   {env:Object.assign({},process.env,{TZ:tz}),encoding:'utf8'}));
  assert.strictEqual(out.utcKey,utcKey,tz+' probe sanity: UTC key');
  assert.strictEqual(out.key,expected,tz+' todayKey must be local day, not UTC day');
  assert.strictEqual(out.streak,2,tz+' streak anchored on local today');
  assert.strictEqual(out.weekWorkouts,2,tz+' week window anchored on local today');}
 // No-arg / invalid-arg forms stay a real local date key.
 assert.ok(C.isDate(C.todayKey()));assert.ok(C.isDate(C.todayKey(new Date('bad'))));
 assert.strictEqual(C.todayKey(new Date(2026,0,5,23,59)),'2026-01-05');});

// Prüft Auslosung und Wertung: node test.js
const fs=require('fs'), assert=require('assert');
const src=fs.readFileSync(__dirname+'/index.html','utf8');
const logic=src.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
new Function(src.match(/<script>([\s\S]*?)<\/script>/)[1]); // Syntax der Oberfläche
const L=new Function(logic+';return {FULL,newRound,standings,schedule,finished,active,refCount,assignRefs,teamStandings,manualTeams,replan,slotsPerRound,mates,pausing}')();
const rnd=n=>Math.floor(Math.random()*n);
function play(cfg,status={}){ const S=L.FULL(); Object.assign(S.cfg,cfg); S.status=status;
  while(S.rounds.length<S.cfg.rounds){ const r=L.newRound(S,S.rounds); r.matches.forEach(m=>{m.ga=rnd(9);m.gb=rnd(9);m.done=true;}); S.rounds.push(r);} return S; }
const stat={};
for(const n of [7,10,12,15,18,21,23,24,25,26,30]) for(const teams of [2,3,4]) for(const legs of [1,2]) for(let k=0;k<5;k++){
  const status=n<9?{1:'s'}:{1:'s',4:'s',5:'s',9:'s',2:'x'}, S=play({n,teams,legs},status), ids=L.active(S);
  S.rounds.forEach(r=>{
    assert.deepEqual(r.teams.flat().sort((a,b)=>a-b),ids);                       // jede Nummer genau einmal
    const sz=r.teams.map(t=>t.length); assert(Math.max(...sz)-Math.min(...sz)<=1); // gleich groß
    const sd=r.teams.map(t=>t.filter(x=>status[x]==='s').length); assert(Math.max(...sd)-Math.min(...sd)<=1);
    assert.equal(r.matches.length,teams*(teams-1)/2*legs);
    r.matches.forEach(m=>{ if(teams===2) return assert.equal(m.refs.length,0);   // Schiris nie aus spielendem Team, nie abwesend, nie doppelt
      const pool=r.teams.filter((_,i)=>i!==m.a&&i!==m.b).flat(); assert.equal(m.refs.length,Math.min(pool.length,r.nref)); assert.equal(new Set(m.refs).size,m.refs.length);
      m.refs.forEach(x=>assert(pool.includes(x)&&status[x]!=='x')); });
  });
  // Wertung unabhängig nachrechnen
  const T=L.standings(S); assert.equal(T.length,ids.length); assert(L.finished(S));
  T.forEach(q=>{ let p=0,f=0,g=0; S.rounds.forEach(r=>{const t=r.teams.findIndex(u=>u.includes(q.no)); r.matches.forEach(m=>{ if(m.a!==t&&m.b!==t) return; const x=m.a===t?m.ga:m.gb,y=m.a===t?m.gb:m.ga; f+=x;g+=y;p+=x>y?2:x===y?1:0;});}); assert.deepEqual([q.p,q.gf,q.ga],[p,f,g]); });
  for(let i=1;i<T.length;i++){ const a=T[i-1],b=T[i]; assert(a.p>b.p||a.p===b.p&&(a.gf-a.ga>b.gf-b.ga||a.gf-a.ga===b.gf-b.ga&&a.gf>=b.gf)); }
}
for(const n of [24,25]){ let always=0,max2=0,tie=0,N=80;
  for(let k=0;k<N;k++){ const S=play({n}), c={}; S.rounds.forEach(r=>r.teams.forEach(t=>t.forEach(x=>t.forEach(y=>{if(x<y)c[x+'-'+y]=(c[x+'-'+y]||0)+1}))));
    const v=Object.values(c); always+=v.filter(x=>x===3).length; max2+=v.filter(x=>x===2).length; if(L.standings(S).filter(q=>q.rank===1).length>1) tie++; }
  console.log(`${n} Teilnehmer: Paare in allen 3 Runden zusammen Ø ${always/N}, in 2 Runden Ø ${(max2/N).toFixed(1)} von ${n*(n-1)/2}, Gleichstand Platz 1: ${(tie/N*100).toFixed(0)} %`);
}
for(const n of [21,24,25]) for(const refs of [1,2,3,4]){ const h={}; let N=40, nr; for(let k=0;k<N;k++){ const S=play({n,refs}), c={}; nr=S.rounds[0].nref; S.rounds.forEach(r=>r.matches.forEach(m=>m.refs.forEach(x=>c[x]=(c[x]||0)+1))); for(let x=1;x<=n;x++) h[c[x]||0]=(h[c[x]||0]||0)+1; }
  console.log(`${n} Teilnehmer, Schiris ${nr}: Einsätze je Person`,Object.entries(h).map(([k,v])=>`${k}x: ${(v/N).toFixed(1)}`).join(', ')); }
{ const S=play({n:24,rounds:1}), r=S.rounds[0], m=r.matches[0]; r.matches.forEach(q=>q.done=false); const x=m.refs[0]; S.status[x]='x'; L.assignRefs(S,S.rounds,r); assert(!m.refs.includes(x)&&m.refs.length===r.nref);
  m.refs=[]; m.man=true; L.assignRefs(S,S.rounds,r); assert.equal(m.refs.length,0); r.nref=1; L.assignRefs(S,S.rounds,r); assert.equal(r.matches[1].refs.length,1); }
const S=play({n:24}); S.rounds[2].matches[2].done=false; assert(!L.finished(S)); S.ended='full'; assert(L.finished(S)); assert(L.standings(S).every(q=>q.games===4));
// Ohne Schiri
assert(play({n:24,refs:-1}).rounds.every(r=>r.matches.every(m=>m.refs.length===0)));
// Feste Teams: bleiben gleich, Teamwertung nachgerechnet, Nachzügler ins kleinste Team
for(const n of [24,25]) for(const teams of [2,3,4,5]) for(let k=0;k<10;k++){ const S=play({n,teams,fixed:true,legs:2});
  S.rounds.forEach(r=>{ assert.deepEqual(r.teams,S.rounds[0].teams); assert.equal(r.matches.length,teams*(teams-1)/2); });
  const T=L.teamStandings(S), all=S.rounds.flatMap(r=>r.matches); assert.equal(T.reduce((a,q)=>a+q.p,0),2*all.length);
  T.forEach(q=>{ assert.equal(q.w+q.d+q.l,q.games); assert.equal(q.games,3*(teams-1)); assert.equal(q.p,2*q.w+q.d); assert.equal(q.gf,all.reduce((a,m)=>a+(m.a===q.no?m.ga:m.b===q.no?m.gb:0),0)); });
  S.cfg.n++; const s0=S.rounds[0].teams.map(t=>t.length), r=L.newRound(S,S.rounds), i=r.teams.findIndex(t=>t.includes(n+1)); assert.equal(s0[i],Math.min(...s0)); }
{ const S=L.FULL(); S.cfg.fixed=S.cfg.manual=true; S.assign={1:2,2:2,3:0,4:1}; S.status={4:'x'}; const t=L.manualTeams(S); assert(t[2].includes(1)&&t[2].includes(2)&&t[0].includes(3)&&!t.flat().includes(4)); assert.equal(t.flat().length,23); assert(Math.max(...t.map(u=>u.length))-Math.min(...t.map(u=>u.length))<=1); }
// Nur Punkte: Summe der erzielten Punkte, Gegentreffer ohne Einfluss, dann Siege
for(const fixed of [false,true]) for(let k=0;k<20;k++){ const S=play({n:24,score:'punkte',fixed}), T=fixed?L.teamStandings(S):L.standings(S), all=S.rounds.flatMap(r=>r.matches);
  T.forEach(q=>{ assert.equal(q.p,q.gf); if(!fixed) assert.equal(q.per.reduce((a,b)=>a+b,0),q.p); });
  if(fixed) assert.equal(T.reduce((a,q)=>a+q.p,0),all.reduce((a,m)=>a+m.ga+m.gb,0));
  for(let i=1;i<T.length;i++){ const a=T[i-1],b=T[i]; assert(a.p>b.p||a.p===b.p&&a.w>=b.w); assert.equal(a.rank===b.rank,a.p===b.p&&a.w===b.w); } }
for(let k=0;k<20;k++){ const S=play({n:24,win:3,draw:1}), T=L.standings(S), b=play({n:24,score:'punkte',bonus:5}); T.forEach(q=>assert.equal(q.p,q.per.reduce((x,y)=>x+y,0)));
  const all=S.rounds.flatMap(r=>r.matches), F=L.teamStandings(Object.assign(play({fixed:true,win:3,draw:1}))); F.forEach(q=>assert.equal(q.p,3*q.w+q.d)); L.standings(b).forEach(q=>assert.equal(q.p,q.gf+5*q.w)); }
console.log('Wertung nur Punkte, Siegpunkte, Extrapunkte: ok');
console.log('Ohne Schiri, feste Teams, eigene Einteilung: ok');
console.log('Spielfolge 3 Teams:',L.schedule(3,2).map(m=>'ABC'[m.a]+'ABC'[m.b]).join(' '),'| 4 Teams:',L.schedule(4,1).map(m=>'ABCD'[m.a]+'ABCD'[m.b]).join(' '));
// Mehrere Felder: jede Paarung einmal, kein Team doppelt im Durchgang, so wenige Durchgänge wie möglich, kein Schiri auf zwei Feldern
const check=(S,r)=>{ for(const z of new Set(r.matches.map(m=>m.z))){ const M=r.matches.filter(m=>m.z===z), on=M.flatMap(m=>[m.a,m.b]), refs=M.flatMap(m=>m.refs);
  assert.equal(new Set(on).size,on.length); assert(M.length<=S.cfg.courts); assert.deepEqual(M.map(m=>m.f),M.map((_,i)=>i+1));
  assert.equal(new Set(refs).size,refs.length); const pool=L.pausing(r,M[0]).flatMap(i=>r.teams[i]); refs.forEach(x=>assert(pool.includes(x)));
  assert.equal(refs.length,Math.min(pool.length,r.nref*M.length)); const k=M.map(m=>m.refs.length); assert(Math.max(...k)-Math.min(...k)<=1); } };
for(let teams=2;teams<=8;teams++) for(const courts of [1,2,3,4]) for(const legs of [1,2]) for(const refs of [-1,2,4]) for(let k=0;k<6;k++){
  const S=play({n:24+k,teams,courts,legs,refs,rounds:2});
  S.rounds.forEach(r=>{ assert.equal(new Set(r.matches.map(m=>m.z)).size,L.slotsPerRound(S.cfg),[teams,courts,legs]); check(S,r);
    const c={}; r.matches.forEach(m=>{const q=[m.a,m.b].sort().join(); c[q]=(c[q]||0)+1;}); assert.equal(Object.keys(c).length,teams*(teams-1)/2); assert(Object.values(c).every(v=>v===legs)); });
  // Felder mitten in der Runde ändern: Gespieltes bleibt, Rest wird neu verteilt
  const r=S.rounds[1], keep=r.matches[r.matches.length>>1], N=r.matches.length; r.matches.forEach(m=>{ if(m.z>0){ m.done=false; m.ga=m.gb=0; } }); const d0=r.matches.filter(m=>m.done), kz=L.mates(r,keep).slice();
  S.cfg.courts=1+(courts+k)%4; const mx=Math.max(courts,S.cfg.courts); L.replan(S,S.rounds,r,keep); assert.equal(r.matches.length,N); assert(d0.every(m=>r.matches.includes(m)&&m.z===0)); assert.deepEqual(L.mates(r,keep),kz);
  const zs=r.matches.map(m=>m.z); assert.deepEqual(zs,zs.slice().sort((a,b)=>a-b)); assert.equal(new Set(zs).size,Math.max(...zs)+1); const c0=S.cfg.courts; S.cfg.courts=mx; check(S,r); S.cfg.courts=c0; }
console.log('Mehrere Felder, auch Wechsel im laufenden Turnier: ok');
console.time('48 Teilnehmer, 8 Runden'); play({n:48,teams:6,rounds:8}); console.timeEnd('48 Teilnehmer, 8 Runden');
console.log('alles ok');

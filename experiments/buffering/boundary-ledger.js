// B004: node experiments/buffering/boundary-ledger.js
function boundaryExperiment(){
 const clock=()=>typeof performance!=="undefined"?performance.now():Date.now();
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 function trial(cfg,kind){
  const {N,T,P,L,gamma,extra,mode,seed,precision,recorders}=cfg, R=N/L, center=N/2, shared=P<N, rnd=rng(seed), round=precision===32?Math.fround:x=>x, wrap=x=>(x+N)%N;
  const arr=n=>precision===32?new Float32Array(n):new Float64Array(n);
  const initial=arr(P);for(let i=0;i<P;i++)initial[i]=round(.04*(rnd()-.5));
  const init=x=>initial[wrap(x)%P];
  const f=(l,c,r,p,x,kick)=>round(2*c-p+(.25-(x%16===5?.04:0))*(l-2*c+r)-gamma*c*c*c/(1+c*c)-.015*(c-p)+kick);
  const fixed=[[8,center],[16,center+10],[32,center+12],[Math.floor(T/2),center-7],[T,center],[8,center],[T,center-7]];
  if(mode==="medium")for(let j=0;j<48;j++)fixed.push([1+Math.floor(rnd()*T),Math.floor(rnd()*N)]);
  if(mode==="dense")for(let x=0;x<N;x++)fixed.push([T,x]);
  const events=new Map(), schedule=(t,x,a)=>{if(t<=now)throw Error("past source");if(!events.has(t))events.set(t,new Map());const m=events.get(t);m.set(wrap(x),(m.get(wrap(x))||0)+a)};
  let now=0, forward=0,replay=0,background=0,checks=0,reads=0,writes=0,lookups=0,hits=0,sourceReads=0,retained=0,peak=0,copy=0,recordOps=0,queryCount=0,queryMs=0,maxQueryMs=0,recordSlots=0,activePeak=0;
  const isC=kind==="C"||kind==="C-adaptive", isA=kind==="A"||kind==="A-stream";
  const first=Array(R).fill(Infinity), led=Array.from({length:R},()=>[]), cp=Array.from({length:R},()=>[]), live=Array(R).fill(null), cache=Array(R).fill(null);
  const base=[initial], rows=[], memo=new Map(), recorded=new Map(), due=new Map();
  let ac=null,ap=null;
  if(isA){ac=arr(N);for(let i=0;i<N;i++)ac[i]=init(i);ap=ac;if(kind==="A")rows.push(ac);}
  if(kind==="A-stream")for(const [t,x] of fixed) {if(!due.has(t))due.set(t,new Set());due.get(t).add(x);}
  const source=(t,x)=>{sourceReads++;return events.get(t)?.get(x)||0};
  const bv=(t,x)=>t<=0?init(x):base[t][wrap(x)%P];
  const current=(x,older=false)=>{x=wrap(x);const b=Math.floor(x/L),s=live[b];return s?(older?s.p:s.c)[x%L]:bv(now-(older?1:0),x)};
  const edge=(t,x)=>{reads++;x=wrap(x);const b=Math.floor(x/L);if(t<=0||t<first[b])return bv(t,x);const v=led[b][t-first[b]];if(!v)throw Error("missing boundary");return v[x%L===0?0:1]};
  const slice=(t,b)=>{const s=arr(L);for(let j=0;j<L;j++)s[j]=bv(t,b*L+j);return s};
  function track(){
   let values=0;
   if(kind==="A")values=rows.length*N;
   else if(kind==="A-stream")values=2*N+recorded.size;
   else if(kind==="B")values=memo.size;
   else values=(shared?base.length*P:P)+2*L*live.filter(Boolean).length+retained+2*L*cache.filter(Boolean).length;
   peak=Math.max(peak,values);activePeak=Math.max(activePeak,live.filter(Boolean).length);
  }
  function value(t,x){
   x=wrap(x);if(t<=0)return init(x);
   if(kind==="A")return rows[t][x];
   if(kind==="A-stream"){if(t===now)return ac[x];const key=t*N+x;if(!recorded.has(key))throw Error("unscheduled streaming read");return recorded.get(key);}
   if(kind==="B"){const key=t*N+x;lookups++;if(memo.has(key)){hits++;return memo.get(key);}const y=f(value(t-1,x-1),value(t-1,x),value(t-1,x+1),value(t-2,x),x,source(t,x));memo.set(key,y);forward++;return y;}
   const b=Math.floor(x/L);
   if(t<first[b])return bv(t,x);
   if(t===now)return live[b].c[x%L];
   let s=cache[b];if(s&&s.t>t)s=null;
   for(const q of cp[b]){checks++;if(q.t<=t&&(!s||q.t>s.t))s=q;}
   if(!s){const k=first[b]-1;s={t:k,c:slice(k,b),p:slice(k-1,b)};}
   while(s.t<t){
    const c=arr(L),k=s.t+1, left=edge(k-1,b*L-1),right=edge(k-1,(b+1)*L);
    for(let j=0;j<L;j++){c[j]=f(j?s.c[j-1]:left,s.c[j],j+1<L?s.c[j+1]:right,s.p[j],b*L+j,source(k,b*L+j));replay++;}
    s={t:k,c,p:s.c};
   }
   cache[b]=s;return s.c[x%L];
  }
  function read(t,x){const start=clock(),v=value(t,x),ms=clock()-start;queryCount++;queryMs+=ms;maxQueryMs=Math.max(maxQueryMs,ms);return v;}
  function advance(){
   const t=now+1;
   if(isA){const c=arr(N);for(let x=0;x<N;x++){c[x]=f(ac[wrap(x-1)],ac[x],ac[wrap(x+1)],ap[x],x,source(t,x));forward++;}ap=ac;ac=c;if(kind==="A")rows.push(c);else for(const x of due.get(t)||[]){recorded.set(t*N+x,c[x]);recordSlots++;}}
   if(isC){
    if(shared){const b=arr(P),c=base[now],p=base[Math.max(0,now-1)];for(let x=0;x<P;x++){b[x]=f(c[(x+P-1)%P],c[x],c[(x+1)%P],p[x],x,0);background++;}base.push(b);}
    const forced=new Set();for(const x of (events.get(t)||new Map()).keys()){forced.add(Math.floor(x/L));checks++;}
    const next=Array(R).fill(null);
    for(let b=0;b<R;b++){
     checks++;const x=b*L;
     let on=!!live[b]||!shared||forced.has(b);
     if(!on){checks+=2;on=!Object.is(current(x-1),bv(now,x-1))||!Object.is(current(x+L),bv(now,x+L));}
     if(!on)continue;
     const c=arr(L),p=live[b]?.c||slice(now,b),pp=live[b]?.p||slice(now-1,b);
     const left=current(x-1),right=current(x+L);reads+=2;
     for(let j=0;j<L;j++){c[j]=f(j?p[j-1]:left,p[j],j+1<L?p[j+1]:right,pp[j],x+j,source(t,x+j));forward++;}
     if(first[b]===Infinity)first[b]=t;
     next[b]={t,c,p};led[b].push([c[0],c[L-1]]);writes+=2;retained+=2;
     if(kind==="C-adaptive"){checks++;if(t%32===0&&t-first[b]>=16&&(!shared||!Object.is(c[0],bv(t,x))||!Object.is(c[L-1],bv(t,x+L-1)))){cp[b].push({t,c:c.slice(),p:p.slice()});copy+=2*L;retained+=2*L;}}
    }
    for(let b=0;b<R;b++)live[b]=next[b];
   }
   now=t;
  }
  const start=clock();
  schedule(8,center,1);schedule(2,center-32,2**-26);
  for(let j=0;j<extra;j++)schedule(3+j%8,Math.floor(rnd()*N),.125*(j%2?-1:1));
  const recs=Array.from({length:recorders},(_,j)=>({x:wrap(center+4+j*31),dose:0,trigger:0}));
  const transcript=[];
  for(let t=1;t<=T;t++){
   advance();
   for(const rec of recs){const v=read(t,rec.x);recordOps++;rec.dose+=v*v;if(!rec.trigger&&Math.abs(v)>.15){rec.trigger=t;schedule(t+1,rec.x+14,.125);}}
   if(t===32){const v=read(t,center+12);transcript.push(v);schedule(t+1,center-7,v>=0?.125:-.125);}
   track();
  }
  for(const rec of recs)transcript.push(rec.trigger,rec.dose);
  for(const [t,x] of fixed)transcript.push(read(t,x));
  const adaptiveX=center+(recs[0].dose>.1?3:-3);transcript.push(read(T,adaptiveX),read(8,center));track();
  const elapsedMs=clock()-start;
  return {kind,forward,replay,background,updates:forward+replay+background,checks,reads,writes,lookups,hits,sourceReads,copy,recordOps,recordSlots,queryCount,queryMs,maxQueryMs,elapsedMs,peakNumericValues:peak,activePeak,ledgerValues:isC?led.reduce((s,x)=>s+2*x.length,0):0,checkpointValues:copy,transcript,triggerTimes:recs.map(r=>r.trigger)};
 }
 const base={N:1024,T:128,P:16,L:16,gamma:.01,extra:0,mode:"sparse",seed:20261214,precision:64,recorders:1};
 const configs=[base,{...base,T:64},{...base,T:256},{...base,mode:"medium"},{...base,mode:"dense"},{...base,extra:8},{...base,extra:32},{...base,P:1024},{...base,N:256,P:16},{...base,gamma:0},{...base,gamma:.05},{...base,precision:32},{...base,L:32},{...base,recorders:8},{...base,seed:314159},{...base,seed:271828}];
 const cases=configs.map(cfg=>{
  const engines=["A","A-stream","B","C","C-adaptive"].map(k=>trial(cfg,k));
  for(const e of engines){if(e.transcript.length!==engines[0].transcript.length||e.transcript.some((v,i)=>!Number.isFinite(v)||!Object.is(v,engines[0].transcript[i])))throw Error("path mismatch "+JSON.stringify({cfg,kind:e.kind}));}
  return {cfg,engines:engines.map(({transcript,...e})=>({...e,transcript}))};
 });
 function interactions(){
  const N=257,T=128,center=128,wrap=x=>(x+N)%N;
  function wave(gamma,which){let p=new Float64Array(N),c=p.slice();const rows=[c];for(let t=1;t<=T;t++){const n=new Float64Array(N);for(let x=0;x<N;x++){const v=c[x];n[x]=2*v-p[x]+.25*(c[wrap(x-1)]-2*v+c[wrap(x+1)])-gamma*v*v*v/(1+v*v)+(t===8&&x===center&&(which&1)?1:0)+(t===2&&x===96&&(which&2)?.125:0);}p=c;c=n;rows.push(c);}return rows;}
  return [0,.001,.01,.05].map(gamma=>{const a=wave(gamma,1),b=wave(gamma,2),c=wave(gamma,3),d=wave(gamma,0);let first=null,max=0;const byTime=[];for(let t=1;t<=T;t++){let m=0,overlap=0;for(let x=0;x<N;x++){m=Math.max(m,Math.abs(c[t][x]-a[t][x]-b[t][x]+d[t][x]));const dist=y=>Math.min(wrap(x-y),wrap(y-x));if(t>=8&&dist(center)<=t-8&&dist(96)<=t-2)overlap++;}if(m>1e-12&&first===null)first=t;max=Math.max(max,m);byTime.push({t,maxMixed:m,overlap});}return {gamma,firstAbove1e12:first,maxMixed:max,byTime};});
 }
 return {contract:"bitwise same stipulated floating-point recurrence and complete tested transcript; C generates all boundary ledgers itself; A-stream has a stronger predetermined query schedule; timings single run, peak numeric values omit object overhead, source maps, common initial inputs, common records and transient arrays; no RSS in this runtime",cases,interactions:interactions()};
}
console.log(JSON.stringify(boundaryExperiment(),null,2));

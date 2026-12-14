// B003. Run: node experiments/buffering/causal-debt.js
// No dependencies. Timing is illustrative; operation counts are deterministic.
function experiment(){
 const N=257,center=128,lambda=.25,tol=1e-10;
 const wrap=x=>(x+N)%N,dist=x=>Math.min(wrap(x),N-wrap(x));
 const step=(l,c,r,p)=>2*c-p+lambda*(l-2*c+r);
 function trial(T,mode,seed,remote=true,intervene=true){
  let z=seed>>>0;const rand=()=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return z/4294967296};
  const amplitude=rand()<.5?1:-1,randomQueries=Array.from({length:64},()=>[1+Math.floor(rand()*T),Math.floor(rand()*N)]);
  const engines=["A","B","C"].map(kind=>{
   let time=0,prevSum=0,sum=0,updates=0,lookups=0,terms=0,ticks=0,hits=0,peak=0,queryMs=0,maxQueryMs=0,queryCount=0,maxEnergyDrift=0,lastEnergy=null,kernelSize=1,sourceReads=0;
   const events=[],source=new Map(),rows=[new Float64Array(N)],memo=new Map(),K=[Float64Array.of(1)];
   const payload=()=>kind==="A"?8*N*rows.length+40*events.length:kind==="B"?16*memo.size+48*events.length:8*kernelSize+24*events.length+16;
   const track=()=>{peak=Math.max(peak,payload())};
   const schedule=(t,x,a)=>{if(t<=time)throw Error("past action");events.push([t,x,a]);if(kind!=="C"){const k=t*N+x;source.set(k,(source.get(k)||0)+a);}track()};
   const value=(t,x)=>{
    if(t<=0)return 0;
    if(kind==="A")return rows[t][x];
    if(kind==="B"){
     const key=t*N+x;lookups++;if(memo.has(key)){hits++;return memo.get(key)}
     sourceReads++;const v=step(value(t-1,wrap(x-1)),value(t-1,x),value(t-1,wrap(x+1)),value(t-2,x))+(source.get(key)||0);
     memo.set(key,v);updates++;return v;
    }
    let out=0;for(const [s,i,a] of events){terms++;if(s>t)continue;const age=t-s,d=dist(x-i);if(d>age)continue;
     while(K.length<=age){const k=K.length,old=K[k-1],older=K[k-2]||[],row=new Float64Array(Math.min(k,(N-1)/2)+1);
      for(let j=0;j<row.length;j++){row[j]=step(old[dist(j-1)]||0,old[j]||0,old[dist(j+1)]||0,older[j]||0);updates++;}K.push(row);kernelSize+=row.length;}
     out+=a*K[age][d];
    }return out;
   };
   function energy(a,b){let e=0;for(let i=0;i<N;i++){const j=wrap(i+1);e+=.5*(a[i]-b[i])**2+.5*lambda*(a[j]-a[i])*(b[j]-b[i]);}return e}
   const advance=t=>{while(time<t){time++;ticks++;
    if(kind==="A"){const old=rows[time-1],older=rows[time-2]||rows[0],next=new Float64Array(N);
     for(let i=0;i<N;i++){sourceReads++;next[i]=step(old[wrap(i-1)],old[i],old[wrap(i+1)],older[i])+(source.get(time*N+i)||0);updates++;}
     rows.push(next);
    }else if(kind==="C"){let f=0;for(const [s,i,a] of events){terms++;if(s===time)f+=a;}const next=2*sum-prevSum+f;prevSum=sum;sum=next;}track();
   }};
   const query=(t,x)=>{if(t>time)throw Error("future query");const start=Date.now(),v=value(t,x),dt=Date.now()-start;queryMs+=dt;maxQueryMs=Math.max(maxQueryMs,dt);queryCount++;track();return v};
   const coarse=()=>kind==="C"?sum:null;
   const validate=()=>{if(kind!=="A")return null;for(let t=1;t<=time;t++){const e=energy(rows[t],rows[t-1]);if(lastEnergy!==null&&!events.some(a=>a[0]===t))maxEnergyDrift=Math.max(maxEnergyDrift,Math.abs(e-lastEnergy));lastEnergy=e;}return maxEnergyDrift};
   const metrics=()=>({updates,lookups,hits,terms,sourceReads,ticks,queryCount,queryMs,maxQueryMs,peakPayloadBytes:peak,retainedPayloadBytes:payload()});
   return {kind,schedule,advance,query,coarse,metrics,validate};
  });
  const results=engines.map(e=>{
   const start=Date.now(),records=[],checks=[];
   const read=(t,x)=>{const v=e.query(t,x);records.push(v);return v};
   if(remote)e.schedule(2,96,2**-26);e.schedule(8,center,amplitude);
   e.advance(16);checks.push(read(16,center+10));
   e.advance(32);const sound=read(32,center+12);
   e.advance(64);const sign=sound>=0?1:-1;
   if(intervene)e.schedule(65,center-7,sign*.125);
   e.advance(T);
   for(const [t,x] of [[8,center],[T,center],[32,center+12],[48,center-12],[64,center+20],[T,center-7]])read(t,x);
   const first=records.length-1;read(T,center-7);if(records[first]!==records[first+1])throw Error("record changed");
   let dose=0;for(let t=16;t<=48;t+=4)dose+=read(t,center+4)**2;records.push(dose);
   read(T,center+(dose>.1?3:-3));
   if(mode==="medium")for(const [t,x] of randomQueries)read(t,x);
   if(mode==="dense")for(let i=0;i<N;i++)read(T,i);
   let coarseError=null;if(mode==="dense"){let actual=0;for(let i=0;i<N;i++)actual+=records[records.length-N+i];if(e.coarse()!==null)coarseError=Math.abs(actual-e.coarse());}
   if(checks[0]!==0)throw Error("early propagation");
   const elapsedMs=Date.now()-start;return {kind:e.kind,records,coarseError,elapsedMs,...e.metrics(),energyDrift:e.validate()};
  });
  let errorB=0,errorC=0;for(let i=0;i<results[0].records.length;i++){errorB=Math.max(errorB,Math.abs(results[0].records[i]-results[1].records[i]));errorC=Math.max(errorC,Math.abs(results[0].records[i]-results[2].records[i]));}
  if(errorB!==0||errorC>tol||results[0].energyDrift>tol||(results[2].coarseError??0)>tol)throw Error("equivalence/energy failure");
  const H=T-(remote?2:8),expectedKernel=Array.from({length:H},(_,i)=>Math.min(i+1,(N-1)/2)+1).reduce((a,b)=>a+b,0);
  if(results[2].updates!==expectedKernel||results[0].updates!==N*T||(mode==="dense"&&results[1].updates!==N*T))throw Error("count failure");
  return {T,mode,seed,remote,intervene,errorB,errorC,engines:results};
 }
 const rows=[];
 for(const T of [128,256,512])for(const mode of ["sparse","medium","dense"])rows.push(trial(T,mode,20261214));
 for(const seed of [1,123456,987654,4294967295,20261215,314159,271828,123456789])rows.push(trial(128,"sparse",seed));
 const control=trial(128,"sparse",20261214,false,false),perturbed=trial(128,"sparse",20261214,true,false),intervention=trial(128,"sparse",20261214,true,true);
 const differences=(a,b)=>Math.max(...a.engines[0].records.map((x,i)=>Math.abs(x-b.engines[0].records[i])));
 const summary=rows.map(({engines,...row})=>({...row,engines:engines.map(({records,...e})=>({...e,recordCount:records.length,recordChecksum:records.reduce((s,v,i)=>s+(i+1)*v,0)}))}));
 // Nonlinear extension: same tree/remote source; quantify failure of linear superposition.
 function nonlinear(gamma,which){
  let p=new Float64Array(N),c=p.slice();
  for(let t=1;t<=128;t++){const r=new Float64Array(N);for(let x=0;x<N;x++){const v=c[x];r[x]=step(c[wrap(x-1)],v,c[wrap(x+1)],p[x])-gamma*v*v*v/(1+v*v)+(t===8&&x===center&&which!==2?1:0)+(t===2&&x===96&&which!==1?.125:0);}p=c;c=r;}return c;
 }
 const nonlinearRows=[0,.001,.01,.05].map(gamma=>{const both=nonlinear(gamma,0),a=nonlinear(gamma,1),b=nonlinear(gamma,2);return {gamma,maxSuperpositionError:Math.max(...both.map((x,i)=>Math.abs(x-a[i]-b[i])))}});
 if(nonlinearRows[0].maxSuperpositionError>tol||nonlinearRows[3].maxSuperpositionError<1e-6)throw Error("nonlinear control");
 // Exact enumeration of a stored environmental bit and later readout.
 const trueJoint=[.5,0,0,.5],independentJoint=[.25,.25,.25,.25];
 // Expected union fraction of q iid uniform final-time site queries, ring radius one.
 const expectedUnion=[128,256,512].flatMap(T=>[1,2,4,8,16,64].map(q=>({T,q,fraction:Array.from({length:T},(_,r)=>1-(1-Math.min(N,2*r+1)/N)**q).reduce((a,b)=>a+b,0)/T})));
 return {config:{N,lambda,tol,tree:[8,center],remote:[2,96,2**-26],intervention:[65,center-7,.125],timing:"Date.now ms, single run, energy validation excluded; peak logical payload lower bounds excluding engine/container overhead, common records, RNG schedule and stack; passive records as virtual reads; no active recorder costs"},rows,summary,controls:{noRemote:control,remote:perturbed,intervention,remoteMaxDifference:differences(control,perturbed),interventionMaxDifference:differences(perturbed,intervention)},nonlinearRows,expectedUnion,statisticalCounterexample:{trueJoint,independentJoint,totalVariation:.5,conditionalError:.5}};
}
console.log(JSON.stringify(experiment(), null, 2));

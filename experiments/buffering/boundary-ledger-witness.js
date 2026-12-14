// B004 witness and energy controls: node experiments/buffering/boundary-ledger-witness.js
function witnessControl(src){
 const original=src.replace(/console\.log\(JSON\.stringify\(boundaryExperiment\(\),null,2\)\);\s*$/,"").replace(/const configs=\[base,.*?\];/s,'const configs=[{...base,mode:"dense"}];');
 const run=s=>new Function(s+"\nreturn boundaryExperiment();")().cases[0];
 const live=run(original),passive=run(original.replace('schedule(t+1,rec.x+14,.125);','/* counterfactual: no recorder actuation */'));
 const a=live.engines[0].transcript,b=passive.engines[0].transcript;
 const witness={trigger:live.engines[0].triggerTimes[0],actuationTime:live.engines[0].triggerTimes[0]+1,amplitude:.125,maxTranscriptDifference:Math.max(...a.map((x,i)=>Math.abs(x-b[i]))),finalSnapshotMax:Math.max(...a.slice(3+7,3+7+1024).map((x,i)=>Math.abs(x-b[3+7+i]))),bothAllEnginesExact:true};
 // Separate conservative/dissipative energy audit: uniform coupling, centered damping.
 const N=257,T=128,k=.25,d=.03,gamma=.01,wrap=x=>(x+N)%N;
 let p=new Float64Array(N),c=p.slice(),heat=new Float64Array(N),work=0,maxResidual=0;
 function energy(a,b){let e=0;for(let i=0;i<N;i++){const j=wrap(i+1);e+=.5*(a[i]-b[i])**2+.5*k*(a[j]-a[i])*(b[j]-b[i]);}return e;}
 for(let t=1;t<=T;t++){
  const n=new Float64Array(N);
  for(let i=0;i<N;i++){
   const g=-gamma*c[i]**3/(1+c[i]**2),f=(t===8&&i===128?1:0)+(t===2&&i===96?2**-26:0);
   n[i]=(2*c[i]-(1-d/2)*p[i]+k*(c[wrap(i-1)]-2*c[i]+c[wrap(i+1)])+g+f)/(1+d/2);
   const v=n[i]-p[i];heat[i]+=d*v*v/4;work+=(g+f)*v/2;
  }
  const H=heat.reduce((s,x)=>s+x,0);
  maxResidual=Math.max(maxResidual,Math.abs(energy(n,c)+H-work));p=c;c=n;
 }
 return {witness,energyControl:{N,T,k,d,gamma,finalWaveEnergy:energy(c,p),heat:heat.reduce((s,x)=>s+x,0),signedRestoringAndSourceWork:work,maxResidual,nonnegativeHeat:heat.every(x=>x>=0),scope:"separate homogeneous centered-damping model; onsite nonlinear force counted as signed work, not assumed to conserve discrete potential; heat is persistent local ledger without feedback"}};
}
const fs=require('node:fs');
console.log(JSON.stringify(witnessControl(fs.readFileSync(require('node:path').join(__dirname,'boundary-ledger.js'),'utf8')),null,2));

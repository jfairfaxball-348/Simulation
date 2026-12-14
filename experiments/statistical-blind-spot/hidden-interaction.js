// SBS002: node experiments/statistical-blind-spot/hidden-interaction.js
function study(){
 const seed=20261214,d=20,k=5,M=1<<d, reps=32, budgets=[1024,4096,16384], rhos=[.1,.2];
 function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
 function parity(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>>(x&15))&1}
 function weight(x){let c=0;while(x){x&=x-1;c++}return c}
 const masks=[];for(let i=1;i<M;i++)if(weight(i)===k)masks.push(i);
 function sign(x){return x<0?-1:1}
 function ch(x,m){return parity(x&m)?-1:1}
 function env(r,mask,sgn,rho,kind){
  const counts=new Map();let exact=0,calls=0;
  return {draw(x){calls++;let refine=kind==="A"||kind==="D";if(kind==="C"){let c=(counts.get(x)||0)+1;counts.set(x,c);refine=c>16}if(refine)exact++;
    const u=r(),p=.5+(refine?rho*sgn*ch(x,mask)/2:0);
    if(kind==="A"){const margin=(u-.5)+(p-.5);return margin>=0?1:-1}
    return u>=1-p?1:-1;
  },stats(){return {calls,exact,tracked:counts.size}}}
 }
 function passive(e,r,n){
  let h=new Int32Array(M);for(let i=0;i<n;i++){const x=Math.floor(r()*M);h[x]+=e.draw(x)}
  for(let len=1;len<M;len*=2)for(let i=0;i<M;i+=len*2)for(let j=i;j<i+len;j++){let a=h[j],b=h[j+len];h[j]=a+b;h[j+len]=a-b}
  let best=0,s=-1;for(const m of masks){if(Math.abs(h[m])>s){s=Math.abs(h[m]);best=m}}
  return {mask:best,sgn:sign(h[best]),work:d*M/2+masks.length};
 }
 function active(e,r,n){
  const anchor=Math.floor(r()*M), sums=new Int32Array(d+1), counts=new Int32Array(d+1);
  for(let i=0;i<n;i++){const j=i%(d+1),x=j===0?anchor:anchor^(1<<(j-1));sums[j]+=e.draw(x);counts[j]++}
  const s=sign(sums[0]),rank=Array.from({length:d},(_,i)=>i).sort((a,b)=>s*(sums[a+1]/counts[a+1]-sums[b+1]/counts[b+1])||a-b);
  let m=0;for(let i=0;i<k;i++)m|=1<<rank[i];return {mask:m,sgn:s*ch(anchor,m),anchor,work:n+d*d}
 }
 const valN=1024,critical=539;function validate(e,r,fit,anchorMode=false){let hits=0;for(let i=0;i<valN;i++){const x=anchorMode?fit.anchor^(i%2?1<<((i>>1)%d):0):Math.floor(r()*M);hits+=e.draw(x)===fit.sgn*ch(x,fit.mask)}return hits}
 const rows=[];
 for(const rho of rhos)for(const n of budgets)for(const [kind,method] of [["A","passive"],["A","active"],["B","active"],["C","active"],["D","active"]]){
  const t=Date.now();let recovered=0,correct=0,reject=0,anchorReject=0,trainExact=0,testExact=0,anchorExact=0,totalHits=0,work=0,tracked=0;
  for(let rep=0;rep<reps;rep++){
   const z=seed+rep*7091+n*13+Math.round(rho*1000)*97, r=rng(z), mask=masks[Math.floor(r()*masks.length)],sgn=r()<.5?-1:1,e=env(rng(z+123),mask,sgn,rho,kind);
   const fit=(method==="active"?active:passive)(e,rng(z+321),n);
   const before=e.stats();trainExact+=before.exact;work+=fit.work;recovered+=fit.mask===mask;correct+=fit.mask===mask&&fit.sgn===sgn;
   const hits=validate(e,rng(z+777),fit);totalHits+=hits;reject+=hits>=critical;const after=e.stats();testExact+=after.exact-before.exact;
   if(method==="active"){anchorReject+=validate(e,rng(z+888),fit,true)>=critical;anchorExact+=e.stats().exact-after.exact}
   tracked+=e.stats().tracked;
  }
  rows.push({rho,n,kind,method,reps,recovered,correct,reject,anchorReject:method==="active"?anchorReject:null,trainExact,testExact,anchorExact,totalHits,work,tracked,ms:Date.now()-t});
 }
 // Independent null replay for the held-out threshold, active training can overfit but held-out size is exact.
 let nullReject=0;const nullReps=512;
 for(let i=0;i<nullReps;i++){const z=seed+9999+i*1301,e=env(rng(z),masks[i%masks.length],1,.2,"B"),fit=active(e,rng(z+1),1024);nullReject+=validate(e,rng(z+2),fit)>=critical}
 // A/D are coupled with identical seeds and differ only in equivalent threshold evaluation.
 let mismatch=0;for(let i=0;i<rows.length;i++)if(rows[i].kind==="A"&&rows[i].method==="active"){let a=rows[i],b=rows[i+3];for(const p of ["recovered","correct","reject","anchorReject","totalHits"])if(a[p]!==b[p])mismatch++}
 if(mismatch)throw Error("A/D coupling mismatch");
 return {seed,d,k,candidates:masks.length,reps,budgets,rhos,valN,critical,nullReps,nullReject,mismatch,rows,notes:"A threshold reference (not actual dynamics); D exact direct kernel; B zero interaction; C refines after 16 visits to exact same configuration. Candidate k and positive magnitude not needed by estimator except k. Active holdout is uniform first, then anchor; C state persists. Common seeded random numbers for paired engines; replicate frequencies uncertain; work is proxy (FWHT butterflies + scan vs n+d^2), not comparable CPU instructions. ms includes simulation and fitting. No physical cost calibration."}
}
console.log(JSON.stringify(study(),null,2));

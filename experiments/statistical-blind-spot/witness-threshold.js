// SBS003: node experiments/statistical-blind-spot/witness-threshold.js
function witnessStudy(){
const seed=20261216,N=100000,b=.08,offsets=[-.16,-.12,-.08,-.04,0,.04,.08,.12,.16],noiseRates=[0,.001,.01];
function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),s|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
const R=rng(seed),rows=[];
for(const e of offsets)for(const noise of noiseRates){
let illegalWrong=0,illegalExact=0,illegalLate=0,pathMismatch=0,wRate=0,lateWRate=0,expectedWrong=0,expectedExact=0,expectedLate=0,expectedW=0,expectedLateW=0,changedActive=0;
for(let i=0;i<N;i++){
const p0=R()<.5?.4:.6,h=R()<.5?-1:1,p=p0+h*b,q=p0-h*b,r=p0+e,u=R(),y=u>=1-q,actual=u>=1-p,W=u>=1-r;
// Observational contract: direction sign(p-r) supplied by calibrated comparator after Y,W recorded.
const illegal=(Y,w)=>p>r?!Y&&w:p<r?Y&&!w:Y!==w;
const err=R()<noise,lateU=y?1-p+p*R():(1-p)*R(),lateW=lateU>=1-r;
illegalWrong+=illegal(y,err?!W:W);illegalExact+=illegal(actual,err?!W:W);illegalLate+=illegal(y,err?!lateW:lateW);
pathMismatch+=y!==actual;wRate+=W;lateWRate+=lateW;changedActive+=lateW!==W;
// exact probability of illegal event with shared latent and bit-flip noise
function bad(z){let f=p>r?Math.max(0,r-z):p<r?Math.max(0,z-r):Math.abs(z-r);let g=p>r?1-Math.max(r,z):p<r?Math.min(r,z):1-Math.abs(z-r);return (1-noise)*f+noise*g;}
expectedWrong+=bad(q);expectedExact+=bad(p);
const j11=Math.min(p,r),j01=Math.max(0,r-p),lW=q*j11/p+(1-q)*j01/(1-p);
expectedW+=r;expectedLateW+=lW;
expectedLate+=noise*(p>r?1-q:p<r?q:1); // flipped W can only create forbidden if Y on the forbidden side; correct only if W certain given that Y
}
rows.push({offset:e,noise,N,wrongIllegal:illegalWrong/N,exactIllegal:illegalExact/N,lateIllegal:illegalLate/N,pathMismatch:pathMismatch/N,wRate:wRate/N,lateWRate:lateWRate/N,activeChangedIfLateReplaced:changedActive/N,expectedWrong:expectedWrong/N,expectedExact:expectedExact/N,expectedW:expectedW/N,expectedLateW:expectedLateW/N,expectedLateIllegal:expectedLate/N});
}
return {seed,N,b,offsets,noiseRates,rows,notes:"Reference p=p0+h*b, wrong alias q=p0-h*b, p0=.4/.6, h equiprobable. Shared U uniform, W threshold r=p0+offset, Y threshold q or p. Calibrated comparator tells sign(p-r), permitting physical forbidden-event test; noise flips W with stipulated probability. Late witness generated from exact reference U|Y but does not preserve already committed W; activeChangedIfLateReplaced compares independent late reconstruction against original committed record and is not minimal repair cost. At p=r floating equality handled by direct comparisons. Conditional replay can generate legal paths but not correct Y marginal."};
}
console.log(JSON.stringify(witnessStudy(),null,2));

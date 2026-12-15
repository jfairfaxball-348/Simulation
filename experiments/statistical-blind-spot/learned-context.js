// SBS003: node experiments/statistical-blind-spot/learned-context.js
function study(){
const seed=20261215,n=12,wbits=6,L=1<<n,wm=63<<6,reps=64,trainSizes=[2048,8192],probeBudgets=[0,64,256,1024],auditN=512,a=.10,b=.08;
function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),s|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
const par=new Uint8Array(L);for(let x=1;x<L;x++)par[x]=par[x>>1]^(x&1);
const sign=(x,m)=>1-2*par[x&m], pop=x=>{let v=0;while(x){x&=x-1;v++}return v},pairs=Array.from({length:64},(_,i)=>i).filter(x=>pop(x)===2),mixed=pairs.flatMap(x=>pairs.map(w=>x|(w<<6)));
const kl=(p,q)=>p*Math.log(p/q)+(1-p)*Math.log((1-p)/(1-q));
function fwht(v){for(let h=1;h<L;h*=2)for(let j=0;j<L;j+=2*h)for(let i=j;i<j+h;i++){let x=v[i],y=v[i+h];v[i]=x+y;v[i+h]=x-y}}
const even=[],odd=[];for(let x=0;x<L;x++)(par[x&wm]?odd:even).push(x);
let rows=[];
for(const N of trainSizes){
const summaries=Object.fromEntries(probeBudgets.map(m=>[m,{m,correctBase:0,correctAliasClass:0,correctSelected:0,confident:0,wrongConfident:0,avgProbes:0,refinedAudit:0,klEven:0,klOdd:0,illegalCoarse:0,illegalDeferred:0,illegalPrecommitted:0,illegalAdaptive:0,illegalExact:0,detectedCoarse:0,detectedAdaptive:0,detectedExact:0,meanMarginMismatch:0}]));
for(let rep=0;rep<reps;rep++){
const R=rng(seed+N*31+rep*10007),pick=v=>v[Math.floor(R()*v.length)];
const S=pick(pairs),T=pick(mixed),hidden=R()<.5?0:wm,M=T^hidden,sa=R()<.5?-1:1,sb=R()<.5?-1:1;
const P=x=>.5+a*sa*sign(x,S)+b*sb*sign(x,M);
const counts=new Int32Array(L);
for(let j=0;j<N;j++){let x=pick(even);counts[x]+=R()<P(x)?1:-1;}
fwht(counts);function fit(cands){let m=0,v=-1;for(const x of cands)if(Math.abs(counts[x])>v){m=x;v=Math.abs(counts[x])}return [m,counts[m]>=0?1:-1];}
const [s,aa]=fit(pairs),[t,bb]=fit(mixed);
const q=(x,flip)=>.5+a*aa*sign(x,s)+b*bb*sign(x,t^flip);
for(const x of even)if(Math.abs(q(x,0)-q(x,wm))>1e-12)throw Error("alias calibration mismatch");
for(const budget of probeBudgets){
const z=summaries[budget];z.correctBase+=s===S&&aa===sa;z.correctAliasClass+=t===T&&bb===sb;
let ll=0,j=0;while(j<budget&&Math.abs(ll)<Math.log(99)){const x=pick(odd),p0=q(x,0),p1=q(x,wm),y=R()<P(x);ll+=y?Math.log(p0/p1):Math.log((1-p0)/(1-p1));j++;}
const selected=ll<0?wm:0,conf=Math.abs(ll)>=Math.log(99),correct=s===S&&aa===sa&&t===T&&bb===sb&&selected===hidden;
z.correctSelected+=correct;z.confident+=conf;z.wrongConfident+=conf&&!correct;z.avgProbes+=j;
let ke=0,ko=0;for(let x=0;x<L;x++){const d=kl(P(x),q(x,selected));if(par[x&wm])ko+=d;else ke+=d;}
z.klEven+=ke/even.length;z.klOdd+=ko/odd.length;
let c=0,ad=0,ex=0;
for(let i=0;i<auditN;i++){
const x=pick(odd),p=P(x),f=q(x,selected),u=R(),actual=u>=1-p,coarse=u>=1-f,adaptive=conf?coarse:actual;
const W=u>=.5,legal=(y,w)=>!(p>.5&&!y&&w)&&!(p<.5&&y&&!w)&&!(p===.5&&y!==w);
const fail=!legal(coarse,W),failAd=!legal(adaptive,W),failEx=!legal(actual,W);c+=fail;ad+=failAd;ex+=failEx;
z.illegalCoarse+=fail;z.illegalAdaptive+=failAd;z.illegalExact+=failEx;z.meanMarginMismatch+=actual!==coarse;z.refinedAudit+=!conf;
// Late witness: given coarse committed Y, sample U from reference conditional, then disclose sign(U).
const v=R(),lateU=coarse?1-p+p*v:(1-p)*v;z.illegalDeferred+=!legal(coarse,lateU>=.5);
// W-first engine samples from fitted conditional interval using precommitted W; same conditional U draw for comparison.
const fixedU=W?.5+.5*R():.5*R(),yFixed=fixedU>=1-f;z.illegalPrecommitted+=!legal(yFixed,W);
}
z.detectedCoarse+=c>0;z.detectedAdaptive+=ad>0;z.detectedExact+=ex>0;
}
}
for(const z of Object.values(summaries)){for(const key of ["klEven","klOdd","avgProbes"])z[key]/=reps;for(const key of ["illegalCoarse","illegalDeferred","illegalPrecommitted","illegalAdaptive","illegalExact","meanMarginMismatch","refinedAudit"])z[key]/=reps*auditN;rows.push({N,...z});}
}
return {seed,n,wbits,reps,trainSizes,probeBudgets,auditN,a,b,candidateBase:pairs.length,candidateAlias:mixed.length,rows,notes:"Calibration on even parity context subspace. True mixed support either low weight or its high-weight alias. Learner knows family/amplitudes, not support/sign/alias. Fits Walsh scores on finite training outcomes; odd-context paid reference probes update two-model likelihood, with confidence threshold log99. Confidence is conditional on fitted class being correct, not global. Audit uses independently drawn odd contexts and precommitted one-bit launch witness W and later independent calibrated direction of true threshold. Illegal means impossible Y,W combination under stipulated reference. Late witness conditional replay preserves legality but not Y marginal. Refined audit fraction is conditional fallback only; training and probes also cost reference calls. No real mechanics or actual speedup claim."};
}
console.log(JSON.stringify(study(),null,2));

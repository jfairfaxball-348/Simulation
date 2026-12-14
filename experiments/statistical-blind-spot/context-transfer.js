// SBS002: node experiments/statistical-blind-spot/context-transfer.js
function study(){
 const seed=20261215,d=20,k=5,trainN=4096,pairs=1024,reps=64,rhos=[.1,.2],widths=[4,8,12];
 function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
 function parity(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>>(x&15))&1}
 function pop(x){let n=0;while(x){x&=x-1;n++}return n}
 function tail(n,k){const j=n>>1,w=new Float64Array(n+1);w[j]=1;for(let i=j;i<n;i++)w[i+1]=w[i]*(n-i)/(i+1);for(let i=j;i>0;i--)w[i-1]=w[i]*i/(n-i+1);let s=0,t=0;for(let i=0;i<=n;i++){s+=w[i];if(i>=k)t+=w[i]}return t/s}
 const rows=[];
 for(const rho of rhos)for(const bits of widths)for(const kind of ["A","B","C-full","C-canonical","D"]){
  let rejects=0,reverse=0,oldHits=0,newHits=0,newExact=0,oldExact=0,firstGap=0,lastGap=0,tracked=0;const gaps=[];const started=Date.now();
  for(let rep=0;rep<reps;rep++){
   const z=seed+rep*7091+Math.round(rho*1000)*97+bits*103, setup=rng(z),noise=rng(z+1),design=rng(z+2);let mask=0;while(pop(mask)<k)mask|=1<<Math.floor(setup()*d);const s=setup()<.5?-1:1,anchor=Math.floor(setup()*(1<<d)),xs=[anchor,...Array.from({length:d},(_,i)=>anchor^(1<<i))],visits=new Map();let exact=0;
   function draw(x,w){let refine=kind==="A"||kind==="D";if(kind.startsWith("C")){const key=kind==="C-full"?x+w*(1<<d):x,c=(visits.get(key)||0)+1;visits.set(key,c);refine=c>16}exact+=refine;const u=noise(),p=.5+(refine?rho*s*(parity(x&mask)?-1:1)/2:0);return kind==="A"?(u-.5)+(p-.5)>=0?1:-1:u>=1-p?1:-1}
   // Observer never sees mask, sign, exact counter or engine kind. Learn a sign for each familiar x.
   const sums=new Int32Array(xs.length);for(let i=0;i<trainN;i++){const j=i%xs.length;sums[j]+=draw(xs[j],0)}
   const predicted=Array.from(sums,v=>v>=0?1:-1);let plus=0,minus=0,localGap=0;
   for(let i=0;i<pairs;i++){
    const j=Math.floor(design()*xs.length),x=xs[j],w=1+Math.floor(design()*((1<<bits)-1)),firstOld=design()<.5;let a,b;
    function old(){const prev=exact,y=draw(x,0);oldExact+=exact-prev;return y===predicted[j]}
    function novel(){const prev=exact,y=draw(x,w);newExact+=exact-prev;return y===predicted[j]}
    if(firstOld){a=old();b=novel()}else{b=novel();a=old()}
    oldHits+=a;newHits+=b;plus+=a&&!b;minus+=!a&&b;const gap=Number(a)-Number(b);localGap+=gap;if(i<pairs/4)firstGap+=gap;if(i>=pairs*3/4)lastGap+=gap;
   }
   rejects+=tail(plus+minus,plus)<=.05;reverse+=tail(plus+minus,minus)<=.05;gaps.push(localGap/pairs);tracked+=visits.size;
  }
  const total=pairs*reps,mean=(oldHits-newHits)/total,sd=Math.sqrt(gaps.reduce((a,b)=>a+(b-mean)**2,0)/(reps-1));
  rows.push({rho,bits,kind,reps,oldRate:oldHits/total,novelRate:newHits/total,gap:mean,gapSE:sd/Math.sqrt(reps),rejects,reverse,oldExact,newExact,firstQuarterGap:firstGap/(total/4),lastQuarterGap:lastGap/(total/4),tracked,ms:Date.now()-started});
 }
 for(let i=0;i<rows.length;i+=5){const a=rows[i],b=rows[i+4];for(const k of ["oldRate","novelRate","gap","rejects","reverse"])if(a[k]!==b[k])throw Error("A/D mismatch")}
 return {seed,d,k,trainN,pairs,reps,rhos,widths,rows,notes:"W has no influence in reference; same X, randomized order, independently sampled outcomes. Conditional binomial discordant-pair test (one-sided old>new). Correct size under A/B/D regardless of learned sign, by exchangeability conditional on training and X/W schedule. C-canonical ignores W in refinement key. Repeat visits persist. Seeded simulated replicates, no physical calibration; rate and SE across replicate gaps. Multiple configs are exploratory; no global correction."}
}
console.log(JSON.stringify(study(),null,2));

// SBS001: node experiments/statistical-blind-spot/coin-threshold.js
function study(){
 const beta=1e-8,kappa=.0154,n=1024,reps=512,seed=20261214;
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 const clip=x=>Math.min(1,Math.max(0,x)), prob=(m,s,h,sigma,b)=>clip(.5+(m+kappa*s+b*h)/(2*sigma));
 const sigmas=[1,1e-2,1e-4,1e-6,1e-7,2e-8];
 // Stable binomial distribution by starting at mode and normalising.
 function tail(n,p,k){if(p===0)return k<=0?1:0;if(p===1)return k<=n?1:0;const j=Math.floor((n+1)*p),w=new Float64Array(n+1);w[j]=1;for(let i=j;i<n;i++)w[i+1]=w[i]*(n-i)/(i+1)*p/(1-p);for(let i=j;i>0;i--)w[i-1]=w[i]*i/(n-i+1)*(1-p)/p;let a=0,b=0;for(let i=0;i<=n;i++){a+=w[i];if(i>=k)b+=w[i];}return b/a;}
 let critical=0;while(tail(n,.5,critical)>.05)critical++;
 const configs=sigmas.map(sigma=>{const delta=beta/(2*sigma),p=.5+delta,analyticPower=tail(n,p,critical),rows=[];
  for(const kind of ["A-rotor","B-omit","C-adaptive","D-exact-kernel"]){
   const r=rng(seed+Math.imul(sigmas.indexOf(sigma)+1,1234567));let rejects=0,total=0,heads=0,refined=0,angles=0;
   for(let j=0;j<reps;j++){let hits=0;
    for(let i=0;i<n;i++){
     const s=r()<.5?-1:1,h=r()<.5?-1:1,m=-kappa*s,u=2*r()-1;
     const refine=kind==="A-rotor"||(kind==="C-adaptive"&&delta>.001);
     let y;
     if(refine){ // Constant angular acceleration toy rotor; landing decision uses known threshold margin.
      const theta0=s===1?0:Math.PI,omega=12*Math.PI+Math.PI/2-theta0-(m+kappa*s+sigma*u),acc=-2*beta*h;
      const theta=theta0+omega+.5*acc;
      y=Math.cos(theta)>=0?1:-1;angles++;if(kind==="C-adaptive")refined++;
      const expected=m+kappa*s+sigma*u+beta*h>=0?1:-1;if(y!==expected)throw Error("rotor threshold mismatch");
     }else {const b=kind==="D-exact-kernel"?beta:0;y=u>=1-2*prob(m,s,h,sigma,b)?1:-1;}
     heads+=y===1;hits+=y===h;
    }
    total+=hits;rejects+=hits>=critical;
   }
   rows.push({kind,n,reps,successes:total,heads,rejections:rejects,observedContrast:total/(n*reps),headsRate:heads/(n*reps),rejectionRate:rejects/reps,refined,angles});
  }
  return {sigma,delta,p,analyticPower,approxN80:Math.ceil((1.6448536269514722+.8416212335729143)**2/(4*delta*delta)),kl:p*Math.log(2*p)+(1-p)*Math.log(2*(1-p)),rows};
 });
 // Ordinary pooled heads and same-side probabilities (h and s independent uniform).
 const ordinary=[];for(const s of [-1,1])for(const h of [-1,1])ordinary.push({s,h,p:prob(0,s,h,1,beta)});
 const ordinaryHeads=ordinary.reduce((a,v)=>a+v.p,0)/4,ordinarySame=ordinary.reduce((a,v)=>a+(v.s===1?v.p:1-v.p),0)/4;
 // Stronger adversarial readback: for symmetric fair launch, record a sign of U before outcome.
 // Threshold t=-beta*h/sigma. Exact conditional interval deferred sampling vs independent record.
 const witnesses=[];
 for(const sigma of [1,1e-7,2e-8]){
  const t=-beta/sigma, count=100000;
  const rows=[];
  for(const kind of ["A-upfront","B-independent-record","D-exact-deferred","E-witness-first"]){
   const r=rng(seed+98765);let disagree=0,heads=0,recordPlus=0,repeatMismatch=0,outside=0;const joint=[0,0,0,0];
   for(let i=0;i<count;i++){
    let y,u,w;
    if(kind==="A-upfront"){u=2*r()-1;y=u>=t?1:-1;w=u>=0?1:-1;}
    else if(kind==="B-independent-record"){y=r()<(1-t)/2?1:-1;u=2*r()-1;w=u>=0?1:-1;}
    else if(kind==="D-exact-deferred"){y=r()<(1-t)/2?1:-1;u=y===1?t+(1-t)*r():-1+(t+1)*r();w=u>=0?1:-1;}
    else {w=r()<.5?-1:1;u=w===1?r():-r();y=u>=t?1:-1;}
    heads+=y===1;recordPlus+=w===1;disagree+=y!==w;outside+=(u>=t?1:-1)!==y;
    const repeat=kind==="B-independent-record"?(r()<.5?-1:1):w;repeatMismatch+=repeat!==w;
    joint[(y===1?2:0)+(w===1?1:0)]++;
   }
   rows.push({kind,count,headsRate:heads/count,recordPlusRate:recordPlus/count,disagreeRate:disagree/count,inconsistentMargin:outside/count,repeatMismatch:repeatMismatch/count,joint});
  }
  witnesses.push({sigma,threshold:t,analyticDisagreement:Math.abs(t)/2,rows});
 }
 // Approximate outcome committed using beta=0; even best exact retrospective extension cannot
 // match joint target better than marginal TV. If same latent U was independently committed,
 // pathwise repair must fail on interval [t,0).
 return {model:"Illustrative unit-flight constant-angular-acceleration rotor, not calibrated coin physics. Controlled launch cancels kappa*s; randomized h is hypothetical reversible asymmetry. A computes landing angle; B omits beta; C refines if beta/(2sigma)>.001; D exact closed-form kernel. All share seeded random draws for paired comparisons.",seed,beta,kappa,n,reps,critical,actualSize:tail(n,.5,critical),ordinary,ordinaryHeads,ordinarySame,configs,witnesses};
}
console.log(JSON.stringify(study(),null,2));

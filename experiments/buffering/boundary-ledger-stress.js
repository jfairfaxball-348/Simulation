// B004 follow-up: node experiments/buffering/boundary-ledger-stress.js
// Derives controlled variants from the committed sibling source.
function variantStudy(src){
 src=src.replace(/console\.log\(JSON\.stringify\(boundaryExperiment\(\),null,2\)\);\s*$/,"");
 const addAll=src.replace('if(mode==="medium")','if(mode==="all-past")for(let t=T;t>=1;t--)for(let x=N-1;x>=0;x--)fixed.push([t,x]);\n  if(mode==="medium")');
 const conf=(s,c)=>s.replace(/const configs=\[base,.*?\];/s,'const configs='+c+';');
 const audit=conf(addAll,'[{...base,N:256,T:64,mode:"all-past"},{...base,N:256,T:64,P:256,mode:"all-past"}]');
 const chaos=conf(src.replace('round(.04*(rnd()-.5))','round(.1+.8*rnd())').replace(/const f=\(l,c,r,p,x,kick\)=>round\(.*?\);/,'const f=(l,c,r,p,x,kick)=>round(Math.max(0,Math.min(1,.7*(4*c*(1-c))+.15*(4*l*(1-l))+.15*(4*r*(1-r))+.05*kick)));').replace('Math.abs(v)>.15','v>.85'),'[{...base,N:512,T:128,mode:"dense"},{...base,N:512,T:128,P:512,mode:"dense"},{...base,N:512,T:256,mode:"medium",extra:8}]');
 let promote=addAll.replace('kind==="C"||kind==="C-adaptive"','kind==="C"||kind==="C-adaptive"||kind==="C-promote"')
 .replace('const base=[initial]','const bought=Array(R).fill(null), rented=Array(R).fill(0);\n  const base=[initial]')
 .replace('if(t===now)return live[b].c[x%L];','if(t===now)return live[b].c[x%L];\n   if(bought[b])return bought[b][t-first[b]][x%L];')
 .replace('while(s.t<t){',`if(kind==="C-promote"&&now===T){
    checks++;const rent=L*(t-s.t), buy=L*(now-first[b]);
    if(rented[b]+rent>=buy){
     let k=first[b]-1, c=slice(k,b),p=slice(k-1,b);const history=[];
     while(k<now-1){k++;const n=arr(L),left=edge(k-1,b*L-1),right=edge(k-1,(b+1)*L);
      for(let j=0;j<L;j++){n[j]=f(j?c[j-1]:left,c[j],j+1<L?c[j+1]:right,p[j],b*L+j,source(k,b*L+j));replay++;}
      p=c;c=n;history.push(c);retained+=L;
     }
     bought[b]=history;return history[t-first[b]][x%L];
    }
    rented[b]+=rent;
   }
   while(s.t<t){`)
 .replace('"C","C-adaptive"].map','"C","C-adaptive","C-promote"].map')
 .replace('checkpointValues:copy,transcript','checkpointValues:copy,promotedBlocks:bought.filter(Boolean).length,transcript');
 promote=conf(promote,'[base,{...base,mode:"medium"},{...base,N:256,T:64,mode:"all-past"},{...base,N:256,T:64,P:256,mode:"all-past"},{...base,P:1024}]');
 if(!promote.includes('promotedBlocks')||!chaos.includes('.7*(4*c')||!audit.includes('mode==="all-past"'))throw Error("variant substitution failed");
 const run=s=>new Function(s+"\nreturn boundaryExperiment();")();
 const compact=r=>r.cases.map(({cfg,engines})=>({cfg,engines:engines.map(({transcript,...e})=>({...e,transcriptLength:transcript.length,checksum:transcript.reduce((v,x,i)=>v+(i+1)*x,0)}))}));
 function sensitivity(seed){
  const N=512,T=512,wrap=x=>(x+N)%N,center=N/2,remote=center-32,observer=center+48;
  let z=seed>>>0;const rand=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};
  let a=Float64Array.from({length:N},()=>.1+.8*rand()),b=a.slice(),v=Float64Array.from({length:N},()=>rand()-.5);
  let norm=Math.sqrt(v.reduce((s,x)=>s+x*x,0));v=v.map(x=>x/norm);
  let logs=0,first=null,earlyMax=0,lastMax=0,observerMax=0;
  for(let t=1;t<=T;t++){
   const n=new Float64Array(N),m=new Float64Array(N),w=new Float64Array(N);
   for(let i=0;i<N;i++){
    const l=wrap(i-1),r=wrap(i+1),f=x=>4*x*(1-x),step=c=>.7*f(c[i])+.15*f(c[l])+.15*f(c[r]);
    const kick=t===8&&i===center?.05:0;
    n[i]=Math.min(1,Math.max(0,step(a)+kick));m[i]=Math.min(1,Math.max(0,step(b)+kick+(t===2&&i===remote?2**-26:0)));
    w[i]=.7*4*(1-2*a[i])*v[i]+.15*4*(1-2*a[l])*v[l]+.15*4*(1-2*a[r])*v[r];
   }
   norm=Math.sqrt(w.reduce((s,x)=>s+x*x,0));v=w.map(x=>x/norm);if(t>64)logs+=Math.log(norm);a=n;b=m;
   const diff=Math.abs(a[observer]-b[observer]);if(t<82)earlyMax=Math.max(earlyMax,diff);if(diff>1e-6&&first===null)first=t;observerMax=Math.max(observerMax,diff);if(t===T)lastMax=Math.max(...a.map((x,i)=>Math.abs(x-b[i])));
  }
  return {seed,N,T,remote,observer,causalEarliest:82,earlyMax,firstAbove1e6:first,observerMax,finalMax:lastMax,finiteTimeLyapunov:logs/(T-64)};
 }
 const result={contract:"All variant engine transcripts tested for Object.is equality and finite values. Exhaustive reverse-time transcript not stored individually; length/checksum plus source and configs retained. Coupled logistic map is a separate controlled dynamical extension, not acoustic physics; gamma field unused in that variant. Timings single runs.",audit:compact(run(audit)),chaos:compact(run(chaos)),promotion:compact(run(promote)),sensitivity:[20261214,314159,271828].map(sensitivity)};
 return result;
}
const fs=require('node:fs');
console.log(JSON.stringify(variantStudy(fs.readFileSync(require('node:path').join(__dirname,'boundary-ledger.js'),'utf8')),null,2));

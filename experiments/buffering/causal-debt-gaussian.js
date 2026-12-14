// B003 statistical extension; node experiments/buffering/causal-debt-gaussian.js
function statistical(){
 const N=257,T=128,n=8192,center=128,seed=20261214,lambda=.25;
 const wrap=x=>(x+N)%N, G=[Float64Array.from({length:N},(_,i)=>i===0?1:0)];
 for(let t=1;t<=T;t++){const c=G[t-1],p=G[t-2]||new Float64Array(N);G.push(Float64Array.from(c,(v,i)=>2*v-p[i]+lambda*(c[wrap(i-1)]-2*v+c[wrap(i+1)])));}
 const g=(t,x,s,i)=>t<s?0:G[t-s][wrap(x-i)];
 const coeff=(t,x)=>[.1*g(t,x,8,center),.125*g(t,x,2,96)];
 const mean=(t,x)=>g(t,x,8,center);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 function rng(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296}}
 function normal(r){return Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r())}
 const live=[64,116],old=[8,center], fixed=[80,128],a=coeff(...live),b=coeff(...old);
 const analyticCov=dot(a,b),analyticCorrelation=analyticCov/Math.sqrt(dot(a,a)*dot(b,b));
 const engines=["A","B","independent"].map((kind,k)=>{
  const r=rng((seed+Math.imul(k+1,2654435761))>>>0);
  let sums=new Float64Array(4),cross=new Float64Array(16),mismatch=0,maxRedundantError=0,draws=0,positive=0,interventionSum=0,conditionalSum=0;
  const raw=[];
  for(let j=0;j<n;j++){
   const draw=()=>{draws++;return normal(r)};
   const hidden=kind==="A"?[draw(),draw()]:null;
   let mu=[0,0],basis=[[1,0],[0,1]];
   const residual=v=>{
    if(kind==="A")return dot(v,hidden);
    if(kind==="independent")return Math.sqrt(dot(v,v))*draw();
    const projection=basis.map(e=>dot(v,e)),variance=projection.reduce((s,x)=>s+x*x,0);
    if(variance<1e-26)return dot(v,mu);
    const z=draw(),sd=Math.sqrt(variance);
    const direction=[0,0];for(let q=0;q<basis.length;q++){direction[0]+=projection[q]*basis[q][0]/sd;direction[1]+=projection[q]*basis[q][1]/sd;}
    const y=dot(v,mu)+sd*z;mu=[mu[0]+z*direction[0],mu[1]+z*direction[1]];
    basis=basis.length===2?[[-direction[1],direction[0]]]:[];
    return y;
   };
   const read=(t,x,action=0)=>mean(t,x)+residual(coeff(t,x))+action*g(t,x,65,121);
   const y=read(...live),rec=read(...old),sign=y>=mean(...live)?1:-1;
   const x=sign>0?140:112,action=.125*sign,late=read(T,x,action),again=read(...live),redundant=read(...fixed,action);
   // Two earlier measurements determine both latent amplitudes; an independent
   // redundant sensor must agree with the inferred hidden state.
   const z0=(rec-mean(...old))/b[0],z1=(y-mean(...live)-a[0]*z0)/a[1];
   const expected=mean(...fixed)+dot(coeff(...fixed),[z0,z1])+action*g(...fixed,65,121);
   const err=Math.abs(redundant-expected);maxRedundantError=Math.max(maxRedundantError,err);
   if(Math.abs(y-again)>1e-10)mismatch++;
   positive+=sign>0?1:0;interventionSum+=action*g(T,x,65,121);
   if(sign>0)conditionalSum+=late;
   const v=[y,rec,late,again];
   for(let i=0;i<4;i++){sums[i]+=v[i];for(let l=0;l<4;l++)cross[4*i+l]+=v[i]*v[l];}
   raw.push([y,rec,late,again,redundant,sign,err]);
  }
  const means=Array.from(sums,s=>s/n),covariance=Array.from(cross,(s,i)=>s/n-means[Math.floor(i/4)]*means[i%4]);
  return {kind,means,covariance,liveRecordCorrelation:covariance[1]/Math.sqrt(covariance[0]*covariance[5]),repeatMismatches:mismatch,maxRedundantError,draws,positiveFraction:positive/n,conditionalLateMean:conditionalSum/positive,meanInterventionEffect:interventionSum/n,raw};
 });
 if(engines[0].repeatMismatches||engines[1].repeatMismatches||engines[1].maxRedundantError>1e-10||engines[2].repeatMismatches!==n)throw Error("statistical consistency test failed");
 return {N,T,n,seed,live,old,fixed,analyticCov,analyticCorrelation,coefficients:{live:a,record:b},engines};
}
console.log(JSON.stringify(statistical(),null,2));

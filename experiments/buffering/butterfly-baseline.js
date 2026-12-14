// Run: node experiments/buffering/butterfly-baseline.js
// Deterministic IEEE-754 binary64 toy model; counts state updates, not runtime.
function run() {
  const N=1024, T=768, observer=128, epsilon=1e-12, threshold=1e-6, seed=20261214;
  let s=seed>>>0;
  const initial=Float64Array.from({length:N},()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return (s+0.5)/4294967296;});
  const disturbed=initial.slice(); disturbed[0]+=epsilon;
  const times=[64,128,256,384,512,768];
  const f=x=>4*x*(1-x);
  const step=(a,i)=>0.7*f(a[i])+0.15*f(a[(i+N-1)%N])+0.15*f(a[(i+1)%N]);
  const dist=i=>Math.min((i-observer+N)%N,(observer-i+N)%N);
  function buffered(start,t) {
    let a=start.slice(),count=0;
    for(let k=1;k<=t;k++){
      const b=new Float64Array(N);
      for(let i=0;i<N;i++) if(dist(i)<=t-k){b[i]=step(a,i);count++;}
      a=b;
    }
    return {value:a[observer],count};
  }
  let a=initial.slice(),b=disturbed.slice(),first=null,rows=[];
  for(let t=1;t<=T;t++){
    a=Float64Array.from(a,(_,i)=>step(a,i));
    b=Float64Array.from(b,(_,i)=>step(b,i));
    if(first===null&&Math.abs(a[observer]-b[observer])>threshold)first=t;
    if(times.includes(t)){
      const u=buffered(initial,t),v=buffered(disturbed,t);
      const expected=t<=N/2?t*t:N*t-N*N/4;
      if(u.value!==a[observer]||v.value!==b[observer]||u.count!==expected||v.count!==expected)throw Error("verification failed");
      rows.push({t,affected:a.reduce((c,x,i)=>c+(Math.abs(x-b[i])>threshold?1:0),0),continuousUpdates:N*t,bufferedUpdates:u.count,undisturbed:a[observer],disturbed:b[observer],absoluteDifference:Math.abs(a[observer]-b[observer])});
    }
  }
  if(first!==null&&first<observer)throw Error("causal bound failed");
  return {N,T,observer,epsilon,threshold,seed,firstDetectableAtObserver:first,rows};
}
console.log(JSON.stringify(run(), null, 2));

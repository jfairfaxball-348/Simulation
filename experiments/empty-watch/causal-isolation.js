function run(){
let state=20261215; function u(){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)/16777216}
function tail(n,k,p){let logs=[];let l=n*Math.log1p(-p);for(let i=0;i<=n;i++){if(i>=k)logs.push(l);l+=Math.log(n-i)-Math.log(i+1)+Math.log(p)-Math.log1p(-p)}let m=Math.max(...logs);return Math.exp(m)*logs.reduce((s,v)=>s+Math.exp(v-m),0)}
let n=1000, reps=2000, alpha=.001, thresholds={};for(let p of [.5,.51,.525,.55]){let k=Math.ceil(n*p);while(tail(n,k,p)>alpha)k++;thresholds[p]={k,size:tail(n,k,p)}}
let rows=[];for(let leak of [0,.02,.05,.1,.2]){let counts=[0,0],sum=0;for(let r=0;r<reps;r++){let score=0;for(let i=0;i<n;i++){let x=u()<.5, access=u()<leak, guess=access?x:u()<.5;score+=Number(guess===x)}sum+=score;counts[0]+=Number(score>=thresholds[.5].k);counts[1]+=Number(score>=thresholds[.55].k)}rows.push({leak,accuracy:sum/(n*reps),rejectZero:counts[0]/reps,rejectBound10percent:counts[1]/reps,exactPowerZero:tail(n,thresholds[.5].k,.5+leak/2),exactPowerBound:tail(n,thresholds[.55].k,.5+leak/2)})}
let selected=0,prospective=0;for(let r=0;r<reps;r++){let best=0;for(let j=0;j<256;j++){let s=0;for(let i=0;i<20;i++)s+=Number(u()<.5);best=Math.max(best,s)}selected+=Number(best>=17);let s=0;for(let i=0;i<20;i++)s+=Number(u()<.5);prospective+=Number(s>=17)}
let mismatches=0,violations=0;for(let i=0;i<100000;i++){let x=u()<.5,w=u()<.1,g=u()<.5;let hidden=w?x:g,external=w?x:g;mismatches+=Number(hidden!==external);violations+=Number(!w&&hidden===x)}
let power=[];for(let p of [.51,.525,.55,.6]){let m=100;for(;m<=100000;m+=100){let lo=Math.ceil(m*.5),hi=m;while(lo<hi){let k=Math.floor((lo+hi)/2);if(tail(m,k,.5)<=alpha)hi=k;else lo=k+1}if(tail(m,lo,p)>=.9)break}power.push({p,n:m})}
return {seed:20261215,n,reps,alpha,thresholds,rows,selection:{systems:256,bits:20,threshold:17,selected:selected/reps,prospective:prospective/reps,exactSelected:1-Math.pow(1-tail(20,17,.5),256),exactProspective:tail(20,17,.5)},paired:{trials:100000,mismatches,unflaggedCorrect:violations},power}}

console.log(JSON.stringify(run(),null,2));

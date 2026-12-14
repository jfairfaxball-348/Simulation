// SBS002: node experiments/statistical-blind-spot/hidden-interactions.js
function study(){
const seed=20261214,n=20,k=5,L=1<<n,reps=32,budgets=[256,1024,4096],deltas=[0,.05,.1,.2],hold=512;
let state=seed;function rng(){state=(state+0x6D2B79F5)|0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
const parity=new Int8Array(L),masks=[];for(let i=1;i<L;i++)parity[i]=parity[i>>1]^(i&1);
function gen(m,j,left){if(!left){masks.push(m);return;}for(let i=j;i<=n-left;i++)gen(m|(1<<i),i+1,left-1);}gen(0,0,k);
const sign=(x,s)=>1-2*parity[x&s];
function tail(N,p,c){let w=new Float64Array(N+1),j=Math.floor((N+1)*p);w[j]=1;for(let i=j;i<N;i++)w[i+1]=w[i]*(N-i)/(i+1)*p/(1-p);for(let i=j;i>0;i--)w[i-1]=w[i]*i/(N-i+1)*(1-p)/p;let a=0,b=0;for(let i=0;i<=N;i++){a+=w[i];if(i>=c)b+=w[i];}return b/a;}
let c=hold/2;while(tail(hold,.5,c)>.05)c++;
function fwht(a){for(let h=1;h<L;h*=2)for(let i=0;i<L;i+=2*h)for(let j=i;j<i+h;j++){const u=a[j],v=a[j+h];a[j]=u+v;a[j+h]=u-v;}}
const rows=[];
for(const delta of deltas){
const ag=budgets.map(N=>({N,identified:0,validated:0,scanRejected:0,meanScore:0,oracleValidated:0,globalValidated:0,adaptiveGlobalValidated:0}));
for(let r=0;r<reps;r++){
const S=masks[Math.floor(rng()*masks.length)],counts=new Int32Array(L);
let idx=0;
for(let t=1;t<=budgets[budgets.length-1];t++){
const x=Math.floor(rng()*L), y=(rng()<.5+delta?1:-1)*sign(x,S);counts[x]+=y;
if(t===budgets[idx]){
let a=counts.slice();fwht(a);let best=-Infinity,guess=0;
for(const m of masks)if(a[m]>best){best=a[m];guess=m;}
if(r===0){let direct=0;for(let x=0;x<L;x++)if(counts[x])direct+=counts[x]*sign(x,guess);if(direct!==best)throw Error("FWHT mismatch");}
const v=ag[idx];v.identified+=guess===S;v.meanScore+=best/t;
v.scanRejected+=best>=Math.sqrt(2*t*Math.log(masks.length/.05));
let g=0,o=0,b=0;for(let j=0;j<hold;j++){let x=Math.floor(rng()*L),e=rng()<.5+delta?1:-1,y=e*sign(x,S);g+=y===sign(x,guess);o+=e===1;
// Global odd-order reversal uses x=0 or all ones; no access to S.
let z=rng()<.5?0:L-1;let yz=(rng()<.5+delta?1:-1)*sign(z,S);b+=yz===(z===0?1:-1);}
v.validated+=g>=c;v.oracleValidated+=o>=c;v.globalValidated+=b>=c;
idx++;
}
}
}
for(const v of ag){v.meanScore/=reps;delete v.adaptiveGlobalValidated;rows.push({delta,...v});}
}
return {seed,n,k,reps,budgets,deltas,hold,critical:c,exactSize:tail(hold,.5,c),oraclePower:deltas.map(delta=>({delta,power:tail(hold,.5+delta,c)})),M:masks.length,rows};
}
console.log(JSON.stringify(study(),null,2));

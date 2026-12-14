// SBS002: noiseless calibration equivalence
function calibration(){
const n=20,k=5,L=1<<n,reps=128,seed=20261215,ranks=[1,4,8,12,16,20];let state=seed;
function rng(){state=(state+0x6D2B79F5)|0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
const parity=new Int8Array(L),masks=[];for(let i=1;i<L;i++)parity[i]=parity[i>>1]^(i&1);
function gen(m,j,left){if(!left){masks.push(m);return;}for(let i=j;i<=n-left;i++)gen(m|(1<<i),i+1,left-1);}gen(0,0,k);
let rows=ranks.map(rank=>({rank,meanCandidates:0,unique:0,min:Infinity,max:0,meanExtra:false}));
for(let r=0;r<reps;r++){
let S=masks[Math.floor(rng()*masks.length)],cand=masks.slice(),basis=new Int32Array(n),rank=0,idx=0;
function add(x){let v=x;for(let j=n-1;j>=0;j--)if((v>>>j)&1){if(basis[j])v^=basis[j];else{basis[j]=v;rank++;return true;}}return false;}
while(rank<n){let x=rank===0?L-1:Math.floor(rng()*L);if(!add(x))continue;
cand=cand.filter(s=>parity[s&x]===parity[S&x]);if(!cand.includes(S))throw Error("true support lost");
if(rank===ranks[idx]){let a=rows[idx++];a.meanCandidates+=cand.length/reps;a.unique+=cand.length===1;a.min=Math.min(a.min,cand.length);a.max=Math.max(a.max,cand.length);}
}
}
for(let v of rows){delete v.meanExtra;if(v.rank===20&&v.unique!==reps)throw Error("full rank not identifying");}
return {seed,n,k,reps,firstQuery:"global reversal (all ones); known odd parity, no information about identity",assumption:"noiseless parity answers, or exact calibrated conditional kernels; not finite noisy coin trials",rows};
}
console.log(JSON.stringify(calibration(),null,2));

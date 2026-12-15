# EW004 reproducible aggregate audit; compact equivalent of executed local analysis.
import numpy as np
from scipy.stats import fisher_exact,chi2
from scipy.linalg import block_diag
from scipy.optimize import minimize,least_squares
import json
from pathlib import Path
counts={'Gill2019':[[6378,3282,3189,43897356],[6794,2821,23243,43276943],[6486,21334,2843,43338281],[106,27539,30040,42502788]],'NIST_SII':[[6378,3289,3147,44336240],[6794,2825,23230,44311018],[6486,21358,2818,44302570],[106,27562,30000,44274530]]}
A=np.array([1,1,0,0]); B=np.array([1,0,1,0]); L=np.zeros((4,4,4))
tests=[(0,0,1,A),(1,2,3,A),(2,0,2,B),(3,1,3,B)]
for k,i,j,v in tests:L[k,i]=v;L[k,j]=-v
L=L.reshape(4,16)
S=lambda q:float(np.array([1,1,1,-1])@(q@np.array([1,-1,-1,1])))
J=lambda q:float(q[0,0]-q[1,1]-q[2,2]-q[3,0])
out={}
for name,c in counts.items():
 C=np.array(c);N=C.sum(1);P=C/N[:,None];V=block_diag(*[(np.diag(p)-np.outer(p,p))/n for p,n in zip(P,N)]);D=L@P.ravel();cov=L@V@L.T
 m=[]
 for k,i,j,v in tests:
  a,b=int(C[i]@v),int(C[j]@v);n,m0=int(N[i]),int(N[j]);mu=(a+b)/(n+m0);p=n/(n+m0)
  m.append(dict(delta=float(D[k]),z=float(D[k]/np.sqrt(cov[k,k])),fisher_p=float(fisher_exact([[a,n-a],[b,m0-b]]).pvalue),minimum_centered_propensity_deviation=float(abs(D[k])*p*(1-p)/min(mu,1-mu))))
 w=float(D@np.linalg.solve(cov,D))
 out[name]=dict(counts=c,total=int(N.sum()),tensor=P.tolist(),marginals=m,joint_wald=w,joint_p=float(chi2.sf(w,4)),CHSH=S(P),J=J(P))
C=np.array(counts['Gill2019']);N=C.sum(1);P=C/N[:,None]
def ns(t):
 a,b,c,d,*joint=t*1e-6
 return np.array([[j,aa-j,bb-j,1-aa-bb+j] for aa,bb,j in zip([a,a,b,b],[c,d,c,d],joint)])
def dev(Q):
 if np.any(Q<=0):return 1e20
 R=(C-N[:,None]*Q)/(N[:,None]*Q)
 return float(2*np.sum(N[:,None]*Q*((1+R)*np.log1p(R)-R)))
x=np.r_[[np.mean(P[:2]@A),np.mean(P[2:]@A),np.mean(P[[0,2]]@B),np.mean(P[[1,3]]@B)],P[:,0]]*1e6
fit=minimize(lambda t:dev(ns(t)),x,method='SLSQP',bounds=[(.001,2000)]*8,constraints={'type':'ineq','fun':lambda t:ns(t).ravel()*1e6},options={'ftol':1e-10,'maxiter':2000})
Q=ns(fit.x);out['stationary_NS_fit']=dict(success=bool(fit.success),tensor=Q.tolist(),deviance=dev(Q),p=float(chi2.sf(dev(Q),4)),CHSH=S(Q),J=J(Q))
def quantum(t):
 r,rate,ea,eb,da,db,a1,a2,b1,b2=t;rate*=1e-6;da*=1e-6;db*=1e-6
 out=[]
 for a,b in [(a1,b1),(a1,b2),(a2,b1),(a2,b2)]:
  ma=(np.cos(a)**2+r*r*np.sin(a)**2)/(1+r*r);mb=(np.cos(b)**2+r*r*np.sin(b)**2)/(1+r*r)
  j=(np.cos(a)*np.cos(b)+r*np.sin(a)*np.sin(b))**2/(1+r*r)
  u=rate*ea*ma;v=rate*eb*mb;w=rate*ea*eb*j
  aa=da+(1-da)*u;bb=db+(1-db)*v;jj=da*db+(1-da)*db*u+da*(1-db)*v+(1-da)*(1-db)*w
  out.append([jj,aa-jj,bb-jj,1-aa-bb+jj])
 return np.array(out)
lo=np.array([.01,1,.01,.01,0,0,-np.pi,-np.pi,-np.pi,-np.pi]);hi=np.array([1,5000,1,1,1000,1000,np.pi,np.pi,np.pi,np.pi])
rng=np.random.default_rng(20261215)
for label,fixed in [('free',{}),('fixed_efficiencies',{2:.747,3:.756}),('fixed_efficiencies_and_low_dark',{2:.747,3:.756,4:.89,5:.32})]:
 idx=[i for i in range(10) if i not in fixed]
 def assemble(z):
  t=np.zeros(10);t[idx]=z
  for i,val in fixed.items():t[i]=val
  return t
 best=None
 for k in range(30):
  t=np.array([.3,1000 if not fixed else 1500,.75 if not fixed else .747,.75 if not fixed else .756,5,5,*rng.uniform(-np.pi,np.pi,4)])
  sol=least_squares(lambda z:((quantum(assemble(z))-Q)*np.sqrt(N[:,None]/np.maximum(Q,1e-12))).ravel(),t[idx],bounds=(lo[idx],hi[idx]),max_nfev=1500,ftol=1e-11,gtol=1e-11,xtol=1e-11)
  if best is None or sol.cost<best.cost:best=sol
 q=quantum(assemble(best.x));out[label]=dict(parameters=assemble(best.x).tolist(),tensor=q.tolist(),deviance=dev(q),pearson_distance_to_NS=float(2*best.cost),CHSH=S(q),max_abs_gap=float(np.max(abs(q-Q))))
Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps(out,indent=2))

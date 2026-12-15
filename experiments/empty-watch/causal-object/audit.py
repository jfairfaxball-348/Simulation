import itertools as it, json, numpy as np, scipy
from scipy.optimize import linprog
from pathlib import Path
B=list(it.product(range(2),repeat=4)); N=256
W=np.zeros((3,16,16))
for i,(x1,x2,y,z) in enumerate(B):
 for j,(a1,a2,b,c) in enumerate(B):
  W[:,i,j]=[(y==0 and b==0 and a2==x1)/8,(y==0 and b==1 and a1==x2)/8,(x1==x2==0 and b^c==y*z)/4]
w=W.reshape(3,N); s=w.sum(0)
def switch(v=1,e1=0,e2=0):
 P=np.zeros((16,16)); Z=np.diag([1.,-1.]); X=np.array([[0.,1.],[1.,0.]]); I=np.eye(2)
 for i,(x1,x2,y,z) in enumerate(B):
  for a1,a2 in it.product(range(2),repeat=2):
   u=np.array([int(a1==0 and a2==x1),0.,0.,int(a2==0 and a1==x2)])/np.sqrt(2)
   rho=np.outer(u,u); rho[0,3]*=v; rho[3,0]*=v
   for b,c in it.product(range(2),repeat=2):
    mb=(I+(-1)**b*(Z if y==0 else X))/2; mc=(I+(-1)**c*(Z+(-1)**z*X)/np.sqrt(2))/2
    p=np.trace(rho@np.kron(mb,mc))
    for f1,f2 in it.product(range(2),repeat=2):
     P[i,B.index((a1^f1,a2^f2,b,c))]+=p*(e1 if f1 else 1-e1)*(e2 if f2 else 1-e2)
 return P
def eq(order):
 future=[{0,1,3},{1,3},{2},{3}] if order==0 else [{0,3},{0,1,3},{2},{3}]
 rows=[]
 for i in range(1,16):
  r=np.zeros((16,16));r[i,:]=1;r[0,:]=-1;rows.append(r.ravel())
 for k in range(4):
  keep=sorted(set(range(4))-future[k]); groups=list(it.product(range(2),repeat=len(keep)))
  for i,x in enumerate(B):
   if x[k]:continue
   xx=list(x);xx[k]=1;j=B.index(tuple(xx))
   for g in groups:
    mask=[tuple(a[l] for l in keep)==g for a in B];r=np.zeros((16,16));r[i,mask]=1;r[j,mask]=-1;rows.append(r.ravel())
 return np.array(rows)
A0,A1=eq(0),eq(1); A=np.block([[A0,np.zeros((len(A0),N))],[np.zeros((len(A1),N)),A1]])
r=np.zeros(2*N);r[:16]=1;r[N:N+16]=1;A=np.vstack([A,r]); rhs=np.r_[np.zeros(len(A)-1),1.]
opts={'primal_feasibility_tolerance':1e-9,'dual_feasibility_tolerance':1e-9}
mx=linprog(-np.tile(s,2),A_eq=A,b_eq=rhs,bounds=(0,None),method='highs',options=opts)
ideal=switch(); deph=switch(0); obs=np.array([.4846,.4895,.8348]); v=4*np.sqrt(2)*(obs[2]-.5)-1;e1=1-2*obs[1];e2=1-2*obs[0]; noisy=switch(v,e1,e2)
def dist(P):
 C=np.c_[np.eye(N),np.eye(N)];U=np.block([[C,-np.eye(N)],[-C,-np.eye(N)]])
 sol=linprog(np.r_[np.zeros(2*N),np.ones(N)/32],A_ub=U,b_ub=np.r_[P.ravel(),-P.ravel()],A_eq=np.c_[A,np.zeros((len(A),N))],b_eq=rhs,bounds=(0,None),method='highs',options=opts)
 return {'status':sol.message,'mean_TV':sol.fun,'mean_TV_witness_lower_bound':max(0,(s@P.ravel()-1.75)/6),'equality_residual':float(np.max(abs(A@sol.x[:2*N]-rhs)))}
models={k:{'terms':(w@p.ravel()).tolist(),'W':float(s@p.ravel()),'min':float(p.min()),'row_error':float(max(abs(p.sum(1)-1))),'distance':dist(p),'tensor':p.tolist()} for k,p in [('ideal',ideal),('dephased',deph),('aggregate_fit',noisy)]}
se=[.0022,.0022,.0023]; observed=1.809
out={'versions':{'numpy':np.__version__,'scipy':scipy.__version__},'solver_options':opts,'settings_and_outcomes':B,'models':models,'DRF_LP_max':-mx.fun,'DRF_LP_residual':float(max(abs(A@mx.x-rhs))),'reported_terms':obs.tolist(),'reported_sum':observed,'rounded_terms_sum':float(sum(obs)),'reported_sd':.0024,'reported_z':(observed-1.75)/.0024,'max_sd_from_terms':sum(se),'conservative_sd_ratio':(sum(obs)-1.75)/sum(se),'fit':{'v':v,'e1':e1,'e2':e2},'contamination_min_if_Wbad_le_2':(observed-1.75)/.25,'contamination_min_if_Wbad_le_quantum_max':(observed-1.75)/(1.5+np.sqrt(2)/4-1.75),'max_TV_lower_bound_reported':(observed-1.75)/2,'max_TV_lower_bound_95_gaussian_reported':(observed-1.96*.0024-1.75)/2,'data_status':'Dryad manifest verified, actual CSV bytes not obtained; no experimental tensor.'}
Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2))
print({k:v for k,v in out.items() if k not in ('models','settings_and_outcomes')})

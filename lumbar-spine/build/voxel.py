import pickle,re,gzip,numpy as np,json
from numba import njit
from scipy import ndimage as nd
raw=pickle.load(open('raw.pkl','rb'))
O=np.array([-.16,-.135,.865]);N=(320,270,300);S=.001
def tris(d):
    t=[]
    for f in d['f']:
        for i in range(1,len(f)-1): t.append((f[0],f[i],f[i+1]))
    return np.array(t,int).reshape(-1,3)
@njit
def par(V,T,nu,nv,nw,eps):
    g=np.zeros((nu,nv,nw+1),np.uint8)
    for a,b,c in T:
        A=V[a];B=V[b];C=V[c]
        u0=int(np.ceil(max(0,min(A[0],B[0],C[0]))-eps));u1=int(min(nu-1,max(A[0],B[0],C[0])))
        v0=int(np.ceil(max(0,min(A[1],B[1],C[1]))-eps));v1=int(min(nv-1,max(A[1],B[1],C[1])))
        D=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1])
        if abs(D)<1e-12: continue
        for u in range(u0,u1+1):
            for v in range(v0,v1+1):
                x=u+eps;y=v+eps*1.7
                l=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/D
                m=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/D
                if l<0 or m<0 or l+m>1: continue
                w=l*A[2]+m*B[2]+(1-l-m)*C[2]
                g[u,v,min(nw,max(0,int(np.ceil(w))))]^=1
    for u in range(nu):
        for v in range(nv):
            s=0
            for w in range(nw+1): s^=g[u,v,w];g[u,v,w]=s
    return g[:,:,:nw]
def solid(d):
    V=(d['v']-O)/S;T=tris(d)
    a=par(V,T,N[0],N[1],N[2],.0137)
    b=par(V[:,[1,2,0]].copy(),T,N[1],N[2],N[0],.0137).transpose(2,0,1)
    c=par(V[:,[2,0,1]].copy(),T,N[2],N[0],N[1],.0137).transpose(1,2,0)
    return (a+b+c)>=2
def surf(d,step=.5):
    V=(d['v']-O)/S;g=np.zeros(N,bool);P=[V]
    T=tris(d)
    if len(T):
        A,B,C=V[T[:,0]],V[T[:,1]],V[T[:,2]]
        L=np.maximum(np.linalg.norm(B-A,axis=1),np.linalg.norm(C-A,axis=1));L=np.maximum(L,np.linalg.norm(C-B,axis=1))
        for n in range(1,80):
            m=(np.ceil(L/step).clip(1,79)==n)
            if not m.any(): continue
            for i in range(n+1):
                for j in range(n+1-i): P.append(A[m]+(B[m]-A[m])*i/n+(C[m]-A[m])*j/n)
    p=np.rint(np.concatenate(P)).astype(int);p=p[((p>=0)&(p<N)).all(1)];g[tuple(p.T)]=1
    return g
def U(rx,f=solid,k=None):
    g=np.zeros(N,bool)
    for n,d in raw.items():
        if re.match(rx,n) and (k is None or d['k']==k) and d['f']: g|=f(d)
    return g
vol=np.zeros(N,np.uint8)
# body envelope
sk=[]
for n,d in raw.items():
    if d['k']=='skin':
        T=tris(d);V=d['v'];A,B,C=V[T[:,0]],V[T[:,1]],V[T[:,2]]
        for i in range(13):
            for j in range(13-i): sk.append(A+(B-A)*i/12+(C-A)*j/12)
sk=np.concatenate(sk);cy=.0
ang=np.arctan2(sk[:,1]-cy,sk[:,0]);rad=np.hypot(sk[:,1]-cy,sk[:,0]);NA=180
zs=np.arange(N[2])*S+O[2];env=np.zeros((N[2],NA));bi=np.floor((ang+np.pi)/(2*np.pi)*NA).astype(int)%NA
for k,z in enumerate(zs):
    m=abs(sk[:,2]-z)<.004;r=np.full(NA,np.nan)
    for b in range(NA):
        q=rad[m&(bi==b)]
        if len(q): r[b]=np.median(q)
    ok=~np.isnan(r);i=np.arange(NA);env[k]=np.interp(i,np.r_[i[ok]-NA,i[ok],i[ok]+NA],np.r_[r[ok],r[ok],r[ok]])
env=(env+np.roll(env[:,::-1],0,1))/2 # symmetric
env=nd.gaussian_filter(env,[6,2.0],mode=['nearest','wrap'])+.002
X,Y=np.meshgrid(np.arange(N[0])*S+O[0],np.arange(N[1])*S+O[1],indexing='ij')
af=(np.arctan2(Y-cy,X)+np.pi)/(2*np.pi)*NA-.5;a0=np.floor(af).astype(int);t=af-a0;R=np.hypot(X,Y-cy)
for k in range(N[2]):
    r=env[k][a0%NA]*(1-t)+env[k][(a0+1)%NA]*t
    vol[:,:,k][R<r]=1;vol[:,:,k][(R<r)&(R>r-.002)]=2
body=vol>0
def put(g,l): vol[g&body&(vol!=2)]=l
put(U('Liver'),39);put(U('Spleen'),40);put(U('Ascending colon|Descending colon|Duodenum'),38)
k=U('Kidney');put(k,37);put(nd.binary_erosion(k,iterations=9),41)
for rx,l in [('Rectus abd',23),('Transversus abd',22),('Internal abdominal',21),('External abdominal',20),('Latissimus',18),('Serratus post',19),('Gluteus',24),('Piriformis',25),('Iliacus',16),('Psoas',15),('Quadratus',14),('Spinalis',13),('Iliocostalis',12),('Longissimus',11),('Multifidus',10),('Interspinales|Rotatores|Dorsal parts|Ventral parts',17)]:
    g=U(rx,k='muscle');g=nd.binary_closing(g,iterations=2)|g;put(g,l);print(rx,g.sum())
put(U('Posterior layer|Middle layer|Anterior layer',surf),31)
bone=U('.*',k='bone');bone=nd.binary_closing(bone,iterations=1)|bone
# canal
mp=raw['Medulla-path'];v=mp['v'];v=v[np.argsort(v[:,2])];np.save('path.npy',v)
Zi=np.arange(N[2])*S+O[2];py=np.interp(Zi,v[:,2],v[:,1]);print('path',list(zip(Zi[::30].round(3),py[::30].round(4))))
def tube(rx,ry,z0,z1,taper):
    g=np.zeros(N,bool)
    for k,z in enumerate(Zi):
        if z<z0 or z>z1: continue
        s=min(1,((z-z0)/taper))**.5 if taper else 1
        g[:,:,k]=(X/(rx*s+1e-6))**2+((Y-py[k])/(ry*s+1e-6))**2<1
    return g
put(tube(.0115,.0095,.90,2,0),1)
put(U('.*',k='disc'),5);put(U('Nucleus',k='nucleus'),6)
flv=U('Ligamenta flava',surf);put(nd.binary_dilation(flv),30)
put(U('Interspin|Supraspin|Posterior long|Anterior long|Iliolumbar lig|Posterior sacro|Interosseous|Anterior sacro',surf,k='ligament'),31)
put(tube(.0085,.0065,.925,2,.03),32)
put(tube(.0048,.0038,1.098,2,.025),33)
ce=U('Cauda|Anterior root of spinal|Posterior root of spinal',surf)
put(U('Inferior vena|.*(iliac vein|renal vein|lumbar vein)|Lumbar veins',k='vein')|U('Lumbar veins',surf),35)
put(U('.*',k='artery')|U('Lumbar arteries',surf),34)
nv=U('Femoral|Obturator|Sciatic|Genito|Spinal gang|Superior glut',surf,k='nerve')
put(nv|ce,36)
put(bone,3);inn=nd.binary_erosion(bone,iterations=2)|(nd.binary_erosion(bone,iterations=1)&(nd.uniform_filter(bone.astype('f4'),5)>.93));put(inn,4)
print('bone in canal',(bone&tube(.0085,.0065,.925,2,.03)).sum(axis=(0,1))[::10])
np.save('vol.npy',vol);np.save('env.npy',env)
b=gzip.compress(vol.transpose(2,1,0).tobytes(),9);print('gz',len(b));open('vol.gz','wb').write(b)
print(dict(zip(*[x.tolist() for x in np.unique(vol,return_counts=True)])))

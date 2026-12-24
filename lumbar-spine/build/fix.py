import numpy as np,gzip
from scipy import ndimage as nd
from skimage.measure import marching_cubes
v=np.load('vol.npy');N=v.shape;O=np.array([-.16,-.135,.865])
bone=np.isin(v,[3,4]);er=np.isin(v,[11,12,13,18,19]);
yy=np.arange(N[1])[None,:,None]
bb=np.where(bone.any(1),N[1]-1-bone[:,::-1].argmax(1),-1)      # posterior-most bone
eb=np.where(er.any(1),N[1]-1-er[:,::-1].argmax(1),-1)
py=np.load('path.npy');cy=((np.interp(np.arange(N[2])*.001+O[2],py[:,2],py[:,1])-O[1])/.001)
g=np.zeros(N,bool)
for x in range(N[0]):
    d=abs(x-160)
    if d>27 or d<2: continue
    lat=(d/27)**2*8
    for z in range(35,265):
        top=eb[x,z]
        if top<0: continue
        s=int(cy[z]+13+ (0 if d<14 else -4)); g[x,s:max(s,top+1),z]=1
m=g&np.isin(v,[1,17])&~nd.binary_dilation(bone,iterations=1)
m=nd.binary_opening(m,iterations=1)|(v==10)
lab,n=nd.label(m);sz=np.bincount(lab.ravel());m=(sz>300)[lab]&(lab>0)
v[m&np.isin(v,[1,17,10])]=10
# nucleus: fill central ~half of each disc
d=np.isin(v,[5,6]);dist=nd.distance_transform_edt(d.any(2)) 
lab,n=nd.label(d)
for i in range(1,n+1):
    q=lab==i
    if q.sum()<2000: continue
    fp=q.any(2);D=nd.distance_transform_edt(fp);r=D.max();z=nd.binary_erosion(q,iterations=1)
    v[z&(D>.42*r)[:,:,None]]=6
sym=(v==6);f=np.zeros_like(sym);f[1:]=sym[1:][::-1];v[f&(v==5)]=6
xi=abs(np.arange(N[0])-160)[:,None,None];v[(v==10)&(xi>28)]=17
print({k:int((v==k).sum()) for k in(5,6,10)})
np.save('vol2.npy',v);open('vol.gz','wb').write(gzip.compress(v.transpose(2,1,0).tobytes(),9))
o={}
for k,s in((10,1.0),(6,.8),(5,.8)):
    V=nd.gaussian_filter((np.isin(v,[5,6]) if k==5 else v==k).astype('f4'),s);p,f,_,_=marching_cubes(V,.5);o[f'v{k}']=p*.001+O;o[f'f{k}']=f[:,::-1]
np.savez('mc.npz',**o)

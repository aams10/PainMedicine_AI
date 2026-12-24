import pickle,json,numpy as np
raw=pickle.load(open('raw.pkl','rb'));p=np.load('path.npy');v=np.load('vol2.npy');cyf=lambda z:np.interp(z,p[:,2],p[:,1])
L={}
for n in['T12','L1','L2','L3','L4','L5']:
    V=raw['Vertebra '+n]['v'];c=cyf(V[:,2]);post=V[:,1]>c+.004;R=V[:,0]>0
    q={}
    body=V[V[:,1]<c-.008];q['body']=[0,float((body[:,1].min()+body[:,1].max())/2),float((body[:,2].min()+body[:,2].max())/2)]
    q['sp']=V[V[:,1].argmax()];q['tp']=V[np.where(R,V[:,0],-9).argmax()]
    a=V[R&(V[:,0]>.007)&(V[:,1]>c)];q['sap']=a[a[:,2].argmax()]
    a=V[R&(V[:,0]>.004)&(V[:,1]>c+.004)&(V[:,1]<c+.022)];q['iap']=a[a[:,2].argmin()]
    a=V[R&(abs(V[:,1]-c)<.004)&(V[:,0]>.009)&(V[:,0]<.022)];q['ped']=[a[:,0].mean(),a[:,1].mean(),(a[:,2].min()+a[:,2].max())/2] if len(a) else q['sap']
    q['pars']=(np.array(q['sap'])+q['iap'])/2
    L[n]={k:[round(float(x),4) for x in y] for k,y in q.items()}
    print(n,L[n])
Dz={'T12-L1':1.133,'L1-L2':1.099,'L2-L3':1.066,'L3-L4':1.031,'L4-L5':.997,'L5-S1':.962}
W={}
sp={k:float(q['sp'][2]) for k,q in L.items()};sp['S1']=.955
MID={d:(sp[d.split('-')[0]]+sp[d.split('-')[1]])/2 for d in Dz}
for d,z in Dz.items():
    best=None
    for zz in np.arange(sp[d.split('-')[1]]-.002,sp[d.split('-')[0]]+.003,.001):
        for tz in(0,5,10,15,20,25,30): # beam tilt toward head as it goes anterior
            k=0
            for x in range(-5,6,2):
                hit=False
                for s in range(0,180):
                    y=265-s;zi=int(round((zz-.865)*1000+ (np.tan(np.radians(tz))*( (y-(cyf(z)+.135)*1000)*-1))))
                    if not 0<=zi<300:break
                    l=v[160+x,y,zi]
                    if l==3 or l==4:break
                    if l in(32,33):k+=1
            if best is None or k-.8*tz>best[0]:best=(k-.8*tz,round(float(zz),4),tz)
    W[d]=dict(z=z,win=best[1],tilt=best[2]);print(d,best)
json.dump(dict(v=L,d=W),open('lm.json','w'),separators=(',',':'))
# pedicle and pars from the volume
b=np.isin(v,[3,4])
for n,q in L.items():
    best=[]
    zc=int(round((q['ped'][2]-.865)*1000))
    for z in range(zc-14,min(299,zc+14)):
        y=int(round((cyf(.865+z*.001)+.135)*1000))-1
        r=[x for x in range(6,34) if b[160+x,y,z]]
        if r and r[0]<22:
            e=r[0]
            while b[160+e+1,y,z] and e<30:e+=1
            if e-r[0]>=5:best.append((z,(r[0]+e)/2,y))
    if best:
        B=np.array(best);q['ped']=[round(float(B[:,1].mean()*.001),4),round(float(B[:,2].mean()*.001-.135),4),round(float(.865+B[:,0].mean()*.001),4)]
    z=int(round((q['ped'][2]-.010-.865)*1000));y0=int(round((cyf(.865+z*.001)+.135)*1000))+4
    P=[(x,y) for x in range(5,30) for y in range(y0,y0+18) if b[160+x,y,z]]
    if P:
        mx=max(p[0] for p in P);yy=np.mean([p[1] for p in P if p[0]>=mx-3]);q['pars']=[round((mx-2)*.001,4),round(float(yy*.001-.135),4),round(.865+z*.001,4)]
    print(n,q['ped'],q['pars'])
json.dump(dict(v=L,d=W),open('lm.json','w'),separators=(',',':'))
# midline interlaminar probe positions (skin height, tilt towards head), found with the page's own simulator
for d,(z,t) in {'L1-L2':(1.0799,5),'L2-L3':(1.0418,10),'L3-L4':(1.0159,5),'L4-L5':(.993,0),'L5-S1':(.9569,5)}.items(): W[d].update(win=z,tilt=t)
json.dump(dict(v=L,d=W),open('lm.json','w'),separators=(',',':'))

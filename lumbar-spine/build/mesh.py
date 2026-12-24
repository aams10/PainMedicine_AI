import bpy,bmesh,pickle,json,gzip,re,numpy as np
raw=pickle.load(open('raw.pkl','rb'));mc=np.load('mc.npz');env=np.load('env.npy');path=np.load('path.npy')
sc=bpy.context.scene;objs=[];blob=bytearray()
def emit(name,g,V,F,side='',sub=0,target=None,zlo=.86,zhi=1.166,xm=None,smooth=0):
    bm=bmesh.new();vs=[bm.verts.new(p) for p in V]
    for f in F:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5)
    for co,no in(((0,0,zhi),(0,0,1)),((0,0,zlo),(0,0,-1))):
        r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
        e=[x for x in r['geom_cut'] if isinstance(x,bmesh.types.BMEdge) and x.is_valid]
        if e and g not in('ligament','fascia','skin'): bmesh.ops.holes_fill(bm,edges=e,sides=0)
    if smooth:
        for _ in range(smooth): bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bmesh.ops.delete(bm,geom=[x for x in bm.verts if not x.link_faces],context='VERTS')
    if not bm.faces: bm.free();return
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();ob=bpy.data.objects.new('m',me);sc.collection.objects.link(ob)
    if sub: ob.modifiers.new('s','SUBSURF').levels=sub
    tm=ob.modifiers.new('t','TRIANGULATE')
    if target:
        n=sum(len(p.vertices)-2 for p in me.polygons)*(4 if sub else 1)
        if n>target: ob.modifiers.new('d','DECIMATE').ratio=target/n
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    P=np.zeros(len(e.vertices)*3,'f4');e.vertices.foreach_get('co',P);P=P.reshape(-1,3)
    I=np.zeros(len(e.loop_triangles)*3,'i4');e.loop_triangles.foreach_get('vertices',I)
    lo=P.min(0);ext=np.maximum(P.max(0)-lo,1e-6);Q=np.rint((P-lo)/ext*65535).astype('<u2')
    while len(blob)%4: blob.append(0)
    a=len(blob);blob.extend(Q.tobytes())
    while len(blob)%4: blob.append(0)
    b=len(blob);wide=len(P)>65535;blob.extend(I.astype('<u4' if wide else '<u2').tobytes())
    objs.append(dict(n=name,g=g,s=side,p=a,nv=len(P),i=b,ni=len(I),w=int(wide),lo=lo.round(6).tolist(),e=ext.round(6).tolist()))
    bpy.data.objects.remove(ob)
tri=dict(muscle=5000,organ=2500,fascia=400)
for n,d in raw.items():
    m=re.fullmatch(r'(.*?)(?:\.([lr]))?',n);base,s=m[1],{'l':'Left','r':'Right'}.get(m[2],'');k=d['k']
    if not d['f'] or k in('skin','cord','disc','nucleus') or n=='Coccyx.j' or 'Multifidus' in n or base in('Liver','Spleen','Duodenum','Ascending colon','Descending colon'):continue
    sub=1 if k=='bone' else 0;zl=.795 if k=='bone' else .86
    t={'bone':8000,'nerve':5000,'artery':5000,'vein':4000}.get(k,tri.get(k))
    if base.startswith('Vertebra'): t=8500
    if 'rib' in base: t=2500
    if base=='Sacrum': t=14000
    emit(base,k,d['v'],d['f'],s,sub,t,zlo=zl,zhi=1.2 if k=='bone' else 1.166)
for s,sg in(('Left',1),('Right',-1)):
    V,F=mc['v10'],mc['f10'];c=V[F].mean(1)[:,0]*sg>0;emit('Multifidus lumborum muscle','muscle',V,F[c],s,0,8000,smooth=2)
names=['L5-S1','L4-L5','L3-L4','L2-L3','L1-L2','T12-L1']
for key,g,nm,t in(('5','disc','Intervertebral disc ',2500),('6','nucleus','Nucleus pulposus ',900)):
    V,F=mc['v'+key],mc['f'+key]
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    n,l=cc(sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2),directed=False)
    big=[i for i in range(n) if (l==i).sum()>300 ];big.sort(key=lambda i:V[l==i][:,2].mean());print(g,[(V[l==i][:,2].mean().round(3),(l==i).sum()) for i in big])
    for i,x in zip(big,names): emit(nm+x,g,V,F[l[F[:,0]]==i],'',0,t,smooth=2)
def tube(name,rx,ry,z0,z1,tp):
    zs=np.linspace(z0,z1,90);py=np.interp(zs,path[:,2],path[:,1]);V=[];F=[]
    for k,z in enumerate(zs):
        s=max(.04,min(1,(z-z0)/tp)**.5)
        for a in range(28): V.append((rx*s*np.cos(a*np.pi/14),py[k]+ry*s*np.sin(a*np.pi/14),z))
        if k: F+= [((k-1)*28+a,(k-1)*28+(a+1)%28,k*28+(a+1)%28,k*28+a) for a in range(28)]
    F+=[tuple(range(28))[::-1],tuple(range(89*28,90*28))]
    emit(name,'dura' if 'sac' in name else 'nerve',V,F)
tube('Thecal sac (dura)',.0085,.0065,.925,1.166,.03);tube('Spinal cord and conus medullaris',.0048,.0038,1.098,1.166,.025)
V=[];F=[];ks=list(range(0,300,6))+[299]
for r,k in enumerate(ks):
    for a in range(0,180,2):
        t=(a+.5)/180*2*np.pi-np.pi;V.append((env[k][a]*np.cos(t),env[k][a]*np.sin(t),.865+k*.001))
    if r: F+=[((r-1)*90+a,(r-1)*90+(a+1)%90,r*90+(a+1)%90,r*90+a) for a in range(90)]
emit('Skin','skin',V,F,zlo=.8,zhi=1.2)
z=gzip.compress(bytes(blob),9);open('mesh.gz','wb').write(z);json.dump(objs,open('mesh.json','w'),separators=(',',':'))
print(len(objs),'tris',sum(o['ni'] for o in objs)//3,'gz',len(z))
for g in sorted({o['g'] for o in objs}): print(g,sum(o['ni'] for o in objs if o['g']==g)//3)

import bpy,sys,glob,re,pickle,bmesh
import numpy as np
f=glob.glob(sys.argv[1]+'/**/*.blend',recursive=True)[0]
bpy.ops.wm.open_mainfile(filepath=f,use_scripts=False)
W={}
def add(k,rx): W.setdefault(k,[]).append(rx)
add('bone',r'Vertebra (T11|T12|L\d)|Sacrum|Coccyx.*|Hip bone|(Eleventh|Twelfth) rib')
add('disc',r'Intervertebral disc (T12-L1|L.*)'); add('nucleus',r'Nucleus pulposus (T12-L1|L.*)')
add('ligament',r'Anterior longitudinal ligament|Posterior longitudinal ligament|Ligamenta flava|Interspinous ligaments|Supraspinous ligament|Iliolumbar ligament|(Anterior|Posterior|Interosseous) sacro-iliac ligament')
add('muscle',r'Multifidus lumborum muscle|Longissimus thoracis muscle|Iliocostalis lumborum muscle|Spinalis thoracis muscle|Quadratus lumborum muscle|Psoas major|Iliacus muscle|Interspinales lumborum muscles|Rotatores|(Dorsal|Ventral) parts of lateral intertransversarii lumborum muscles|Latissimus dorsi muscle|Serratus posterior inferior muscle|(External|Internal) abdominal oblique muscle|Transversus abdominis muscle|Rectus abdominis muscle|Gluteus (maximus|medius|minimus) muscle|Piriformis muscle')
add('fascia',r'(Anterior|Middle|Posterior) layer of thoracolumbar fascia')
add('artery',r'Abdominal aorta|(Common|Internal|External) iliac artery|Lumbar arteries|Iliolumbar artery|Lumbar branch of iliolumbar artery|Median sacral artery|(Left|Right) renal artery|Subcostal artery|Inferior mesenteric artery|Superior mesenteric artery')
add('vein',r'Inferior vena cava \(abdominal part\)|(Common|Internal|External) iliac vein|Lumbar veins|Iliolumbar vein|(Left|Right) ascending lumbar vein|(Left|Right) renal vein')
add('nerve',r'(Anterior|Posterior) root of spinal nerve|Cauda equina|Spinal ganglion|Femoral nerve|Obturator nerve|Sciatic nerve|Genitofemoral nerve|Ilio-inguinal nerve|Iliohypogastric nerve|Lateral femoral cutaneous nerve|Superior gluteal nerve|Medulla-path')
add('cord',r'White matter of spinal cord|Spinal dura')
add('organ',r'Kidney|Ascending colon|Descending colon|Duodenum|Liver|Ureter|Spleen')
add('skin',r'(Epigastric|Gluteal|Hypochondriac|Hypogastric|Infrascapular|Inguinal|Lumbar|Sacral|Umbilical|Vertebral|Hip) region|Lateral region of (abdomen|thorax)')
out={}
for o in bpy.data.objects:
    if o.type not in('MESH','CURVE'):continue
    m0=re.fullmatch(r'(.*?)(?:\.([lr]))?',o.name)
    for k,rs in W.items():
        if any(re.fullmatch(r,m0[1]) for r in rs):
            try:
                me=o.to_mesh()
            except Exception as e: print('ERR',o.name,e);continue
            if not me or not len(me.vertices): print('EMPTY',o.name);continue
            bm=bmesh.new();bm.from_mesh(me)
            v=np.array([o.matrix_world@x.co for x in bm.verts]);bm.verts.index_update()
            fs=[[x.index for x in fc.verts] for fc in bm.faces]
            ed=[[x.index for x in e.verts] for e in bm.edges] if not fs else []
            nb=sum(e.is_boundary for e in bm.edges)
            out[o.name]=dict(k=k,v=v,f=fs,e=ed)
            print(k,o.name,len(v),len(fs),'open',nb,'bevel',getattr(o.data,'bevel_depth',None),v.min(0).round(3),v.max(0).round(3))
            bm.free();o.to_mesh_clear();break
pickle.dump(out,open('raw.pkl','wb'))

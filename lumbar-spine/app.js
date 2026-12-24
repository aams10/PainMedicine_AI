'use strict';
{
const $=(s,r=document)=>r.querySelector(s), T=THREE, V3=(a)=>new T.Vector3(a[0],a[1],a[2]);
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), rad=d=>d*Math.PI/180;
const tick=()=>new Promise(r=>setTimeout(r,0));

/* ---------- content ---------- */
const MODES={anatomy:'Realistic 3D',cartoon:'Cartoon',fluoro:'X-ray',ct:'CT',mri:'MRI',us:'Ultrasound',own:'Own image'};
const LEVELS=['L1-L2','L2-L3','L3-L4','L4-L5','L5-S1'];
const nice=l=>l.replace('-L','/').replace('-S','/S');
// Plain-language text shown when a structure is tapped. First match wins.
const INFO=[
[/^Vertebra/,'One of the building blocks of the spine. It carries your weight and protects the nerves behind it.'],
[/^Sacrum/,'The triangular bone at the base of the spine. It links the spine to the pelvis.'],
[/^Coccyx/,'The tailbone, at the very bottom of the spine.'],
[/^Hip bone/,'The pelvis. It meets the sacrum at the sacroiliac joint.'],
[/rib$/,'One of the lowest ribs.'],
[/^Intervertebral disc/,'A cushion between two vertebrae. It lets the back bend and absorbs load.'],
[/^Nucleus/,'The soft, water-rich centre of the disc. In a disc herniation this material pushes outward.'],
[/^Thecal sac/,'A fluid-filled sleeve that holds the nerves below the end of the spinal cord.'],
[/^Spinal cord/,'The end of the spinal cord. It normally stops around L1 to L2; below this there are only nerve roots.'],
[/^Cauda/,'The bundle of nerve roots running down inside the thecal sac to the legs, bladder and bowel.'],
[/root of spinal/,'A nerve root leaving the spinal canal.'],[/^Spinal ganglion/,'A swelling on the sensory nerve root that holds its nerve cells.'],
[/^Sciatic/,'The largest nerve in the body. It is formed from the L4 to S3 roots and runs down the back of the leg.'],
[/^Femoral nerve/,'Formed from L2 to L4. It supplies the front of the thigh.'],
[/nerve$/,'A nerve from the lumbosacral plexus.'],
[/^Multifidus/,'A deep muscle beside the spine that steadies each vertebra.'],
[/^(Longissimus|Iliocostalis|Spinalis)/,'Part of the erector spinae, the long muscles that keep you upright.'],
[/^Psoas/,'A deep muscle at the side of the spine that lifts the hip. The lumbar plexus runs through it.'],
[/^Quadratus/,'A muscle from the pelvis to the lowest rib. It bends the trunk sideways.'],
[/^Rotatores|^Interspinales|intertransvers/,'Small deep muscles joining one vertebra to the next.'],
[/^Latissimus/,'A broad, flat muscle covering the lower back.'],[/abdominal oblique|^Transversus|^Rectus/,'Part of the abdominal wall, which helps to support the trunk.'],
[/^Gluteus|^Piriformis/,'A buttock muscle that moves and steadies the hip.'],
[/^Ligamenta flava/,'Elastic ligaments between the laminae. Thickening here can narrow the canal.'],
[/ligament/i,'A strong band that holds bones together.'],[/fascia/,'A sheet of connective tissue wrapped around the back muscles.'],
[/aorta/,'The main artery of the body. It usually divides at about L4.'],[/vena cava/,'The main vein returning blood from the lower body to the heart.'],
[/arter/,'An artery, carrying blood from the heart.'],[/vein/,'A vein, returning blood to the heart.'],
[/^Kidney/,'The kidney. Seeing it on ultrasound means the beam is too far to the side for a spinal injection.'],
[/^Skin/,'The skin surface.']];
const infoFor=n=>(INFO.find(i=>i[0].test(n))||[0,''])[1];
const LAB={1:'Fat',2:'Skin',3:'Bone, hard outer layer',4:'Bone marrow',5:'Disc, outer ring (annulus)',6:'Disc, soft centre (nucleus)',10:'Multifidus muscle',11:'Longissimus muscle',12:'Iliocostalis muscle',13:'Spinalis muscle',14:'Quadratus lumborum muscle',15:'Psoas muscle',16:'Iliacus muscle',17:'Small deep back muscles',18:'Latissimus dorsi muscle',19:'Serratus posterior inferior muscle',20:'External oblique muscle',21:'Internal oblique muscle',22:'Transversus abdominis muscle',23:'Rectus abdominis muscle',24:'Gluteal muscles',25:'Piriformis muscle',30:'Ligamentum flavum',31:'Ligament or fascia',32:'Spinal fluid (CSF) in the thecal sac',33:'Spinal cord',34:'Artery',35:'Vein',36:'Nerve',37:'Kidney',38:'Bowel',39:'Liver',40:'Spleen',41:'Kidney collecting system'};
const PAIN={
disc:['Disc','The disc is the cushion between two bones. If it bulges or tears it can hurt the back, and if it presses on a nerve it can send pain down the leg.'],
facet:['Facet joints','Small paired joints at the back of the spine. When worn or inflamed they can ache, often more when leaning back or standing.'],
nerve:['Nerve root','A nerve leaving the spine. When it is pinched or irritated the pain, tingling or numbness can travel along the leg.'],
canal:['Spinal canal','The tunnel holding the nerves. If it narrows (stenosis), the legs may feel heavy or painful on walking and ease on sitting.'],
muscle:['Muscles','The muscles beside the spine can become tight, weak or strained and cause a broad ache.'],
si:['Sacroiliac joint','The joint between the spine and pelvis. It can cause pain low on one side, near the dimple of the back.']};
const FL={AP:[0,0],'Right oblique':[-28,0],'Left oblique':[28,0],Lateral:[90,0]};
const LAYERS={skin:'Skin',sup:'Outer muscles',deep:'Deep muscles',fascia:'Fascia',ligament:'Ligaments',bone:'Bones',disc:'Discs',nerve:'Nerves and sac',artery:'Arteries',vein:'Veins',organ:'Kidneys'};
const PRE={'Everything':'sup deep fascia ligament bone disc nerve artery vein organ','Deep muscles':'deep ligament bone disc nerve artery vein','Nerves and vessels':'bone disc nerve artery vein','Bones and discs':'bone disc ligament','Bones only':'bone'};
const SCAN={
tp:['Transverse processes','Probe lengthwise, 3 to 4 cm from the midline.','Finger-like shadows below short bright lines: the “trident sign”. Psoas lies between and deep to them.'],
ap:['Articular processes','Keep the probe lengthwise and slide towards the midline.','A continuous bright line of humps: the facet joints.'],
pso:['Interlaminar, oblique','From the humps, tilt the beam towards the midline.','A sawtooth line of laminae. In the gaps look for the ligamentum flavum and dura, then the back of the vertebral body.'],
ts:['Spinous process, across','Turn the probe across the back, over the midline.','A bright tip with a long dark shadow. This marks the midline.'],
ti:['Interlaminar, across','Slide up or down into the gap and tilt slightly towards the head.','A window into the canal: posterior dura first, then a second bright line from the back of the vertebral body.']};

/* ---------- state ---------- */
const S={a:'anatomy',b:'',lvl:'L4-L5',cur:[0,0,0],layers:new Set(PRE['Deep muscles'].split(' ')),half:true,pain:'',skinOp:.35,
 cam:{az:155,el:8,d:.54,t:[0,.015,.997]},fl:{r:0,t:0,inv:false,lab:true},ct:{p:'axial',win:'bone',zoom:true},mri:{p:'sagittal',w:'T2',zoom:true},
 us:{v:'pso',side:1,x:0,z:0,rot:0,tilt:0,depth:100,gain:1,lab:true,step:0},own:null,pick:null};
let M,PARTS,vol,NX=320,NY=270,NZ=300,OR=[-.16,-.135,.865],MM=.001;
const at=(x,y,z)=>{x=Math.round((x-OR[0])*1000);y=Math.round((y-OR[1])*1000);z=Math.round((z-OR[2])*1000);return x<0||y<0||z<0||x>=NX||y>=NY||z>=NZ?0:vol[x+NX*(y+NY*z)]};

/* ---------- loading ---------- */
const script=u=>new Promise((ok,no)=>{const s=el('script',{src:u});s.onload=ok;s.onerror=()=>no(Error('Could not load '+u));document.head.append(s)});
async function gunzip(b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const prog=(p,t)=>{$('#bar i').style.width=p+'%';$('#loadT').textContent=t};

/* ---------- 3D scene ---------- */
const COL={bone:0xe6d6b8,disc:0x9fc3cf,nucleus:0x5f9fb8,ligament:0xe9e2d0,fascia:0xe4d9cb,muscle:0xa23a30,artery:0xc81e1e,vein:0x2f57a8,nerve:0xf0c52e,dura:0xe8d9a0,organ:0x7c3029,skin:0xd9a184};
const TOON={bone:0xfff1d0,disc:0x4fc3e8,nucleus:0x2196c9,nerve:0xffc400,dura:0xffdf6b,skin:0xffc9a6,muscle:0xf0705f,artery:0xe83030,vein:0x3d6fe0,ligament:0xd8f0c0,fascia:0xeeeeee,organ:0xc0564b};
const SUP=/Latissimus|Serratus|oblique|Transversus|Rectus|Glut/;
let gl,scene,cam,toonScene,meshes=[],marker,probe,fan,fanTex,slice;
const layerOf=o=>o.g==='muscle'?(SUP.test(o.n)?'sup':'deep'):o.g==='nucleus'?'disc':o.g==='dura'?'nerve':o.g;
function material(g,n){
 const m=new T.MeshStandardMaterial({color:COL[g],roughness:{bone:.72,artery:.35,vein:.35,nerve:.45,disc:.4,muscle:.55}[g]||.6,side:T.DoubleSide});
 if(g==='fascia'||g==='ligament'){m.transparent=true;m.opacity=g==='fascia'?.35:.8}
 if(g==='skin'){m.side=T.FrontSide;m.transparent=true;m.opacity=S.skinOp;m.depthWrite=false}
 const mus=g==='muscle',bo=g==='bone';m.customProgramCacheKey=()=>mus?'muscle':bo?'bone':''; // keep the two shaders apart
 if(mus||bo)m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <color_fragment>',mus?`#include <color_fragment>
vec3 q=vP*1000.;float st=n3(vec3(q.xy*1.1,q.z*.05));float fi=n3(vec3(q.xy*2.6,q.z*.09)+9.);
diffuseColor.rgb*=.66+.55*st;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.32,.26),smoothstep(.6,.95,fi)*.35);`:`#include <color_fragment>
vec3 q=vP*1000.;float a=n3(q*.35)*.6+n3(q*1.3)*.4;diffuseColor.rgb*=.8+.34*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.42,.28),smoothstep(.62,.9,n3(q*.18+4.))*.28);`)};
 return m}
function grad(){const t=new T.DataTexture(new Uint8Array([150,150,150,255,215,215,215,255,255,255,255,255]),3,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t}
function buildScene(buf){
 const c=document.createElement('canvas');gl=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});
 gl.toneMapping=T.ACESFilmicToneMapping;
 scene=new T.Scene();cam=new T.PerspectiveCamera(32,1,.02,3);cam.up.set(0,0,1);
 const hemi=new T.HemisphereLight(0xfff3e8,0x5a3a34,1.5);scene.add(hemi);
 const key=new T.DirectionalLight(0xfff2e0,2.6),rim=new T.DirectionalLight(0xbfd4ff,.9);scene.add(key,rim,key.target,rim.target);scene.userData={key,rim,hemi};
 const gm=grad(),ink=new T.ShaderMaterial({side:T.BackSide,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*.0009;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.22,.09,.07,1.);}'});
 for(const o of PARTS){
  const q=new Uint16Array(buf,o.p,o.nv*3),p=new Float32Array(o.nv*3);for(let i=0;i<p.length;i++)p[i]=o.lo[i%3]+q[i]/65535*o.e[i%3];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setIndex(new T.BufferAttribute(o.w?new Uint32Array(buf,o.i,o.ni):new Uint16Array(buf,o.i,o.ni),1));
  // mirrored parts arrive inside out: use the signed volume to turn them the right way
  {const ix=g.index.array;let V=0;const a=o.lo;for(let i=0;i<ix.length;i+=3){const[A,B,C]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3],x=p[A]-a[0],y=p[A+1]-a[1],z=p[A+2]-a[2],d=p[B]-a[0],e=p[B+1]-a[1],f=p[B+2]-a[2],h=p[C]-a[0],k=p[C+1]-a[1],l=p[C+2]-a[2];V+=x*(e*l-f*k)-y*(d*l-f*h)+z*(d*k-e*h)}
   if(V<0)for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}}
  g.computeVertexNormals();
  const m=new T.Mesh(g,material(o.g,o.n));m.userData={...o,real:m.material,layer:layerOf(o),side:o.s==='Left'?1:o.s==='Right'?-1:0};
  m.userData.toon=new T.MeshToonMaterial({color:TOON[o.g],gradientMap:gm,side:T.DoubleSide});
  if(o.g==='skin'){m.renderOrder=9;m.userData.toon.transparent=true;m.userData.toon.opacity=.2;m.userData.toon.depthWrite=false}
  if(/bone|disc|nerve|dura/.test(o.g)&&!/Multif/.test(o.n)){const e=new T.Mesh(g,ink);e.visible=false;e.raycast=()=>{};m.add(e);m.userData.ink=e}
  scene.add(m);meshes.push(m)}
 marker=new T.Group();scene.add(marker);
 // ultrasound probe and beam
 probe=new T.Group();
 const body=new T.Mesh(new T.CylinderGeometry(.013,.017,.075,28),new T.MeshStandardMaterial({color:0xf2f2ef,roughness:.35}));body.scale.set(1.35,1,.8);body.position.y=.058;
 const head=new T.Mesh(new T.CylinderGeometry(.05,.05,.017,40,1,false,-Math.PI/6,Math.PI/3),new T.MeshStandardMaterial({color:0x39424a,roughness:.5,side:T.DoubleSide}));head.rotation.set(Math.PI/2,0,0);head.rotation.z=0;head.position.y=.05;
 const nose=new T.Mesh(new T.BoxGeometry(.05,.016,.018),new T.MeshStandardMaterial({color:0x39424a,roughness:.5}));nose.position.y=.014;
 const dot=new T.Mesh(new T.SphereGeometry(.0035,16,12),new T.MeshBasicMaterial({color:0x35d06a}));dot.position.set(-.02,.03,.012);
 const cable=new T.Mesh(new T.CylinderGeometry(.003,.004,.05,12),new T.MeshStandardMaterial({color:0x333333}));cable.position.y=.12;
 probe.add(body,nose,dot,cable);scene.add(probe);
 fan=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false,toneMapped:false}));fan.renderOrder=8;fan.raycast=()=>{};scene.add(fan);
 slice=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xff8a75,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));slice.renderOrder=8;slice.raycast=()=>{};scene.add(slice);
}
/* landmarks for a disc level */
function spots(k){const u=S.lvl.split('-')[0],d=M.v[u],z=M.d[S.lvl].z,D=[0,d.body[1]+(z-d.body[2])*-.12,z];
 if(k==='disc')return[[0,discY(z),z]];
 if(k==='facet')return[[d.iap[0],d.iap[1]-.003,d.iap[2]+.009],[-d.iap[0],d.iap[1]-.003,d.iap[2]+.009]];
 if(k==='nerve'){const y=canalY(z+.006);return[[.019,y-.001,z+.006],[-.019,y-.001,z+.006]]}
 if(k==='canal')return[[0,canalY(z),z]];
 if(k==='muscle')return[[.03,.066,z],[-.03,.066,z]];
 return[[.043,.047,.945],[-.043,.047,.945]]}
let CY=[];const canalY=z=>CY[clamp(Math.round((z-OR[2])*1000),0,NZ-1)]||.03;
function discY(z){let n=0,s=0;for(let y=0;y<NY;y++){const l=vol[160+NX*(y+NY*Math.round((z-OR[2])*1000))];if(l===5||l===6){n++;s+=y}}return n?s/n*MM+OR[1]:0}
function findCanal(){for(let z=0;z<NZ;z++){let n=0,s=0;for(let y=0;y<NY;y++){const l=vol[160+NX*(y+NY*z)];if(l===32||l===33){n++;s+=y}}CY[z]=n?s/n*MM+OR[1]:CY[z-1]}for(let z=NZ-1;z>=0;z--)if(!CY[z])CY[z]=CY[z+1]}

function draw3D(P){
 const toon=P.mode==='cartoon',other=P===panes[0]?panes[1]:panes[0],us=other&&other.mode==='us'&&S.b,sl=other&&S.b&&(other.mode==='ct'||other.mode==='mri')&&other.mode;
 const L=toon?new Set(['bone','disc','nerve'].concat(S.layers.has('skin')?['skin']:[])):S.layers;
 const [u,l]=S.lvl.split('-');
 for(const m of meshes){const o=m.userData;m.material=toon?o.toon:o.real;if(o.ink)o.ink.visible=toon;
  let v=L.has(o.layer);
  if(us&&o.g==='skin')v=true;
  if(!toon&&(o.layer==='deep'||o.layer==='sup'||o.g==='fascia')&&(us?o.side===S.us.side||o.layer==='sup':S.half&&o.side<0))v=false;
  if(toon&&/plexus|obturator|ilio-ing|iliohyp|genitof|lateral fem|superior glut|rib$/i.test(o.n))v=false;
  if(toon&&o.n==='Hip bone'&&o.side===(Math.sin(rad(S.cam.az))>=0?1:-1))v=false;
  m.visible=v;
  if(o.g==='skin')m.material.opacity=us?.22:toon?.2:S.skinOp;
  const hot=o.n==='Vertebra '+u||o.n==='Vertebra '+l,pk=S.pick===m;
  if(m.material.emissive)m.material.emissive.setHex(pk?0x7a2a00:0);
  if(toon&&o.g==='bone')m.material.color.setHex(hot?0xffe08a:TOON.bone);
  if(!toon&&o.g==='bone')m.material.color.setHex(hot?0xf6e2b4:COL.bone)}
 marker.clear();
 if(S.pain)for(const p of spots(S.pain)){const s=S.pain==='muscle'?.017:S.pain==='disc'?.017:.0085;
  for(const [r,a] of[[1,.55],[1.5,.22]]){const b=new T.Mesh(new T.SphereGeometry(s*r,28,20),new T.MeshBasicMaterial({color:0xff2a12,transparent:true,opacity:a,depthTest:false,depthWrite:false,toneMapped:false}));if(S.pain==='disc')b.scale.z=.45;b.position.set(...p);b.renderOrder=20;b.raycast=()=>{};marker.add(b)}}
 probe.visible=fan.visible=!!us;slice.visible=!!sl;
 if(us)placeProbe();
 if(sl){const p=S[sl].p,c=S.cur;slice.rotation.set(0,0,0);if(p==='axial'){slice.scale.set(.3,.24,1);slice.position.set(0,0,c[2])}else if(p==='sagittal'){slice.rotation.set(0,Math.PI/2,0);slice.scale.set(.3,.24,1);slice.position.set(c[0],0,1.015)}else{slice.rotation.set(Math.PI/2,0,0);slice.scale.set(.3,.3,1);slice.position.set(0,c[1],1.015)}}
 const c=S.cam,az=rad(c.az),e=rad(c.el),t=V3(c.t),asp=P.w/P.h,d=c.d*Math.max(1,.85/asp);
 cam.aspect=asp;cam.position.set(t.x+d*Math.cos(e)*Math.cos(az-Math.PI/2),t.y-d*Math.cos(e)*Math.sin(az-Math.PI/2)*1,t.z+d*Math.sin(e));
 cam.position.y=t.y-d*Math.cos(e)*Math.cos(az);cam.position.x=t.x+d*Math.cos(e)*Math.sin(az);
 cam.lookAt(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 scene.userData.hemi.intensity=toon?1.25:1.5;scene.userData.key.intensity=toon?1.7:2.6;const {key,rim}=scene.userData,r=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),bk=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,2);
 key.position.copy(t).addScaledVector(r,-.5).addScaledVector(up,.7).addScaledVector(bk,.8);key.target.position.copy(t);
 rim.position.copy(t).addScaledVector(r,.8).addScaledVector(up,.1).addScaledVector(bk,-.3);rim.target.position.copy(t);
 gl.setPixelRatio(1);gl.setSize(P.w,P.h,false);gl.setClearColor(toon?0xffdcc0:0x1b110f,1);gl.toneMapping=toon?T.NoToneMapping:T.ACESFilmicToneMapping;gl.render(scene,cam);gl.toneMapping=T.ACESFilmicToneMapping;
 P.g.drawImage(gl.domElement,0,0);
 if(toon){const pr=p=>{const q=V3(p).project(cam);return[(q.x+1)/2*P.w,(1-q.y)/2*P.h]},z=M.d[S.lvl].z,v=M.v[u];
  const sg=Math.sin(rad(c.az))>=0?1:-1;
  const A=[['Bone ('+u+')',[sg*.02,v.body[1],v.body[2]],-.13],['Disc: the cushion',[sg*.0225,discY(z),z],-.01],['Nerve',[sg*.02,canalY(z)-.002,z+.006],.13]];const back=pr([0,.06,z])[0]>pr([0,0,z])[0];for(const[t,p,dy]of A)note(P,pr(p),t,(t==='Nerve')===back?1:-1,dy)}
}
function note(P,p,t,side,dy){const g=P.g,k=P.dpr,x=side<0?P.w*.05:P.w*.95,y=clamp(p[1]+dy*P.h,P.h*.16,P.h*.9);g.font=`700 ${17*k}px Figtree,sans-serif`;const w=g.measureText(t).width+20*k,bx=side<0?x:x-w;
 g.strokeStyle='#3a1a12';g.lineWidth=2.5*k;g.beginPath();g.moveTo(side<0?bx+w:bx,y);g.lineTo(p[0],p[1]);g.stroke();g.fillStyle='#3a1a12';g.beginPath();g.arc(p[0],p[1],5*k,0,7);g.fill();
 g.fillStyle='#fff';g.beginPath();g.roundRect(bx,y-17*k,w,34*k,8*k);g.fill();g.stroke();g.fillStyle='#3a1a12';g.textBaseline='middle';g.fillText(t,bx+10*k,y+k)}

/* ---------- fluoroscopy: X-ray projection through the volume ---------- */
let drr;
function buildDRR(){
 const mu=new Uint8Array(256).fill(20);mu[0]=0;mu[1]=17;mu[2]=20;mu[3]=235;mu[4]=92;mu[38]=14;
 const d=new Uint8Array(vol.length);for(let i=0;i<d.length;i++)d[i]=mu[vol[i]];
 const t=new T.Data3DTexture(d,NX,NY,NZ);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{v:{value:t},c:{value:new T.Vector3},r:{value:new T.Vector3},u:{value:new T.Vector3},d:{value:new T.Vector3},s:{value:new T.Vector2},inv:{value:0}},depthTest:false,
 vertexShader:'out vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float;precision highp sampler3D;in vec2 q;out vec4 o;uniform sampler3D v;uniform vec3 c,r,u,d;uniform vec2 s;uniform float inv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 O=c+r*q.x*s.x+u*q.y*s.y,B0=vec3(-.16,-.135,.865),B=vec3(.32,.27,.3);
vec3 iv=1./(d+vec3(1e-6)),a=(B0-O)*iv,b=(B0+B-O)*iv,mn=min(a,b),mx=max(a,b);float t0=max(mn.x,max(mn.y,mn.z)),t1=min(mx.x,min(mx.y,mx.z)),A=0.;
if(t1>t0){float n=ceil((t1-t0)/.0009),dt=(t1-t0)/n;for(float i=.5;i<n;i++)A+=texture(v,(O+d*(t0+i*dt)-B0)/B).r*dt;}
float I=exp(-max(0.,A-.012)*52.);I=pow(clamp(I*1.35,0.,1.),.62);I+=(h(gl_FragCoord.xy)-.5)*.035;
float R=length(q*vec2(s.x/min(s.x,s.y),s.y/min(s.x,s.y)));float ed=smoothstep(.98,.965,R);if(inv>.5)I=1.-I;I=mix(0.,I,ed);o=vec4(vec3(I),1.);}`});
 const sc=new T.Scene();const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);drr={sc,m,cam:new T.Camera}}
function flBasis(){const a=rad(S.fl.r),e=rad(S.fl.t);
 // AP: patient viewed from behind (prone, as in the procedure room): right of screen = patient's right
 const back=new T.Vector3(Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e)),d=back.clone().negate(),r=new T.Vector3().crossVectors(d,new T.Vector3(0,0,1)).normalize(),u=new T.Vector3().crossVectors(r,d);return{d,r,u}}
function drawFl(P){if(!drr)buildDRR();const {d,r,u}=flBasis(),U=drr.m.uniforms,c=new T.Vector3(0,canalY(S.cur[2])-.005,S.cur[2]),h=.078,mn=Math.min(P.w,P.h);
 U.c.value.copy(c);U.r.value.copy(r);U.u.value.copy(u);U.d.value.copy(d);U.s.value.set(h*P.w/mn,h*P.h/mn);U.inv.value=S.fl.inv?1:0;
 gl.setPixelRatio(1);const tm=gl.toneMapping;gl.toneMapping=T.NoToneMapping;const k=Math.min(1,700/mn);gl.setSize(Math.round(P.w*k),Math.round(P.h*k),false);gl.render(drr.sc,drr.cam);gl.toneMapping=tm;
 P.g.imageSmoothingQuality='high';P.g.drawImage(gl.domElement,0,0,P.w,P.h);
 const pr=p=>{const q=V3(p).sub(c);return[P.w/2+q.dot(r)/h*mn/2,P.h/2-q.dot(u)/h*mn/2]};
 if(S.pain)for(const p of spots(S.pain))ring(P,pr(p));
 if(S.fl.lab){const n=S.lvl.split('-')[0],v=M.v[n],fx=p=>[-p[0],p[1],p[2]],R=S.fl.r,near=R>=0?1:-1,sd=p=>near>0?p:fx(p),ob=Math.abs(R)>12&&Math.abs(R)<55,la=Math.abs(R)>=55;
  const L=la?[['Vertebral body '+n,v.body],['Disc '+nice(S.lvl),[0,discY(M.d[S.lvl].z),M.d[S.lvl].z]],['Spinous process',[0,v.sp[1]-.008,v.sp[2]+.002]],['Foramen',[0,canalY(M.d[S.lvl].z+.007)-.004,M.d[S.lvl].z+.007]]]
   :ob?[['Eye: pedicle',sd(v.ped)],['Nose: transverse process',sd([v.tp[0]-.006,v.tp[1],v.tp[2]])],['Ear: superior articular process',sd([v.sap[0],v.sap[1],v.sap[2]-.003])],['Neck: pars',sd(v.pars)],['Front leg: inferior articular process',sd([v.iap[0],v.iap[1],v.iap[2]+.004])]]
   :[['Pedicle',v.ped],['Pedicle',fx(v.ped)],['Spinous process '+n,v.sp],['Transverse process',[v.tp[0]-.004,v.tp[1],v.tp[2]]],['Disc '+nice(S.lvl),[0,discY(M.d[S.lvl].z),M.d[S.lvl].z]]];
  labels(P,L.map(([t,p])=>[t,...pr(p)]))}}
function ring(P,p){const g=P.g;g.strokeStyle='#ff5a3c';g.lineWidth=3*P.dpr;g.beginPath();g.arc(p[0],p[1],15*P.dpr,0,7);g.stroke()}
// labels go to the two margins, spread so they never overlap
function labels(P,L){const g=P.g,k=P.dpr;g.font=`600 ${14*k}px Figtree,sans-serif`;g.textBaseline='middle';
 for(const s of[-1,1]){const A=L.filter(l=>(l[1]<P.w/2?-1:1)===s).sort((a,b)=>a[2]-b[2]);let y=66*k;const need=A.length*27*k;
  A.forEach((l,i)=>{let ty=Math.max(y,Math.min(l[2],P.h-20*k-(A.length-1-i)*27*k));y=ty+27*k;const w=g.measureText(l[0]).width,x=s<0?10*k:P.w-10*k-w;
   g.strokeStyle='rgba(255,214,90,.9)';g.lineWidth=1.3*k;g.beginPath();g.moveTo(s<0?x+w+5*k:x-5*k,ty);g.lineTo(l[1],l[2]);g.stroke();g.fillStyle='#ffd65a';g.beginPath();g.arc(l[1],l[2],3*k,0,7);g.fill();
   g.fillStyle='rgba(0,0,0,.72)';g.fillRect(x-5*k,ty-12*k,w+10*k,24*k);g.fillStyle='#ffe9a8';g.fillText(l[0],x,ty+k)})}}

/* ---------- CT and MRI slices ---------- */
const lut=(d,o)=>{const a=new Float32Array(256).fill(d);for(const k in o)a[k]=o[k];return a};
const mus=v=>Object.fromEntries([...Array(16)].map((_,i)=>[i+10,v]));
const HU=lut(50,{...mus(58),0:-1000,1:-100,2:20,3:950,4:230,5:85,6:70,30:70,31:60,32:12,33:38,34:48,35:44,36:35,37:36,38:10,39:58,40:50,41:5});
const TW={T2:lut(60,{...mus(52),0:0,1:172,2:120,3:8,4:112,5:28,6:182,30:22,31:16,32:240,33:112,34:4,35:10,36:92,37:150,38:120,39:62,40:120,41:235}),
 T1:lut(80,{...mus(82),0:0,1:215,2:110,3:8,4:138,5:62,6:72,30:62,31:20,32:26,33:92,34:4,35:10,36:80,37:80,38:70,39:105,40:75,41:35})};
const WIN={bone:[450,1800],soft:[45,380]};
const NOI=new Float32Array(4096);{let s=7;for(let i=0;i<4096;i++){s=(s*16807)%2147483647;NOI[i]=s/2147483647}}
const hn=(x,y,z)=>NOI[((x*73856093)^(y*19349663)^(z*83492791))&4095];
function sn(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=x-X,g=y-Y,h=z-Z,a=(i,j)=>hn(X+i,Y+j,Z)*(1-h)+hn(X+i,Y+j,Z+1)*h;return(a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g}
function view(m,P){const c=S[m],a=c.p,ctr=[0,.02,S.cur[2]],asp=P.w/P.h;let H=c.zoom?(a==='axial'?.125:.185):(a==='axial'?.27:.31);let W=H*asp,need=c.zoom?(a==='axial'?.15:.13):(a==='sagittal'?.27:.32);if(W<need){W=need;H=W/asp}
 const z0=c.zoom&&a!=='axial'?clamp(S.cur[2],.95,1.075):1.015;const y0=a==='axial'?(c.zoom?canalY(S.cur[2])+.004:0):(c.zoom?canalY(S.cur[2]):0);
 return{W,H,to:(u,v)=>a==='axial'?[(u-.5)*W,(v-.5)*H+y0,S.cur[2]]:a==='sagittal'?[S.cur[0],(u-.5)*W+y0,(.5-v)*H+z0]:[(u-.5)*W,S.cur[1],(.5-v)*H+z0],
  from:p=>a==='axial'?[p[0]/W+.5,(p[1]-y0)/H+.5]:a==='sagittal'?[(p[1]-y0)/W+.5,.5-(p[2]-z0)/H]:[p[0]/W+.5,.5-(p[2]-z0)/H]}}
const tmp=document.createElement('canvas');
function drawSlice(P,m){const c=S[m],vw=P.vw=view(m,P),k=Math.min(1,430/Math.max(P.w,P.h)),w=Math.round(P.w*k),h=Math.round(P.h*k);tmp.width=w;tmp.height=h;const g=tmp.getContext('2d'),im=g.createImageData(w,h),D=im.data;
 const tri=(L,x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);if(X<0||Y<0||Z<0||X>NX-2||Y>NY-2||Z>NZ-2)return L[0];const f=x-X,e=y-Y,n=z-Z,o=X+NX*Y+NX*NY*Z,q=NX*NY;return((L[vol[o]]*(1-f)+L[vol[o+1]]*f)*(1-e)+(L[vol[o+NX]]*(1-f)+L[vol[o+NX+1]]*f)*e)*(1-n)+((L[vol[o+q]]*(1-f)+L[vol[o+q+1]]*f)*(1-e)+(L[vol[o+q+NX]]*(1-f)+L[vol[o+q+NX+1]]*f)*e)*n};
 const mr=m==='mri',L=mr?TW[c.w]:HU,[wc,ww]=mr?[122,245]:WIN[c.win],gr=mr?13:c.win==='bone'?120:26;
 const A=vw.to(0,0),B=vw.to(1,0),C=vw.to(0,1),t=i=>(A[i]-OR[i])*1000,du=[0,1,2].map(i=>(B[i]-A[i])*1000/w),dv=[0,1,2].map(i=>(C[i]-A[i])*1000/h),YZ=NX*NY;
 for(let j=0,q=0;j<h;j++)for(let i=0;i<w;i++,q+=4){const x=t(0)+du[0]*i+dv[0]*j,y=t(1)+du[1]*i+dv[1]*j,z=t(2)+du[2]*i+dv[2]*j,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let v=mr?0:-1000;
  if(X>=0&&Y>=0&&Z>=0&&X<NX-1&&Y<NY-1&&Z<NZ-1){const f=x-X,e=y-Y,n=z-Z,o=X+NX*Y+YZ*Z,l=vol[o+(f>.5?1:0)+(e>.5?NX:0)+(n>.5?YZ:0)];
   v=(tri(L,x+.45,y+.45,z+.45)+tri(L,x-.45,y-.45,z+.45)+tri(L,x+.45,y-.45,z-.45)+tri(L,x-.45,y+.45,z-.45))/4;
   if(l>0){const a=sn(x*.45,y*.45,z*.3);
    if(l>=10&&l<=25){const s=sn(x*.5,y*.5,z*.05);if(s>.7)v+=(L[1]-v)*(s-.7)*1.6;v+=(a-.5)*gr*.5}
    else if(l===4)v+=(sn(x*1.1,y*1.1,z*.8)-.5)*(mr?34:230);
    else if(l===1){const s=sn(x*.12,y*.2,z*.12);v+=(s-.5)*(mr?46:16)}
    else if(l===32&&z<233){const s=sn(x*1.25,y*1.25,z*.04);if(s>.6)v+=(L[36]-v)*Math.min(.75,(s-.6)*2.6)*Math.min(1,(233-z)/25)}
    else if(l===38)v+=(a-.5)*(mr?120:60);else v+=(a-.5)*gr}}
  v=clamp((v-wc)/ww+.5,0,1)*250+(NOI[(i*131+j*7919)&4095]-.5)*(mr?11:9);D[q]=D[q+1]=D[q+2]=v;D[q+3]=255}
 g.putImageData(im,0,0);P.g.imageSmoothingEnabled=true;P.g.imageSmoothingQuality='high';P.g.drawImage(tmp,0,0,P.w,P.h);
 const [u,v]=vw.from(S.cur),G=P.g,x=u*P.w,y=v*P.h,e=P.dpr;G.strokeStyle='rgba(255,138,117,.75)';G.lineWidth=e;G.beginPath();for(const[a,b,c2,d]of[[x,0,x,y-12*e],[x,y+12*e,x,P.h],[0,y,x-12*e,y],[x+12*e,y,P.w,y]]){G.moveTo(a,b);G.lineTo(c2,d)}G.stroke();
 if(S.pain)for(const p of spots(S.pain)){const i=c.p==='axial'?2:c.p==='sagittal'?0:1;if(Math.abs(p[i]-S.cur[i])<.012){const[a,b]=vw.from(p);ring(P,[a*P.w,b*P.h])}}
 const E=c.p==='sagittal'?['Front','Back']:['Right','Left'];G.font=`600 ${14*e}px Figtree,sans-serif`;G.fillStyle='#fff';G.textBaseline='middle';G.shadowColor='#000';G.shadowBlur=4*e;G.fillText(E[0],10*e,P.h/2);G.fillText(E[1],P.w-10*e-G.measureText(E[1]).width,P.h/2);G.shadowBlur=0}

/* ---------- ultrasound ---------- */
const SK=(x,z)=>{for(let y=NY-1;y>NY/2;y--)if(at(x,y*MM+OR[1],z))return y*MM+OR[1];return .1};
function usBasis(){const u=S.us,skin=SK(u.x,u.z),long=u.rot;
 // rot 0 = lengthwise (screen left = head), 90 = across (screen left = patient's left)
 const a=rad(long),lat=new T.Vector3(-Math.sin(a),0,-Math.cos(a));let d=new T.Vector3(0,-1,0);
 const el=new T.Vector3().crossVectors(lat,d);d.applyAxisAngle(lat,0);const t=rad(u.tilt);
 // tilt moves the beam out of its own plane: medially when lengthwise, towards the head when across
 const dir=long<45?new T.Vector3(-(Math.sign(u.x)||1),0,0):new T.Vector3(0,0,1);d=d.multiplyScalar(Math.cos(t)).addScaledVector(dir.addScaledVector(lat,-dir.dot(lat)).normalize(),Math.sin(t)).normalize();
 return{o:new T.Vector3(u.x,skin,u.z),lat,d,el}}
const RC=.05,HA=rad(31),NL=220,NS=460;const usC=document.createElement('canvas');usC.width=640;usC.height=560;let usI,usLab=[],pol=new Float32Array(NL*NS),plab=new Uint8Array(NL*NS),vis=new Float32Array(NL*NS);
const EC=lut(.3,{...mus(.2),0:.02,1:.23,2:.75,3:1,4:.02,5:.2,6:.12,30:.62,31:.72,32:.012,33:.12,34:.02,35:.02,36:.5,37:.2,38:.45,39:.32,40:.3,41:.55});
const AT=lut(.05,{0:.0,3:9,4:9,38:.25,5:.09,32:.0,34:.01,35:.01});
function simUS(){const {o,lat,d}=usBasis(),dep=S.us.depth*MM,ds=dep/NS,ap=o.clone().addScaledVector(d,-RC+.003);
 for(let i=0;i<NL;i++){const a=(i/(NL-1)*2-1)*HA,dx=lat.x*Math.sin(a)+d.x*Math.cos(a),dy=lat.y*Math.sin(a)+d.y*Math.cos(a),dz=lat.z*Math.sin(a)+d.z*Math.cos(a);let I=1,pr=1,inside=false,sinceBone=1e9;
  for(let j=0;j<NS;j++){const r=RC+j*ds,x=ap.x+dx*r,y=ap.y+dy*r,z=ap.z+dz*r;let l=at(x,y,z);if(l)inside=true;else if(!inside)l=1;else l=y<0?0:1;
   const mx=x*1000,my=y*1000,mz=z*1000;let e=EC[l];
   if(l>=10&&l<=25){const s=sn(mx*.55+my*.12,my*1.15,mz*.07);e+=s>.62?(s-.62)*1.5:0}
   else if(l===1){const s=sn(mx*.16,my*.75,mz*.16);e+=s>.62?(s-.62)*1.2:0}
   let refl=0;if(l!==pr){const A=EC[l],B=EC[pr];refl=(l===32||pr===32)?.75:(l>=10&&pr>=10&&l<=25&&pr<=25)?.5:Math.min(.45,Math.abs(A-B)*.9)}
   if((l===3||l===4)&&sinceBone>1e8){sinceBone=0}
   if(sinceBone<1e8){const t=sinceBone*1000;e=t<1.7?1.35:.05*Math.exp(-t/14);sinceBone+=ds;if(t>=1.7)I=Math.min(I,.35);refl=0;vis[i*NS+j]=t<1.7?I:0}
   else vis[i*NS+j]=I;
   pol[i*NS+j]=I*(e+refl);plab[i*NS+j]=l;I*=Math.exp(-AT[l]*ds*100*.55);pr=l}}
 // speckle, then lateral blur that widens with depth
 const out=new Float32Array(NL*NS),g=S.us.gain;
 for(let i=0;i<NL;i++)for(let j=0;j<NS;j++){const sp=.42+1.1*NOI[(i*2741+(j>>1)*613+((S.us.x*4000+S.us.z*9000)|0)*37)&4095]*(.55+.9*NOI[(i*97+j*1511)&4095]);out[i*NS+j]=pol[i*NS+j]*sp}
 usI=new Float32Array(NL*NS);for(let i=0;i<NL;i++)for(let j=0;j<NS;j++){let s=0,w=0;for(let k=-2;k<=2;k++){const a=clamp(i+k,0,NL-1),f=k?(.55/Math.abs(k)):1;s+=f*(out[a*NS+j]*2+out[a*NS+Math.max(0,j-1)]+out[a*NS+Math.min(NS-1,j+1)]);w+=f*4}usI[i*NS+j]=Math.pow(clamp(s/w*g*1.15,0,1),.72)}
 // scan conversion
 const W=usC.width,H=usC.height,c=usC.getContext('2d'),im=c.createImageData(W,H),D=im.data,top=RC*Math.cos(HA),sc=usC.sc=Math.min((H-6)/(RC+dep-top),(W-6)/(2*(RC+dep)*Math.sin(HA)));usC.top=top;
 for(let y=0,q=0;y<H;y++)for(let x=0;x<W;x++,q+=4){const X=(x-W/2)/sc,Y=y/sc+top,r=Math.hypot(X,Y),a=Math.atan2(X,Y);let v=0;D[q+3]=0;if(r>=RC&&r<RC+dep&&Math.abs(a)<=HA){const fi=(a/HA+1)/2*(NL-1),fj=(r-RC)/ds,i=Math.min(NL-2,fi|0),j=Math.min(NS-2,fj|0),u=fi-i,w=fj-j;v=(usI[i*NS+j]*(1-u)+usI[(i+1)*NS+j]*u)*(1-w)+(usI[i*NS+j+1]*(1-u)+usI[(i+1)*NS+j+1]*u)*w;D[q+3]=255}
  v*=255;D[q]=v;D[q+1]=v;D[q+2]=v*1.02}
 c.putImageData(im,0,0);
 // labels: strongest visible patch of each tissue
 const G=[['Multifidus',[10]],['Erector spinae',[11,12,13]],['Psoas',[15]],['Quadratus lumborum',[14]],['Ligamentum flavum',[30]],['Thecal sac',[32,33]],['Kidney',[37,41]]];usLab=[];
 const put=(t,p)=>{if(p.length<45)return;let mi=0,mj=0;for(const[i,j]of p){mi+=i;mj+=j}mi/=p.length;mj/=p.length;let b=p[0],bd=1e9;for(const q of p){const e=((q[0]-mi)*2)**2+(q[1]-mj)**2;if(e<bd){bd=e;b=q}}usLab.push([t,...xy(b[0],b[1])])};
 const xy=(i,j)=>{const a=(i/(NL-1)*2-1)*HA,r=RC+j*ds;return[W/2+r*Math.sin(a)*sc,(r*Math.cos(a)-top)*sc]};
 for(const[t,ls]of G){const p=[];for(let i=0;i<NL;i+=2)for(let j=0;j<NS;j+=2)if(ls.includes(plab[i*NS+j])&&vis[i*NS+j]>.3)p.push([i,j]);put(t,p)}
 const f=[],b=[];let csf=0;for(let i=0;i<NL;i++){let s=false;for(let j=0;j<NS;j++){const l=plab[i*NS+j];if(l===32||l===33){s=true;if(vis[i*NS+j]>.3)csf++}if(l===3||l===4){(s?b:f).push([i,j]);break}}}
 const small={tp:'Transverse process',ap:'Facet joints',pso:'Lamina',ts:'Spinous process',ti:'Lamina or facet'}[S.us.v]||'Bone surface';
 for(const [t,p]of[[small,f],['Back of vertebral body',b]])if(p.length>4){const s=[...p].sort((a,b)=>a[1]-b[1]);const q=s[Math.floor(s.length*(t===small&&/^t[si]$/.test(S.us.v)?.15:.5))];usLab.push([t,...xy(...q)])}
 if(S.us.v==='tp'&&f.length>20){const md=[...f].sort((a,b)=>a[1]-b[1])[f.length>>1][1],c=f.filter(q=>q[1]<md-.011/ds);if(c.length>12)usLab.push(['Iliac crest',...xy(...c[c.length>>1])])}
 S.csf=csf}
let usDirty=true;const needUS=()=>{if(usDirty){simUS();usDirty=false;if(fanTex)fanTex.needsUpdate=true}};
function drawUS(P){needUS();const g=P.g;g.fillStyle='#000';g.fillRect(0,0,P.w,P.h);const m=64*P.dpr,k=Math.min(P.w/usC.width,(P.h-m-8*P.dpr)/usC.height),x=(P.w-usC.width*k)/2;g.imageSmoothingQuality='high';g.drawImage(usC,x,m,usC.width*k,usC.height*k);
 g.fillStyle='#35d06a';g.beginPath();g.arc(x+usC.width*k*.2,m+6*P.dpr,5*P.dpr,0,7);g.fill();
 g.fillStyle='#bbb';g.font=`${13*P.dpr}px Figtree,sans-serif`;g.textBaseline='middle';for(let d=20;d<S.us.depth;d+=20){const y=m+(RC+d*MM-usC.top)*usC.sc*k;g.fillRect(P.w-14*P.dpr,y,8*P.dpr,P.dpr);if(!S.us.lab){const t=d/10+' cm';g.fillText(t,P.w-20*P.dpr-g.measureText(t).width,y)}}
 if(S.us.lab)labels(P,usLab.map(([t,a,b])=>[t,x+a*k,m+b*k]))}
function placeProbe(){needUS();const {o,lat,d}=usBasis(),up=d.clone().negate(),z=new T.Vector3().crossVectors(lat,up);probe.position.copy(o);probe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(lat,up,z));
 const dep=S.us.depth*MM,n=30,p=[],uv=[],ix=[],ap=o.clone().addScaledVector(d,-RC+.003);
 for(let i=0;i<=n;i++){const a=(i/n*2-1)*HA;for(const r of[RC,RC+dep]){const q=ap.clone().addScaledVector(lat,Math.sin(a)*r).addScaledVector(d,Math.cos(a)*r);p.push(q.x,q.y,q.z);uv.push((usC.width/2+Math.sin(a)*r*usC.sc)/usC.width,1-(Math.cos(a)*r-usC.top)*usC.sc/usC.height)}if(i)ix.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
 fan.geometry.dispose();const g=fan.geometry=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 if(!fanTex){fanTex=new T.CanvasTexture(usC);fanTex.colorSpace=T.SRGBColorSpace;fan.material.map=fanTex;fan.material.needsUpdate=true}fanTex.needsUpdate=true}
function setView(v){const u=S.us,d=M.d[S.lvl],n=S.lvl.split('-')[0],q=M.v[n],s=u.side;u.v=v;
 Object.assign(u,v==='tp'?{x:s*.034,z:d.z,rot:0,tilt:0}:v==='ap'?{x:s*.019,z:d.z,rot:0,tilt:0}:v==='pso'?{x:s*.017,z:d.z-.004,rot:0,tilt:14}:v==='ts'?{x:0,z:q.sp[2]+.002,rot:90,tilt:0}:{x:0,z:d.win,rot:90,tilt:d.tilt});usDirty=true}

/* ---------- panes ---------- */
const panes=[];
function mkPane(i){const c=el('canvas'),cap=el('div',{className:'cap'}),tag=el('div',{className:'tag'}),box=el('div',{className:'pane'},c,cap,tag),P={c,cap,tag,box,i,g:c.getContext('2d')};panes[i]=P;$('#stage').append(box);
 const pt=new Map();let moved=0,pd=0;
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pd=0});
 c.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(pt.size===2){const[a,b]=[...pt.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd&&is3(P))S.cam.d=clamp(S.cam.d*pd/D,.1,1.1);pd=D;return redraw()}
  if(is3(P)){if(e.shiftKey||e.buttons===2){const k=S.cam.d*.0011,a=rad(S.cam.az);S.cam.t[2]=clamp(S.cam.t[2]+dy*k,.86,1.17);S.cam.t[0]-=dx*k*Math.cos(a)}else{S.cam.az-=dx*.45;S.cam.el=clamp(S.cam.el+dy*.35,-85,85)}}
  else if(P.mode==='fluoro'){S.fl.r=clamp(S.fl.r-dx*.4,-90,90);S.fl.t=clamp(S.fl.t+dy*.3,-35,35);sync()}
  else if(P.mode==='ct'||P.mode==='mri')cross(P,e);
  redraw()});
 const end=e=>{if(pt.delete(e.pointerId)&&moved<6&&e.type==='pointerup'){if(is3(P))pick(P,e);else if(P.mode==='ct'||P.mode==='mri'){cross(P,e);const l=LAB[at(...S.cur)];tagText=l?{n:l,t:'Shown here on '+MODES[P.mode]+'.'}:null}else tagText=null;redraw()}};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('wheel',e=>{e.preventDefault();const s=Math.sign(e.deltaY);if(is3(P))S.cam.d=clamp(S.cam.d*(1+s*.08),.1,1.1);else if(P.mode==='ct'||P.mode==='mri'){const a=S[P.mode].p==='axial'?2:S[P.mode].p==='sagittal'?0:1;move(a,S.cur[a]-s*.001);sync()}redraw()},{passive:false})}
const is3=P=>P.mode==='anatomy'||P.mode==='cartoon',LIM=[[-.12,.12],[-.11,.11],[.87,1.16]];
const move=(i,v)=>{S.cur[i]=clamp(v,...LIM[i])};
function cross(P,e){const r=P.c.getBoundingClientRect(),p=P.vw.to((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);p.forEach((v,i)=>move(i,v));sync()}
let tagText=null;const ray=new T.Raycaster();
function pick(P,e){const r=P.c.getBoundingClientRect();draw3D(P);ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 const us=S.b&&(S.a==='us'||S.b==='us'),h=ray.intersectObjects(meshes.filter(m=>m.visible&&(us?m.userData.g==='skin':m.userData.g!=='skin'||S.skinOp>.6)),false)[0];
 if(us){if(h&&h.point.y>.02){S.us.x=clamp(h.point.x,-.07,.07);S.us.z=clamp(h.point.z,.92,1.13);S.us.v='';usDirty=true;panel()}return}
 S.pick=h?h.object:null;if(h){const o=h.object.userData;tagText={n:(o.s?o.s+' ':'')+(o.s?o.n[0].toLowerCase()+o.n.slice(1):o.n),t:infoFor(o.n)}}else tagText=null}

let raf=0;const redraw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
function render(){const list=S.b?panes:[panes[0]];panes.forEach((P,i)=>{P.mode=i?S.b:S.a;P.box.hidden=!P.mode});document.body.classList.toggle('two',!!S.b);
 for(const P of list){const r=P.box.getBoundingClientRect(),d=P.dpr=Math.min(2,devicePixelRatio||1),w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(P.c.width!==w||P.c.height!==h){P.c.width=w;P.c.height=h}P.w=w;P.h=h;P.box.classList.toggle('toon',P.mode==='cartoon');
  ({anatomy:draw3D,cartoon:draw3D,fluoro:drawFl,ct:p=>drawSlice(p,'ct'),mri:p=>drawSlice(p,'mri'),us:drawUS,own:drawOwn})[P.mode](P);
  const lv=nice(S.lvl),sim=P.mode==='anatomy'||P.mode==='cartoon'||P.mode==='own'?'':'Simulated from the 3D model, not a real scan';
  const [t,s]={anatomy:['Realistic 3D','Drag to turn, tap a part to name it'],cartoon:['Your lower back',lv+' is highlighted'],fluoro:['X-ray, '+(Math.abs(S.fl.r)<12?'from behind':Math.abs(S.fl.r)<55?'oblique':'side view'),sim],ct:['CT, '+S.ct.p+' at '+near(),sim],mri:['MRI '+S.mri.w+', '+S.mri.p+' at '+near(),sim],us:['Ultrasound'+(S.us.v?', '+SCAN[S.us.v][0].toLowerCase():''),sim],own:['Own image',S.own?'Shown on this device only':'']}[P.mode];
  P.cap.replaceChildren(el('b',{textContent:t}),s);
  P.tag.replaceChildren(...(S.pain&&P.i===0?[el('b',{textContent:PAIN[S.pain][0]+(S.pain==='si'||S.pain==='muscle'?'':' at '+lv)}),PAIN[S.pain][1]]:tagText&&P.i===0?[el('b',{textContent:tagText.n}),tagText.t]:[]))}}
const near=()=>{let b='',d=9;for(const k in M.d){const e=Math.abs(M.d[k].z-S.cur[2]);if(e<d){d=e;b=nice(k)+' disc'}}for(const k in M.v){const e=Math.abs(M.v[k].body[2]-S.cur[2]);if(e<d){d=e;b=k+' body'}}return S.cur[2]<.94?'sacrum':b};
function drawOwn(P){const g=P.g;g.fillStyle='#000';g.fillRect(0,0,P.w,P.h);if(S.own){const k=Math.min(P.w/S.own.width,P.h/S.own.height);g.drawImage(S.own,(P.w-S.own.width*k)/2,(P.h-S.own.height*k)/2,S.own.width*k,S.own.height*k)}else{g.fillStyle='#ddd';g.font=`${16*P.dpr}px Figtree,sans-serif`;g.textAlign='center';g.fillText('Choose an image in the controls',P.w/2,P.h/2);g.textAlign='left'}}

/* ---------- controls ---------- */
const btns=(m,cur,f)=>el('div',{className:'row'},...Object.entries(m).map(([k,t])=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{f(k);panel();redraw()}});b.setAttribute('aria-pressed',String(k===cur));return b}));
const sync=()=>{for(const i of document.querySelectorAll('#panel input[type=range]'))if(i.get&&document.activeElement!==i||i.get&&i.live){i.value=i.get();i.out()}};
function sl(id,t,min,max,step,get,set,fmt){const o=el('output'),i=el('input',{type:'range',id,min,max,step});i.value=get();i.get=get;i.live=true;i.out=()=>o.textContent=fmt(+i.value);i.out();i.oninput=()=>{set(+i.value);i.out();redraw()};return el('label',{className:'sl'},t,i,o)}
const ck=(id,t,v,f)=>{const i=el('input',{type:'checkbox',id,checked:v});i.onchange=()=>{f(i.checked);redraw()};return el('label',{className:'ck'},i,t)};
const sec=(t,...k)=>el('section',{},el('h2',{textContent:t}),...k),same=a=>Object.fromEntries(a.map(x=>[x,x])),p=(t,c='')=>el('p',{textContent:t,className:c});
function setLevel(l){S.lvl=l;const z=M.d[l].z;S.cur=[0,canalY(z),z];S.cam.t=[0,.015,z];if(S.us.v)setView(S.us.v);else{S.us.z=z;usDirty=true}S.pick=null;tagText=null}
const C={
three:()=>sec('Layers',btns(same(Object.keys(PRE)),Object.keys(PRE).find(k=>PRE[k].split(' ').every(x=>S.layers.has(x))&&S.layers.size===PRE[k].split(' ').length),k=>S.layers=new Set(PRE[k].split(' '))),
 el('div',{className:'cks'},...Object.entries(LAYERS).map(([k,t])=>ck('ly-'+k,t,S.layers.has(k),v=>{v?S.layers.add(k):S.layers.delete(k);panel()}))),
 ck('half','Muscles on one side only',S.half,v=>S.half=v),S.layers.has('skin')?sl('sk','Skin',.05,1,.05,()=>S.skinOp,v=>S.skinOp=v,v=>Math.round(v*100)+'%'):''),
view3:()=>sec('Turn to',btns({180:'Back',0:'Front',90:'Left side','-90':'Right side',155:'Angled'},String(S.cam.az),k=>{S.cam.az=+k;S.cam.el=k==='155'?8:0}),el('div',{className:'row',style:'margin-top:6px'},...[['Zoom in',.82],['Zoom out',1.22]].map(([t,k])=>el('button',{type:'button',textContent:t,onclick:()=>{S.cam.d=clamp(S.cam.d*k,.1,1.1);redraw()}})))),
fluoro:()=>sec('X-ray (C-arm)',btns(same(Object.keys(FL)),Object.keys(FL).find(k=>FL[k][0]===Math.round(S.fl.r)&&S.fl.t===0),k=>[S.fl.r,S.fl.t]=FL[k]),
 sl('flr','Oblique',-90,90,1,()=>Math.round(S.fl.r),v=>S.fl.r=v,v=>v+'°'),sl('flt','Head / foot tilt',-35,35,1,()=>Math.round(S.fl.t),v=>S.fl.t=v,v=>v+'°'),ck('fli','Invert (bone white)',S.fl.inv,v=>S.fl.inv=v),ck('fll','Show labels',S.fl.lab,v=>S.fl.lab=v),p('Viewed from behind, as when lying face down for a procedure. The oblique labels show the “Scottie dog”.','note')),
sl:m=>{const c=S[m],a=c.p==='axial'?2:c.p==='sagittal'?0:1,[lo,hi]=LIM[a];return sec(MODES[m]+' slices',btns({axial:'Axial',sagittal:'Sagittal',coronal:'Coronal'},c.p,k=>c.p=k),
 sl(m+'s','Move slice',lo,hi,.001,()=>S.cur[a],v=>move(a,v),v=>Math.round((v-(a===2?M.d[S.lvl].z:0))*1000)+' mm'),el('div',{className:'row'},...(m==='ct'?btns({bone:'Bone window',soft:'Soft tissue'},c.win,k=>c.win=k):btns({T2:'T2 (fluid bright)',T1:'T1 (fat bright)'},c.w,k=>c.w=k)).childNodes),ck(m+'z','Zoom to the spine',c.zoom,v=>c.zoom=v),p('Drag the crosshair to move in all views. Tap to name the tissue.','note'))},
us:()=>{const u=S.us,s=SCAN[u.v],ks=Object.keys(SCAN);return el('div',{},sec('How to scan',
 btns(Object.fromEntries(ks.map((k,i)=>[k,(i+1)+'. '+SCAN[k][0]])),u.v,setView),
 ...(s?[el('p',{},el('b',{textContent:'Do: '}),s[1]),el('p',{},el('b',{textContent:'Look for: '}),s[2])]:[p('Free scanning. Pick a step above to return to a standard view.')]),
 s&&(u.v==='ti'||u.v==='ts')&&u.v==='ti'&&(S.lvl==='L1-L2')?p('This gap is narrow in the model’s upright posture. In practice, bending forward opens it.','note'):'',
 el('details',{},el('summary',{textContent:'Before you start'}),el('ol',{},...['Use a low-frequency curved probe (about 2 to 5 MHz) with plenty of gel.','Position the patient sitting and curled forward, or face down with a pillow under the abdomen.','Point the probe marker to the head when lengthwise, and to the patient’s left when across.','Start at 7 to 10 cm depth, then adjust gain and focus.','Find the sacrum first and count the gaps upwards from L5/S1. Counting can be wrong, so confirm with X-ray when the level matters.'].map(t=>el('li',{textContent:t}))))),
 sec('Move the probe',p('Tap the skin on the 3D model, or use the sliders.','note'),btns({'1':'Left side','-1':'Right side'},String(u.side),k=>{u.side=+k;if(u.v)setView(u.v);else{u.x=Math.abs(u.x)*u.side;usDirty=true}}),
 ...[['usz','Up / down',.92,1.13,.001,'z',1],['usx','Side to side',-.07,.07,.001,'x',1],['usr','Rotate',0,90,1,'rot',0],['ust','Tilt',-30,30,1,'tilt',0],['usd','Depth',60,140,5,'depth',2],['usg','Gain',.4,2,.05,'gain',3]].map(([id,t,a,b,c,k,f])=>sl(id,t,a,b,c,()=>u[k],v=>{u[k]=v;usDirty=true},v=>f===1?Math.round((v-(k==='z'?M.d[S.lvl].z:0))*1000)+' mm':f===2?v/10+' cm':f===3?Math.round(v*100)+'%':v+'°')),
 ck('usl','Show labels',u.lab,v=>u.lab=v)))},
own:()=>{const f=el('input',{type:'file',id:'ownf',accept:'image/*'});f.onchange=async()=>{if(!f.files[0])return;try{S.own=await createImageBitmap(f.files[0]);redraw()}catch{f.after(p('That file could not be opened. Use a JPG or PNG, not a DICOM file.'))}};return sec('Own image',f,p('Open a JPG or PNG, such as an exported scan image. It stays on this device and is not saved or uploaded. Hide the patient’s name before showing it to others.','note'))}};
function panel(){const ms=[S.a,S.b].filter(Boolean),k=[],t=$('#panel').scrollTop;
 k.push(sec('Spinal level',btns(Object.fromEntries(LEVELS.map(l=>[l,nice(l)])),S.lvl,setLevel)));
 if(ms.includes('us'))k.push(C.us());
 for(const m of new Set(ms)){if(m==='fluoro')k.push(C.fluoro());if(m==='ct'||m==='mri')k.push(C.sl(m));if(m==='own')k.push(C.own())}
 if(!ms.includes('us'))k.push(sec('Explain the pain',btns(Object.fromEntries(Object.entries(PAIN).map(([a,b])=>[a,b[0]])),S.pain,x=>{S.pain=S.pain===x?'':x;tagText=null;S.pick=null})));
 if(ms.includes('anatomy'))k.push(C.three());if(ms.some(m=>m==='anatomy'||m==='cartoon'))k.push(C.view3());
 const a=(h,t)=>el('a',{href:h,textContent:t,target:'_blank',rel:'noopener'});
 k.push(el('section',{className:'note'},el('p',{className:'note'},'For explaining and teaching only. Not for diagnosis, measuring or guiding a needle.'),el('p',{className:'note'},'Adapted from ',a('https://github.com/Z-Anatomy/Models-of-human-anatomy','Z-Anatomy'),' (',a('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0'),') and BodyParts3D, The Database Center for Life Science. Cropped and simplified; multifidus, disc centres, thecal sac and cord end were reshaped. This version is shared under the same licence.')));
 $('#panel').replaceChildren(...k);$('#panel').scrollTop=t;
 $('#modes').replaceChildren(...btns(MODES,S.a,setMode).childNodes);{const n=$('#modes'),b=$('[aria-pressed=true]',n);n.scrollLeft=b.offsetLeft-n.offsetLeft-60}
 const c=$('#cmp');c.replaceChildren(el('option',{value:'',textContent:'Nothing'}),...Object.entries(MODES).filter(([m])=>m!==S.a).map(([v,t])=>el('option',{value:v,textContent:t})));c.value=S.b}
function setMode(m){const was=S.a;if(m===S.b)S.b=was;S.a=m;if(m==='us'){S.pain='';if(S.b!=='anatomy'&&S.b!=='cartoon')S.b='anatomy';S.cam.az=205;S.cam.el=14;S.cam.d=.5}else if(was==='us'&&S.b==='anatomy')S.b='';if(S.b===S.a)S.b='';if(m==='cartoon'){S.cam.az=118;S.cam.el=6;S.cam.d=.42}tagText=null}
$('#cmp').onchange=e=>{S.b=e.target.value;if(S.b==='us'){S.pain='';S.cam.az=205;S.cam.el=14;S.cam.d=.5}panel();redraw()};

/* ---------- start ---------- */
(async()=>{try{
 if(!window.THREE)throw Error('The 3D library did not load.');
 await script('data/index.js');M=window.MARKS;PARTS=window.PARTS;prog(12,'Loading bones, muscles and nerves');
 await script('data/mesh.js');prog(60,'Loading the scan volume');await script('data/volume.js');prog(75,'Building the model');await tick();
 const[mb,vb]=await Promise.all([gunzip(window.MESH),gunzip(window.VOL)]);window.MESH=window.VOL=null;vol=new Uint8Array(vb);findCanal();
 prog(90,'Almost ready');await tick();buildScene(mb);setLevel('L4-L5');setView('pso');
 mkPane(0);mkPane(1);panel();render();$('#load').remove();
 const ro=new ResizeObserver(redraw);ro.observe($('#stage'));document.fonts?.ready.then(redraw);window.viewer={S,redraw,panel,setMode,setLevel,setView,render}}
catch(e){console.error(e);prog(100,'The viewer could not start. '+e.message+' Try a recent version of Chrome, Edge or Safari.')}})();
}

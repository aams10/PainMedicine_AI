"""Make the patient version in docs/ from the full viewer: clinician parts removed, plain wording. Run after any change to the full viewer."""
import os,re,shutil
NAME='Shravan Kumar Tirunagari' # shown under the title and in the footer
H=os.path.dirname(os.path.abspath(__file__));F=os.path.join(H,'..');D=os.path.join(H,'..','..','docs')
s=open(F+'/app.js',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
def cut(a,b,new=''):
    global s
    assert s.count(a)==1,(s.count(a),a);i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
cut("const MODES=","\nconst LEVELS","const MODES={cartoon:'Simple',anatomy:'Realistic',fluoro:'X-ray',ct:'CT',mri:'MRI'};\nconst PLANE={axial:'Across',sagittal:'Side-on',coronal:'Front-on'};")
cut("const SCAN={","\n/* ---------- state","const SCAN={};\n")
cut("us:()=>{const u=S.us","};\nfunction panel()")
s=s.replace("Tap to name the tissue.','note'))},\n};","Tap to name the tissue.','note'))}};",1)
cut("const PAIN={","\nconst FL=","""const PAIN={
disc:['Disc','A disc is a cushion between two bones. A disc can cause back pain. If it presses on a nerve, you may also feel pain in your leg.'],
facet:['Facet joints','These are small joints at the back of your spine. They can ache, sometimes more when you lean back.'],
nerve:['Nerve','Nerves leave your spine and run to your legs. An irritated nerve can cause pain, tingling or numbness in your leg.'],
canal:['Spinal canal','This is the tunnel that holds your nerves. If it narrows, your legs may feel heavy or sore when you walk. Sitting often eases this.'],
muscle:['Muscles','Muscles support your spine. They can feel tight or sore, for example after a strain.'],
si:['Sacroiliac joint','This joint links your spine to your pelvis. It can cause pain low down on one side.']};""")
r("const FL={AP:[0,0],'Right oblique':[-28,0],'Left oblique':[28,0],Lateral:[90,0]};","const FL={'From behind':[0,0],'Angled':[28,0],'From the side':[90,0]};")
r("The kidney. Seeing it on ultrasound means the beam is too far to the side for a spinal injection.","Your kidney. It filters your blood and makes urine.")
r("fascia:'Fascia',ligament","fascia:'Connective tissue',ligament");r("nerve:'Nerves and sac'","nerve:'Nerves'")
cut("const LAB={","\nconst PAIN","const LAB={1:'Fat',2:'Skin',3:'Bone, hard outer layer',4:'Bone, softer inside',5:'Disc, outer ring',6:'Disc, soft centre',30:'Ligament',31:'Ligament',32:'Fluid around the nerves',33:'Spinal cord',34:'Artery',35:'Vein',36:'Nerve',37:'Kidney',38:'Bowel',39:'Liver',40:'Spleen',41:'Kidney'};for(let i=10;i<26;i++)LAB[i]='Muscle';")
r("const S={a:'anatomy',","const S={a:'cartoon',");r("cam:{az:155,el:8,d:.54,","cam:{az:118,el:6,d:.42,")
cut("  const L=la?[['Vertebral body","  labels(P,L.map","  const L=[['Bone '+n,v.body],['Disc '+nice(S.lvl),[0,discY(M.d[S.lvl].z),M.d[S.lvl].z]]];\n")
cut("fluoro:()=>sec('X-ray (C-arm)'","\nsl:m=>","fluoro:()=>sec('X-ray',btns(same(Object.keys(FL)),Object.keys(FL).find(k=>FL[k][0]===Math.round(S.fl.r)&&S.fl.t===0),k=>[S.fl.r,S.fl.t]=FL[k]),ck('fll','Show labels',S.fl.lab,v=>S.fl.lab=v),p('Drag the picture to turn it. Dense bone looks darker here.','note')),")
r("btns({axial:'Axial',sagittal:'Sagittal',coronal:'Coronal'},c.p","btns(PLANE,c.p")
cut("el('div',{className:'row'},...(m==='ct'","ck(m+'z'")
r("Drag the crosshair to move in all views. Tap to name the tissue.","Drag on the picture to move the cross. Tap to see what a part is called.")
r("sec(MODES[m]+' slices'","sec(MODES[m]+' picture'")
r("['CT, '+S.ct.p+' at '+near(),sim]","['CT, '+PLANE[S.ct.p].toLowerCase()+' at '+near(),sim]");r("['MRI '+S.mri.w+', '+S.mri.p+' at '+near(),sim]","['MRI, '+PLANE[S.mri.p].toLowerCase()+' at '+near(),sim]")
r("anatomy:['Realistic 3D','Drag","anatomy:['Your lower back','Drag");r("S.fl.r)<55?'oblique':'side view'","S.fl.r)<55?'angled':'from the side'")
cut("us:['Ultrasound'","}[P.mode];")
r("'Simulated from the 3D model, not a real scan'","'Computer picture made from the model, not a real scan'")
r("sec('Spinal level',","sec('Choose a level of your spine',p('L means lumbar, your lower back. S means sacrum, the bone below it.','note'),")
r("sec('Explain the pain',","sec('Where can back pain come from?',p('Choose a part to see where it is. More than one can be involved, and often no single cause is found.','note'),")
cut(" k.push(el('section',{className:'note'}"," $('#panel').replaceChildren"," void a;\n")
r(" const a=(h,t)=>el('a',{href:h,textContent:t,target:'_blank',rel:'noopener'});\n","");r(" void a;\n","")
for w in('trident','Scottie','C-arm','probe marker','DICOM','needle'): assert w not in s,w
os.makedirs(D+'/data',exist_ok=True);os.makedirs(D+'/vendor',exist_ok=True)
open(D+'/app.js','w',encoding='utf-8').write(s)
for f in('data/index.js','data/mesh.js','data/volume.js','vendor/three.min.js','vendor/three-LICENSE.txt'): shutil.copy(F+'/'+f,D+'/'+f)
h=open(F+'/index.html',encoding='utf-8').read()
css=h[h.index('<style>')+7:h.index('</style>')]
css+="""html,body{height:auto}header p{margin:0;flex-basis:100%;color:var(--soft)}header .by{color:var(--ink)}
main{height:min(78vh,760px);flex:none}
#info{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
#info section{padding:28px clamp(16px,3vw,36px)}#info h2{font-size:24px}#info ul{padding-left:20px;margin:10px 0}#info li{margin:6px 0}
#info .urgent{background:var(--red);color:var(--on)}#info a{color:inherit}
footer{padding:18px clamp(16px,3vw,36px) 32px;border-top:1px solid var(--line);color:var(--soft);font-size:14px}footer p{max-width:78ch;margin:8px 0}footer a{color:inherit}
@media(max-width:860px){main{height:auto}#wrap{position:relative;height:58svh}#info{grid-template-columns:1fr}}
"""
html=f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Explore your lower back</title>
<meta name="claude:search" content="Patient education page about the lower back. Turn a 3D lumbar spine, tap parts to name them, see where back pain can come from, and view matching computer-made X-ray, CT and MRI pictures. Includes when to get urgent help and questions to ask at an appointment.">
<meta name="description" content="See how your lower back works with a 3D spine you can turn and tap. For general education only.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap">
<style>{css}</style>
</head>
<body>
<header>
<h1>Explore your lower back</h1>
<nav id="modes" aria-label="Picture type"></nav>
<label id="cmpL">Compare with <select id="cmp"></select></label>
<p class="by">By <b>{NAME}</b></p>
<p>Turn the spine, tap a part to learn its name, and see where back pain can come from. <a href="#urgent">When to get urgent help</a></p>
</header>
<main id="main">
<div id="wrap"><div id="stage"></div><div id="load"><strong id="loadT">Loading the spine</strong><div id="bar"><i></i></div></div></div>
<aside id="panel" aria-label="Controls"></aside>
</main>
<div id="info">
<section class="urgent" id="urgent"><h2>When to get urgent help</h2>
<p>Go to an emergency department now if you have back pain with any of these new problems:</p>
<ul><li>Numbness around your genitals, bottom or inner thighs</li><li>Trouble passing urine, or loss of bladder or bowel control</li><li>Weakness or numbness in both legs, or weakness that is getting worse</li><li>Back pain after a serious accident</li></ul>
<p>In the UAE, call <b>998</b> for an ambulance.</p>
<p>See a doctor soon if you also have a fever, weight loss you cannot explain, or have had cancer.</p></section>
<section><h2>A scan is only part of the story</h2>
<p>Worn or bulging discs are common, even in people with no back pain. They become more common with age.</p>
<p>In one large review of people <b>without</b> back pain, scans showed worn discs in about 4 in 10 people aged 20, and in more than 9 in 10 people aged 80.</p>
<p>So a change on your scan may not be the cause of your pain. Your doctor looks at your symptoms, your examination and your scan together.</p>
<p><a href="https://doi.org/10.3174/ajnr.A4173" target="_blank" rel="noopener">Read the review (Brinjikji and others, 2015)</a></p></section>
<section><h2>Before your appointment</h2>
<p>Write down:</p>
<ul><li>Where you feel the pain, and if it goes into your leg</li><li>What makes it better or worse</li><li>The medicines you take</li></ul>
<p>You could ask:</p>
<ul><li>What do you think is causing my pain?</li><li>Do I need a scan? How would it help?</li><li>What are my options, and what are the benefits and risks of each?</li><li>What can I do at home to stay active?</li></ul></section>
</div>
<footer>
<p>Provided by {NAME}.</p>
<p><b>For general education only.</b> This page cannot diagnose you and does not replace advice from your own doctor. The model shows one healthy adult spine; yours may look different. The X-ray, CT and MRI pictures are made by computer from the model. They are not real scans.</p>
<p>3D model adapted from <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noopener">Z-Anatomy</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>) and BodyParts3D, The Database Center for Life Science. It was cropped and simplified, and some muscles, discs and nerve coverings were reshaped. This version is shared under the same licence.</p>
</footer>
<script src="vendor/three.min.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
open(D+'/index.html','w',encoding='utf-8').write(html);open(D+'/.nojekyll','w').close();print('docs/ written')

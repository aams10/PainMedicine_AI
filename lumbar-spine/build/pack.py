import base64,json
import os;R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','');b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
open(R+'mesh.js','w').write('window.MESH='+json.dumps(b('mesh.gz'))+';\n')
open(R+'volume.js','w').write('window.VOL='+json.dumps(b('vol.gz'))+';\n')
open(R+'index.js','w').write('window.PARTS='+open('mesh.json').read().replace('},{','},\n{')+';\nwindow.MARKS='+open('lm.json').read()+';\n')

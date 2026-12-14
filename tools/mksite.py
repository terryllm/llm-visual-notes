import re,os,shutil
import sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=sys.argv[1] if len(sys.argv)>1 else '/home/claude/site'
def rw(s):
    s=re.sub(r'href="((?:\.\./)*(?:[\w-]+/)*)(#[^"]*)?"',lambda m:(f'href="{m.group(1)}index.html{m.group(2) or ""}"' if (m.group(1) or m.group(2) is None) and not m.group(1).startswith('http') else m.group(0)),s)
    s=s.replace('<a href="https://github.com/terryllm/llm-visual-notes">terryllm/llm-visual-notes</a> · ','')
    return s
files=['index.html','map/index.html']+[f'lessons/{l}/index.html' for l in sorted(os.listdir(R+'/lessons')) if l not in ('02-self-attention','06-preview')]
for f in files:
    s=rw(open(f'{R}/{f}',encoding='utf-8').read()); os.makedirs(os.path.dirname(f'{S}/{f}') or S,exist_ok=True)
    open(f'{S}/{f}','w',encoding='utf-8').write(s)
os.makedirs(f"{S}/assets",exist_ok=True)
for a in ['style.css','site.css','site.js','common.js','lesson.js','glossary.js']: shutil.copy(f'{R}/assets/{a}',f'{S}/assets/{a}')
shutil.copytree(f'{R}/assets/katex',f'{S}/assets/katex',dirs_exist_ok=True)  # math rendering (lesson 08)
print(len(files))

for ext in ("js","css","html"):
    os.makedirs(f"{S}/lessons/06-preview",exist_ok=True)
    shutil.copy(f"{R}/lessons/06-preview/lab.{ext}",f"{S}/lessons/06-preview/")

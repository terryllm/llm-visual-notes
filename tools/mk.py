"""Wrap a lesson spec into the shared page shell.
usage: python3 tools/mk.py NN-slug   (reads src/NN-slug.json + src/NN-slug.js [+ src/NN-slug.data.json], writes lessons/NN-slug/index.html)"""
import json, sys, os, html
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = sys.argv[1]
spec = json.load(open(f"{REPO}/src/{slug}.json", encoding="utf-8"))
js = open(f"{REPO}/src/{slug}.js", encoding="utf-8").read()
data = ""
if os.path.exists(f"{REPO}/src/{slug}.data.json"):
    data = "const D=" + open(f"{REPO}/src/{slug}.data.json", encoding="utf-8").read().strip() + ";\n"
def bi(z, e):
    return f'<span class="zh">{z}</span><span class="en">{e}</span>'
n = slug.split("-")[0]
tk = "\n".join(f"<li>{bi(z, e)}</li>" for z, e in spec["takeaways"])
page = f"""<!DOCTYPE html>
<html lang="zh-CN" data-lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{n} · {html.escape(spec['title'][0])} | LLM Visual Notes</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../../assets/style.css">
<script src="../../assets/common.js"></script>
<script src="../../assets/lesson.js"></script>
<script src="../../assets/glossary.js"></script>
</head>
<body>
<nav class="top">
  <a class="home" href="../../">{bi('← LLM 可视化笔记', '← LLM Visual Notes')}</a>
  <span class="sp"></span>
  {('<a href="../' + spec['prev'] + '/">' + bi('上一课', 'Prev') + '</a>') if spec.get('prev') else ''}
  {('<a href="../' + spec['next'] + '/">' + bi('下一课', 'Next') + '</a>') if spec.get('next') else ''}
  <button data-setlang="zh">中文</button><button data-setlang="en">English</button>
</nav>
<main>
<p class="muted">{bi('对应课程章节 ' + spec['chapter'], 'Course chapter ' + spec['chapter'])}</p>
<h1>{bi(n + ' · ' + spec['title'][0], n + ' · ' + spec['title'][1])}</h1>
<p class="lead">{bi(*spec['lead'])}</p>
<div id="lesson"></div>
<h2>{bi('这一课带走什么', 'Takeaways')}</h2>
<ul>
{tk}
</ul>
<footer>{bi(*spec['credit'])}</footer>
</main>
<script>
{{
const {{esc,num,big,tbl,bars,lineChart,vec,softmax,stepper,blockSvg,pickable}}=LV;
{data}{js}
}}
</script>
</body>
</html>
"""
os.makedirs(f"{REPO}/lessons/{slug}", exist_ok=True)
open(f"{REPO}/lessons/{slug}/index.html", "w", encoding="utf-8").write(page)
print("wrote", slug, len(page))

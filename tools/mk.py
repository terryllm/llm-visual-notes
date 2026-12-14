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
math_assets = """
<link rel="stylesheet" href="../../assets/katex/katex.min.css">
<script src="../../assets/katex/katex.min.js"></script>""" if "katex.renderToString" in js else ""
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
<link rel="stylesheet" href="../../assets/site.css">{math_assets}
<script defer src="../../assets/site.js"></script>
</head>
<body class="course" data-course="{n}">
<nav class="top">
  <a class="home" href="../../">LLM Visual Notes</a>
  <span class="sp"></span><a class="maplink" href="../../map/"><span class="zh">全景图</span><span class="en">Map</span></a>
  {('<a href="../' + spec['prev'] + '/">' + bi('上一课', 'Prev') + '</a>') if spec.get('prev') else ''}
  {('<a href="../' + spec['next'] + '/">' + bi('下一课', 'Next') + '</a>') if spec.get('next') else ''}
  <button data-setlang="zh" class="en">中文</button><button data-setlang="en" class="zh">EN</button>
</nav>
<main>
<p class="muted">{bi(f'第 {n} 课　·　' + spec['chapter'], f'LESSON {n}　·　' + spec['chapter'])}</p>
<h1>{bi(*spec['title'])}</h1>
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

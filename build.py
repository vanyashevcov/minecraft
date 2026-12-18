"""Збирає сайт в один файл: dist/index.html (+ dist/_redirects для Netlify)
Папку dist/ можна просто перетягнути на app.netlify.com/drop
Запуск: python build.py
Усі стилі, скрипти й логотип вбудовуються всередину файлу.
Відео (папка video/) не вбудовується — його треба класти поруч із файлом."""
import base64, pathlib, re

root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')

logo = 'data:image/png;base64,' + base64.b64encode((root / 'img/logo.png').read_bytes()).decode()
html = html.replace('src="img/logo.png"', f'src="{logo}"').replace('href="img/logo.png"', f'href="{logo}"')

css = (root / 'css/style.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '\n</style>')

def inline_js(m):
    js = (root / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return '<script>\n' + js + '\n</script>'
html = re.sub(r'<script src="(js/[\w.]+)"></script>', inline_js, html)

assert 'src="js/' not in html and 'href="css/' not in html and 'img/logo.png' not in html
dist = root / 'dist'
dist.mkdir(exist_ok=True)
for old in dist.glob('*.html'):
    old.unlink()
out = dist / 'index.html'
out.write_text(html, encoding='utf-8')
# будь-яка адреса віддає головну сторінку, а не 404
(dist / '_redirects').write_text('/*    /index.html    200\n', encoding='utf-8')
# відео, якщо є, копіюється поруч
vid = root / 'video'
if vid.is_dir():
    import shutil
    shutil.copytree(vid, dist / 'video', dirs_exist_ok=True)
print(out, round(out.stat().st_size / 1024), 'KB')

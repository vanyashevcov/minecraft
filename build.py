"""Збирає сайт в один файл: dist/maiapa-minecraft.html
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
out = root / 'dist' / 'maiapa-minecraft.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf-8')
print(out, round(out.stat().st_size / 1024), 'KB')

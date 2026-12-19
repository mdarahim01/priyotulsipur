#!/usr/bin/env python3
"""Build the MULTI-FILE deployment variant for Vercel direct deploy (chunked):
same tested site, split into index.html + style.css + app1-3.js with images
loaded from the GitHub repo. Statement-safe JS splits at GROUP boundaries."""
import pathlib
import re

root = pathlib.Path('/home/user')
build = root / 'build'
deploy = build / 'deploy'
deploy.mkdir(exist_ok=True)
RAW = 'https://raw.githubusercontent.com/mdarahim01/priyotulsipur/main/assets/{}.jpg'

parts = ['part1_head.html', 'part2_public_css.html', 'part3_public_markup.html',
         'part4_admin.html', 'part5_tail.html']
html = ''.join((build / p).read_text(encoding='utf-8') for p in parts)

# ---- 1. extract CSS blocks → style.css (order preserved) ----
styles = re.findall(r'<style>(.*?)</style>', html, re.S)
assert len(styles) == 3, f'expected 3 <style> blocks, found {len(styles)}'
style_css = '\n'.join(styles)
first = True
def drop_style(m):
    global first
    if first:
        first = False
        return '<link rel="stylesheet" href="style.css">'
    return ''
html = re.sub(r'<style>.*?</style>', drop_style, html, flags=re.S)

# ---- 2. split app.js at GROUP boundaries (top-level statement safe) ----
js = (build / 'app.js').read_text(encoding='utf-8')
for i in range(1, 7):
    js = js.replace(f'__IMG_G{i}__', RAW.format(f'g{i}'))
js = js.replace('__IMG_HERO__', RAW.format('hero'))
marks = [m.start() for m in re.finditer(r'/\* =+\n   GROUP \d', js)]
bounds = [0] + [m for m in marks if m > 0] + [len(js)]
chunks = [js[bounds[i]:bounds[i + 1]] for i in range(len(bounds) - 1)]
groups = []
buf, size = [], 0
for ch in chunks:
    if size + len(ch) > 45000 and buf:
        groups.append(''.join(buf)); buf, size = [], 0
    buf.append(ch); size += len(ch)
groups.append(''.join(buf))
assert 3 <= len(groups) <= 4, f'unexpected split count: {len(groups)}'
app_names = []
for i, g in enumerate(groups, 1):
    name = f'app{i}.js'
    app_names.append(name)
    (deploy / name).write_text("'use strict';\n" + g, encoding='utf-8')

# ---- 3. swap the inline script for chunked script tags ----
script_tags = '\n'.join(f'<script src="{n}"></script>' for n in app_names)
n_sub = len(re.findall(r'<script>[^<]*__APP_JS__[^<]*</script>', html))
assert n_sub == 1, f'expected 1 inline app script, found {n_sub}'
html = re.sub(r'<script>[^<]*__APP_JS__[^<]*</script>', script_tags, html)

# ---- 4. external images + sanity ----
html = html.replace('__IMG_HERO__', RAW.format('hero'))
for i in range(1, 7):
    html = html.replace(f'__IMG_G{i}__', RAW.format(f'g{i}'))
leftover = re.findall(r'__[A-Z_0-9]+__', html)
assert not leftover, f'unreplaced tokens: {set(leftover)}'
for must in ['id="public-app"', 'id="admin-app"', 'id="admin-login"', 'id="cin-intro"',
             'raw.githubusercontent.com', 'style.css']:
    assert must in html, f'missing: {must}'
assert 'data:image/jpeg;base64' not in html
assert '<style>' not in html

(deploy / 'index.html').write_text(html, encoding='utf-8')
(deploy / 'style.css').write_text(style_css, encoding='utf-8')
print(f'index.html : {len(html):,} chars')
print(f'style.css  : {len(style_css):,} chars')
for n in app_names:
    print(f'{n:<10} : {len((deploy / n).read_text()):,} chars')
total = len(html) + len(style_css) + sum(len(g) + len("'use strict';\n") for g in groups)
print(f'total      : {total:,} chars')

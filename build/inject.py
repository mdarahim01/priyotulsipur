#!/usr/bin/env python3
"""Assemble the standalone index.html from build parts + app.js + embedded images."""
import base64
import pathlib
import re

root = pathlib.Path('/home/user')
build = root / 'build'

def b64(rel):
    data = (root / rel).read_bytes()
    return 'data:image/jpeg;base64,' + base64.b64encode(data).decode()

parts = ['part1_head.html', 'part2_public_css.html', 'part3_public_markup.html',
         'part4_admin.html', 'part5_tail.html']
html = ''.join((build / p).read_text(encoding='utf-8') for p in parts)

js = (build / 'app.js').read_text(encoding='utf-8')
for i in range(1, 7):
    js = js.replace(f'__IMG_G{i}__', b64(f'assets/g{i}.jpg'))
html = html.replace('__APP_JS__', js)
html = html.replace('__IMG_HERO__', b64('assets/hero.jpg'))

# ---- sanity checks ----
leftover = re.findall(r'__[A-Z_0-9]+__', html)
assert not leftover, f'unreplaced tokens: {set(leftover)}'
for must in ['id="public-app"', 'id="admin-app"', 'id="admin-login"', 'id="cin-intro"',
             'GROUP 10 — ADMIN CRUD', 'data:image/jpeg;base64']:
    assert must in html, f'missing: {must}'
assert html.count('data:image/jpeg;base64') >= 7, 'expected embedded images'

out = root / 'index.html'
out.write_text(html, encoding='utf-8')
print(f'index.html written: {len(html):,} chars ({out.stat().st_size/1024/1024:.2f} MB)')
print('embedded images: 7  ·  tokens replaced: OK  ·  architecture markers: OK')

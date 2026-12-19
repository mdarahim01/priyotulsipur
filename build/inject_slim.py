#!/usr/bin/env python3
"""Build the SLIM deployment variant: same site, but the 7 images load from the
GitHub repo (raw.githubusercontent.com) instead of being embedded as base64.
Used only for Vercel direct deployment; the standalone index.html remains the
full single-file deliverable."""
import pathlib
import re

root = pathlib.Path('/home/user')
build = root / 'build'
RAW = 'https://raw.githubusercontent.com/mdarahim01/priyotulsipur/main/assets/{}.jpg'

parts = ['part1_head.html', 'part2_public_css.html', 'part3_public_markup.html',
         'part4_admin.html', 'part5_tail.html']
html = ''.join((build / p).read_text(encoding='utf-8') for p in parts)

js = (build / 'app.js').read_text(encoding='utf-8')
for i in range(1, 7):
    js = js.replace(f'__IMG_G{i}__', RAW.format(f'g{i}'))
html = html.replace('__APP_JS__', js)
html = html.replace('__IMG_HERO__', RAW.format('hero'))

leftover = re.findall(r'__[A-Z_0-9]+__', html)
assert not leftover, f'unreplaced tokens: {set(leftover)}'
for must in ['id="public-app"', 'id="admin-app"', 'id="admin-login"', 'id="cin-intro"',
             'GROUP 10 — ADMIN CRUD', 'raw.githubusercontent.com']:
    assert must in html, f'missing: {must}'
assert 'data:image/jpeg;base64' not in html, 'slim variant must not embed images'

out = root / 'index_slim.html'
out.write_text(html, encoding='utf-8')
print(f'index_slim.html written: {len(html):,} chars ({out.stat().st_size/1024:.0f} KB)')
print('images: 7 external (GitHub raw) · tokens replaced: OK · architecture markers: OK')

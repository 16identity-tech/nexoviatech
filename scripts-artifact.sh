#!/bin/sh
# Prepare out/ for artifact hosting:
#   1. rename _next -> assets ("_" is a reserved prefix there)
#   2. make every asset URL and internal link relative to the page's own depth
#   3. inject window.__ASSET_BASE__ so client-side image paths resolve too
# Normal deploys (Vercel, Netlify, any static host) do NOT need this — serve out/ as-is.
set -e
cd "$(dirname "$0")"
[ -d out/_next ] || { echo "no out/_next — run npm run build first"; exit 1; }
rm -rf out/assets
mv out/_next out/assets
python3 - <<'PY'
import os, re
root = 'out'
n = 0
for dirpath, _, names in os.walk(root):
    depth = 0 if os.path.abspath(dirpath) == os.path.abspath(root) else len(os.path.relpath(dirpath, root).split(os.sep))
    up = '../' * depth or './'
    for name in names:
        if not name.endswith(('.html', '.js', '.css', '.txt')):
            continue
        f = os.path.join(dirpath, name)
        with open(f, encoding='utf-8', errors='surrogateescape') as fh:
            s = before = fh.read()
        s = s.replace('_next/', 'assets/')
        if name.endswith('.html'):
            s = s.replace('./assets/', up + 'assets/')
            # internal links are absolute for real hosting; make them relative here.
            # matches href="/" and href="/anything/" but never href="//host" or a full URL.
            s = re.sub(r'href="/(?!/)([^"]*)"', lambda m: f'href="{up}{m.group(1)}"', s)
            # tell the client where the app root is, so images stored with an
            # absolute path ("/products/x.jpg") can be resolved against it.
            tag = f'<script>window.__ASSET_BASE__="{up}";</script>'
            if '__ASSET_BASE__' not in s:
                s = s.replace('</head>', tag + '</head>', 1)
        if s != before:
            with open(f, 'w', encoding='utf-8', errors='surrogateescape') as fh:
                fh.write(s)
            n += 1
print(f'rewrote {n} files for artifact hosting')
PY

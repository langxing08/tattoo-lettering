#!/usr/bin/env python3
"""R11.11 live vs local woff2 md5 comparison (GET, not HEAD)."""
import hashlib, urllib.request, os, glob

BASE = 'https://tattoo-lettering-app.dennis-donght.workers.dev'
ROOT = '/root/.hermes/mo/tattoo-lettering-generator/site-src/public/fonts'
bad = []
files = sorted(glob.glob(ROOT + '/*.woff2'))
for f in files:
    name = os.path.basename(f)
    try:
        with urllib.request.urlopen(urllib.request.Request(
                BASE + '/fonts/' + name,
                headers={'User-Agent': 'R11.11-diag'}), timeout=25) as r:
            live = hashlib.md5(r.read()).hexdigest()
        loc = hashlib.md5(open(f, 'rb').read()).hexdigest()
        if live != loc:
            bad.append(name)
            print(f'MISMATCH {name}')
    except Exception as e:
        bad.append(name)
        print(f'ERR {name}: {e}')
print(f'checked {len(files)} woff2, mismatches/errors: {len(bad)}',
      '(' + ', '.join(bad) + ')' if bad else '— all byte-identical')

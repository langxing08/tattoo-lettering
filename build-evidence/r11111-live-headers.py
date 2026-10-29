#!/usr/bin/env python3
"""R11.11: live headers + current live hint count + script/CSS load attributes."""
import urllib.request

BASE = 'https://tattoo-lettering-app.dennis-donght.workers.dev'
for path in ['/', '/tool.js']:
    with urllib.request.urlopen(urllib.request.Request(BASE + path,
            headers={'User-Agent': 'Mozilla/5.0 R11.11-diag'}), timeout=20) as r:
        body = r.read().decode('utf-8', 'replace')
        print(f'== {path} status={r.status}')
        for h in ['content-security-policy', 'strict-transport-security', 'cache-control',
                  'x-content-type-options', 'content-encoding', 'cf-cache-status']:
            v = r.headers.get(h)
            if v: print(f'   {h}: {v[:120]}')
        if path == '/':
            print('   live "Copy gives plain text" count:', body.count('Copy gives plain text'))
            print('   cards SSR count:', body.count('class="card" '))
            import re
            print('   script tags:', re.findall(r'<script[^>]*src="[^"]*"[^>]*>', body))
            print('   stylesheet links:', re.findall(r'<link[^>]*stylesheet[^>]*>', body))

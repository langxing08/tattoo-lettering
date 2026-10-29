#!/usr/bin/env python3
import re, collections
html = open('/root/.hermes/mo/tattoo-lettering-generator/site-src/dist/index.html', encoding='utf-8').read()
urls = re.findall(r'https?://[^\s"\'<>)]+', html)
for u, n in collections.Counter(urls).most_common(30):
    print(n, u)
print('--- font-face count:', html.count('@font-face'))

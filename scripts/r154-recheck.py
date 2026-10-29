import re, json, pathlib
D = pathlib.Path('/root/.hermes/mo/tattoo-lettering-generator/site-src/dist')
def rd(p): return (D/p).read_text(encoding='utf-8')

am = rd('ambigram-tattoo-generator/index.html')
samps = re.findall(r'class="samp[^"]*"[^>]*>([^<]*)<', am)
print('ambigram samp contents:', samps[:8])
print('ambigram >null< count:', am.count('>null<'))

checks = {
  'arabic dots (C2)': ('arabic-tattoo-generator/index.html', 'even the dots matter'),
  'viking norse (C3)': ('viking-tattoo-generator/index.html', 'norse rune lettering'),
  'chinese small-tattoo FAQ (C1)': ('chinese-tattoo-generator/index.html', 'Which hanzi styles work best for a small tattoo'),
  'kanji free hint (E2)': ('kanji-tattoo-generator/index.html', 'Single characters and short compounds preview best'),
  'ambigram one per box': ('ambigram-tattoo-generator/index.html', 'one per box'),
  'tribal Filipino': ('tribal-tattoo-lettering/index.html', 'Filipino tribal lettering'),
  'chinese vs kanji pre-sentence': ('chinese-tattoo-generator/index.html', 'Chinese characters and Japanese kanji share roots'),
  'OE gothic section': ('old-english-tattoo-lettering/index.html', 'Gothic tattoo fonts and Old English — same family?'),
  'cursive script section': ('cursive-tattoo-lettering/index.html', 'Script vs cursive tattoo fonts'),
}
for k,(p,s) in checks.items():
    print(f"{k}: {rd(p).count(s)}")

for p in ['cursive-tattoo-lettering','old-english-tattoo-lettering','chinese-tattoo-generator','tribal-tattoo-lettering','viking-tattoo-generator']:
    print(p, 'details:', rd(p+'/index.html').count('<details>'))

h = rd('cursive-tattoo-lettering/index.html')
schemas = [json.loads(m) for m in re.findall(r'application/ld\+json">(.*?)</script>', h, re.S)]
faq = [x for x in schemas if x.get('@type')=='FAQPage'][0]
print('cursive schema Qs:', len(faq['mainEntity']), '| last:', faq['mainEntity'][-1]['name'][:60])

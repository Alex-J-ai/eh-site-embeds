"""Demo F article fragments -> native Squarespace blog post body HTML (one text block)."""
import json, glob, os, sys, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import convert as C
from bs4 import BeautifulSoup
out = {}
for f in sorted(glob.glob(os.path.join(C.PAGES, 'article-*.json'))):
    slug = os.path.basename(f)[8:-5]
    h = ''.join(json.load(open(f))['frags'].values())
    s = BeautifulSoup(h, 'html.parser'); C.relink(s); C.chips_to_cards(s, heading=True); C.de_inert(s); C.prune(s)
    for x in s.select('.crumb, h1, .hero-photo, .free-note'): x.decompose()
    for row in s.select('.cta-row'):
        links = [a for a in row.find_all('a') if not (a.get('href', '').startswith('#') and not a['href'].startswith('#eh-inert'))]
        np = s.new_tag('p')
        for i, a in enumerate(links):
            if i: np.append(' · ')
            np.append(copy.copy(a))
        row.replace_with(np)
    for t in s.find_all(string=lambda x: x.strip() == '✺'): t.extract()
    parts = []
    for sec in [t for t in s.children if getattr(t, 'name', None)]:
        parts += C.rich(sec)
    html = ''.join(p for p in parts if p)
    # the "isn't on the site yet" style links become plain native links already; tidy empties
    out[slug] = html
json.dump(out, open(os.path.join(C.ROOT, 'dist', '_articles.json'), 'w'))
print(len(out), 'articles;', min(len(v) for v in out.values()), '-', max(len(v) for v in out.values()), 'chars')
print(out['feeling-alone-among-people'][:1500])

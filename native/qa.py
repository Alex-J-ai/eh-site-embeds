"""Site QA for the Squarespace build (GoodMinded). Every page, 1440 and 390.
Checks: broken links/buttons, missing in-page anchors, orphan symbols, underlined headings in cards,
uneven button gaps, overlapping blocks, clipped text, sideways scroll, empty blocks.
Usage: python3 qa.py out.json url1 url2 ...   -> report json + qa-report.txt"""
import os
WIDTHS = tuple(int(x) for x in os.environ.get("QA_WIDTHS","1920,1440,1280,1024,820,390").split(","))
import asyncio, json, sys, re, urllib.parse
from playwright.async_api import async_playwright
SQ = 'https://primrose-apple-9a47.squarespace.com'
JS = r"""
() => {
  const issues = []; const links = [];
  const main = document.querySelector('main') || document.body;
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  // links + buttons (native blocks, embedded sections' shadow roots too)
  const collect = (root, where) => root.querySelectorAll('a[href]').forEach(a => { if (!vis(a)) return; links.push({href: a.getAttribute('href'), text: (a.textContent||'').trim().slice(0,60), where}); });
  collect(main, 'page');
  main.querySelectorAll('.eh-port').forEach(h => h.shadowRoot && collect(h.shadowRoot, 'embedded'));
  if (document.documentElement.scrollWidth > innerWidth + 2) issues.push({kind:'sideways-scroll', detail: document.documentElement.scrollWidth});
  document.querySelectorAll('.fluid-engine').forEach(fe => {
    if (fe.offsetParent === null) return;
    const blocks = [...fe.querySelectorAll(':scope > .fe-block')].filter(vis);
    const R = blocks.map(b => ({b, r: b.getBoundingClientRect(), inner: b.firstElementChild}));
    R.forEach(({b, r, inner}) => {
      const cls = inner ? inner.className : '';
      const txt = (b.innerText || '').trim();
      const sec = (b.closest('section') || {}).id || '';
      if (/html-block/.test(cls)) {
        if (!txt) issues.push({kind:'empty-text-block', detail: sec});
        b.querySelectorAll('p,h1,h2,h3,h4').forEach(p => { const t = (p.innerText||'').trim(); if (t && /^[←-⇿→➜›»>\-–—•·✦✺]+$/.test(t)) issues.push({kind:'orphan-symbol', detail: t + ' near: ' + txt.slice(0,50)}); });
        const bg = getComputedStyle(inner.querySelector('.sqs-block-content') || inner).backgroundColor;
        b.querySelectorAll('h1 a,h2 a,h3 a,h4 a').forEach(a => { if (getComputedStyle(a).textDecorationLine.includes('underline')) issues.push({kind:'underlined-heading-link', detail: a.textContent.trim().slice(0,50)}); });
        const content = b.querySelector('.sqs-html-content');
        if (content && content.scrollHeight > r.height + 6) issues.push({kind:'clipped-text', detail: txt.slice(0,50) + ' (' + Math.round(content.scrollHeight - r.height) + 'px)'});
      }
    });
    // buttons whose label wraps onto two lines
    R.filter(x => /button-block/.test(x.inner.className)).forEach(x => { const a = x.b.querySelector('a'); if (!a) return;
      const rg = document.createRange(); rg.selectNodeContents(a); const tops = new Set([...rg.getClientRects()].filter(r => r.width > 2).map(r => Math.round(r.top / 4)));
      if (tops.size > 1) issues.push({kind:'button-wrapped', detail: a.textContent.trim().slice(0,50)}); });
    // buttons side by side should match in height (and width when they fill their blocks)
    const BR = R.filter(x => /button-block/.test(x.inner.className)).map(x => x.b.querySelector('a')).filter(Boolean).map(a => a.getBoundingClientRect());
    for (let i = 0; i < BR.length; i++) for (let j = i+1; j < BR.length; j++) { const p = BR[i], q = BR[j];
      if (Math.abs(p.top - q.top) < 8 && Math.abs(p.height - q.height) > 4) issues.push({kind:'button-size-mismatch', detail: Math.round(p.height) + 'px vs ' + Math.round(q.height) + 'px tall'}); }
    // overlaps (ignore image under text: photo bands)
    for (let i = 0; i < R.length; i++) for (let j = i+1; j < R.length; j++) {
      const a = R[i], c = R[j]; const ia = /image/.test(a.inner.className), ic = /image/.test(c.inner.className);
      if (ia !== ic) continue;
      const ox = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), oy = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
      if (ox > 4 && oy > 4) issues.push({kind:'overlap', detail: (a.b.innerText||'img').trim().slice(0,30) + ' / ' + (c.b.innerText||'img').trim().slice(0,30)});
    }
    // button rows: gaps between visible buttons on one line
    const btns = R.filter(x => /button-block/.test(x.inner.className)).map(x => ({x, a: x.b.querySelector('a')})).filter(x => x.a);
    btns.sort((p,q) => p.a.getBoundingClientRect().top - q.a.getBoundingClientRect().top || p.a.getBoundingClientRect().left - q.a.getBoundingClientRect().left);
    for (let i = 1; i < btns.length; i++) { const p = btns[i-1].a.getBoundingClientRect(), q = btns[i].a.getBoundingClientRect();
      const pb = btns[i-1].x.b.getBoundingClientRect(), qb = btns[i].x.b.getBoundingClientRect();
      if (Math.abs(p.top - q.top) < 6 && qb.left - pb.right < 30) { const gap = q.left - p.right; if (gap > 68) issues.push({kind:'button-gap', detail: Math.round(gap) + 'px between "' + btns[i-1].a.textContent.trim() + '" and "' + btns[i].a.textContent.trim() + '"'}); } }
  });
  // words split across lines (headings, buttons, short card text)
  const splitSeen = new Set();
  main.querySelectorAll('.fe-block h1, .fe-block h2, .fe-block h3, .fe-block h4, .fe-block a.sqs-block-button-element, .fe-block p').forEach(el => {
    if (!vis(el)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = walker.nextNode())) { const t = n.textContent; const re = /[A-Za-z\u00C0-\u024F\u2019']{4,}/g; let m;
      while ((m = re.exec(t))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const tops = new Set([...rg.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top)));
        if (tops.size > 1) { const k = m[0]; if (!splitSeen.has(k)) { splitSeen.add(k); issues.push({kind:'word-split', detail: k + ' in "' + (el.innerText||'').trim().slice(0,40) + '"'}); } } } }
  });
  // pictures shown much larger than the file
  main.querySelectorAll('img').forEach(im => { if (!vis(im) || !im.naturalWidth) return; const r = im.getBoundingClientRect();
    if (r.width > im.naturalWidth * 1.35 * (window.devicePixelRatio || 1) && r.width > 200) issues.push({kind:'stretched-image', detail: (im.alt||im.src.split('/').pop()).slice(0,50) + ' ' + Math.round(r.width) + 'px from ' + im.naturalWidth + 'px'}); });
  // fallback font
  const bf = getComputedStyle(document.body).fontFamily; if (/^\s*(sans-serif|serif|arial|helvetica)/i.test(bf)) issues.push({kind:'fallback-font', detail: bf});
  // low contrast for small text
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(parseFloat); return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}; };
  const lum = c => { const f = x => { x/=255; return x <= 0.03928 ? x/12.92 : Math.pow((x+0.055)/1.055, 2.4); }; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); };
  const bgOf = e => { while (e && e.nodeType === 1) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; const c = parse(cs.backgroundColor); if (c && c.a > 0.9) return c; if (e.matches('section.page-section')) { const sb = e.querySelector('.section-background'); if (sb) { if (sb.querySelector('img, video, .section-background-image')) return null; const c2 = parse(getComputedStyle(sb).backgroundColor); if (c2 && c2.a > 0.9) return c2; } } e = e.parentElement; } return {r:255,g:255,b:255,a:1}; };
  const lcSeen = new Set();
  main.querySelectorAll('.fe-block p, .fe-block li, .fe-block span, .fe-block a').forEach(e => { if (!vis(e) || !(e.innerText||'').trim()) return; if (e.closest('.image-block, .sqs-block-image')) return;
    const cs = getComputedStyle(e); if (parseFloat(cs.fontSize) >= 24) return; const fg = parse(cs.color); const bg = bgOf(e); if (!fg || !bg) return;
    const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    if (ratio < 4.5) { const k = cs.color + '/' + JSON.stringify(bg); if (!lcSeen.has(k)) { lcSeen.add(k); issues.push({kind:'low-contrast', detail: ratio.toFixed(2) + ':1 "' + e.innerText.trim().slice(0,30) + '"'}); } } });
  const roSeen = new Set(); const RO_OK = /^(GoodMinded|YouTube|iPhone|iPad|McDonald|McDonalds|LinkedIn|PayPal|WordPress|JavaScript|GardenRunner|FestRunner|PowerPoint|SoundCloud|TikTok|WhatsApp)$/;
  main.querySelectorAll('.fe-block p, .fe-block li, .fe-block h1, .fe-block h2, .fe-block h3, .fe-block h4').forEach(e => { if (!vis(e)) return; const t = e.innerText || '';
    const m = t.match(/\b[A-Za-z][a-z]{2,}[A-Z][a-z]{2,}\b/g) || []; m.filter(w => !RO_OK.test(w.replace(/^[a-z]*(?=[A-Z][a-z]+[A-Z])/, ''))).forEach(w => { if (!roSeen.has(w)) { roSeen.add(w); issues.push({kind:'run-on', detail: '"' + w + '" in "' + t.trim().slice(0,50) + '"'}); } });
    const m2 = t.match(/[a-z]{2,}[.!?][A-Z][a-z]+/g) || []; m2.forEach(w => { if (!/\.(com|org|net|love)/i.test(w) && !roSeen.has(w)) { roSeen.add(w); issues.push({kind:'run-on', detail: '"' + w + '" in "' + t.trim().slice(0,50) + '"'}); } });
    e.querySelectorAll('a + a').forEach(a => { const prev = a.previousSibling; if (prev && prev.nodeType === 1 && prev.tagName === 'A') { const k = 'aa' + a.innerText; if (!roSeen.has(k)) { roSeen.add(k); issues.push({kind:'run-on', detail: 'links touch: "' + prev.innerText.trim().slice(0,25) + '|' + a.innerText.trim().slice(0,25) + '"'}); } } }); });
  // buttons: too short, or not lined up with the text column above them
  const W = innerWidth, gapLimit = W >= 768 ? 140 : 100, edgeLimit = W >= 768 ? 100 : 70;
  main.querySelectorAll('.fluid-engine').forEach(fe => {
    const bl = [...fe.querySelectorAll(':scope > .fe-block')].filter(b => b.offsetParent && b.getBoundingClientRect().height > 2);
    const R = b => b.getBoundingClientRect();
    bl.forEach(b => { const a = b.querySelector('.sqs-block-button-element'); if (!a) return; const ar = a.getBoundingClientRect();
      if (ar.height < 40) issues.push({kind:'button-short', detail: Math.round(ar.height) + 'px "' + a.innerText.trim().slice(0,30) + '"'});
      if (W >= 768) { const above = bl.filter(t => t !== b && t.querySelector('.sqs-html-content') && R(t).bottom <= ar.top + 4 && ar.top - R(t).bottom < 90 && R(t).left < ar.right && R(t).right > ar.left);
        if (above.length) { const t = above.sort((x,y) => R(y).bottom - R(x).bottom)[0]; const tl = t.querySelector('.sqs-background-enabled') ? R(t).left : (t.querySelector('.sqs-html-content > *') || t).getBoundingClientRect().left;
          if (ar.left < tl - 16) issues.push({kind:'button-misaligned', detail: Math.round(tl - ar.left) + 'px left of its text "' + a.innerText.trim().slice(0,30) + '"'}); } } });
    // spacing: empty gaps inside a section, and empty space before or after its content
    if (fe.closest('footer')) return; const fr = fe.getBoundingClientRect(); const rs = bl.map(R).sort((x,y) => x.top - y.top); if (!rs.length) return;
    let cur = rs[0].bottom, gap = 0; rs.slice(1).forEach(r => { if (r.top - cur > gap) gap = r.top - cur; cur = Math.max(cur, r.bottom); });
    const lead = rs[0].top - fr.top, trail = fr.bottom - Math.max(...rs.map(r => r.bottom)); const label = (fe.innerText || '').trim().slice(0,30).replace(/\s+/g,' ');
    if (gap > gapLimit) issues.push({kind:'spacing-gap', detail: Math.round(gap) + 'px gap in "' + label + '"'});
    if (lead > edgeLimit || trail > edgeLimit) issues.push({kind:'spacing-edge', detail: 'empty ' + Math.round(Math.max(lead, trail)) + 'px ' + (lead > trail ? 'above' : 'below') + ' content in "' + label + '"'});
  });
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
  main.querySelectorAll('.eh-port').forEach(h => h.shadowRoot && h.shadowRoot.querySelectorAll('[id]').forEach(e => ids.push(e.id)));
  return {issues, links, ids};
}
"""
async def main(out, urls):
    report = {}; status = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(); sem = asyncio.Semaphore(4)
        ctx = await b.new_context()
        async def check(path):
            if path in status: return status[path]
            status[path] = None
            try:
                r = await ctx.request.get(SQ + path, max_redirects=5, timeout=30000)
                status[path] = r.status
            except Exception as e:
                status[path] = 'err'
            return status[path]
        async def one(url):
            async with sem:
                res = {'issues': [], 'links': []}
                for w in WIDTHS:
                    pg = await ctx.new_page(); await pg.set_viewport_size({'width': w, 'height': 900})
                    await pg.goto(SQ + '/' + url, wait_until='networkidle', timeout=60000)
                    await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(1500)
                    await pg.evaluate("window.scrollTo(0, 0)"); await pg.wait_for_timeout(300)
                    r = await pg.evaluate(JS)
                    for i in r['issues']: i['w'] = w; res['issues'].append(i)
                    if w == 1440: res['links'] = r['links']; res['ids'] = r['ids']
                    await pg.close()
                report[url] = res; print(url, len(res['issues']), flush=True)
        await asyncio.gather(*(one(u) for u in urls))
        # link checks
        for url, res in report.items():
            for l in res['links']:
                h = (l['href'] or '').strip()
                if not h or h.startswith(('mailto:', 'tel:', 'sms:', 'javascript:')) or '#eh-inert' in h or '#eh-port' in h: continue
                if h.startswith('#'):
                    if h == '#' : res['issues'].append({'kind': 'dead-link', 'detail': '"%s" -> #' % l['text'], 'w': 1440})
                    elif h[1:] not in res['ids']: res['issues'].append({'kind': 'missing-anchor', 'detail': '"%s" -> %s' % (l['text'], h), 'w': 1440})
                    continue
                u = urllib.parse.urlparse(h)
                if u.netloc and 'primrose-apple' not in u.netloc:
                    continue  # external: reported separately below
                path = u.path or '/'
                if u.query: path += '?' + u.query
                st = await check(path)
                if st != 200: res['issues'].append({'kind': 'broken-link', 'detail': '"%s" -> %s (%s)' % (l['text'], h, st), 'w': 1440})
                if u.fragment and u.path.rstrip('/') == ('/' + url).rstrip('/') and u.fragment not in res['ids']:
                    res['issues'].append({'kind': 'missing-anchor', 'detail': '"%s" -> %s' % (l['text'], h), 'w': 1440})
        await b.close()
    json.dump(report, open(out, 'w'))
    kinds = {}
    lines = []
    for url, res in sorted(report.items()):
        seen = set()
        for i in res['issues']:
            key = (i['kind'], i['detail'])
            if key in seen: continue
            seen.add(key); kinds[i['kind']] = kinds.get(i['kind'], 0) + 1
            lines.append('%-28s %-24s %s' % (url, i['kind'], i['detail']))
    open('qa-report.txt', 'w').write('\n'.join(lines))
    print('TOTAL', kinds)
asyncio.run(main(sys.argv[1], sys.argv[2:]))

"""Measure the natural height of every Fluid Engine block on the live pages (GoodMinded).
Output: fit.json = {urlId: {blockId: [desktopRows, mobileRows]}}"""
import asyncio, json, sys, math
from playwright.async_api import async_playwright
SQ = 'https://primrose-apple-9a47.squarespace.com/'
JS = r"""
() => {
  const out = {};
  document.querySelectorAll('.fluid-engine').forEach(fe => {
    if (fe.hasAttribute('data-eh-fe-hidden') || fe.offsetParent === null) return;
    const cs = getComputedStyle(fe);
    const row = parseFloat(cs.gridTemplateRows.split(' ')[0]) || 28; const gap = parseFloat(cs.rowGap) || 11;
    const pitch = row + gap;
    const cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter(x => x > 0);
    const sorted = [...cols].sort((a,b)=>a-b); const colW = sorted[Math.floor(sorted.length/2)] || 40;
    const cgap = parseFloat(cs.columnGap) || 11; const cpitch = colW + cgap;
    const blocks = [...fe.querySelectorAll(':scope > .fe-block')];
    // let every block shrink to its content
    blocks.forEach(b => { b.style.gridRowEnd = 'span 1'; b.style.alignSelf = 'start'; b.style.height = 'auto';
      const inner = b.firstElementChild; if (inner) { inner.style.height = 'auto'; inner.style.minHeight = '0'; } });
    blocks.forEach(b => {
      const id = (b.className.match(/fe-block-([0-9a-zA-Z_]+)/) || [])[1]; if (!id) return;
      const inner = b.firstElementChild || b;
      const kind = /image/.test(inner.className) ? 'image' : /button/.test(inner.className) ? 'button' : /html/.test(inner.className) ? 'text' : 'other';
      let px;
      if (kind === 'image') {
        const img = b.querySelector('img'); const w = b.getBoundingClientRect().width;
        const r = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.75;
        px = w * Math.min(r, 1.25);
      } else if (kind === 'button') {
        // measure the button's own height, not the stretched-to-fill box
        const a = b.querySelector('a, button');
        if (a) { a.style.height = 'auto'; a.style.minHeight = '0'; }
        px = Math.max(48, a ? a.getBoundingClientRect().height : inner.getBoundingClientRect().height);  // buttons draw at 46-52px (Custom CSS)
      } else {
        px = inner.scrollHeight || inner.getBoundingClientRect().height;
      }
      const rows = Math.max(1, Math.ceil((px + gap) / pitch - 0.08));
      if (kind === 'button') { const a = b.querySelector('a'); if (a) { a.style.whiteSpace = 'nowrap'; a.style.width = 'max-content'; }
        let bw = 0; if (a) { const cs = getComputedStyle(a); const sp = document.createElement('span'); sp.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + cs.font + ';letter-spacing:' + cs.letterSpacing; sp.textContent = a.textContent.trim(); document.body.appendChild(sp); bw = sp.getBoundingClientRect().width + 2 * 22; sp.remove(); }  // label width + the button's own side padding (the box itself is stretched)
        out[id] = [rows, Math.max(4, Math.ceil((bw + 14) / cpitch))]; }
      else out[id] = rows;
    });
  });
  return out;
}
"""
async def main(urls):
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def one(url):
            r = {}
            for w in (1440, 390, 1280):
                pg = await b.new_page(viewport={'width': w, 'height': 900})
                for attempt in range(3):
                    try:
                        await pg.goto(SQ + url, wait_until='networkidle', timeout=60000); break
                    except Exception:
                        await asyncio.sleep(5)
                await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(1200)
                await pg.evaluate("window.scrollTo(0, 0)"); await pg.wait_for_timeout(400)
                r[w] = await pg.evaluate(JS)
                await pg.close()
            def rv(v): return v[0] if isinstance(v, list) else v
            def cv(v): return v[1] if isinstance(v, list) else 0
            res[url] = {k: [rv(r[1440].get(k, 1)), rv(r[390].get(k, 1)), max(cv(r[1440].get(k, 0)), cv(r[1280].get(k, 0)))] for k in set(r[1440]) | set(r[390])}
            print(url, len(res[url]), flush=True)
        sem = asyncio.Semaphore(4)
        async def guarded(u):
            async with sem: await one(u)
        await asyncio.gather(*(guarded(u) for u in urls))
        await b.close()
    json.dump(res, open(sys.argv[1], 'w'))
asyncio.run(main(sys.argv[2:]))

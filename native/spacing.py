import asyncio,json,sys
from playwright.async_api import async_playwright
urls=[u for k in range(6) for u in open(f'qshard{k}.txt').read().split()]
JS="""(()=>{const out=[]; document.querySelectorAll('main section.page-section, #sections section.page-section').forEach((s,si)=>{const fe=s.querySelector('.fluid-engine'); if(!fe) return; const sr=s.getBoundingClientRect(); const ft=fe.getBoundingClientRect(); const bl=[...fe.querySelectorAll(':scope > .fe-block')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>2).map(b=>{const r=b.getBoundingClientRect(); const c=b.querySelector('.sqs-block-content')||b; const cr=c.getBoundingClientRect(); return [r.top, r.bottom, Math.min(r.bottom, cr.bottom)]}); if(!bl.length) return; bl.sort((a,b)=>a[0]-b[0]); let maxGap=0, cur=bl[0][1]; for(const b of bl.slice(1)){ if(b[0]-cur>maxGap) maxGap=b[0]-cur; cur=Math.max(cur,b[1]); } const contentBottom=Math.max(...bl.map(b=>b[1])); const trail=ft.bottom-contentBottom; const lead=bl[0][0]-ft.top; out.push({si, h:Math.round(sr.height), gap:Math.round(maxGap), trail:Math.round(trail), lead:Math.round(lead), padTop:Math.round(ft.top-sr.top), padBot:Math.round(sr.bottom-ft.bottom), txt:(s.innerText||'').trim().slice(0,40)}); }); return out})()"""
async def main(w):
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); sem=asyncio.Semaphore(8)
        async def one(u):
            async with sem:
                pg=await b.new_page(viewport={'width':w,'height':900})
                try:
                    await pg.goto('https://primrose-apple-9a47.squarespace.com/'+u,wait_until='networkidle',timeout=60000); await pg.wait_for_timeout(1200)
                    res[u]=await pg.evaluate(JS)
                except Exception as e: res[u]=str(e)
                await pg.close()
        await asyncio.gather(*[one(u) for u in urls])
    json.dump(res,open(f'spacing-{w}.json','w'))
asyncio.run(main(int(sys.argv[1])))

import asyncio,sys
from playwright.async_api import async_playwright
pages=[u for k in range(6) for u in open(f'qshard{k}.txt').read().split() if not u.startswith('articles/')]
pages+=['resource-library/'+t for t in ['self-understanding','self-compassion','relationships','patterns-and-reactions','life-changes']]
W=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); sem=asyncio.Semaphore(4)
        async def one(u):
            async with sem:
                pg=await b.new_page(viewport={'width':W,'height':900 if W>500 else 844})
                try:
                    await pg.goto('https://primrose-apple-9a47.squarespace.com/'+u,wait_until='networkidle',timeout=90000); await pg.wait_for_timeout(1200)
                    await pg.evaluate("document.querySelectorAll('.preFade, [class*=fade]').forEach(e=>{e.style.opacity=1;e.style.transform='none'})")
                    H=await pg.evaluate("document.body.scrollHeight")
                    for y in range(0,H,600): await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(100)
                    await pg.wait_for_timeout(1000); await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(300)
                    await pg.screenshot(path=f'shots/{W}-{u.replace("/","_")}.jpg', full_page=True, type='jpeg', quality=70)
                except Exception as e: print('ERR',u,e)
                await pg.close()
        await asyncio.gather(*[one(u) for u in pages])
asyncio.run(main())

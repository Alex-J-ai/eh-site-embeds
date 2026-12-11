import asyncio,json,sys
from playwright.async_api import async_playwright
urls=[u for k in range(6) for u in open(f'qshard{k}.txt').read().split()]
JS=r'''()=>{const I=[]; const add=(k,d)=>I.push([k,d]);
const W=innerWidth;
// headings
const h1=[...document.querySelectorAll('main h1')].filter(e=>e.offsetParent); if(h1.length!==1) add('h1-count', h1.length);
// long lines
document.querySelectorAll('main .sqs-html-content p, main .sqs-html-content li').forEach(p=>{ if(!p.offsetParent||p.closest('.eh-port')) return; const t=p.textContent.trim(); if(t.length<160) return; const r=p.getBoundingClientRect(); const fs=parseFloat(getComputedStyle(p).fontSize); const cpl=r.width/(fs*0.5); if(cpl>95) add('long-lines', Math.round(cpl)+'cpl '+t.slice(0,30)); });
// buttons stretched
document.querySelectorAll('.fe-block .sqs-block-button-element').forEach(a=>{ if(!a.offsetParent) return; const r=a.getBoundingClientRect(); const s=document.createElement('span'); s.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:'+getComputedStyle(a).font+';letter-spacing:'+getComputedStyle(a).letterSpacing; s.textContent=a.textContent.trim(); document.body.appendChild(s); const nat=s.getBoundingClientRect().width+48; s.remove(); if(W>=768 && r.width>nat+140) add('button-stretched', Math.round(r.width)+'/'+Math.round(nat)+' '+a.textContent.trim().slice(0,30)); });
// cards: find background-enabled html blocks
const cards=[...document.querySelectorAll('.fe-block')].filter(b=>{const c=b.querySelector('.sqs-block-content'); if(!c||!b.querySelector('.sqs-block-html')) return false; const bg=getComputedStyle(b.querySelector('.sqs-block')).backgroundColor; const bg2=getComputedStyle(c).backgroundColor; return (bg!=='rgba(0, 0, 0, 0)')||(bg2!=='rgba(0, 0, 0, 0)')||b.querySelector('.sqs-background-enabled');});
const rows={}; cards.forEach(b=>{const r=b.getBoundingClientRect(); const k=Math.round(r.top+scrollY); (rows[k]=rows[k]||[]).push(b); const inner=b.querySelector('.sqs-html-content'); if(inner){const ir=inner.getBoundingClientRect(); const empty=r.bottom-ir.bottom; const top=ir.top-r.top; if(empty>top+48) add('card-empty-bottom', Math.round(empty)+'px vs top '+Math.round(top)+' '+inner.textContent.trim().slice(0,25)); if(ir.bottom>r.bottom+2) add('card-overflow', inner.textContent.trim().slice(0,25)); }});
if(W>=1024) Object.values(rows).forEach(rw=>{ if(rw.length<2) return; const hs=rw.map(b=>Math.round(b.getBoundingClientRect().height)); const ws=rw.map(b=>Math.round(b.getBoundingClientRect().width)); if(Math.max(...hs)-Math.min(...hs)>4) add('card-row-heights', hs.join('/')); if(Math.max(...ws)-Math.min(...ws)>6) add('card-row-widths', ws.join('/')); });
// images alt
document.querySelectorAll('main img').forEach(i=>{ if(!i.offsetParent||i.closest('.eh-port')) return; const a=i.getAttribute('alt'); if(a===null||a.trim()===''||/\.(png|jpe?g|webp)$/i.test(a)) add('img-alt', (i.currentSrc||'').split('/').pop().slice(0,40)); });
// side margins
const fe=[...document.querySelectorAll('main .fe-block')].filter(b=>b.offsetParent); if(fe.length){ const l=Math.min(...fe.map(b=>b.getBoundingClientRect().left)); const rr=Math.max(...fe.map(b=>b.getBoundingClientRect().right)); add('margins', Math.round(l)+'/'+Math.round(W-rr)); }
// heading color on dark sections
document.querySelectorAll('main section[data-section-theme=dark]').forEach(s=>{ s.querySelectorAll('h1,h2,h3,p').forEach(h=>{ if(!h.offsetParent) return; const card=h.closest('.fe-block'); const cb=card&&getComputedStyle(card.querySelector('.sqs-block')||card).backgroundColor; if(cb&&cb!=='rgba(0, 0, 0, 0)') return; const c=getComputedStyle(h).color; if(c==='rgb(0, 95, 115)'||c==='rgb(85, 85, 85)') add('dark-band-text', h.tagName+' '+h.textContent.trim().slice(0,25)); }); });
// eyebrow followed by heading
// section heights medium/large
document.querySelectorAll('main section.section-height--medium, main section.section-height--large').forEach(s=>add('section-height', (s.innerText||'').trim().slice(0,30)));
// empty text blocks / stray placeholders
if(/lorem|placeholder|\bsample\b|\bconcept\b|\bdraft\b|\bdemo\b/i.test(document.querySelector('main').innerText)) add('wording', (document.querySelector('main').innerText.match(/.{0,30}(lorem|placeholder|sample|concept|draft|\bdemo\b).{0,20}/i)||[''])[0]);
return I}'''
async def main(w):
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); sem=asyncio.Semaphore(6)
        async def one(u):
            async with sem:
                pg=await b.new_page(viewport={'width':w,'height':900})
                try:
                    await pg.goto('https://primrose-apple-9a47.squarespace.com/'+u,wait_until='networkidle',timeout=60000); await pg.wait_for_timeout(1000)
                    res[u]=await pg.evaluate(JS)
                except Exception as e: res[u]=[['error',str(e)[:80]]]
                await pg.close()
        await asyncio.gather(*[one(u) for u in urls])
    json.dump(res,open(f'scrub-{w}.json','w'),indent=0)
asyncio.run(main(int(sys.argv[1])))

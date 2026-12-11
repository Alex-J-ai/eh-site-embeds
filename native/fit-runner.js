// GoodMinded Squarespace fit runner (browser). Order: pack buttons, then compact rows.
// Run on a same-origin tab with no editor open. need = fit json entry {blockId:[dRows,mRows,btnCols]}.
window.__fitSection = function(fe, need){
  const G = fe.gridContents; if(!G||!G.length) return false;
  const id = it => it.content.value.id; const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  for (const bp of ['desktop','mobile']) {
    const k = bp==='desktop'?0:1;
    const L = G.map(it => { const l=it.layout[bp]; return {it, l, x0:l.start.x, x1:l.end.x, y0:l.start.y, y1:l.end.y, n: (need[id(it)]||[])[k] || (l.end.y-l.start.y+1)}; });
    const groups={}; L.forEach(b=>{ const key=b.y0+':'+b.y1+':'+(b.x1-b.x0); (groups[key]=groups[key]||[]).push(b); });
    Object.values(groups).forEach(gr=>{ if(gr.length>1){ const m=Math.max(...gr.map(b=>b.n)); gr.forEach(b=>b.n=m); } });
    const inter=(a,b)=>a.x0<=b.x1&&b.x0<=a.x1&&a.y0<=b.y1&&b.y0<=a.y1;
    L.forEach(b=>{ const base=L.find(a=>a!==b && inter(a,b) && (a.x1-a.x0+1)*(a.y1-a.y0+1) > (b.x1-b.x0+1)*(b.y1-b.y0+1)); if(base) b.base=base; });
    const flow=L.filter(b=>!b.base).sort((a,b)=>a.y0-b.y0||a.x0-b.x0);
    const top=Math.min(...L.map(b=>b.y0));
    flow.forEach(b=>{ L.filter(o=>o.base===b).forEach(o=>{ b.n=Math.max(b.n, o.n+2); }); });
    const done=[];
    flow.forEach(b=>{ let s=top; done.forEach(p=>{ if(p.y1 < b.y0){ const gap=clamp(b.y0-p.y1-1,0,bp==='desktop'?2:1); s=Math.max(s,p.ny1+1+gap); } else if(p.x0<=b.x1 && b.x0<=p.x1){ s=Math.max(s,p.ny1+1); } }); b.ny0=s; b.ny1=s+b.n-1; done.push(b); });
    L.filter(b=>b.base).forEach(b=>{ const B=b.base; b.ny0=B.ny0+Math.max(0,Math.floor((B.n-b.n)/2)); b.ny1=b.ny0+b.n-1; });
    L.forEach(b=>{ b.l.start.y=b.ny0; b.l.end.y=b.ny1; });
    fe.gridSettings.breakpointSettings[bp].rows = Math.max(...L.map(b=>b.ny1)) + 1;
  }
  return true;
};

window.__fitPack = function(fe, need){
  const id = it => it.content.value.id;
  const B = fe.gridContents.filter(it => /button$/.test(it.content.value.definitionName)).map(it => ({it, l: it.layout.desktop, ox0: it.layout.desktop.start.x, ox1: it.layout.desktop.end.x, w: (need[id(it)]||[])[2] || (it.layout.desktop.end.x - it.layout.desktop.start.x + 1)}));
  B.forEach(b => { const v = b.it.content.value.value; v.containerStyles = Object.assign({}, v.containerStyles || {}, {backgroundEnabled: false, stretchedToFill: false}); v.buttonAlignment = 'center'; });
  const rows = {}; B.forEach(b => { (rows[b.l.start.y] = rows[b.l.start.y] || []).push(b); });
  Object.values(rows).forEach(r => { r.sort((a,b)=>a.ox0-b.ox0);
    // split into groups of buttons that sat next to each other
    const groups = []; let cur = []; let prevO = null;
    r.forEach(b => { if (prevO !== null && b.ox0 - prevO > 2) { groups.push(cur); cur = []; } cur.push(b); prevO = b.ox1; }); if (cur.length) groups.push(cur);
    groups.forEach(gr => { let w = Math.max(...gr.map(b => b.w)); let x = gr[0].ox0; if (gr.length > 1) { const HT = fe.gridContents.filter(it => /html$/.test(it.content.value.definitionName)).map(it => it.layout.desktop); const tAbove = b => HT.filter(l => l.end.y < b.l.start.y && b.l.start.y - l.end.y <= 6 && l.start.x <= b.ox1 && l.end.x >= b.ox0).sort((p,q) => q.end.y - p.end.y)[0]; const ts = gr.map(tAbove); if (ts.every(Boolean) && new Set(ts).size === gr.length) { gr.forEach((b, i) => { const t = ts[i]; b.l.start.x = t.start.x; b.l.end.x = Math.min(t.end.x, t.start.x + w - 1); }); return; } } { const by = gr[0].l.start.y; const gx0 = gr[0].ox0, gx1 = gr[gr.length-1].ox1; const T = fe.gridContents.filter(it => /html$/.test(it.content.value.definitionName)).map(it => it.layout.desktop).filter(l => l.end.y < by && by - l.end.y <= 6 && l.start.x <= gx1 && l.end.x >= gx0 - 3).sort((a,b) => b.end.y - a.end.y); if (T.length && gr.some(b => b.ox0 > T[0].end.x)) return; if (T.length) { x = T[0].start.x; const span = T[0].end.x - x + 1; const fitW = Math.floor(span / gr.length); if (w * gr.length > span) { if (fitW >= w - 1 && fitW >= 4) { w = fitW; } else { const h = gr[0].l.end.y - gr[0].l.start.y + 1; const y0 = gr[0].l.start.y; const ww = Math.min(w, span); gr.forEach((b, i) => { b.l.start.y = y0 + i * (h + 1); b.l.end.y = b.l.start.y + h - 1; b.l.start.x = x; b.l.end.x = Math.min(24, x + ww - 1); }); gr.stacked = true; } } } }
      if (x + w * gr.length - 1 > 24) { const room = Math.floor((25 - x) / gr.length); if (room >= 4) { w = room; } else { x = Math.max(1, 25 - w * gr.length); } }
      if (gr.stacked) return; gr.forEach(b => { b.l.start.x = x; b.l.end.x = Math.min(24, x + w - 1); x = b.l.end.x + 1; }); });
  });
};

window.__fitPage2 = async function(cid, need){ const g=await (await fetch('/api/pages/by-collection-id/'+cid,{credentials:'include'})).json(); let n=0; for(const s of g.regions[0].sections){ const fe=s.fluidEngineContext; if(fe && fe.gridContents && fe.gridContents.length){ window.__fitPack(fe, need); window.__fitSection(fe, need); n++; } } const r=await fetch('/api/pages/by-collection-id/'+cid,{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json','X-CSRF-Token':window.__crumb()},body:JSON.stringify(g)}); return [r.status,n]; };

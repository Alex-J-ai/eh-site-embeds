/* Runner helpers used on 2026-12-11 (GoodMinded). Paste into a console on the site while signed in. __crumb, __COLS2, __mkBlock, __T_btn, __T_img, __hex come from fit-runner.js. */

window.__norm = function(j){ let n={sec:0,card:0,btn:0,h:0,p:0}; const PX=v=>({unit:'px',value:v});
 j.regions.forEach(rg=>rg.sections.forEach(s=>{ if(s.styles){ s.styles.sectionHeight='section-height--custom'; s.styles.customSectionHeight=1; n.sec++; }
  (s.fluidEngineContext?.gridContents||[]).forEach(b=>{ const v=b.content?.value?.value; if(!v) return;
   if(v.buttonText!==undefined){ v.containerStyles=Object.assign({},v.containerStyles||{},{stretchedToFill:false}); n.btn++; }
   if(v.containerStyles&&v.containerStyles.backgroundEnabled&&v.html!==undefined){ v.containerStyles.padding={top:PX(22),right:PX(22),bottom:PX(22),left:PX(22)}; n.card++;
     const isStr=typeof v.html==='string'; let h=isStr?v.html:v.html.html;
     const h2=h.replace(/<h3(\s[^>]*)?>/g,(m,a)=>{n.h++; return '<h4'+(a||'')+'>'}).replace(/<\/h3>/g,'</h4>').replace(/<p(\s[^>]*)?>/g,(m,a)=>{ a=a||''; if(/class=/.test(a)) return m; n.p++; return '<p'+a+' class="sqsrte-small">'});
     if(isStr) v.html=h2; else v.html.html=h2; }
  }); })); return n; };

window.__space = function(j, PAD){ let n=0; j.regions[0].sections.forEach((s,i)=>{ const fe=s.fluidEngineContext; const G=fe?.gridContents||[]; if(!G.length) return; for(const bp of ['desktop','mobile']){ const L=G.map(b=>b.layout[bp]).filter(Boolean); if(!L.length) continue; const mn=Math.min(...L.map(l=>l.start.y)); const sh = (i===0) ? 0 : Math.max(0, PAD-mn); L.forEach(l=>{ l.start.y+=sh; l.end.y+=sh; }); const mx=Math.max(...L.map(l=>l.end.y)); fe.gridSettings.breakpointSettings[bp].rows = mx + 1 + PAD; } n++; }); return n; };

window.__spacePage = async function(slug,PAD){ const c=__COLS2.find(x=>x.urlId===slug); const j=await (await fetch('/api/pages/by-collection-id/'+c.id)).json(); const n=__space(j,PAD); const p=await fetch('/api/pages/by-collection-id/'+c.id,{method:'PUT',headers:{'Content-Type':'application/json','X-CSRF-Token':__crumb()},body:JSON.stringify(j)}); return slug+':'+n+':'+p.status; };

window.__btnLeft = function(j,need){ const log={groups:0,singles:0,skip:0}; j.regions[0].sections.forEach(s=>{ const G=s.fluidEngineContext?.gridContents||[]; const B=G.filter(it=>/button$/.test(it.content.value.definitionName)&&need[it.content.value.id]); const H=G.filter(it=>/html$/.test(it.content.value.definitionName)).map(it=>it.layout.desktop); const rows={}; B.forEach(b=>{(rows[b.layout.desktop.start.y]=rows[b.layout.desktop.start.y]||[]).push(b)}); Object.values(rows).forEach(r=>{ r.sort((a,b)=>a.layout.desktop.start.x-b.layout.desktop.start.x); const groups=[]; let cur=[],prev=null; r.forEach(b=>{ const l=b.layout.desktop; if(prev!==null&&l.start.x-prev>3){groups.push(cur);cur=[];} cur.push(b); prev=l.end.x; }); if(cur.length) groups.push(cur); groups.forEach(gr=>{ const l0=gr[0].layout.desktop; if(gr.length===1){ const t=H.filter(h=>h.end.y<l0.start.y&&l0.start.y-h.end.y<=6&&h.start.x<=l0.end.x&&h.end.x>=l0.start.x).sort((a,b)=>b.end.y-a.end.y)[0]; if(!t||t.start.x!==l0.start.x){log.skip++;return;} const w=need[gr[0].content.value.id]; l0.end.x=Math.min(24,l0.start.x+w-1); gr[0].content.value.value.buttonAlignment='left'; log.singles++; return; } let x=l0.start.x; const tot=gr.reduce((a,b)=>a+need[b.content.value.id],0)+0; if(x+tot-1>24){log.skip++;return;} gr.forEach(b=>{ const l=b.layout.desktop; const w=need[b.content.value.id]; l.start.x=x; l.end.x=x+w-1; x=l.end.x+1; b.content.value.value.buttonAlignment='left'; }); log.groups++; }); }); }); return log; };

window.__btnPage = async function(slug){ const c=__COLS2.find(x=>x.urlId===slug); const j=await (await fetch('/api/pages/by-collection-id/'+c.id)).json(); const lg=__btnLeft(j,__N[slug]||{}); const p=await fetch('/api/pages/by-collection-id/'+c.id,{method:'PUT',headers:{'Content-Type':'application/json','X-CSRF-Token':__crumb()},body:JSON.stringify(j)}); return slug+' '+JSON.stringify(lg)+' '+p.status; };

window.__applyGuide2 = async function(slug){ const c=__COLS2.find(x=>x.urlId===slug); const j=await (await fetch('/api/pages/by-collection-id/'+c.id)).json(); const S=j.regions[0].sections; const idx=S.findIndex(s=>JSON.stringify(s.fluidEngineContext||{}).includes('#eh-port:nat-')); if(idx<0) return slug+': no marker'; const base=S[idx]; const spec=__GD[slug]; const mk=async b=>{ let blk; if(b.k==='btn'){ blk=JSON.parse(JSON.stringify(__T_btn)); blk.content.value.value.buttonText=b.text; blk.content.value.value.buttonLink=b.link; } else if(b.k==='img'){ blk=JSON.parse(JSON.stringify(__T_img)); const body=new URLSearchParams({assetId:b.asset,libraryId:'6b1a0ac7de86f9260fda9147',recordType:'2'}); const r=await (await fetch('/api/uploads/images/asset-reference',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','X-CSRF-Token':__crumb()},body})).json(); blk.content.value.value.imageId=r.media[0].id; blk.content.value.value.altText=''; } else { return __mkBlock(b); } const id=__hex(20); blk.content.value.id=id; if(blk.id) blk.id=id; const L=blk.layout; L.desktop.start={x:b.d[0],y:b.d[2]}; L.desktop.end={x:b.d[1],y:b.d[3]}; L.desktop.verticalAlignment='top'; L.mobile.start={x:b.m[0],y:b.m[2]}; L.mobile.end={x:b.m[1],y:b.m[3]}; L.mobile.verticalAlignment='top'; return blk; }; const newSecs=[]; for(let i=0;i<spec.length;i++){ const sp=spec[i]; let s; if(i===0){ s=base; } else { s=JSON.parse(JSON.stringify(base)); delete s.parentSectionId; delete s.regionId; delete s.childrenEstimatedLayouts; s.id=__hex(24); s.fluidEngineContext.id=__hex(24); } s.customId=sp.cid; s.styles.sectionTheme=sp.theme; const G=[]; for(const b of sp.blocks) G.push(await mk(b)); s.fluidEngineContext.gridContents=G; const gs=s.fluidEngineContext.gridSettings.breakpointSettings; gs.desktop.rows=Math.max(...G.map(b=>b.layout.desktop.end.y))+2; gs.mobile.rows=Math.max(...G.map(b=>b.layout.mobile.end.y))+2; newSecs.push(s); } S.splice(idx,1,...newSecs); const p=await fetch('/api/pages/by-collection-id/'+c.id,{method:'PUT',headers:{'Content-Type':'application/json','X-CSRF-Token':__crumb()},body:JSON.stringify(j)}); return slug+': '+p.status+(p.ok?'':' '+(await p.text()).slice(0,200)); };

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
    fe.gridSettings.breakpointSettings[bp].rows = Math.max(...L.map(b=>b.ny1)) + 3;
  }
  return true;
};
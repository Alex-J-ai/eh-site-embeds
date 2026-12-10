/*! Empowered Heart Resource Library filters v0.1.1 — embeds in any page (built for Squarespace code blocks).
 * <div data-eh-library data-collection="/resource-library"></div><script src=".../eh-library.js" defer></script>
 * Reads the Squarespace collection (blog) through its own feed (?format=json, all pages). Each entry's
 * categories are its topics; tags written as "Audience: Hosts" or "Format: Video" become their own filters
 * (any prefix works: the text before the colon names the filter); other tags are searchable only.
 * Options: data-per-page (default 12). Theme with --eh-accent, --eh-ink, --eh-line, --eh-panel-bg, --eh-heading-font. */
(function () {
	'use strict';
	var CSS = ':host{display:block;container-type:inline-size;--accent:var(--eh-accent,#1b6b71);--ink:var(--eh-ink,#172e30);--line:var(--eh-line,#e6e1d7);--panel-bg:var(--eh-panel-bg,#fff);color:var(--ink);font:inherit;line-height:1.55}' +
		'*{box-sizing:border-box}' +
		'.bar{display:grid;grid-template-columns:minmax(0,2fr) repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end;margin:0 0 14px}' +
		'label{display:block;font-size:13px;font-weight:600;margin:0 0 4px}' +
		'input,select{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);font:inherit;font-size:16px}' +
		'input:focus-visible,select:focus-visible,a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}' +
		'.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin:0 0 18px}.count{margin:0;font-weight:600}' +
		'.clear{background:none;border:0;padding:0;color:var(--accent);font:inherit;font-weight:600;cursor:pointer;min-height:36px}' +
		'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;list-style:none;margin:0;padding:0}' +
		'.card{display:flex;flex-direction:column;background:var(--panel-bg);border:1px solid var(--line);border-radius:14px;overflow:hidden}' +
		'.pic{display:block;aspect-ratio:3/2;background:color-mix(in srgb,var(--accent) 8%,#fff)}.pic img{width:100%;height:100%;object-fit:cover;display:block;border:0;margin:0;max-width:none}' +
		'.body{display:flex;flex-direction:column;gap:8px;padding:18px 18px 20px}' +
		'.topic{margin:0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8a6a2f}' +
		'h3{font-family:var(--eh-heading-font,inherit);font-weight:400;font-size:21px;line-height:1.25;margin:0}h3 a{color:inherit;text-decoration:none}h3 a:hover{text-decoration:underline}' +
		'.ex{margin:0;font-size:15px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
		'.tags{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0;padding:0;list-style:none}.tags li{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent) 10%,#fff);color:color-mix(in srgb,var(--accent) 85%,#000)}' +
		'.morebtn{display:flex;justify-content:center;margin-top:22px}.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 22px;border-radius:999px;border:1px solid var(--accent);background:transparent;color:var(--accent);font:inherit;font-weight:600;cursor:pointer}' +
		'.empty{margin:0;padding:18px;border:1px dashed var(--line);border-radius:14px;background:var(--panel-bg)}' +
		'@container (max-width:560px){.bar{grid-template-columns:1fr}}';
	/* Squarespace's feed returns category and tag names HTML-escaped ("Patterns &amp; reactions") */
	function dec(s) { return String(s == null ? '' : s).replace(/&(amp|lt|gt|quot|#39|#x27|apos);/g, function (m, e) { return { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", apos: "'" }[e]; }); }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function text(html) { var d = document.createElement('div'); d.innerHTML = String(html || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
	function feed(col) {
		var items = [];
		function page(url) {
			return fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }).then(function (j) {
				items = items.concat(j.items || []);
				var nx = j.pagination && j.pagination.nextPage && j.pagination.nextPageUrl;
				return nx ? page(nx + (nx.indexOf('?') < 0 ? '?' : '&') + 'format=json') : items;
			});
		}
		return page(col + (col.indexOf('?') < 0 ? '?' : '&') + 'format=json');
	}
	function init(host) {
		if (host.__ehLib) { return; } host.__ehLib = true;
		var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
		var per = +(host.getAttribute('data-per-page') || 12), shown = per;
		var uid = 'l' + Math.random().toString(36).slice(2, 7);
		root.innerHTML = '<style>' + CSS + '</style><div class="bar" role="search"><div><label for="' + uid + 'q">Search</label><input id="' + uid + 'q" type="search" placeholder="Search the library" autocomplete="off"></div></div>' +
			'<div class="top"><p class="count" aria-live="polite">Loading the library…</p><button class="clear" type="button" hidden>Clear filters</button></div><div class="out"></div>';
		var $ = function (s) { return root.querySelector(s); };
		var all = [], groups = {};
		var col = host.getAttribute('data-collection');
		if (!col) { $('.count').textContent = 'No collection is set (data-collection).'; return; }
		feed(col).then(function (items) {
			all = items.map(function (it) {
				var facets = {}, loose = [];
				var cats = (it.categories || []).map(dec), tags = (it.tags || []).map(dec);
				tags.forEach(function (t) { var m = String(t).match(/^\s*([^:]+?)\s*:\s*(.+)$/); if (m) { (facets[m[1]] = facets[m[1]] || []).push(m[2]); } else { loose.push(t); } });
				return { title: it.title || '', url: it.fullUrl || '#', ex: text(it.excerpt) || text(it.body).slice(0, 220), img: it.assetUrl ? it.assetUrl + (it.assetUrl.indexOf('?') < 0 ? '?format=500w' : '') : '',
					topics: cats, facets: facets, loose: loose, hay: ((it.title || '') + ' ' + text(it.excerpt) + ' ' + cats.join(' ') + ' ' + tags.join(' ')).toLowerCase() };
			});
			var topics = uniq(all.reduce(function (a, o) { return a.concat(o.topics); }, []));
			if (topics.length) { groups.Topic = topics; }
			all.forEach(function (o) { Object.keys(o.facets).forEach(function (k) { groups[k] = uniq((groups[k] || []).concat(o.facets[k])); }); });
			$('.bar').insertAdjacentHTML('beforeend', Object.keys(groups).map(function (g, i) {
				return '<div><label for="' + uid + 'g' + i + '">' + esc(g) + '</label><select id="' + uid + 'g' + i + '" data-g="' + esc(g) + '"><option value="">All</option>' + groups[g].map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></div>';
			}).join(''));
			fromHash(); render();
		}).catch(function () { $('.count').textContent = 'The library couldn’t load. Please refresh the page.'; });
		function uniq(a) { var s = {}; return a.filter(function (v) { var k = String(v).toLowerCase(); if (s[k]) { return false; } s[k] = 1; return true; }).sort(function (x, y) { return String(x).localeCompare(String(y)); }); }
		function state() { var st = { q: ($('#' + uid + 'q').value || '').toLowerCase().trim(), g: {} }; Array.prototype.forEach.call(root.querySelectorAll('select[data-g]'), function (s) { if (s.value) { st.g[s.getAttribute('data-g')] = s.value; } }); return st; }
		/* a topic can be linked to: /library#topic=Feelings (other filters by their name) */
		function fromHash() { var h = decodeURIComponent((location.hash || '').slice(1)); h.split('&').forEach(function (p) { var kv = p.split('='); if (kv.length !== 2) { return; } Array.prototype.forEach.call(root.querySelectorAll('select[data-g]'), function (s) { if (s.getAttribute('data-g').toLowerCase() === kv[0].toLowerCase()) { Array.prototype.forEach.call(s.options, function (o) { if (o.value.toLowerCase() === kv[1].toLowerCase()) { s.value = o.value; } }); } }); }); }
		function render() {
			var st = state();
			var rows = all.filter(function (o) {
				if (st.q && o.hay.indexOf(st.q) < 0) { return false; }
				return Object.keys(st.g).every(function (g) { var vals = g === 'Topic' ? o.topics : (o.facets[g] || []); return vals.map(function (v) { return String(v).toLowerCase(); }).indexOf(st.g[g].toLowerCase()) >= 0; });
			});
			var active = st.q || Object.keys(st.g).length;
			$('.clear').hidden = !active;
			$('.count').textContent = (rows.length === 1 ? '1 resource' : rows.length + ' resources') + (active ? ' match' + (rows.length === 1 ? 'es' : '') : '');
			var vis = rows.slice(0, shown);
			$('.out').innerHTML = rows.length ? '<ul class="grid">' + vis.map(function (o) {
				var chips = Object.keys(o.facets).reduce(function (a, k) { return a.concat(o.facets[k]); }, []);
				return '<li class="card">' + (o.img ? '<a class="pic" href="' + esc(o.url) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(o.img) + '" alt="" loading="lazy"></a>' : '') +
					'<div class="body">' + (o.topics.length ? '<p class="topic">' + esc(o.topics.join(' · ')) + '</p>' : '') + '<h3><a href="' + esc(o.url) + '">' + esc(o.title) + '</a></h3>' +
					(o.ex ? '<p class="ex">' + esc(o.ex) + '</p>' : '') + (chips.length ? '<ul class="tags">' + chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') + '</div></li>';
			}).join('') + '</ul>' + (rows.length > shown ? '<div class="morebtn"><button class="btn" type="button" data-more>Show more (' + (rows.length - shown) + ')</button></div>' : '')
				: '<p class="empty">Nothing matches yet. Try fewer filters or another word.</p>';
		}
		root.addEventListener('input', function () { shown = per; render(); });
		root.addEventListener('change', function () { shown = per; render(); });
		root.addEventListener('click', function (e) {
			if (e.target.closest('.clear')) { $('#' + uid + 'q').value = ''; Array.prototype.forEach.call(root.querySelectorAll('select[data-g]'), function (s) { s.value = ''; }); shown = per; render(); return; }
			if (e.target.closest('[data-more]')) { shown += per; render(); }
		});
		window.addEventListener('hashchange', function () { fromHash(); render(); });
	}
	function scan() { Array.prototype.forEach.call(document.querySelectorAll('[data-eh-library]'), init); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', scan); } else { scan(); }
	if (window.MutationObserver) { new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); }
})();

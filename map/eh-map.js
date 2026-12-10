/*! Empowered Heart interactive map v0.2.1 — embeds in any page (built for Squarespace code blocks).
 * Usage: <div data-eh-map></div><script src=".../eh-map.js" defer></script>
 * Text comes from a Squarespace collection Katie edits (data-collection="/map-stations"), or a JSON file (data-data).
 * Collection entries: the entry's URL slug is the station or phase (heart, wound, ... home, experience, ...);
 * its category is the phase name (Home, Experience, Avoidance, Awareness, Resolution) or "Phase" for a phase;
 * the body is the passage, then a divider (line block), then the longer text; the entry's Source URL is the
 * station page the button opens (no Source URL = no button). Arrows to the neighbouring stations are added here.
 * Other attributes: data-image (wheel picture url), data-link-base (prefix for relative links),
 * data-link-pattern (station page address when an entry has no Source URL, e.g. "/teachings/{key}"),
 * data-start (first station, default "heart"), data-book-url and data-book-label (the second link; empty = none).
 * Styles are sealed in a shadow root; set --eh-accent, --eh-ink, --eh-line, --eh-panel-bg, --eh-heading-font on the div to theme it. */
(function () {
	'use strict';
	var SCRIPT = document.currentScript;
	var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/]*(\?.*)?$/, '') : '';
	var OVERLAY = "<svg class=\"overlay\" viewBox=\"0 0 2280 2280\" aria-label=\"The Empowered Heart map: choose a station or phase\" role=\"group\"><path class=\"veil\" fill-rule=\"evenodd\" d=\"M0 0H2280V2280H0Z\"/><clipPath id=\"lit-clip\"><path class=\"lit-shape\" d=\"\"/></clipPath><image class=\"lit\" href=\"__IMG__\" width=\"2280\" height=\"2280\" clip-path=\"url(#lit-clip)\"/><a href=\"#phase-home\" class=\"hit hit--phase\" data-key=\"home\" data-lit=\"M886.3 28.6 A1140 1140 0 0 1 1393.7 28.6 L1251.3 652.5 A500 500 0 0 0 1028.7 652.5 Z\" aria-label=\"Home phase\"><path d=\"M983.8 455.6 A702 702 0 0 1 1296.2 455.6 L1251.3 652.5 A500 500 0 0 0 1028.7 652.5 Z\"/></a><a href=\"#phase-experience\" class=\"hit hit--phase\" data-key=\"experience\" data-lit=\"M1393.7 28.6 A1140 1140 0 0 1 2280.0 1140.0 L1640.0 1140.0 A500 500 0 0 0 1251.3 652.5 Z\" aria-label=\"Experience phase\"><path d=\"M1296.2 455.6 A702 702 0 0 1 1842.0 1140.0 L1640.0 1140.0 A500 500 0 0 0 1251.3 652.5 Z\"/></a><a href=\"#phase-avoidance\" class=\"hit hit--phase\" data-key=\"avoidance\" data-lit=\"M2280.0 1140.0 A1140 1140 0 0 1 1140.0 2280.0 L1140.0 1640.0 A500 500 0 0 0 1640.0 1140.0 Z\" aria-label=\"Avoidance phase\"><path d=\"M1842.0 1140.0 A702 702 0 0 1 1140.0 1842.0 L1140.0 1640.0 A500 500 0 0 0 1640.0 1140.0 Z\"/></a><a href=\"#phase-awareness\" class=\"hit hit--phase\" data-key=\"awareness\" data-lit=\"M1140.0 2280.0 A1140 1140 0 0 1 0.0 1140.0 L640.0 1140.0 A500 500 0 0 0 1140.0 1640.0 Z\" aria-label=\"Awareness phase\"><path d=\"M1140.0 1842.0 A702 702 0 0 1 438.0 1140.0 L640.0 1140.0 A500 500 0 0 0 1140.0 1640.0 Z\"/></a><a href=\"#phase-resolution\" class=\"hit hit--phase\" data-key=\"resolution\" data-lit=\"M0.0 1140.0 A1140 1140 0 0 1 886.3 28.6 L1028.7 652.5 A500 500 0 0 0 640.0 1140.0 Z\" aria-label=\"Resolution phase\"><path d=\"M438.0 1140.0 A702 702 0 0 1 983.8 455.6 L1028.7 652.5 A500 500 0 0 0 640.0 1140.0 Z\"/></a><a href=\"#station-heart\" class=\"hit hit--station\" data-key=\"heart\" data-lit=\"M886.3 28.6 A1140 1140 0 0 1 1393.7 28.6 L1296.9 452.7 A705 705 0 0 0 983.1 452.7 Z\" aria-label=\"Heart\"><path d=\"M886.3 28.6 A1140 1140 0 0 1 1393.7 28.6 L1296.9 452.7 A705 705 0 0 0 983.1 452.7 Z\"/></a><a href=\"#station-wound\" class=\"hit hit--station\" data-key=\"wound\" data-lit=\"M1393.7 28.6 A1140 1140 0 0 1 1850.8 248.7 L1579.6 588.8 A705 705 0 0 0 1296.9 452.7 Z\" aria-label=\"Wound\"><path d=\"M1393.7 28.6 A1140 1140 0 0 1 1850.8 248.7 L1579.6 588.8 A705 705 0 0 0 1296.9 452.7 Z\"/></a><a href=\"#station-pain\" class=\"hit hit--station\" data-key=\"pain\" data-lit=\"M1850.8 248.7 A1140 1140 0 0 1 2167.1 645.4 L1775.2 834.1 A705 705 0 0 0 1579.6 588.8 Z\" aria-label=\"Pain\"><path d=\"M1850.8 248.7 A1140 1140 0 0 1 2167.1 645.4 L1775.2 834.1 A705 705 0 0 0 1579.6 588.8 Z\"/></a><a href=\"#station-need\" class=\"hit hit--station\" data-key=\"need\" data-lit=\"M2167.1 645.4 A1140 1140 0 0 1 2280.0 1140.0 L1845.0 1140.0 A705 705 0 0 0 1775.2 834.1 Z\" aria-label=\"Need\"><path d=\"M2167.1 645.4 A1140 1140 0 0 1 2280.0 1140.0 L1845.0 1140.0 A705 705 0 0 0 1775.2 834.1 Z\"/></a><a href=\"#station-protection\" class=\"hit hit--station\" data-key=\"protection\" data-lit=\"M2280.0 1140.0 A1140 1140 0 0 1 2167.1 1634.6 L1775.2 1445.9 A705 705 0 0 0 1845.0 1140.0 Z\" aria-label=\"Protection\"><path d=\"M2280.0 1140.0 A1140 1140 0 0 1 2167.1 1634.6 L1775.2 1445.9 A705 705 0 0 0 1845.0 1140.0 Z\"/></a><a href=\"#station-defense\" class=\"hit hit--station\" data-key=\"defense\" data-lit=\"M2167.1 1634.6 A1140 1140 0 0 1 1850.8 2031.3 L1579.6 1691.2 A705 705 0 0 0 1775.2 1445.9 Z\" aria-label=\"Defense\"><path d=\"M2167.1 1634.6 A1140 1140 0 0 1 1850.8 2031.3 L1579.6 1691.2 A705 705 0 0 0 1775.2 1445.9 Z\"/></a><a href=\"#station-suffering\" class=\"hit hit--station\" data-key=\"suffering\" data-lit=\"M1850.8 2031.3 A1140 1140 0 0 1 1393.7 2251.4 L1296.9 1827.3 A705 705 0 0 0 1579.6 1691.2 Z\" aria-label=\"Suffering\"><path d=\"M1850.8 2031.3 A1140 1140 0 0 1 1393.7 2251.4 L1296.9 1827.3 A705 705 0 0 0 1579.6 1691.2 Z\"/></a><a href=\"#station-realization\" class=\"hit hit--station\" data-key=\"realization\" data-lit=\"M1393.7 2251.4 A1140 1140 0 0 1 886.3 2251.4 L983.1 1827.3 A705 705 0 0 0 1296.9 1827.3 Z\" aria-label=\"Realization\"><path d=\"M1393.7 2251.4 A1140 1140 0 0 1 886.3 2251.4 L983.1 1827.3 A705 705 0 0 0 1296.9 1827.3 Z\"/></a><a href=\"#station-observe\" class=\"hit hit--station\" data-key=\"observe\" data-lit=\"M886.3 2251.4 A1140 1140 0 0 1 429.2 2031.3 L700.4 1691.2 A705 705 0 0 0 983.1 1827.3 Z\" aria-label=\"Observe\"><path d=\"M886.3 2251.4 A1140 1140 0 0 1 429.2 2031.3 L700.4 1691.2 A705 705 0 0 0 983.1 1827.3 Z\"/></a><a href=\"#station-feel\" class=\"hit hit--station\" data-key=\"feel\" data-lit=\"M429.2 2031.3 A1140 1140 0 0 1 112.9 1634.6 L504.8 1445.9 A705 705 0 0 0 700.4 1691.2 Z\" aria-label=\"Feel\"><path d=\"M429.2 2031.3 A1140 1140 0 0 1 112.9 1634.6 L504.8 1445.9 A705 705 0 0 0 700.4 1691.2 Z\"/></a><a href=\"#station-connect\" class=\"hit hit--station\" data-key=\"connect\" data-lit=\"M112.9 1634.6 A1140 1140 0 0 1 0.0 1140.0 L435.0 1140.0 A705 705 0 0 0 504.8 1445.9 Z\" aria-label=\"Connect\"><path d=\"M112.9 1634.6 A1140 1140 0 0 1 0.0 1140.0 L435.0 1140.0 A705 705 0 0 0 504.8 1445.9 Z\"/></a><a href=\"#station-release\" class=\"hit hit--station\" data-key=\"release\" data-lit=\"M0.0 1140.0 A1140 1140 0 0 1 112.9 645.4 L504.8 834.1 A705 705 0 0 0 435.0 1140.0 Z\" aria-label=\"Release\"><path d=\"M0.0 1140.0 A1140 1140 0 0 1 112.9 645.4 L504.8 834.1 A705 705 0 0 0 435.0 1140.0 Z\"/></a><a href=\"#station-comfort\" class=\"hit hit--station\" data-key=\"comfort\" data-lit=\"M112.9 645.4 A1140 1140 0 0 1 429.2 248.7 L700.4 588.8 A705 705 0 0 0 504.8 834.1 Z\" aria-label=\"Comfort\"><path d=\"M112.9 645.4 A1140 1140 0 0 1 429.2 248.7 L700.4 588.8 A705 705 0 0 0 504.8 834.1 Z\"/></a><a href=\"#station-love\" class=\"hit hit--station\" data-key=\"love\" data-lit=\"M429.2 248.7 A1140 1140 0 0 1 886.3 28.6 L983.1 452.7 A705 705 0 0 0 700.4 588.8 Z\" aria-label=\"Love\"><path d=\"M429.2 248.7 A1140 1140 0 0 1 886.3 28.6 L983.1 452.7 A705 705 0 0 0 700.4 588.8 Z\"/></a></svg>";
	var CSS = ":host{display:block;container-type:inline-size;--accent:var(--eh-accent,#1b6b71);--ink:var(--eh-ink,#172e30);--line:var(--eh-line,#e6e1d7);--panel-bg:var(--eh-panel-bg,#fff);color:var(--ink);font:inherit;line-height:1.6}\n*{box-sizing:border-box}\n.map{display:grid;grid-template-columns:1.15fr 1fr;gap:48px;align-items:start}\n.wheel{position:relative;max-width:720px;width:100%;margin:0}\n.wheel__art{width:100%;height:auto;display:block;max-width:none;margin:0}\n.wheel-hint{position:absolute;left:0;top:0;z-index:2;margin:0;background:#fffdf8;border:1px solid #e3cfa5;border-radius:999px;padding:5px 10px;font:700 11px/1 inherit;letter-spacing:.4px;color:#8a6a2f}\nsvg.overlay{position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible}\n.veil{fill:rgba(251,245,236,.38);pointer-events:none;transition:fill .2s;clip-path:circle(41.5% at 50% 50%)}\n.lit{filter:saturate(1.3) brightness(1.03);pointer-events:none}\n.hit path{fill:rgba(255,255,255,0);transition:fill .15s;cursor:pointer}\n.hit:hover path{fill:rgba(255,255,255,.22)}\n.hit:focus{outline:none}\n.hit:focus-visible path{fill:rgba(255,255,255,.3);stroke:var(--accent);stroke-width:5;stroke-dasharray:14 10}\n.hit.is-active path{fill:rgba(255,255,255,0)}\n.panel{position:sticky;top:24px;padding:36px 36px 32px;background:var(--panel-bg);border:1px solid var(--line);border-radius:14px;min-height:320px}\n.panel__phase{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#8a6a2f}\n.panel__title{font-family:var(--eh-heading-font,inherit);font-weight:400;font-size:34px;line-height:1.15;margin:0 0 14px;color:var(--ink)}\n.panel__body p{font-size:17px;margin:0 0 12px}\n.panel__body strong{color:var(--accent);font-weight:600}\n.panel__body a{color:var(--accent)}\n.map-panel__more{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}\n.map-panel__more p{font-size:15px}\n.map-panel__more .sequence{font-size:17px;margin:8px 0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n.map-panel__links{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px}\n.panel__toggle{display:none;font:inherit;font-weight:600;color:var(--accent);margin:6px 0 2px;min-height:36px;background:none;border:0;padding:0;cursor:pointer}\n.panel__toggle:focus-visible,.btn:focus-visible,.txtlink:focus-visible,.panel a:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}\n.panel__cta{display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin:18px 0 0}\n.btn{display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:999px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600}\n.btn:hover{filter:brightness(.92)}\n.txtlink{color:var(--accent);font-weight:600}\n@container (max-width:820px){\n .map{grid-template-columns:1fr;gap:24px}\n .panel{position:static;padding:24px;min-height:0}\n .wheel{margin-inline:auto}\n .panel__title{font-size:28px}\n .panel__toggle{display:inline-flex}\n .panel__toggle::after{content:\"\\00a0+\"}\n .panel.is-open .panel__toggle::after{content:\"\\00a0\u2013\"}\n .panel:not(.is-open) .panel__passage{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\n .panel:not(.is-open) .map-panel__more>p:first-child{display:none}\n}\n@media (prefers-reduced-motion:reduce){.veil,.hit path{transition:none}}\n";

	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

	var ORDER = ['heart', 'wound', 'pain', 'need', 'protection', 'defense', 'suffering', 'realization', 'observe', 'feel', 'connect', 'release', 'comfort', 'love'];
	var PHASES = ['home', 'experience', 'avoidance', 'awareness', 'resolution'];
	var FIRST = { home: 'heart', experience: 'wound', avoidance: 'protection', awareness: 'realization', resolution: 'connect' };

	/* Squarespace collection feed (?format=json), all pages, turned into the map's data */
	function fromCollection(col, host) {
		var items = [];
		function page(url) {
			return fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }).then(function (j) {
				items = items.concat(j.items || []);
				var nx = j.pagination && j.pagination.nextPage && j.pagination.nextPageUrl;
				return nx ? page(nx + (nx.indexOf('?') < 0 ? '?' : '&') + 'format=json') : items;
			});
		}
		return page(col + (col.indexOf('?') < 0 ? '?' : '&') + 'format=json').then(function (list) {
			var out = {};
			list.forEach(function (it) {
				var key = String(it.urlId || '').split('/').pop().toLowerCase();
				if (ORDER.indexOf(key) < 0 && PHASES.indexOf(key) < 0) { return; }
				var cat = (it.categories && it.categories[0]) || '';
				var parts = String(it.body || '').split(/<hr[^>]*>/i);
				var passage = parts[0], rest = parts.slice(1).join('');
				var more = '';
				var i = ORDER.indexOf(key);
				if (i >= 0) {
					var prev = ORDER[(i + ORDER.length - 1) % ORDER.length], next = ORDER[(i + 1) % ORDER.length];
					more = '<p class="sequence" aria-label="Sequence"><a href="#station-' + prev + '">' + esc(cap(prev)) + '</a><span aria-hidden="true">→</span><strong>' + esc(it.title) + '</strong><span aria-hidden="true">→</span><a href="#station-' + next + '">' + esc(cap(next)) + '</a></p>';
				}
				var pat = host.getAttribute('data-link-pattern');
				var isPhase = PHASES.indexOf(key) >= 0, first = isPhase ? FIRST[key] : key;
				var url = it.sourceUrl || (pat ? pat.replace('{key}', first) : null);
				out[key] = { kind: PHASES.indexOf(key) >= 0 || /^phase$/i.test(cat) ? 'phase' : 'station', phase: cat, title: it.title, html: passage,
					more: (rest || more) ? '<div class="map-panel__more">' + rest + more + '</div>' : '', url: url,
					cta: url ? (isPhase ? 'Begin the ' + it.title + ' phase with ' + cap(first) : 'Explore the ' + it.title + ' teaching') : null };
			});
			var book = host.getAttribute('data-book-url');
			return { items: out, book: book ? { url: book, label: host.getAttribute('data-book-label') || 'Find this teaching in Katie’s book' } : null };
		});
	}
	function cap(k) { return k.charAt(0).toUpperCase() + k.slice(1); }

	function init(host) {
		if (host.__ehMap) { return; }
		host.__ehMap = true;
		var img = host.getAttribute('data-image') || BASE + 'method-wheel.webp';
		var src = host.getAttribute('data-data') || BASE + 'map-data.json';
		var linkBase = host.getAttribute('data-link-base') || '';
		var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
		root.innerHTML = '<style>' + CSS + '</style>' +
			'<div class="map">' +
				'<div class="wheel"><p class="wheel-hint" aria-hidden="true">Tap a station</p>' +
					'<img class="wheel__art" src="' + esc(img) + '" alt="The Empowered Heart map: a wheel of five phases (Home, Experience, Avoidance, Awareness, Resolution) and fourteen stations from Heart and Wound round to Comfort and Love" width="1600" height="1600">' +
					OVERLAY.replace(/__IMG__/g, esc(img)) +
				'</div>' +
				'<div class="panel" role="region" aria-label="About the chosen station" aria-live="polite">' +
					'<p class="panel__phase"></p><h3 class="panel__title">Loading the map…</h3><div class="panel__body"></div><p class="panel__cta"></p>' +
				'</div>' +
			'</div>';
		var col = host.getAttribute('data-collection');
		function bundled() {
			return fetch(src).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }).then(function (d) {
				var pat = host.getAttribute('data-link-pattern'), book = host.getAttribute('data-book-url');
				if (pat) { Object.keys(d.items || {}).forEach(function (k) { var x = d.items[k]; if (x.url) { x.url = pat.replace('{key}', x.kind === 'phase' ? (FIRST[k] || k) : k); } }); }
				if (book && d.book) { d.book.url = book; }
				return d;
			});
		}
		/* the collection is the source; the bundled copy covers previews where the page can't read it (e.g. Squarespace's sandboxed safe preview) */
		(col ? fromCollection(col, host).catch(bundled) : bundled())
			.then(function (d) { wire(root, host, d, linkBase); })
			.catch(function () { root.querySelector('.panel__title').textContent = 'The map couldn’t load. Please refresh the page.'; });
	}

	function wire(root, host, D, linkBase) {
		var items = D.items || {};
		var panel = root.querySelector('.panel');
		var hits = root.querySelectorAll('.hit');
		function link(u) { return /^(https?:|#|\/\/)/.test(u || '') ? u : linkBase + (u || ''); }
		function fixLinks(html) { return String(html || '').replace(/href="([^"]+)"/g, function (m, u) { return 'href="' + esc(link(u)) + '"'; }); }
		function show(key, focusPanel) {
			var x = items[key]; if (!x) { return; }
			panel.querySelector('.panel__phase').textContent = x.kind === 'phase' ? 'Phase' : (x.phase + ' phase');
			panel.querySelector('.panel__title').textContent = x.title;
			panel.querySelector('.panel__body').innerHTML = '<div class="panel__passage">' + fixLinks(x.html) + '</div>' +
				'<button class="panel__toggle" type="button" aria-expanded="false">Read more</button>' + fixLinks(x.more);
			panel.classList.remove('is-open');
			var cta = '';
			if (x.url) { cta += '<a class="btn" href="' + esc(link(x.url)) + '">' + esc(x.cta || ('Explore ' + x.title)) + '</a>'; }
			if (D.book && D.book.url && host.getAttribute('data-book-url') !== '') { cta += '<a class="txtlink" href="' + esc(link(D.book.url)) + '">' + esc(D.book.label || 'Find this teaching in Katie’s book') + '</a>'; }
			panel.querySelector('.panel__cta').innerHTML = cta;
			Array.prototype.forEach.call(hits, function (h) {
				var on = h.getAttribute('data-key') === key;
				h.classList.toggle('is-active', on);
				h.setAttribute('aria-current', on ? 'true' : 'false');
				if (on) {
					var shape = h.getAttribute('data-lit') || h.querySelector('path').getAttribute('d');
					root.querySelector('.veil').setAttribute('d', 'M0 0H2280V2280H0Z ' + shape);
					root.querySelector('.lit-shape').setAttribute('d', shape);
				}
			});
			if (focusPanel && window.matchMedia('(max-width: 820px)').matches) { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
		}
		panel.addEventListener('click', function (e) {
			var t = e.target.closest && e.target.closest('.panel__toggle'); if (t) {
				var open = !panel.classList.contains('is-open');
				panel.classList.toggle('is-open', open); t.setAttribute('aria-expanded', String(open)); t.textContent = open ? 'Show less' : 'Read more';
				return;
			}
			var a = e.target.closest && e.target.closest('a[href^="#station-"], a[href^="#phase-"]');
			if (a) { e.preventDefault(); show(a.getAttribute('href').replace(/^#(station|phase)-/, ''), false); }
		});
		Array.prototype.forEach.call(hits, function (h) {
			h.addEventListener('click', function (e) { e.preventDefault(); show(h.getAttribute('data-key'), true); });
			h.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); show(h.getAttribute('data-key'), true); } });
		});
		var m = (location.hash || '').match(/^#(?:station|phase)-([a-z]+)$/);
		show(m && items[m[1]] ? m[1] : (host.getAttribute('data-start') || 'heart'), false);
	}

	function scan() { Array.prototype.forEach.call(document.querySelectorAll('[data-eh-map]'), init); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', scan); } else { scan(); }
	/* Squarespace's editor and some templates add page content after load */
	if (window.MutationObserver) { new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); }
})();

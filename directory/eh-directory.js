/*! Empowered Heart book club directory v0.1.0 — embeds in any page (built for Squarespace code blocks).
 * <div data-eh-directory data-sheet="<published CSV of the Public tab>" data-form="<Google Form address>"></div>
 * <script src=".../eh-directory.js" defer></script>
 * Options: data-zip="on" (search by ZIP and distance; uses us-zip.json beside this script, or data-zip-data),
 * data-title (heading, default none). Theme with --eh-accent, --eh-ink, --eh-line, --eh-panel-bg, --eh-heading-font.
 * Columns are found by their headings (club, host, city, state/region, country, zip/postal, format, language,
 * day, time, often, reading, about, join), so the form's wording can change. */
(function () {
	'use strict';
	var SCRIPT = document.currentScript;
	var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/]*(\?.*)?$/, '') : '';
	var CSS = ':host{display:block;container-type:inline-size;--accent:var(--eh-accent,#1b6b71);--ink:var(--eh-ink,#172e30);--line:var(--eh-line,#e6e1d7);--panel-bg:var(--eh-panel-bg,#fff);color:var(--ink);font:inherit;line-height:1.55}' +
		'*{box-sizing:border-box}' +
		'.bar{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:12px;align-items:end;margin:0 0 14px}' +
		'.bar.zip{grid-template-columns:minmax(0,1.4fr) minmax(0,.8fr) minmax(0,.9fr) repeat(3,minmax(0,1fr))}' +
		'label{display:block;font-size:13px;font-weight:600;margin:0 0 4px}' +
		'input,select{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);font:inherit;font-size:16px}' +
		'input:focus-visible,select:focus-visible,a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}' +
		'.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin:0 0 18px}' +
		'.count{margin:0;font-weight:600}' +
		'.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;border:0;font:inherit;font-weight:600;cursor:pointer}' +
		'.btn.ghost{background:transparent;color:var(--accent);border:1px solid currentColor}' +
		'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;list-style:none;margin:0;padding:0}' +
		'.card{display:flex;flex-direction:column;gap:8px;background:var(--panel-bg);border:1px solid var(--line);border-radius:14px;padding:20px}' +
		'.card h3{font-family:var(--eh-heading-font,inherit);font-weight:400;font-size:22px;line-height:1.2;margin:0}' +
		'.meta{margin:0;font-size:14px;color:color-mix(in srgb,var(--ink) 78%,transparent)}' +
		'.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}' +
		'.tags li{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent) 10%,#fff);color:color-mix(in srgb,var(--accent) 85%,#000)}' +
		'.about{margin:0;font-size:15px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}' +
		'.card.open .about{display:block}' +
		'.more{align-self:flex-start;background:none;border:0;padding:0;color:var(--accent);font:inherit;font-size:14px;font-weight:600;cursor:pointer;min-height:32px}' +
		'.join{margin-top:auto;padding-top:6px;font-size:14px}.join .btn{min-height:40px}' +
		'.mail{display:block;margin-top:6px;word-break:break-all}' +
		'.dist{font-weight:700;color:var(--accent)}' +
		'h4{font-size:15px;margin:26px 0 12px}' +
		'.empty,.note{margin:0;padding:18px;border:1px dashed var(--line);border-radius:14px;background:var(--panel-bg)}' +
		'.note{margin-top:22px;font-size:14px}' +
		'.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
		'@container (max-width:760px){.bar,.bar.zip{grid-template-columns:repeat(2,minmax(0,1fr))}.bar .q{grid-column:1/-1}}' +
		'@container (max-width:420px){.bar,.bar.zip{grid-template-columns:1fr}}';

	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function csv(text) {
		var rows = [], row = [], f = '', q = false;
		for (var i = 0; i < text.length; i++) {
			var c = text[i];
			if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else { q = false; } } else { f += c; } }
			else if (c === '"') { q = true; }
			else if (c === ',') { row.push(f); f = ''; }
			else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') { i++; } row.push(f); rows.push(row); row = []; f = ''; }
			else { f += c; }
		}
		if (f !== '' || row.length) { row.push(f); rows.push(row); }
		return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
	}
	var KEYS = [['name', /club/i], ['host', /host/i], ['city', /city|town/i], ['region', /state|region|province/i], ['country', /country/i], ['zip', /zip|postal/i],
		['format', /format|in.person|online/i], ['language', /language/i], ['day', /day/i], ['time', /time/i], ['often', /often|frequen/i],
		['reading', /reading|book/i], ['about', /about|descri/i], ['join', /join|contact/i]];
	function records(rows) {
		var head = rows[0] || [], map = {};
		KEYS.forEach(function (k) { for (var i = 0; i < head.length; i++) { if (map[k[0]] == null && k[1].test(head[i]) && Object.keys(map).map(function (x) { return map[x]; }).indexOf(i) < 0) { map[k[0]] = i; break; } } });
		return rows.slice(1).map(function (r) { var o = {}; KEYS.forEach(function (k) { o[k[0]] = map[k[0]] == null ? '' : String(r[map[k[0]]] || '').trim(); }); return o; })
			.filter(function (o) { return o.name; });
	}
	function list(v) { return String(v || '').split(/\s*[,;\/]\s*/).filter(Boolean); }
	function online(o) { return /online|virtual|video|zoom/i.test(o.format) && !/in.person|both/i.test(o.format); }
	function miles(a, b) { var R = 3958.8, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(h)); }

	function init(host) {
		if (host.__ehDir) { return; } host.__ehDir = true;
		var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
		var zipOn = host.getAttribute('data-zip') === 'on';
		var form = host.getAttribute('data-form') || '';
		var uid = 'd' + Math.random().toString(36).slice(2, 7);
		root.innerHTML = '<style>' + CSS + '</style>' +
			'<div class="bar' + (zipOn ? ' zip' : '') + '" role="search">' +
				'<div class="q"><label for="' + uid + 'q">Search</label><input id="' + uid + 'q" type="search" placeholder="Club, town or book" autocomplete="off"></div>' +
				(zipOn ? '<div><label for="' + uid + 'z">ZIP code</label><input id="' + uid + 'z" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" placeholder="e.g. 98245" autocomplete="postal-code"></div>' +
					'<div><label for="' + uid + 'r">Within</label><select id="' + uid + 'r"><option value="10">10 miles</option><option value="25" selected>25 miles</option><option value="50">50 miles</option><option value="100">100 miles</option><option value="250">250 miles</option></select></div>' : '') +
				'<div><label for="' + uid + 'f">Meets</label><select id="' + uid + 'f"><option value="">In person or online</option><option value="in">In person</option><option value="online">Online</option></select></div>' +
				'<div><label for="' + uid + 'l">Language</label><select id="' + uid + 'l"><option value="">Any language</option></select></div>' +
				'<div><label for="' + uid + 'd">Day</label><select id="' + uid + 'd"><option value="">Any day</option></select></div>' +
			'</div>' +
			'<div class="top"><p class="count" aria-live="polite">Loading book clubs…</p>' + (form ? '<a class="btn ghost" href="' + esc(form) + '" target="_blank" rel="noopener">List your book club</a>' : '') + '</div>' +
			'<div class="out"></div>' +
			(form ? '<p class="note">Hosts: list your club with the form. Google emails you a copy with an <strong>Edit response</strong> link; use it any time to update your listing or pause it. Lost the email? Contact us and we’ll help.</p>' : '');
		var $ = function (s) { return root.querySelector(s); };
		var all = [], zips = null, zipLoad = null;
		var src = host.getAttribute('data-sheet');
		if (!src) { $('.count').textContent = 'No listings source is set (data-sheet).'; return; }
		fetch(src).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.text(); }).then(function (t) {
			all = records(csv(t));
			fill('#' + uid + 'l', all.reduce(function (a, o) { return a.concat(list(o.language)); }, []));
			fill('#' + uid + 'd', all.reduce(function (a, o) { return a.concat(list(o.day)); }, []), ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
			render();
		}).catch(function () { $('.count').textContent = 'The book club list couldn’t load. Please refresh the page.'; });

		function fill(sel, values, order) {
			var seen = {}, u = values.filter(function (v) { var k = v.toLowerCase(); if (seen[k]) { return false; } seen[k] = 1; return true; });
			u.sort(function (a, b) { if (order) { var ia = order.indexOf(a), ib = order.indexOf(b); if (ia >= 0 || ib >= 0) { return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); } } return a.localeCompare(b); });
			$(sel).insertAdjacentHTML('beforeend', u.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join(''));
		}
		function card(o) {
			var place = online(o) ? 'Online' : [o.city, o.region, o.country && !/^(us|usa|united states)$/i.test(o.country) ? o.country : ''].filter(Boolean).join(', ');
			var when = [o.day, o.time, o.often].filter(Boolean).join(' · ');
			var tags = [online(o) ? 'Online' : (/both/i.test(o.format) ? 'In person and online' : 'In person')].concat(list(o.language));
			var join = '';
			if (/^https?:\/\//i.test(o.join)) { join = '<a class="btn" href="' + esc(o.join) + '" target="_blank" rel="noopener">How to join</a>'; }
			else if (/@/.test(o.join)) { var m = o.join.replace(/^mailto:/i, ''); join = '<a class="btn" href="mailto:' + esc(m) + '">Email the host</a><span class="mail">' + esc(m) + '</span>'; }
			else if (o.join) { join = esc(o.join); }
			return '<li class="card">' + '<h3>' + esc(o.name) + '</h3>' +
				'<p class="meta">' + (o._d != null ? '<span class="dist">' + (o._d < 1 ? 'Under 1 mile' : 'About ' + Math.round(o._d) + (Math.round(o._d) === 1 ? ' mile' : ' miles')) + '</span> · ' : '') + esc(place) + (o.host ? ' · Hosted by ' + esc(o.host) : '') + '</p>' +
				(when ? '<p class="meta">' + esc(when) + '</p>' : '') +
				'<ul class="tags">' + tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
				(o.reading ? '<p class="meta">Reading: ' + esc(o.reading) + '</p>' : '') +
				(o.about ? '<p class="about">' + esc(o.about) + '</p>' + (o.about.length > 220 ? '<button class="more" type="button" aria-expanded="false">Read more</button>' : '') : '') +
				(join ? '<div class="join">' + join + '</div>' : '') + '</li>';
		}
		function render() {
			var q = ($('#' + uid + 'q').value || '').toLowerCase().trim();
			var fm = $('#' + uid + 'f').value, lang = $('#' + uid + 'l').value.toLowerCase(), day = $('#' + uid + 'd').value.toLowerCase();
			var zip = zipOn ? ($('#' + uid + 'z').value || '').trim() : '', rad = zipOn ? +$('#' + uid + 'r').value : 0;
			var here = zip.length === 5 && zips ? zips[zip] : null;
			var rows = all.filter(function (o) {
				if (q && (o.name + ' ' + o.city + ' ' + o.region + ' ' + o.reading + ' ' + o.about + ' ' + o.host).toLowerCase().indexOf(q) < 0) { return false; }
				if (fm === 'online' && !/online|virtual|video|zoom|both/i.test(o.format)) { return false; }
				if (fm === 'in' && online(o)) { return false; }
				if (lang && list(o.language).map(function (x) { return x.toLowerCase(); }).indexOf(lang) < 0) { return false; }
				if (day && list(o.day).map(function (x) { return x.toLowerCase(); }).indexOf(day) < 0) { return false; }
				return true;
			});
			var near = rows, web = [];
			rows.forEach(function (o) { o._d = null; });
			if (here) {
				web = rows.filter(online);
				near = rows.filter(function (o) { if (online(o)) { return false; } var z = zips[String(o.zip).slice(0, 5)]; if (!z) { return false; } o._d = miles(here, z); return o._d <= rad; })
					.sort(function (a, b) { return a._d - b._d; });
			}
			var n = near.length + web.length;
			var msg = zip && zip.length === 5 && zips && !here ? 'We don’t recognize that ZIP code. ' : '';
			$('.count').textContent = msg + (n === 1 ? '1 book club' : n + ' book clubs') + (here ? ' within ' + rad + ' miles' + (web.length ? ' and online' : '') : '');
			var html = near.length ? '<ul class="grid">' + near.map(card).join('') + '</ul>' : (here ? '<p class="empty">No in-person book clubs within ' + rad + ' miles yet. Try a wider distance' + (form ? ', or <a href="' + esc(form) + '" target="_blank" rel="noopener">start one</a>' : '') + '.</p>' : '');
			if (here && web.length) { html += '<h4>Online book clubs</h4><ul class="grid">' + web.map(card).join('') + '</ul>'; }
			if (!n && !here) { html = '<p class="empty">No book clubs match these choices.' + (form ? ' <a href="' + esc(form) + '" target="_blank" rel="noopener">Start one</a>?' : '') + '</p>'; }
			$('.out').innerHTML = html;
		}
		root.addEventListener('input', function (e) {
			if (zipOn && e.target.id === uid + 'z') {
				var v = e.target.value.replace(/\D/g, '').slice(0, 5); if (v !== e.target.value) { e.target.value = v; }
				if (v.length === 5 && !zips) {
					zipLoad = zipLoad || fetch(host.getAttribute('data-zip-data') || BASE + 'us-zip.json').then(function (r) { return r.json(); }).then(function (z) { zips = z; render(); }).catch(function () { $('.count').textContent = 'ZIP search isn’t available right now.'; });
					return;
				}
			}
			render();
		});
		root.addEventListener('change', render);
		root.addEventListener('click', function (e) {
			var b = e.target.closest && e.target.closest('.more'); if (!b) { return; }
			var c = b.closest('.card'), open = !c.classList.contains('open'); c.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Show less' : 'Read more';
		});
	}
	function scan() { Array.prototype.forEach.call(document.querySelectorAll('[data-eh-directory]'), init); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', scan); } else { scan(); }
	if (window.MutationObserver) { new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); }
})();

/*! Empowered Heart interactive sections v__VERSION__ — Demo F's own sections and behaviour, mounted where a page has a
 * marker link. Load once per site (Squarespace: Settings > Code Injection > Footer):
 *   <script src="https://cdn.jsdelivr.net/gh/Alex-J-ai/eh-site-embeds@v__VERSION__/port/eh-port.js" defer></script>
 * Markers (a link in the page text; the paragraph holding it is replaced):
 *   #eh-port:<page>/<n>  one of Demo F's interactive sections (port/pages/<page>.json)
 *   #eh-port:map         the interactive map (map/eh-map.js), reading the "Map stations" blog
 * Each section sits in its own shadow root with Demo F's styles; Demo F's behaviour code runs against that root only.
 * Nothing transacts: forms, sign-ups, giving and other outside actions show a short notice instead. */
(function () {
	'use strict';
	if (window.__ehPort) { return; }
	window.__ehPort = true;
	var SCRIPT = document.currentScript;
	var BASE = (SCRIPT && SCRIPT.getAttribute('data-base')) || (SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/]*$/, '') : '');
	var ROOT = BASE.replace(/port\/$/, '');
	var MAP = SCRIPT && SCRIPT.getAttribute('data-map') || '';  /* optional attributes for the map, as JSON */
	var pages = {}, siteJs = null;

	/* ---- notice (the same wording Demo F uses) ---- */
	var toast, timer;
	function say(msg) {
		if (!toast) {
			toast = document.createElement('p');
			toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
			toast.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);max-width:min(92vw,520px);margin:0;padding:14px 20px;border-radius:12px;background:#172e30;color:#fff;font:15px/1.45 glacial-indifference-regular-webfont-bn0a5j,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25);z-index:2147483646;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none';
			document.body.appendChild(toast);
		}
		toast.textContent = msg; void toast.offsetWidth;
		toast.style.opacity = '1'; toast.style.transform = 'translate(-50%,0)';
		clearTimeout(timer); timer = setTimeout(function () { toast.style.opacity = '0'; toast.style.transform = 'translate(-50%,20px)'; }, 4500);
	}
	window.gmDemoSay = window.gmDemoSay || say;
	/* Demo F's giving widget: no checkout until Givebutter is connected */
	window.EH_GIVE = window.EH_GIVE || { live: false, checkout: '', funds: {} };
	var GENERIC = 'This isn’t connected yet. Nothing was sent.';

	function once(id, make) { if (!document.getElementById(id)) { var el = make(); el.id = id; document.head.appendChild(el); } }
	function loadScript(src) {
		return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
	}
	function site() { return siteJs || (siteJs = window.ehPortModules ? Promise.resolve() : loadScript(BASE + 'eh-site.js')); }
	function page(name) {
		return pages[name] || (pages[name] = fetch(BASE + 'pages/' + name + '.json').then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }));
	}

	/* a document that looks only inside one widget */
	function scopedDocument(root, body) {
		return new Proxy(document, {
			get: function (t, k) {
				switch (k) {
					case 'querySelector': return function (s) { return root.querySelector(s); };
					case 'querySelectorAll': return function (s) { return root.querySelectorAll(s); };
					case 'getElementById': return function (id) { return root.getElementById(id); };
					case 'getElementsByClassName': return function (c) { return root.querySelectorAll('.' + String(c).trim().split(/\s+/).join('.')); };
					case 'getElementsByTagName': return function (n) { return root.querySelectorAll(n); };
					case 'body': return body;
					case 'addEventListener': return function (ty, fn, o) {
						if (ty === 'DOMContentLoaded' || ty === 'readystatechange') { setTimeout(fn, 0); return; }
						if (ty === 'scroll' || ty === 'visibilitychange') { document.addEventListener(ty, fn, o); return; }
						root.addEventListener(ty, fn, o);
					};
					case 'removeEventListener': return function (ty, fn, o) { root.removeEventListener(ty, fn, o); document.removeEventListener(ty, fn, o); };
					case 'readyState': return 'complete';
				}
				var v = Reflect.get(t, k);
				return typeof v === 'function' ? v.bind(t) : v;
			}
		});
	}

	/* 0.7: native Squarespace blocks can't carry data attributes, so inert links use #eh-inert… */
	document.addEventListener('click', function (e) {
		var a = e.target && e.target.closest && e.target.closest('a[href]');
		if (!a) { return; }
		var href = a.getAttribute('href') || '';
		if (/#eh-inert/.test(href)) { e.preventDefault(); e.stopPropagation(); say(/#eh-inert-page/.test(href) ? 'This page isn’t on the site yet.' : GENERIC); return; }
		if (/^mailto:/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('Email isn’t connected yet. Nothing was sent.'); return; }
		if (/^tel:|^sms:/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('This number isn’t connected yet.'); return; }
		if (/givebutter\.com|stripe\.com|paypal\.com|eventbrite\.|calendly\.com|docs\.google\.com\/forms/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('Sign-ups and payments aren’t connected yet. Nothing was sent.'); }
	}, true);

	function guard(root) {
		root.addEventListener('click', function (e) {
			var t = e.target;
			var el = t.closest && t.closest('[data-demo-inert]');
			if (el && el.tagName !== 'FORM') { e.preventDefault(); e.stopPropagation(); say(el.getAttribute('data-demo-message') || GENERIC); return; }
			var a = t.closest && t.closest('a[href]');
			if (!a || a.hasAttribute('data-demo-allow')) { return; }
			var href = a.getAttribute('href') || '';
			if (/^mailto:/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('Email isn’t connected yet. Nothing was sent.'); return; }
			if (/^tel:|^sms:/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('This number isn’t connected yet.'); return; }
			if (/givebutter\.com|stripe\.com|paypal\.com|eventbrite\.|calendly\.com|docs\.google\.com\/forms/i.test(href)) { e.preventDefault(); e.stopPropagation(); say('Sign-ups and payments aren’t connected yet. Nothing was sent.'); return; }
			if (href === '#' || (href.charAt(0) === '#' && href.length > 1 && !root.getElementById(href.slice(1)))) {
				if (a.hasAttribute('data-demo-message')) { e.preventDefault(); say(a.getAttribute('data-demo-message')); }
				else if (href === '#') { e.preventDefault(); }
			}
			if (href.charAt(0) === '#' && href.length > 1 && root.getElementById(href.slice(1))) {
				e.preventDefault(); root.getElementById(href.slice(1)).scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		}, true);
		root.addEventListener('submit', function (e) {
			var f = e.target;
			if (!f) { return; }
			/* 0.6.4: Resource Library hero search hands the words to the live article list (Squarespace's Articles blog) */
			if (f.hasAttribute('data-topic-search')) {
				e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
				var q = (f.querySelector('input') || {}).value || '';
				var lib = document.querySelector('[data-eh-library]');
				var box = lib && (lib.querySelector('input[type=search],input[type=text]') || (lib.shadowRoot && lib.shadowRoot.querySelector('input[type=search],input[type=text]')));
				if (box) { box.value = q; box.dispatchEvent(new Event('input', { bubbles: true })); box.dispatchEvent(new Event('change', { bubbles: true })); }
				if (lib) { lib.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
				return;
			}
			var sub = f.hasAttribute('data-eh-subscribe');
			if (!sub && (f.hasAttribute('data-demo-allow') || f.getAttribute('role') === 'search')) { return; }
			e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
			if (f.reset) { f.reset(); }
			say(sub ? 'Email sign-up isn\u2019t connected yet. Nothing was sent.' : (f.getAttribute('data-demo-message') || 'This form isn\u2019t connected yet. Nothing was sent.'));
		}, true);
	}

	/* 0.5.3: the marker stays in the page, only hidden, and the section goes in front of it.
	   Swapping the marker out meant a save in the Squarespace editor dropped it for good (Home lost its map on 2026-12-10). */
	function place(block, host) {
		/* 0.7.4: in a native Fluid Engine section the marker sits in a grid cell; the section runs edge to edge, so the grid steps aside */
		var fe = block.closest && block.closest('.fluid-engine');
		if (fe && fe.querySelectorAll('.fe-block').length === 1) {
			fe.parentNode.insertBefore(host, fe); fe.setAttribute('data-eh-fe-hidden', ''); fe.style.display = 'none';
		} else {
			block.parentNode.insertBefore(host, block);
		}
		block.setAttribute('data-eh-marker', ''); block.style.display = 'none';
		/* 0.6: Demo F's bands run edge to edge, so the Squarespace section holding them drops its padding and width limit */
		var sec = block.closest && block.closest('.page-section, article.sqs-layout, .blog-item-content-wrapper');
		if (sec) { sec.classList.add('eh-wide'); topRoom(); }
		/* 0.6.1: an article post shows only Demo F's article; Squarespace's own post title, author, tags and comments step aside */
		if (block.closest && block.closest('.blog-item-content')) {
			document.documentElement.classList.add('eh-article');
			var wrap = block.closest('article, .blog-item-wrapper'); if (wrap) { wrap.classList.add('eh-wide'); }
			once('eh-article-css', function () {
				var st = document.createElement('style');
				st.textContent = 'html.eh-article .blog-item-top-wrapper,html.eh-article .blog-item-meta-wrapper,html.eh-article .blog-item-author-profile-wrapper,' +
					'html.eh-article .blog-item-comments,html.eh-article .item-pagination,html.eh-article .blog-item-title,html.eh-article .blog-item-tag-wrapper,html.eh-article .blog-item-category-wrapper,html.eh-article .blog-meta-section,html.eh-article .blog-meta-item--tags{display:none!important}' +
					'html.eh-article .blog-item-wrapper,html.eh-article .blog-item-inner-wrapper,html.eh-article .blog-item-content-wrapper,html.eh-article .blog-item-content{max-width:none!important;width:100%!important;padding:0!important;margin:0!important}' +
					'html.eh-article .blog-side-by-side-item-wrapper{display:block!important}html.eh-article article.entry{padding:0!important;max-width:none!important}';
				return st;
			});
		}
		once('eh-wide-css', function () {
			var st = document.createElement('style');
			st.textContent = '.page-section.eh-wide{padding-top:var(--eh-top,0px)!important;padding-bottom:0!important;min-height:0!important}' +
				'.eh-wide .content-wrapper{padding:0!important;max-width:none!important;width:100%!important}' +
				'.eh-wide .content,.eh-wide .sqs-layout,.eh-wide .fluid-engine{width:100%!important;max-width:none!important}' +
				'.eh-wide .sqs-row{margin:0!important}.eh-wide .sqs-col-12,.eh-wide .sqs-block{padding:0!important}' +
				'.eh-wide .sqs-html-content{max-width:none!important}.eh-port,[data-eh-map]{display:block;width:100%}' +
				/* 0.6.4: blocks in the same section that are not Demo F markup (e.g. the live article list) keep side margins */
				'.eh-wide .sqs-block:not(:has(.eh-port)){padding-left:var(--sqs-site-gutter,4vw)!important;padding-right:var(--sqs-site-gutter,4vw)!important}';
			return st;
		});
	}
	/* the first section sits under Squarespace's overlaid header, so it keeps room for it */
	function topRoom() {
		var first = document.querySelector('.page-section'); if (!first || !first.classList.contains('eh-wide')) { return; }
		var hd = document.querySelector('#header, header.header');
		var pos = hd ? getComputedStyle(hd).position : '';
		first.style.setProperty('--eh-top', (hd && (pos === 'absolute' || pos === 'fixed')) ? hd.getBoundingClientRect().height + 'px' : '0px');
		if (!window.__ehTopRoom) { window.__ehTopRoom = true; window.addEventListener('resize', topRoom); window.addEventListener('load', topRoom); }
	}
	function editing() { var b = document.body; return !!(b && (b.classList.contains('sqs-edit-mode-active') || b.classList.contains('sqs-is-page-editing') || b.classList.contains('sqs-layout-editing'))); }  /* 0.6.2: only while actually editing; the editor's preview shows the sections */
	/* while someone edits the page, take the sections out and show the plain marker links, so a save keeps them */
	function unmountAll() {
		Array.prototype.forEach.call(document.querySelectorAll('[data-eh-port], [data-eh-map]'), function (h) { if (h.parentNode) { h.parentNode.removeChild(h); } });
		Array.prototype.forEach.call(document.querySelectorAll('.eh-wide'), function (x) { x.classList.remove('eh-wide'); });
		document.documentElement.classList.remove('eh-article');
		Array.prototype.forEach.call(document.querySelectorAll('[data-eh-marker]'), function (b) { b.removeAttribute('data-eh-marker'); b.style.display = ''; });
		Array.prototype.forEach.call(document.querySelectorAll('[data-eh-fe-hidden]'), function (f) { f.removeAttribute('data-eh-fe-hidden'); f.style.display = ''; });
		Array.prototype.forEach.call(document.querySelectorAll('a[href^="#eh-port:"]'), function (a) { a.__eh = false; });
	}

	function mountSection(block, name, n) {
		var host = document.createElement('div');
		host.className = 'eh-port'; host.setAttribute('data-eh-port', name + '/' + n);
		place(block, host);
		var root = host.attachShadow({ mode: 'open' });
		root.innerHTML = '<p style="font:15px system-ui;color:#5b6b6c;padding:24px 0">Loading…</p>';
		Promise.all([page(name), site(), new Promise(function (ok) {
			var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'eh-port.css'; l.onload = ok; l.onerror = ok; host.__css = l;
		})]).then(function (r) {
			var p = r[0], html = p.frags && p.frags[n];
			if (!html) { throw new Error('no section ' + name + '/' + n); }
			root.innerHTML = '';
			root.appendChild(host.__css);
			var body = document.createElement('div');
			body.className = 'eh-body ' + (p.body || '');
			body.innerHTML = '<main class="eh-main">' + html + '</main>';
			/* parts of Demo F's page some sections update even when they sit elsewhere on the page */
			if (!body.querySelector('[data-plan-banner]')) { var pb = document.createElement('div'); pb.className = 'plan-banner'; pb.setAttribute('data-plan-banner', ''); pb.hidden = true; body.insertBefore(pb, body.firstChild); }
			root.appendChild(body);
			guard(root);
			fillMapSlot(host, root);
			window.ehPortModules(scopedDocument(root, body));
		}).catch(function (e) {
			root.innerHTML = '<p style="font:15px system-ui;color:#5b6b6c">This section couldn’t load. Please refresh the page.</p>';
			if (window.console) { console.warn('eh-port', e); }
		});
		/* the CSS must start loading right away */
		var l = host.__css; if (l) { var holder = document.createElement('div'); holder.style.display = 'none'; holder.attachShadow({ mode: 'open' }).appendChild(l); document.body.appendChild(holder); }
	}

	function mapHost() {
		var host = document.createElement('div');
		var opts = {}; try { opts = MAP ? JSON.parse(MAP) : {}; } catch (e) {}
		host.setAttribute('data-eh-map', '');
		host.setAttribute('data-collection', opts.collection || '/map-stations');
		host.setAttribute('data-link-pattern', opts.linkPattern || '/{key}');
		host.setAttribute('data-book-url', opts.bookUrl || '/books');
		host.setAttribute('data-image', opts.image || 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/6127f9ed-7bee-414f-a914-e02bd897c65c/method-wheel.webp?format=1500w'); // the wheel art, from the site's Asset Library
		if (!window.__ehMapLoading) { window.__ehMapLoading = loadScript(ROOT + 'map/eh-map.js'); }
		return host;
	}
	function mountMap(block) { place(block, mapHost()); }
	/* 0.6: a section that carries Demo F's map has <slot name="eh-map">; the live map goes in as a light child of the section */
	function fillMapSlot(host, root) {
		if (!root.querySelector('slot[name="eh-map"]') || host.querySelector('[data-eh-map]')) { return; }
		var m = mapHost(); m.setAttribute('slot', 'eh-map'); host.appendChild(m);
	}

	function scan() {
		if (editing()) { return; }
		Array.prototype.forEach.call(document.querySelectorAll('a[href^="#eh-port:"]'), function (a) {
			if (a.__eh) { return; } a.__eh = true;
			var key = a.getAttribute('href').slice(9);
			var block = a.closest('p, h1, h2, h3, h4, li, div') || a;
			if (key === 'map') { mountMap(block); return; }
			var m = key.match(/^([\w-]+)\/(\w+)$/); if (!m) { return; }
			mountSection(block, m[1], m[2]);
		});
	}
	once('eh-port-fonts', function () { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'eh-fonts.css'; return l; });
	// Course sign-up (Squarespace page content): nothing is connected yet
	document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href="#course-signup"]'); if (!a) { return; } e.preventDefault(); say('Course sign-up isn\u2019t connected yet. Nothing was sent.'); }, true);
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', scan); } else { scan(); }
	(function watchEditMode() {
		if (!window.MutationObserver) { return; }
		var start = function () {
			var was = editing();
			new MutationObserver(function () { var now = editing(); if (now === was) { return; } was = now; if (now) { unmountAll(); } else { scan(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
		};
		if (document.body) { start(); } else { document.addEventListener('DOMContentLoaded', start); }
	})();
	if (window.MutationObserver) { new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true }); }
})();

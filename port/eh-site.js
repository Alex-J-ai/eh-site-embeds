/*! Demo F (The Empowered Heart theme 1.17.13) behaviour, wrapped for widgets on other sites. */
window.ehPortModules=function(document){
try{
/* 0.77: sections that moved in the November restructure. An old link (#anchor that no longer exists on this page)
   goes on to where that content lives now, instead of the top of the page. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var MOVED = {
		'/book-clubs/': { invite: '/book-clubs/host-a-book-club/#invitation', host: '/book-clubs/host-a-book-club/', bundles: '/book-clubs/host-a-book-club/#bundles', guides: '/book-clubs/host-a-book-club/#guides' },
		'/outdoors/': { plan: '/outdoors/host/#plan', 'first-walk': '/outdoors/host/#first-walk', ways: '/outdoors/host/#ways', bundle: '/outdoors/host/#bundle', start: '/outdoors/host/#start', leaders: '/outdoors/host/#plan', maps: '/outdoors/host/#maps' },
		'/groups/': { account: '/book-clubs/host-a-book-club/#kit', 'host-support': '/for-leaders/#host-support' },
		'/find-near-you/': { invite: '/book-clubs/host-workspace/#invite', list: '/book-clubs/host-workspace/#list' },
		'/foundation/': { 'how-it-fits': '/foundation/#work' },
		'/for-leaders/': { professional: '/facilitator-hub/become-a-facilitator/#professional' },
		'/': { 'ways-in': '/#find-your-place', 'find-your-path': '/#find-your-place' },
		'/for-individuals/': { learning: '/for-individuals/#continue', others: '/for-individuals/#continue', start: '/for-individuals/#explore' },
	};
	var h = (location.hash || '').slice(1), map = MOVED[location.pathname];
	if (!h || !map || !map[h] || document.getElementById(h)) { return; }
	location.replace(map[h]);
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* The Empowered Heart — site behaviour: menu, tabs, filters, checklists, copy, print. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	'use strict';
	function $(s, c) { return (c || document).querySelector(s); }
	function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
	function store(k, v) { try { if (v === undefined) { return JSON.parse(localStorage.getItem(k)); } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

	/* Mobile menu */
	var toggle = $('.nav-toggle'), nav = $('#site-nav');
	if (toggle && nav) {
		toggle.addEventListener('click', function () {
			var open = nav.classList.toggle('is-open');
			toggle.setAttribute('aria-expanded', String(open));
		});
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } });
	}

	/* Filter rows: one pressed at a time; cards with data-tags show/hide. */
	$$('[data-filter-group]').forEach(function (group) {
		var target = group.getAttribute('data-filter-group');
		var cards = $$('[data-filter-for="' + target + '"] [data-tags]');
		$$('button', group).forEach(function (b) {
			b.addEventListener('click', function () {
				$$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
				var want = b.getAttribute('data-filter');
				cards.forEach(function (c) {
					/* cards with data-only (the 16 practices on Explore) appear only under their own pill */
					var show = c.hasAttribute('data-only') ? want === c.getAttribute('data-only') : (want === 'all' || (' ' + c.getAttribute('data-tags') + ' ').indexOf(' ' + want + ' ') !== -1);
					c.hidden = !show;
				});
			});
		});
	});

	/* 1.5 Resource Library: ?topic=compassion (etc.) opens the library on that topic */
	(function () { var tq = (location.search.match(/[?&]topic=([a-z]+)/) || [])[1]; if (!tq) { return; } var tb = document.querySelector('[data-filter-group="topics"] [data-filter="' + tq + '"]'); if (tb) { setTimeout(function () { tb.click(); }, 0); } })();

	/* Chip rows (swap a short panel) */
	$$('[data-chip-group]').forEach(function (group) {
		var panels = $$('[data-chip-panel]', group.parentNode);
		$$('button', group).forEach(function (b) {
			b.addEventListener('click', function () {
				$$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
				panels.forEach(function (p) { p.hidden = p.getAttribute('data-chip-panel') !== b.getAttribute('data-chip'); });
			});
		});
	});

	/* Foundation giving: the amount follows the chosen chip or the custom field. */
	$$('[data-give]').forEach(function (card) {
		var btn = $('[data-give-button]', card), field = $('[data-give-custom]', card), amount = '100', freq = 'once', impact = $('[data-give-impact]', card);
		var direct = $('[data-give-direct]', card); if (direct) { direct.addEventListener('change', function () { if (direct.value) { btn.setAttribute('data-give-what', direct.value); } else { btn.removeAttribute('data-give-what'); } }); } /* 1.00: Donate's "Direct my gift to" replaces the Sponsor page */
		function label() {
			var n = parseInt(amount, 10);
			btn.textContent = n > 0 ? 'Give $' + n.toLocaleString('en-US') + (freq === 'monthly' ? ' a month' : '') : 'Make my donation';
			card.setAttribute('data-amount-now', n > 0 ? String(n) : '');
			card.setAttribute('data-freq-now', freq);
			if (impact) {
				var books = Math.floor((n > 0 ? n : 0) * (freq === 'monthly' ? 12 : 1) / 25);
				impact.textContent = books > 0 ? (freq === 'monthly' ? 'Over a year, that' : 'That') + ' could place about ' + books + ' book' + (books === 1 ? '' : 's') + ' and chapter guide' + (books === 1 ? '' : 's') + ' in a community reading group.' : 'Choose an amount to see what it could do.';
			}
		}
		$$('[data-freq]', card).forEach(function (b) {
			b.addEventListener('click', function () {
				freq = b.getAttribute('data-freq');
				$$('[data-freq]', card).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
				label();
			});
		});
		/* 1.13.55: links can open with a frequency chosen (?freq=monthly, e.g. Impact's "Give monthly") */
		var qfreq = (location.search.match(/[?&]freq=(once|monthly)\b/) || [])[1];
		if (qfreq) { var fb = card.querySelector('[data-freq="' + qfreq + '"]'); if (fb) { fb.click(); } }
		$$('[data-chip]', card).forEach(function (b) {
			b.addEventListener('click', function () {
				amount = b.getAttribute('data-amount') || (field && field.value) || '';
				if (!b.getAttribute('data-amount') && field) { field.focus(); }
				label();
			});
		});
		if (field) { field.addEventListener('input', function () { amount = field.value; label(); }); }
		label();
	});

	/* Giving checkout (mock of the giving platform's flow; never takes card details, payment buttons toast) */
	var gd = $('[data-give-dialog]');
	if (gd) {
		var g = { amount: 100, freq: 'once', what: '' };
		var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
		var fee = function () { return Math.round(g.amount * 0.032 * 100) / 100; };
		var total = function () { return g.amount + ($('[data-gd-fees]', gd).checked ? fee() : 0); };
		function paint() {
			var per = g.freq === 'monthly' ? ' a month' : '';
			$('[data-gd-title]', gd).textContent = g.amount > 0 ? 'Give ' + money(g.amount) + per : 'Choose an amount';
			$('[data-gd-what]', gd).textContent = g.what || 'Donation to The Empowered Heart Foundation';
			$('[data-gd-fee]', gd).textContent = money(fee());
			$('[data-gd-total]', gd).textContent = money(total()) + per;
			$('[data-gd-summary]', gd).textContent = money(total()) + (g.freq === 'monthly' ? ' every month' : ' once') + ' to The Empowered Heart Foundation' + (g.what ? ' (' + g.what.toLowerCase() + ')' : '') + '.';
			$('[data-gd-complete]', gd).textContent = 'Complete ' + money(total()) + per + ' donation';
			$$('[data-gd-freq]', gd).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gd-freq') === g.freq)); });
		}
		function step(n) {
			$$('[data-gd-step]', gd).forEach(function (el) { el.hidden = el.getAttribute('data-gd-step') !== String(n); });
			$$('[data-gd-dot]', gd).forEach(function (el) { if (el.getAttribute('data-gd-dot') === String(n)) { el.setAttribute('aria-current', 'step'); } else { el.removeAttribute('aria-current'); } el.classList.toggle('done', +el.getAttribute('data-gd-dot') < n); });
			var first = $('[data-gd-step="' + n + '"] input, [data-gd-step="' + n + '"] button, [data-gd-step="' + n + '"] a', gd); if (first) { first.focus(); }
		}
		$$('[data-give-open]').forEach(function (b) {
			b.addEventListener('click', function () {
				var card = b.closest('[data-give]');
				g.amount = parseInt(b.getAttribute('data-give-preset') || (card && card.getAttribute('data-amount-now')) || '100', 10) || 100;
				g.freq = (card && card.getAttribute('data-freq-now')) || 'once';
				g.what = b.getAttribute('data-give-what') || '';
				var GB = window.EH_GIVE; /* 1.8 live site: the Foundation's Givebutter checkout, with the choices filled in */
				if (GB && GB.live && GB.checkout) {
					var q = new URLSearchParams(); q.set('amount', String(g.amount)); q.set('frequency', g.freq === 'monthly' ? 'monthly' : 'once');
					var fid = g.what && GB.funds ? GB.funds[g.what] : 0; if (fid) { q.set('fund', String(fid)); }
					location.href = GB.checkout + (GB.checkout.indexOf('?') === -1 ? '?' : '&') + q.toString();
					return;
				}
				$('[data-gd-amount]', gd).value = g.amount;
				paint(); step(1);
				if (gd.showModal) { gd.showModal(); } else { gd.setAttribute('open', ''); }
			});
		});
		$('[data-gd-amount]', gd).addEventListener('input', function (e) { g.amount = Math.max(0, parseFloat(e.target.value) || 0); paint(); });
		$('[data-gd-fees]', gd).addEventListener('change', paint);
		$('[data-gd-dedicate]', gd).addEventListener('change', function (e) { $('[data-gd-dedication]', gd).hidden = !e.target.checked; });
		$$('[data-gd-freq]', gd).forEach(function (b) { b.addEventListener('click', function () { g.freq = b.getAttribute('data-gd-freq'); paint(); }); });
		$$('[data-gd-next]', gd).forEach(function (b) { b.addEventListener('click', function () {
			if (b.getAttribute('data-gd-next') !== '1' && !(g.amount > 0)) { say('Choose an amount first.'); return; }
			step(+b.getAttribute('data-gd-next'));
		}); });
		$('[data-gd-close]', gd).addEventListener('click', function () { gd.close ? gd.close() : gd.removeAttribute('open'); say('Closed. Nothing was charged.'); });
		var left = $('[data-days-left]');
		if (left) { var d = Math.ceil((new Date(left.getAttribute('data-days-left')) - new Date()) / 864e5); if (d > 0) { left.textContent = d; } }
	}

	/* My Journey: explored stations and saved practices, kept only in this browser. The site keeps no reflections. */
	var JKEY = 'eh-journey';
	function jget() { var j = store(JKEY) || {}; j.explored = j.explored || {}; j.practices = j.practices || {}; delete j.notes; return j; }
	/* One-time clean-up: remove reflections earlier versions kept in this browser */
	try {
		var jold = store(JKEY); if (jold && jold.notes) { delete jold.notes; store(JKEY, jold); }
		for (var ki = localStorage.length - 1; ki >= 0; ki--) { var kk = localStorage.key(ki); if (kk && kk.indexOf('eh-notes') === 0) { localStorage.removeItem(kk); } }
		var crs = JSON.parse(localStorage.getItem('eh-course') || 'null'); if (crs && crs.notes) { delete crs.notes; localStorage.setItem('eh-course', JSON.stringify(crs)); }
	} catch (e) {}
	function jset(j) { store(JKEY, j); }
	var STATIONS = ['heart', 'wound', 'pain', 'need', 'protection', 'defense', 'suffering', 'realization', 'observe', 'feel', 'connect', 'release', 'comfort', 'love', 'empowered-heart'];
	var SNAME = { heart: 'Heart', wound: 'Wound', pain: 'Pain', need: 'Need', protection: 'Protection', defense: 'Defense', suffering: 'Suffering', realization: 'Realization', observe: 'Observe', feel: 'Feel', connect: 'Connect', release: 'Release', comfort: 'Comfort', love: 'Love', 'empowered-heart': 'Empowered Heart' };

	/* Practice Library: save to My Journey */
	$$('[data-save-practice]').forEach(function (b) {
		var id = b.getAttribute('data-save-practice');
		var paint = function () { var on = !!jget().practices[id]; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '♥ Saved' : '♡ Save'; };
		paint();
		b.addEventListener('click', function () {
			var j = jget();
			if (j.practices[id]) { delete j.practices[id]; say('Removed from My Journey.'); } else { j.practices[id] = b.getAttribute('data-title'); say('Saved to My Journey, on this device only.'); }
			jset(j); paint();
		});
	});

	/* Teaching pages: mark a station explored from its own page */
	var tm = location.pathname.match(/\/teachings\/([a-z-]+)\/?$/);
	if (false && tm && SNAME[tm[1]]) { /* 0.86: off — My Journey isn't part of the launch site, so teaching pages no longer offer "Add to My Journey" */
		var hcta = $('.hero .cta-row');
		if (hcta) {
			var sid = tm[1], jb = document.createElement('button');
			jb.type = 'button'; jb.className = 'btn ghost journey-mark';
			var jpaint = function () { var on = !!jget().explored[sid]; jb.setAttribute('aria-pressed', String(on)); jb.textContent = on ? '✓ In My Journey' : '☆ Add to My Journey'; };
			jpaint(); hcta.appendChild(jb);
			jb.addEventListener('click', function () { var j = jget(); if (j.explored[sid]) { delete j.explored[sid]; say(SNAME[sid] + ' removed from My Journey.'); } else { j.explored[sid] = new Date().toISOString().slice(0, 10); say(SNAME[sid] + ' marked as explored in My Journey, on this device only.'); } jset(j); jpaint(); });
		}
	}

	/* My Journey page */
	var jroot = $('.jstations');
	if (jroot) {
		var render = function () {
			var j = jget(), n = 0, next = null;
			STATIONS.forEach(function (sid) {
				var on = !!j.explored[sid], li = $('[data-station="' + sid + '"]', jroot), btn = $('[data-explored="' + sid + '"]', jroot);
				if (on) { n++; } else if (!next) { next = sid; }
				li.classList.toggle('is-done', on);
				btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? '✓ Explored' : '✓ Mark as explored';
				$('[data-state-label]', li).textContent = on ? 'Explored' : 'Not yet';
			});
			$('[data-explored-count]').textContent = n;
			var ring = $('[data-ring]'); if (ring) { var c = 2 * Math.PI * 52; ring.style.strokeDasharray = c; ring.style.strokeDashoffset = c * (1 - n / STATIONS.length); }
			var nt = $('[data-next-title]'), nx = $('[data-next-text]'), nl = $('[data-next-link]');
			if (next) { nt.textContent = SNAME[next]; nx.textContent = n ? 'You have explored ' + n + ' of 15 chapters. Next around the map is ' + SNAME[next] + '.' : 'Katie\'s map begins and ends with the Heart. Start there, or with whichever station speaks to you.'; nl.href = nl.href.replace(/\/teachings\/[a-z-]+\/?|[a-z-]+\.html$/, function (m) { return m.indexOf('/teachings/') === 0 ? '/teachings/' + next + '/' : next + '.html'; }); }
			else { nt.textContent = 'All the way around'; nx.textContent = 'You have explored every station. The map ends where it began: with the Heart. Read it again and notice what has changed.'; }
			var sp = $('[data-saved-practices]'), keys = Object.keys(j.practices);
			if (sp) { sp.innerHTML = keys.length ? keys.map(function (k) { return '<li><a href="' + practicesUrl + '#p-' + k + '">' + esc2(j.practices[k]) + '</a></li>'; }).join('') : '<li class="muted small">Nothing saved yet. Use ♡ Save in the <a href="' + practicesUrl + '">Practice Library</a>.</li>'; }
		};
		var esc2 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
		var pl = $('[data-saved-practices] a'), practicesUrl = pl ? pl.getAttribute('href') : '/explore/?show=practice';
		$$('[data-explored]', jroot).forEach(function (b) { b.addEventListener('click', function () {
			var sid = b.getAttribute('data-explored'), j = jget();
			if (j.explored[sid]) { delete j.explored[sid]; } else { j.explored[sid] = new Date().toISOString().slice(0, 10); }
			jset(j); render(); say(SNAME[sid] + (j.explored[sid] ? ' marked as explored.' : ' unmarked.'));
		}); });
		var dl = $('[data-journey-download]');
		if (dl) { dl.addEventListener('click', function () {
			var j = jget(), out = 'MY JOURNEY · THE EMPOWERED HEART\nQuestions to take with you, ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + '\nWrite in your own notebook or journal, reflect quietly, or talk with someone you trust. Nothing needs to be submitted on this website.\n\n';
			STATIONS.forEach(function (sid) { var q = $('[data-station="' + sid + '"] .jstation__q', jroot); out += SNAME[sid].toUpperCase() + (j.explored[sid] ? '  (explored ' + j.explored[sid] + ')' : '') + '\n' + (q ? q.textContent + '\n' : '') + '\n'; });
			var keys = Object.keys(j.practices); if (keys.length) { out += 'SAVED PRACTICES\n' + keys.map(function (k) { return '- ' + j.practices[k]; }).join('\n') + '\n'; }
			try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'text/plain' })); a.download = 'my-journey.txt'; document.body.appendChild(a); a.click(); a.remove(); say('The questions were downloaded to this device.'); } catch (e) { copy(out); }
		}); }
		var clr = $('[data-journey-clear]'), armed = false, at = null;
		if (clr) { clr.addEventListener('click', function () {
			if (!armed) { armed = true; clr.textContent = 'Tap again to clear'; say('Tap "Clear everything" again to erase your journey from this device.'); clearTimeout(at); at = setTimeout(function () { armed = false; clr.textContent = 'Clear everything'; }, 5000); return; }
			armed = false; clr.textContent = 'Clear everything'; jset({}); render(); say('Your journey was cleared from this device.');
		}); }
		render();
	}

	/* Chapter companions: print, share, copy prompts */
	$$('[data-print-page]').forEach(function (b) { b.addEventListener('click', function () { say('Opening your print dialog. Menus and buttons are left off the printout.'); window.print(); }); });
	$$('[data-share-link]').forEach(function (b) { b.addEventListener('click', function () { copy(location.origin + location.pathname); }); });
	$$('[data-copy-prompts]').forEach(function (b) { b.addEventListener('click', function () { copy(b.getAttribute('data-copy-prompts')); }); });

	/* Question library: kind + chapter */
	var ql = $('[data-qlib]');
	if (ql) {
		var qkind = 'all', qsel = $('[data-qch]', ql);
		var qapply = function () {
			var ch = qsel.value, n = 0;
			$$('.qrow', ql).forEach(function (r) { var show = (qkind === 'all' || r.getAttribute('data-kind') === qkind) && (ch === 'all' || r.getAttribute('data-ch') === ch); r.hidden = !show; if (show) { n++; } });
			$('[data-qcount]', ql).textContent = n + ' question' + (n === 1 ? '' : 's');
		};
		$$('[data-qkind]', ql).forEach(function (b) { b.addEventListener('click', function () { qkind = b.getAttribute('data-qkind'); $$('[data-qkind]', ql).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); qapply(); }); });
		qsel.addEventListener('change', qapply);
	}

	/* Practice Library: type + chapter + length */
	var pgrid = $('.practice-grid');
	if (pgrid && $('[data-pch]')) {
		var papply = function () {
			var tb = $('[data-filter-group="practice"] [aria-pressed="true"]'), typ = tb ? tb.getAttribute('data-filter') : 'all', ch = $('[data-pch]').value, len = $('[data-plen]').value, n = 0;
			$$('.practice', pgrid).forEach(function (c) {
				var st = $('.practice__station', c), cch = st ? st.getAttribute('data-ch') : '', m = (c.textContent.match(/(\d+) min/) || [0, 0])[1] * 1;
				var okLen = len === 'all' || (len === 'short' && m <= 6) || (len === 'mid' && m > 6 && m <= 10) || (len === 'long' && m > 10);
				var show = (typ === 'all' || (' ' + c.getAttribute('data-tags') + ' ').indexOf(' ' + typ + ' ') !== -1) && (ch === 'all' || ch === cch) && okLen;
				c.hidden = !show; if (show) { n++; }
			});
			var pc = $('[data-pcount]'); if (pc) { pc.textContent = n + ' practice' + (n === 1 ? '' : 's'); }
		};
		$$('[data-filter-group="practice"] button').forEach(function (b) { b.addEventListener('click', papply); });
		$$('[data-pch], [data-plen]').forEach(function (el) { el.addEventListener('change', papply); });
	}

	/* Reading plan: fifteen meetings from a start date and pace; lives in the link (and this browser), never on a server */
	var PLAN_CH = [[1, "heart", "Heart"], [2, "wound", "Wound"], [3, "pain", "Pain"], [4, "need", "Need"], [5, "protection", "Protection"], [6, "defense", "Defense"], [7, "suffering", "Suffering"], [8, "realization", "Realization"], [9, "observe", "Observe"], [10, "feel", "Feel"], [11, "connect", "Connect"], [12, "release", "Release"], [13, "comfort", "Comfort"], [14, "love", "Love"], [15, "empowered-heart", "Empowered"]];
	var PKEY = 'eh-plan', HUB = '/book-clubs/participants/';
	function planFrom(q) {
		var raw = (q.get('plan') || '').split('_'), p = { start: raw[0] || '', every: parseInt(raw[1] || '14', 10), time: (raw[2] || '').replace(/^(\d\d)(\d\d)$/, '$1:$2'), g: raw[3] === 'g', dur: parseInt(raw[4] || '60', 10) || 60, name: q.get('group') || '' };
		return /^\d{4}-\d{2}-\d{2}$/.test(p.start) && [7, 14, 28].indexOf(p.every) !== -1 ? p : null;
	}
	function planGet() { var u = planFrom(new URLSearchParams(location.search)); if (u) { store(PKEY, u); return u; } var s = store(PKEY); return s && s.start ? s : null; }
	function planDates(p) {
		/* 1.13.9: p.g = the first date is the getting-started meeting; Chapter 1 follows one interval later */
		var rows = (p.g ? [[0, '', 'Getting started']] : []).concat(PLAN_CH);
		return rows.map(function (c, i) { var d = new Date(p.start + 'T' + (p.time || '12:00') + ':00'); d.setDate(d.getDate() + i * p.every); return { ch: c[0], sid: c[1], name: c[2], date: d }; });
	}
	function planUrl(p) { var q = new URLSearchParams({ plan: p.start + '_' + p.every + '_' + (p.time ? p.time.replace(':', '') : '') + (p.g || (p.dur && p.dur !== 60) ? '_' + (p.g ? 'g' : '') + (p.dur && p.dur !== 60 ? '_' + p.dur : '') : '') }); if (p.name) { q.set('group', p.name); } return location.origin + HUB + '?' + q.toString() + '#plan'; }
	function planWhen(d, withTime) { var o = { weekday: 'short', month: 'short', day: 'numeric' }; if (withTime) { o.hour = 'numeric'; o.minute = '2-digit'; } return d.toLocaleString('en-US', o); }
	function planIcs(p) {
		var pad = function (n) { return (n < 10 ? '0' : '') + n; }, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Empowered Heart//Reading plan//EN', 'CALSCALE:GREGORIAN'];
		planDates(p).forEach(function (m) {
			var d = m.date, day = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
			L.push('BEGIN:VEVENT', 'UID:eh-' + p.start + '-' + p.every + '-' + m.ch + '@theempoweredheart', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z');
			if (p.time) { L.push('DTSTART:' + day + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00', 'DURATION:PT' + (p.dur || 60) + 'M'); } else { L.push('DTSTART;VALUE=DATE:' + day); }
			if (!m.ch) { L.push('SUMMARY:' + (p.name ? p.name + ': ' : 'Book club: ') + 'Getting started', 'DESCRIPTION:Introductions and how the group will work. No reading needed. Participant Hub: ' + location.origin + HUB, 'URL:' + location.origin + HUB, 'END:VEVENT'); return; }
			L.push('SUMMARY:' + (p.name ? p.name + ': ' : 'Book club: ') + 'Chapter ' + m.ch + ', ' + m.name, 'DESCRIPTION:Journey of The Empowered Heart, Chapter ' + m.ch + '. Chapter page: ' + location.origin + '/teachings/' + m.sid + '/', 'URL:' + location.origin + '/teachings/' + m.sid + '/', 'END:VEVENT');
		});
		L.push('END:VCALENDAR'); return L.join('\r\n');
	}
	function planDownload(p) { try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([planIcs(p)], { type: 'text/calendar' })); a.download = 'reading-plan.ics'; document.body.appendChild(a); a.click(); a.remove(); say('Calendar file downloaded. Open it to add every meeting to your calendar; downloading again updates the same events.'); } catch (e) { say('Your browser could not create the calendar file.'); } }
	function planNext(p) { var now = new Date(); now.setHours(0, 0, 0, 0); var ds = planDates(p); for (var i = 0; i < ds.length; i++) { if (ds[i].date >= now) { return ds[i]; } } return null; }

	var myPlan = planGet();
	/* Chapter pages: when your group meets for this chapter */
	$$('[data-comp-plan]').forEach(function (el) {
		if (!myPlan) { return; }
		var n = +el.getAttribute('data-comp-plan'), m = planDates(myPlan).filter(function (x) { return x.ch === n; })[0];
		el.innerHTML = '📅 ' + (myPlan.name ? esc3(myPlan.name) + ' meets' : 'Your group meets') + ' for this chapter on <b>' + planWhen(m.date, !!myPlan.time) + '</b>.';
		el.hidden = false;
	});
	function esc3(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

	/* Participant Hub: plan builder + next-meeting banner */
	var pf = $('[data-plan-form]');
	if (pf) {
		var banner = $('[data-plan-banner]'), list = $('[data-plan-list]');
		var readForm = function () { var p = { start: $('[name="pstart"]', pf).value, every: parseInt($('[name="pevery"]', pf).value, 10), time: $('[name="ptime"]', pf).value, g: !!(myPlan && myPlan.g), dur: (myPlan && myPlan.dur) || 60, name: ($('[name="pname"]', pf).value || '').trim() }; return p.start ? p : null; };
		var paint = function (p) {
			if (!p) { list.innerHTML = '<li class="muted small">Choose a start date to see all fifteen meetings.</li>'; banner.hidden = true; return; }
			var nx = planNext(p);
			list.innerHTML = planDates(p).map(function (m) { var past = nx && m.date < nx.date; return '<li class="' + (nx && nx.ch === m.ch ? 'is-next' : '') + (past ? ' is-past' : '') + '"><span>' + planWhen(m.date, !!p.time) + '</span>' + (m.ch ? '<a href="' + location.origin + '/teachings/' + m.sid + '/">Chapter ' + m.ch + ': ' + m.name + '</a>' : '<b>Getting started</b> · introductions, no reading') + '</li>'; }).join('');
			if (nx) { banner.innerHTML = '<div class="wrap plan-banner__row"><p><span>' + (p.name ? esc3(p.name) : 'Your group') + '</span> Next meeting <b>' + planWhen(nx.date, !!p.time) + '</b> · ' + (nx.ch ? 'Chapter ' + nx.ch + ': ' + nx.name : 'Getting started, no reading') + '</p><a class="btn light" href="' + location.origin + '/teachings/' + (nx.sid || PLAN_CH[0][1]) + '/">Open Chapter ' + (nx.ch || 1) + '</a></div>'; } else { banner.innerHTML = '<div class="wrap plan-banner__row"><p><span>' + (p.name ? esc3(p.name) : 'Your group') + '</span> You\'ve finished the book. See <a href="' + location.origin + HUB + 'after-the-book/">what comes next</a>.</p></div>'; }
			banner.hidden = false;
		};
		if (myPlan) { $('[name="pstart"]', pf).value = myPlan.start; $('[name="pevery"]', pf).value = String(myPlan.every); $('[name="ptime"]', pf).value = myPlan.time || ''; $('[name="pname"]', pf).value = myPlan.name || ''; }
		paint(myPlan);
		$$('input, select', pf).forEach(function (el) { el.addEventListener('input', function () { var p = readForm(); if (p) { store(PKEY, p); myPlan = p; } paint(p); }); el.addEventListener('change', function () { var p = readForm(); if (p) { store(PKEY, p); myPlan = p; } paint(p); }); });
		$('[data-plan-copy]', pf).addEventListener('click', function () { var p = readForm(); if (!p) { say('Choose a start date first.'); return; } copy(planUrl(p)); });
		$('[data-plan-ics]', pf).addEventListener('click', function () { var p = readForm(); if (!p) { say('Choose a start date first.'); return; } planDownload(p); });
		$('[data-plan-clear]', pf).addEventListener('click', function () { store(PKEY, {}); myPlan = null; $$('input', pf).forEach(function (i) { i.value = ''; }); paint(null); say('Reading plan cleared from this device.'); });
	}

	/* Catch-up: show the chapters before the one your group is on */
	var cpick = $('[data-catch]');
	if (cpick) { cpick.addEventListener('change', function () { var n = cpick.value; $$('[data-catch-list] .catch').forEach(function (a) { a.hidden = n !== 'all' && +a.getAttribute('data-ch') >= +n; }); say(n === 'all' ? 'Showing every chapter.' : 'Showing Chapters 1 to ' + (n - 1) + '.'); }); }

	/* Handouts (portal): print one or all */
	$$('[data-print-one]').forEach(function (b) { b.addEventListener('click', function () {
		var h = b.closest('.handout'); document.body.classList.add('print-one'); h.classList.add('print-target'); say('Opening your print dialog for this handout.');
		window.print(); setTimeout(function () { document.body.classList.remove('print-one'); h.classList.remove('print-target'); }, 500);
	}); });
	$$('[data-print-all]').forEach(function (b) { b.addEventListener('click', function () { say('Opening your print dialog: fifteen handouts, one per page.'); window.print(); }); });

	/* Guide tabs (Before / During / After) + sidebar buttons */
	var tabs = $$('[data-tab]');
	function activate(tab, scroll) {
		$$('.tabpanel').forEach(function (p) { p.hidden = p.id !== 'panel-' + tab; });
		$$('.tab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === tab)); });
		$$('.sidebtn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tab); });
		if (scroll) { var g = $('#guide'); if (g) { g.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
	}
	if (tabs.length) {
		tabs.forEach(function (b) { b.addEventListener('click', function () { activate(b.getAttribute('data-tab'), false); }); });
		var want = (location.hash || '').replace('#', '');
		activate(['before', 'during', 'after'].indexOf(want) !== -1 ? want : 'before');
	}

	/* Checklists remembered in this browser */
	$$('[data-checklist]').forEach(function (list) {
		var key = 'eh-' + list.getAttribute('data-checklist');
		var boxes = $$('input[type="checkbox"]', list), bar = $('[data-progress]', list.parentNode), text = $('[data-progress-text]', list.parentNode);
		var saved = store(key) || [];
		boxes.forEach(function (b, i) { b.checked = !!saved[i]; });
		function update() {
			var n = boxes.filter(function (b) { return b.checked; }).length;
			if (bar) { bar.style.width = (100 * n / boxes.length) + '%'; }
			if (text) { text.textContent = n + ' of ' + boxes.length + (text.getAttribute('data-word') ? ' ' + text.getAttribute('data-word') : ''); }
			store(key, boxes.map(function (b) { return b.checked; }));
		}
		boxes.forEach(function (b) { b.addEventListener('change', update); });
		update();
	});

	/* Copy buttons */
	function say(msg) {
		/* One toast, one timer: the slot guard owns the shared .demo-toast, and its
		   hide timer would otherwise cut this message short. */
		if (typeof window.gmDemoSay === 'function') { window.gmDemoSay(msg); return; }
		var t = $('.demo-toast');
		if (!t) { t = document.createElement('p'); t.className = 'demo-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
		t.textContent = msg; void t.offsetWidth; t.classList.add('is-visible');
		clearTimeout(say.t); say.t = setTimeout(function () { t.classList.remove('is-visible'); }, 3000);
	}
	function copy(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			say('Copied to your clipboard.');
			navigator.clipboard.writeText(text).catch(function () { say('Copying isn\u2019t available here. Select the text instead.'); });
		} else { say('Copying isn\u2019t available here. Select the text instead.'); }
	}
	$$('[data-copy]').forEach(function (b) {
		b.addEventListener('click', function () {
			var sel = b.getAttribute('data-copy');
			if (sel === 'questions') {
				var picked = $$('.question').filter(function (q) { var c = $('input', q); return c && c.checked; });
				if (!picked.length) { say('Select at least one question first.'); return; }
				copy(picked.map(function (q, i) {
					var fu = $$('p', q).filter(function (p) { return !p.classList.contains('meta'); })[0], note = $('.note', q);
					return (i + 1) + '. ' + $('.question-title', q).textContent.trim() + (fu ? '\n' + fu.textContent.trim() : '') + (note ? '\n' + note.textContent.trim() : '');
				}).join('\n\n'));
			} else {
				var el = $(sel); copy(el ? (el.value !== undefined ? el.value : el.innerText) : '');
			}
		});
	});
	var qboxes = $$('.question input[type="checkbox"]'), qcount = $('[data-question-count]');
	function countQ() { if (qcount) { var n = qboxes.filter(function (b) { return b.checked; }).length; qcount.textContent = n + ' question' + (n === 1 ? '' : 's') + ' selected'; } }
	qboxes.forEach(function (b) { b.addEventListener('change', countQ); }); countQ();

	/* Facilitator guides: the book / session picker opens the chosen guide */
	var gsel = $('[data-guide-session]'), gbook = $('[data-guide-book]');
	if (gsel) {
		gsel.addEventListener('change', function () { if (gsel.value && gsel.value !== location.pathname.split('/').pop()) { location.href = gsel.value; } });
		if (gbook) { gbook.addEventListener('change', function () {
			var first = null;
			Array.prototype.forEach.call(gsel.options, function (o) { if (!first && o.getAttribute('data-book') === gbook.value) { first = o.value; } });
			if (first) { gsel.value = first; gsel.dispatchEvent(new Event('change')); }
		}); }
	}


	/* Start Here: routes and gentle reflection */
	var routes = {
		new: { text: '<strong>A good first step:</strong> Try a short reflection, then browse an introductory resource. No previous knowledge needed.', label: 'Try the reflection', href: '#reflection' },
		feel: { text: '<strong>Start with noticing:</strong> The reflection below offers ways to explore thoughts, sensations, feelings, or even uncertainty.', label: 'Explore a feeling', href: '#reflection' },
		'return': { text: '<strong>Pick up where you left off:</strong> Look for deeper explanations and related ideas rather than restarting from the beginning.', label: 'Browse deeper resources', href: '/explore/' },
		club: { text: '<strong>Learn in conversation:</strong> Explore group participation, starting a club, or using the prepared facilitator materials.', label: 'Open book clubs', href: '/book-clubs/' }
	};
	$$('[data-route]').forEach(function (b) {
		b.addEventListener('click', function () {
			$$('[data-route]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
			var r = routes[b.getAttribute('data-route')], msg = $('#route-text'), link = $('#route-link');
			if (r && msg && link) { msg.innerHTML = r.text; link.textContent = r.label; link.setAttribute('href', r.href); }
		});
	});
	var prompts = {
		thought: 'You might gently ask: Is this thought describing what happened, or making a judgment about me or someone else? You don’t need to change it; just notice it.',
		body: 'You might notice where the sensation is, whether it shifts, or what happens when you give it a little attention. Stop or look around the room if this becomes uncomfortable.',
		feeling: 'If a word comes to mind, you can simply name it privately. What might have mattered to you in that moment? There is no right answer.',
		unsure: 'Not noticing much is a valid place to start. You might simply pause, or notice one thing around you: a sound, the light, your breathing. You can return another time.'
	};
	var defaultPrompt = 'Select any response to see a gentle next prompt, or skip this exercise.', closeEl = $('[data-refl-close]');
	function closing(t) { if (closeEl) { closeEl.textContent = t || ''; closeEl.hidden = !t; } }
	$$('[data-choice]').forEach(function (b) {
		b.addEventListener('click', function () {
			$$('[data-choice]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
			var out = $('#reflection-response'); if (out) { out.textContent = prompts[b.getAttribute('data-choice')] || defaultPrompt; }
			closing('Thank you for taking a moment. Whatever you noticed is welcome, and nothing here is saved. When you’re ready, the links below are a good next step.');
		});
	});
	$$('[data-reset-reflection]').forEach(function (b) {
		b.addEventListener('click', function () {
			$$('[data-choice]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
			var out = $('#reflection-response'); if (out) { out.textContent = defaultPrompt; }
			closing('');
			say('Reflection reset.');
		});
	});

	$$('[data-refl-skip]').forEach(function (b) {
		b.addEventListener('click', function () {
			$$('[data-choice]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
			closing('That’s fine. You can come back to this any time. Here are a couple of places to go next.'); say('Reflection skipped. Next steps are below.');
			var n = $('#reflection-next'); if (n) { var a = n.querySelector('a'); if (a) { a.focus(); } }
		});
	});

	/* Resource page: four-step reflection (nothing stored) */
	var stepper = $('[data-stepper]');
	if (stepper) {
		var steps = [
			{ q: 'Recall a small moment from the past week that stayed with you.', d: 'It might be a conversation, a change of plans, or an unexpected kindness. You can keep it private. If nothing comes to mind, imagine one of the examples above.', c: [['real', 'I have a moment in mind'], ['example', 'I’ll use an example'], ['skip', 'I’ll simply observe']] },
			{ q: 'What thoughts or interpretations appeared?', d: 'Without trying to fix them, notice whether there were phrases such as “I should have…”, “They must think…”, or “That mattered to me.” If no thought appears, simply continue.', c: [['words', 'I notice words or thoughts'], ['image', 'I notice an image or impression'], ['none', 'Nothing obvious yet']] },
			{ q: 'Is there anything you notice in your body or mood?', d: 'Perhaps tightness, warmth, a change in energy, an urge to move, or a feeling you can name. Nothing may stand out, and that is also okay.', c: [['sensation', 'A sensation'], ['emotion', 'A possible feeling'], ['unclear', 'Not sure or nothing particular']] },
			{ q: 'What might have mattered to you in that moment?', d: 'You could consider connection, care, fairness, rest, understanding, or something else. You do not need a final answer. Notice one question you may want to carry with you.', c: [['insight', 'Something comes to mind'], ['question', 'I have more questions'], ['pause', 'I want to leave it here']] }
		];
		var idx = 0, picks = {};
		var qEl = $('[data-step-q]', stepper), dEl = $('[data-step-d]', stepper), cEl = $('[data-step-choices]', stepper), lab = $('[data-step-label]', stepper), dots = $('[data-step-dots]', stepper), prev = $('[data-step-prev]', stepper), next = $('[data-step-next]', stepper);
		function render() {
			var st = steps[idx];
			qEl.textContent = st.q; dEl.textContent = st.d; lab.textContent = 'Step ' + (idx + 1) + ' of ' + steps.length;
			dots.innerHTML = steps.map(function (_, i) { return '<i class="' + (i <= idx ? 'current' : '') + '"></i>'; }).join('');
			cEl.innerHTML = st.c.map(function (p) { return '<button class="choice" type="button" data-c="' + p[0] + '" aria-pressed="' + (picks[idx] === p[0]) + '">' + p[1] + '</button>'; }).join('');
			prev.setAttribute('aria-disabled', String(idx === 0));
			next.textContent = idx === steps.length - 1 ? 'Start again ↺' : 'Continue →';
		}
		cEl.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (!b) { return; } picks[idx] = b.getAttribute('data-c'); render(); });
		prev.addEventListener('click', function () { if (idx > 0) { idx--; render(); say('Step ' + (idx + 1) + ' of ' + steps.length + '.'); } else { say('You\u2019re at the first step.'); } });
		next.addEventListener('click', function () { if (idx === steps.length - 1) { idx = 0; picks = {}; say('Starting the reflection again. Nothing was saved.'); } else { idx++; say('Step ' + (idx + 1) + ' of ' + steps.length + '.'); } render(); });
		render();
	}


	/* Library search: filters the topic cards on the page (no server search). */
	var sform = $('[data-topic-search]');
	if (sform) {
		var cards = $$('[data-search-for="topics"] [data-tags]'), life = $$('[data-search-for="everyday"] .life-card'), none = $('[data-no-results]'), lastHits = { topics: 0, everyday: 0 }, lifeOpen = false, lifeMore = $('[data-life-more]'); /* 0.72: six everyday moments first */
		function matches(el, q) { return (el.textContent + ' ' + (el.getAttribute('data-keywords') || '')).toLowerCase().indexOf(q) !== -1; }
		function runSearch(q) {
			q = (q || '').trim().toLowerCase(); var n = 0, m = 0, near = false;
			cards.forEach(function (c) { var hit = q ? matches(c, q) : !c.hasAttribute('data-only'); c.hidden = !hit; if (hit) { n++; } });
			life.forEach(function (c, i) { var hit = !q || matches(c, q); c.hidden = !hit || (!q && !lifeOpen && i >= 6); if (hit) { m++; } });
			if (lifeMore) { lifeMore.hidden = !!q || life.length <= 6; lifeMore.setAttribute('aria-expanded', String(lifeOpen)); lifeMore.textContent = lifeOpen ? 'Show fewer' : 'See all ' + life.length + ' experiences'; }
			if (q && n + m === 0 && q.length > 4) { /* 1.13.14: close matches (anxiety finds anxious) */
				var st = q.slice(0, Math.max(4, q.length - 3));
				cards.forEach(function (c) { var hit = matches(c, st); c.hidden = !hit; if (hit) { n++; } });
				life.forEach(function (c) { var hit = matches(c, st); c.hidden = !hit; if (hit) { m++; } });
				if (n + m) { near = true; }
			}
			if (none) {
				none.hidden = !q || (n + m > 0 && !near);
				var nt = $('[data-no-results-text]', none), nx = $('.no-results__next', none), nr = $('.no-results__reflect', none);
				if (nt) { nt.textContent = near ? 'No exact match for \u201c' + q + '\u201d. These are close.' : 'Nothing matches \u201c' + q + '\u201d yet. Try another word, or start here:'; }
				if (nx) { nx.hidden = near; } if (nr) { nr.hidden = near; }
			}
			lastHits = { topics: n, everyday: m, near: near };
			$$('[data-filter-group="topics"] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === 'all')); });
		}
		var clr = $('[data-search-clear]'); /* 1.13.14 */
		if (clr) { clr.addEventListener('click', function () { var i = $('input', sform); if (i) { i.value = ''; } runSearch(''); var tp = $('#topics'); if (tp) { tp.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); }
		sform.addEventListener('submit', function (e) {
			e.preventDefault(); runSearch($('input', sform).value);
			var t = $(lastHits.topics || !lastHits.everyday ? '#topics' : '#everyday'); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
			var total = lastHits.topics + lastHits.everyday;
			/* 1.13.51 (CQ 111): searches with no exact match send only the words (Tools › Library searches); once per word per visit */
			var sq = ($('input', sform).value || '').trim().toLowerCase();
			if (sq && (!total || lastHits.near) && !(sform._sent = sform._sent || {})[sq]) {
				sform._sent[sq] = 1;
				try { fetch('/wp-json/eh/v1/nofind', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: sq, near: !!lastHits.near }), keepalive: true }).catch(function () {}); } catch (err) { /* nothing to do */ }
			}
			say(total ? 'Showing ' + total + ' matching ' + (total === 1 ? 'resource' : 'resources') + '.' : 'Nothing matches that yet.');
		});
		$('input', sform).addEventListener('input', function () { if (!this.value) { runSearch(''); } });
		if (lifeMore) { lifeMore.addEventListener('click', function () { lifeOpen = !lifeOpen; runSearch($('input', sform).value); if (lifeOpen && life[6]) { var a = life[6].querySelector('a') || life[6]; a.focus && a.focus(); } }); }
		runSearch('');
	}


	/* Teachings: concept explorer + learning mode */
	var explorer = $('[data-concept-explorer]');
	if (explorer) {
		var concepts = {
			wound: ['Wound', 'Where past experiences have left pain or distress. The method explores these experiences as part of understanding present responses.', 'When an old situation feels unexpectedly vivid, what might be worth noticing?'],
			pain: ['Pain', 'Difficult emotional experiences can be associated with earlier wounds. Understanding them may help someone recognize what they are responding to.', 'What do you notice when an uncomfortable feeling begins to arise?'],
			need: ['Need', 'The method encourages exploring what a person needs beneath protective responses and discomfort.', 'What might be important to you beneath that reaction?'],
			protection: ['Protection', 'We may develop ways to protect ourselves from emotional discomfort. The method asks us to become curious about those patterns.', 'When does a familiar protective response appear?'],
			defense: ['Defense', 'Responses that once helped us navigate pain may become habitual. Exploring them can reveal patterns that are otherwise hard to see.', 'What response tends to appear before you have time to reflect?'],
			suffering: ['Suffering', 'Unexamined pain, needs, and protective responses can contribute to a sustained experience of suffering.', 'How does a difficult experience become an ongoing pattern?'],
			realization: ['Realization', 'A change in perspective and a readiness to move beyond familiar struggles: I am ready to move past struggling and suffering in life.', 'What might signal that you are ready to approach a pattern differently?'],
			observe: ['Observe', 'Noticing thoughts and inner responses provides one entry into exploring experience more consciously.', 'Can you notice a response without immediately needing to change it?'],
			feel: ['Feel', 'The method explicitly includes turning toward emotions. Not everyone can identify a feeling easily; gentle noticing is a valid starting point.', 'Could you begin with a thought or bodily sensation if the feeling is unclear?'],
			connect: ['Connect', 'Connection is among the forms of support the method names as part of attending to emotional needs.', 'What kind of connection feels supportive right now?'],
			release: ['Release', 'Release is one of the steps for responding to emotional pain and exploring what is needed.', 'What could making a little room around a difficult thought look like?'],
			comfort: ['Comfort', 'Comfort is named as an important element of the approach to unmet needs and difficult experience.', 'What kind of comfort might be appropriate and available?'],
			love: ['Love', 'The method centers compassion and love as part of relating differently to oneself.', 'What would a kinder response sound like?'],
			empowerment: ['Empowerment', 'The destination of the method: greater presence, confidence, and compassionate understanding.', 'How might deeper self-understanding change your next response?']
		};
		var phases = { 'Experience': ['wound', 'pain', 'need', 'protection', 'defense', 'suffering'], 'Turning point': ['realization'], 'Awareness & care': ['observe', 'feel', 'connect', 'release', 'comfort', 'love', 'empowerment'] };
		var phase = 'Experience', concept = 'wound';
		var pills = $('[data-concept-pills]', explorer);
		function renderMap() {
			var ids = phases[phase]; if (ids.indexOf(concept) === -1) { concept = ids[0]; }
			$('[data-phase-title]', explorer).textContent = phase;
			if (!pills.children.length) { pills.innerHTML = Object.keys(concepts).map(function (id) { return '<button class="chip" type="button" data-concept="' + id + '" aria-pressed="false">' + concepts[id][0] + '</button>'; }).join(''); }
			$$('[data-concept]', pills).forEach(function (b) { var id = b.getAttribute('data-concept'); b.hidden = ids.indexOf(id) === -1; b.setAttribute('aria-pressed', String(id === concept)); });
			var c = concepts[concept];
			$('[data-concept-name]', explorer).textContent = c[0]; $('[data-concept-text]', explorer).textContent = c[1]; $('[data-concept-prompt]', explorer).textContent = 'A question to consider: ' + c[2];
			$$('[data-phase]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-phase') === phase)); });
		}
		pills.addEventListener('click', function (e) { var b = e.target.closest('[data-concept]'); if (!b) { return; } concept = b.getAttribute('data-concept'); Object.keys(phases).forEach(function (ph) { if (phases[ph].indexOf(concept) !== -1) { phase = ph; } }); renderMap(); });
		$$('[data-phase]').forEach(function (b) { b.addEventListener('click', function () { phase = b.getAttribute('data-phase'); concept = phases[phase][0]; renderMap(); }); });
		renderMap();
	}

	/* Teachings: learning modes (independent of the map) */
	if ($('[data-mode]')) {
		var modes = { 'new': ['Start with something familiar.', 'Explore short resources organized around everyday experiences, then discover how they connect to the teachings.', 'Explore resources', '/explore/'], 'return': ['Find the part that stayed with you.', 'Return to a concept, explore another explanation, or try a gentle guided reflection rather than beginning the book again.', 'Go deeper', '/explore/understanding-feelings/'], group: ['Bring questions into conversation.', 'Explore the Book Club Hub for opportunities to read and practice together, or discover resources to support a group you host.', 'Explore book clubs', '/book-clubs/'] };
		$$('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); var m = modes[b.getAttribute('data-mode')]; $('[data-mode-title]').textContent = m[0]; $('[data-mode-text]').textContent = m[1]; var l = $('[data-mode-link]'); l.textContent = m[2]; l.setAttribute('href', m[3]); }); });
	}

	/* Foundation: copy site link */
	$$('[data-copy-link]').forEach(function (b) { b.addEventListener('click', function () { copy(location.origin + '/'); }); });

	/* Host planner: nothing stored */
	var planner = $('[data-planner]');
	if (planner) {
		var form = $('.planner-editor', planner), pstep = 0, panels = $$('.plan-panel', planner), ptabs = $$('.pstep', planner);
		var titles = ['Your group basics', 'Plan your gatherings', 'Invite your participants', 'Prepare for the first meeting', 'Review your club plan'];
		var intros = ['Decide what you’ll read and what kind of gathering would work for your people.', 'Choose a rhythm and preview a few upcoming dates.', 'Use editable, ready-to-share words. Your contact information is never collected.', 'Use a practical first-meeting outline and prepare to keep learning alongside your group.', 'Copy or print your plan and finalize the details yourself.'];
		function val(n) { var el = form.querySelector('input[name="' + n + '"]:checked') || form.querySelector('[name="' + n + '"]'); return el ? (el.value || '') : ''; }
		function fmtDate(d) { var t = val('starttime'); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + (t ? ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''); }
		function meetings() { var v = val('startdate'); if (!v) { return []; } var s = new Date(v + 'T' + (val('starttime') || '12:00') + ':00'); if (isNaN(s.getTime())) { return []; } return [0].concat(PLAN_CH).map(function (c, n) { var d = new Date(s); d.setDate(d.getDate() + n * Number(val('frequency'))); return d; }); } /* meeting 1 is the introduction; Chapter 1 is discussed at meeting 2 */
		function plannerPlan() { var v = val('startdate'), f = parseInt(val('frequency'), 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { return null; } f = [7, 14, 28].indexOf(f) !== -1 ? f : 14; var t = val('starttime'); return { start: v, every: f, time: /^\d\d:\d\d$/.test(t) ? t : '', g: true, dur: parseInt(val('duration'), 10) || 60, name: (val('groupname') || '').trim() }; } /* 1.13.9: the shared plan starts at the getting-started meeting, with the time */
		function texts() {
			var book = val('book'), fmt = val('format'), freq = { '7': 'Weekly', '14': 'Every other week', '28': 'Every four weeks' }[val('frequency')], dur = val('duration'), sz = val('size'), dt = meetings();
			var group = (val('groupname') || '').trim() || 'a reading group', start = dt.length ? fmtDate(dt[0]) : 'a date to be decided', place = val('location');
			var set = function (k, v) { var el = $('[data-s="' + k + '"]', planner); if (el) { el.textContent = v; } };
			set('book', book); set('format', fmt); set('rhythm', freq + ' · ' + dur + ' minutes'); set('size', sz); set('date', dt.length ? fmtDate(dt[0]) : 'Not set yet');
			var note = $('[data-dates-note]', planner), dates = $('[data-dates]', planner);
			if (note) { note.textContent = dt.length ? 'Based on your selections:' : 'Select a first meeting date to see a schedule.'; }
			if (dates) { dates.innerHTML = dt.map(function (d, i) { return '<div class="date"><strong>Meeting ' + (i + 1) + '</strong>' + fmtDate(d) + '<span class="date__ch">' + (i ? 'Chapter ' + PLAN_CH[i - 1][0] + ': ' + PLAN_CH[i - 1][2] : 'Getting started: introductions, no reading') + '</span></div>'; }).join(''); }
			var invite = 'You’re invited to ' + group + '!\n\nWe’re getting together to read and discuss ' + book + '. The idea is to create a welcoming space for reading, reflection, and conversation, not to have all the answers.\n\nFormat: ' + fmt + '\nFrequency: ' + freq + '\nLength: ' + dur + ' minutes per gathering\nFirst meeting: ' + start + ' (introductions; no reading needed)\nMeeting details: ' + place + (dt.length ? '\nOur reading plan, with every chapter and date: ' + planUrl(plannerPlan()) : '') + '\n\nParticipation and personal sharing are optional. If you’d like to learn more or join, please reply to the organizer.\n\n[Add your name and contact information here]';
			var plan = 'THE EMPOWERED HEART — BOOK CLUB PLAN\n\nName: ' + group + '\nReading: ' + book + '\nFormat: ' + fmt + '\nFrequency: ' + freq + '\nDuration: ' + dur + ' minutes\nExpected group size: ' + sz + '\nFirst meeting: ' + start + '\nLocation/video information: ' + place + '\n\nREADING PLAN: A GETTING-STARTED MEETING, THEN ALL FIFTEEN CHAPTERS\n' + (dt.length ? dt.map(function (d, i) { return (i + 1) + '. ' + fmtDate(d) + ' — ' + (i ? 'Chapter ' + PLAN_CH[i - 1][0] + ': ' + PLAN_CH[i - 1][2] : 'Getting started: introductions, no reading'); }).join('\n') + '\n\nShare with your group: ' + planUrl(plannerPlan()) : 'Dates to be decided') + '\n\nFIRST MEETING OUTLINE\n• Welcome participants; explain the aim of reading together.\n• Agree on respectful listening, privacy (and its limits), and permission to pass.\n• Invite a brief introduction or reflection without pressuring disclosure.\n• Confirm the dates; everyone reads Chapter 1 for the next meeting.\n\nHOST PREPARATION\n• Use the free chapter guides: ' + location.origin + '/book-clubs/host-a-book-club/#guides\n• Make space for your own ongoing learning; you do not need every answer.';
			var inv = $('[data-invitation]', planner), fp = $('[data-finalplan]', planner); if (inv) { inv.textContent = invite; } if (fp) { fp.textContent = plan; }
			return { invite: invite, plan: plan, 'short': 'I’m starting ' + group + ' around ' + book + '! We plan to meet ' + freq.toLowerCase() + ' (' + dur + ' min), ' + fmt.toLowerCase() + ', beginning ' + start + '. Interested? Contact me for details. [Add contact information]' };
		}
		function showStep(n) {
			pstep = Math.max(0, Math.min(panels.length - 1, n));
			panels.forEach(function (p, i) { p.hidden = i !== pstep; });
			ptabs.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === pstep)); });
			$('[data-plan-title]', planner).textContent = titles[pstep]; $('[data-plan-label]', planner).textContent = 'Step ' + (pstep + 1) + ' of 5'; $('[data-plan-intro]', planner).textContent = intros[pstep];
			$('[data-plan-prev]', planner).setAttribute('aria-disabled', String(pstep === 0)); $('[data-plan-next]', planner).textContent = pstep === 4 ? 'Return to first step ↺' : 'Continue →';
			texts();
		}
		ptabs.forEach(function (b) { b.addEventListener('click', function () { showStep(Number(b.getAttribute('data-step'))); }); });
		$('[data-plan-prev]', planner).addEventListener('click', function () { if (pstep > 0) { showStep(pstep - 1); } else { say('You’re at the first step.'); } });
		$('[data-plan-next]', planner).addEventListener('click', function () { showStep(pstep === 4 ? 0 : pstep + 1); });
		form.addEventListener('input', texts); form.addEventListener('change', texts);
		window.EH_PLAN_URL = function () { var p = plannerPlan(); return p ? planUrl(p) : ''; }; /* 1.1: "Email me my plan" sends this link */
		$$('[data-planner-link]', planner).forEach(function (b) { b.addEventListener('click', function () { var p = plannerPlan(); if (!p) { say('Choose a first meeting date in step 2 first.'); return; } copy(planUrl(p)); }); });
		$$('[data-planner-ics]', planner).forEach(function (b) { b.addEventListener('click', function () { var p = plannerPlan(); if (!p) { say('Choose a first meeting date in step 2 first.'); return; } planDownload(p); }); });
		$$('[data-copy-plan]', planner).forEach(function (b) { b.addEventListener('click', function () { var t = texts(); copy(t[b.getAttribute('data-copy-plan')]); }); });
		$$('[data-download-plan]', planner).forEach(function (b) { b.addEventListener('click', function () { try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texts().plan], { type: 'text/plain' })); a.download = 'book-club-plan.txt'; document.body.appendChild(a); a.click(); a.remove(); say('Your plan was downloaded as a text file.'); } catch (e) { say('Your browser could not create the file. Copy the plan instead.'); } }); });
		$$('[data-reset-plan]', planner).forEach(function (b) { b.addEventListener('click', function () { $$('input[type=radio]', form).forEach(function (r, i) { r.checked = r === form.querySelector('input[name="' + r.name + '"]'); }); $$('select', form).forEach(function (sel) { sel.selectedIndex = sel.name === 'duration' ? 1 : sel.name === 'size' ? 1 : 0; }); $$('input[type=text],input[type=date]', form).forEach(function (i) { i.value = ''; }); $$('input[type=checkbox]', form).forEach(function (c) { c.checked = false; }); showStep(0); say('Draft cleared.'); }); });
		showStep(0);
	}


	/* Groups directory data (0.47: the finder itself is the "Find a group" block further down) */
	var GROUPS = [
		{ id: 'weekend', title: 'Weekend Reflections', format: 'in-person', book: 'journey', day: 'weekend', dayText: 'Saturday mornings', place: 'San Juan Islands, WA · library meeting room', region: 'pnw', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A relaxed weekend book discussion that leaves room for newcomers and people revisiting the teachings.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ec4f37a7-704d-43e8-b7a1-d574cf7bcd97/workshop-room-v2.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-16T10:00:00-08:00', reading: 6, welcome: true, type: 'book-club', zip: '98250', country: 'US' },
		{ id: 'capitol', title: 'Capitol Hill Book Club', format: 'in-person', book: 'journey', day: 'weekday', dayText: 'Thursday evenings', place: 'Seattle, WA · a member\'s home', region: 'pnw', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'Eight to ten readers working through Journey one chapter a fortnight, with tea and a short practice to open.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/31f01f42-1312-49ab-a1aa-9ecdf37c2cac/image-58.png?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-14T19:00:00-08:00', reading: 9, welcome: false, type: 'book-club', zip: '98102', country: 'US' },
		{ id: 'rose', title: 'Rose City Readers', format: 'hybrid', book: 'journey', day: 'weekend', dayText: 'Sunday afternoons', place: 'Portland, OR · library and video', region: 'pnw', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A hybrid group: half in the library\'s community room, half on video, all reading the same chapter together.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/a8bd09f8-9886-4d21-8a67-290f0335626b/workshop-group.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-17T14:00:00-08:00', reading: 4, welcome: true, type: 'book-club', zip: '97214', country: 'US' },
		{ id: 'bay', title: 'Bay Readers', format: 'in-person', book: 'journey', day: 'weekday', dayText: 'Monday evenings', place: 'Bellingham, WA · community center', region: 'pnw', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A newer group, formed after a weekend workshop, reading slowly and welcoming people at any chapter.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/e1db4ade-8776-4426-a155-d4d5ce2d476d/client-yurt-gathering.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-11T18:30:00-08:00', reading: 0, welcome: true, type: 'book-club', zip: '98225', country: 'US' },
		{ id: 'evening', title: 'Evening Readers', format: 'in-person', book: 'journey', day: 'weekday', dayText: 'Wednesday evenings', place: 'Austin, TX · community room', region: 'west', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A small discussion group that follows the full book chapter by chapter, with time for questions and reflection.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/0c859161-bc2d-4a80-b349-a549783345d6/image-59.png?format=1000w', tz: 'America/Chicago', next: '2027-01-13T19:00:00-06:00', reading: 11, welcome: false, type: 'book-club', zip: '78701', country: 'US' },
		{ id: 'mountain', title: 'Mountain Heart Book Club', format: 'in-person', book: 'journey', day: 'weekend', dayText: 'Saturday mornings', place: 'Boulder, CO · yoga studio', region: 'west', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'Readers who pair each chapter with a short walk or movement practice before talking.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/1d76c646-4900-4bb8-9f35-f9fafd3e38b6/gathering-movement-v2.webp?format=1000w', tz: 'America/Denver', next: '2027-01-16T09:30:00-07:00', reading: 0, welcome: true, type: 'book-club', zip: '80302', country: 'US' },
		{ id: 'santafe', title: 'Santa Fe Morning Group', format: 'in-person', book: 'journey', day: 'weekday', dayText: 'Friday mornings', place: 'Santa Fe, NM · café back room', region: 'west', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'An early group for people who like to start the day with reflection. Coffee provided by the host.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/25ae75ab-934b-4a3b-8da1-e695c702f47d/image-60.png?format=1000w', tz: 'America/Denver', next: '2027-01-15T08:00:00-07:00', reading: 7, welcome: true, type: 'book-club', zip: '87501', country: 'US' },
		{ id: 'hybrid', title: 'Deeper Conversation Group', format: 'hybrid', book: 'journey', day: 'weekend', dayText: 'Sunday afternoons', place: 'Oakland, CA · local and online', region: 'west', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A group emphasizing connections between chapters, new examples, and reflective practices beyond the reading.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/1d76c646-4900-4bb8-9f35-f9fafd3e38b6/gathering-movement-v2.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-17T15:00:00-08:00', reading: 13, welcome: false, type: 'book-club', zip: '94612', country: 'US' },
		{ id: 'northstar', title: 'North Star Readers', format: 'in-person', book: 'journey', day: 'weekday', dayText: 'Tuesday evenings', place: 'Minneapolis, MN · church hall', region: 'east', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A long-running group now on its second time through the book, open to first-time readers too.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ed9df100-8959-45ef-91e1-856ac3126d99/foundation-gathering-circle.webp?format=1000w', tz: 'America/Chicago', next: '2027-01-12T19:00:00-06:00', reading: 3, welcome: true, type: 'book-club', zip: '55401', country: 'US' },
		{ id: 'lakeside', title: 'Lakeside Book Club', format: 'hybrid', book: 'journey', day: 'weekday', dayText: 'Wednesday evenings', place: 'Chicago, IL · in person and online', region: 'east', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A hybrid group with a rotating host, using the chapter companions\' questions to open each meeting.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/a8bd09f8-9886-4d21-8a67-290f0335626b/workshop-group.webp?format=1000w', tz: 'America/Chicago', next: '2027-01-13T18:30:00-06:00', reading: 10, welcome: false, type: 'book-club', zip: '60614', country: 'US' },
		{ id: 'blueridge', title: 'Blue Ridge Book Club', format: 'in-person', book: 'journey', day: 'weekend', dayText: 'Saturday afternoons', place: 'Asheville, NC · a member\'s home', region: 'east', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A small, steady group that meets on the porch in summer and by the fire in winter.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/e1db4ade-8776-4426-a155-d4d5ce2d476d/client-yurt-gathering.webp?format=1000w', tz: 'America/New_York', next: '2027-01-16T15:00:00-05:00', reading: 5, welcome: true, type: 'book-club', zip: '28801', country: 'US' },
		{ id: 'toronto', title: 'Toronto Reading Group', format: 'hybrid', book: 'journey', day: 'weekday', dayText: 'Thursday evenings', place: 'Toronto, ON · in person and online', region: 'east', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'Readers from across the city, meeting monthly in person and on video in between.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/09cfadd4-f061-4a7b-b938-07ff8dd845df/image-61.png?format=1000w', tz: 'America/Toronto', next: '2027-01-14T19:00:00-05:00', reading: 8, welcome: true, type: 'book-club', zip: '', country: 'CA' },
		{ id: 'london', title: 'London Heart Readers', format: 'in-person', book: 'journey', day: 'weekend', dayText: 'Sunday mornings', place: 'London, UK · community hall', region: 'intl', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A friendly group of readers from many backgrounds, following Journey a chapter a month.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ed9df100-8959-45ef-91e1-856ac3126d99/foundation-gathering-circle.webp?format=1000w', tz: 'Europe/London', next: '2027-01-17T10:30:00+00:00', reading: 12, welcome: false, type: 'book-club', zip: '', country: 'GB' },
		{ id: 'berlin', title: 'Lesekreis Berlin', format: 'hybrid', book: 'journey', day: 'weekday', dayText: 'Tuesday evenings', place: 'Berlin, Germany · in person and online', region: 'intl', lang: 'de', subtitle: 'Journey of The Empowered Heart · conversation in German', desc: 'Ein Lesekreis auf Deutsch: a group that reads the book and talks it through in German.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/556976da-926c-4a0f-8500-ace1df99b368/foundation-three-friends-v2.webp?format=1000w', tz: 'Europe/Berlin', next: '2027-01-12T19:30:00+01:00', reading: 2, welcome: true, type: 'book-club', zip: '', country: 'DE', langs: ['de', 'en'] },
		{ id: 'madrid', title: 'Círculo de lectura Madrid', format: 'in-person', book: 'journey', day: 'weekend', dayText: 'Saturday mornings', place: 'Madrid, Spain · biblioteca', region: 'intl', lang: 'es', subtitle: 'Journey of The Empowered Heart · conversación en español', desc: 'Un grupo de lectura en español: a group that reads the book and talks it through in Spanish.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/5ac24e47-2130-4595-9c61-c5cbdcd82ea0/image-62.png?format=1000w', tz: 'Europe/Madrid', next: '2027-01-16T11:00:00+01:00', reading: 6, welcome: true, type: 'book-club', zip: '', country: 'ES' },
		{ id: 'cdmx', title: 'Corazón Empoderado CDMX', format: 'hybrid', book: 'journey', day: 'weekday', dayText: 'Wednesday evenings', place: 'Mexico City · in person and online', region: 'intl', lang: 'es', subtitle: 'Journey of The Empowered Heart · conversación en español', desc: 'Lectura y conversación en español, en persona y en línea: Spanish-language, hybrid.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/a8bd09f8-9886-4d21-8a67-290f0335626b/workshop-group.webp?format=1000w', tz: 'America/Mexico_City', next: '2027-01-13T19:00:00-06:00', reading: 9, welcome: false, type: 'book-club', zip: '', country: 'MX' },
		{ id: 'online', title: 'Open Reading Group', format: 'online', book: 'journey', day: 'weekday', dayText: 'Tuesday evenings', place: 'Online · video call', region: 'online', lang: 'en', subtitle: 'Journey of The Empowered Heart', desc: 'A virtual group designed around short readings, accessible explanations, and optional personal reflection.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/9e4649dc-3341-4c8e-bb80-048e97e5623e/image-63.png?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-12T17:00:00-08:00', reading: 4, welcome: true, type: 'book-club', zip: '', country: '' },
		{ id: 'enlinea', title: 'Grupo de lectura en línea', format: 'online', book: 'journey', day: 'weekday', dayText: 'Thursday evenings', place: 'Online · video call (Pacific time)', region: 'online', lang: 'es', subtitle: 'Journey of The Empowered Heart · conversación en español', desc: 'A Spanish-language online group for readers anywhere: un grupo en línea para leer juntos en español.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/e1db4ade-8776-4426-a155-d4d5ce2d476d/client-yurt-gathering.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-01-14T18:00:00-08:00', reading: 0, welcome: true, type: 'book-club', zip: '', country: '' }
	];

	/* 0.47 outdoor groups share the directory (keys ordered so Katie's dashboard doesn't count them as book clubs) */
	var OUTDOOR_GROUPS = [
		{ id: 'flatirons', type: 'outdoor', title: 'Flatirons Trail Group', format: 'in-person', book: '', day: 'weekend', dayText: 'Second Saturday mornings', place: 'Boulder, CO · trailheads', region: 'west', lang: 'en', subtitle: 'Hike · moderate, about 3 miles', desc: 'A morning hike on the second Saturday of each month, with four stops for the trail prompts and a picnic at the top.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/c63bc5a5-f401-4bde-959f-2ada72b2225f/client-hikers-trail-v2.webp?format=1000w', tz: 'America/Denver', next: '2027-02-13T09:00:00-07:00', welcome: true, zip: '80302', country: 'US', event: 'flatirons-feb' },
		{ id: 'discovery', type: 'outdoor', title: 'Discovery Park Walks', format: 'in-person', book: '', day: 'weekend', dayText: 'Saturday mornings, monthly', place: 'Seattle, WA · Discovery Park', region: 'pnw', lang: 'en', subtitle: 'Easy walk · 2-mile loop, mostly level', desc: 'Easy loop walks by the water with four stations of the map. Good for first-timers and families.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/49f39770-6824-4b50-80ef-5f6dfb212a0f/client-coast-circle-v2.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-03-06T10:00:00-08:00', welcome: true, starting: true, zip: '98199', country: 'US', event: 'discovery-mar' },
		{ id: 'harz', type: 'outdoor', title: 'Wandergruppe Harz', format: 'in-person', book: '', day: 'weekend', dayText: 'Saturdays, once a month', place: 'Goslar, Germany · Harz trails', region: 'intl', lang: 'de', subtitle: 'Wanderung · moderate, about 10 km', desc: 'Tageswanderungen im Harz mit vier Stationen der Karte, auf Deutsch. Gäste, die Englisch sprechen, sind willkommen.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ed2bd977-5515-47ff-ad11-4d4a69b157b9/foundation-field-group.webp?format=1000w', tz: 'Europe/Berlin', next: '2027-04-17T10:00:00+02:00', welcome: true, starting: true, zip: '', country: 'DE', event: 'harz-walk-apr' },
		{ id: 'hillcountry', type: 'outdoor', title: 'Hill Country Walkers', format: 'in-person', book: '', day: 'weekend', dayText: 'Monthly, from spring 2027', place: 'Austin, TX · parks and greenbelts', region: 'west', lang: 'es', subtitle: 'Caminata · easy, about 2 miles', desc: 'Caminatas tranquilas en español, una vez al mes, a partir de la primavera.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/8dcd5f2e-458b-4e03-861e-8b68f595ff9b/client-sunset-overlook-v2.webp?format=1000w', tz: 'America/Chicago', next: '', welcome: true, starting: true, zip: '78704', country: 'US' }
	];
	/* 1.11 Guided Circles (Q1 2027): recurring circles led by a qualified Circle Guide; station = the map station of the next meeting */
	var GUIDED_GROUPS = [
		{ id: 'gc-portland', type: 'guided', title: 'Tuesday Evening Guided Circle', format: 'in-person', book: '', day: 'weekday', dayText: 'Tuesday evenings, weekly', place: 'Portland, OR · community center', region: 'pnw', lang: 'en', subtitle: 'Guided Circle · one station each week', desc: 'A new weekly circle beginning at the Heart in March, moving through the map one station at a time. Newcomers join at any station; the teaching always starts from the beginning.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ed9df100-8959-45ef-91e1-856ac3126d99/foundation-gathering-circle.webp?format=1000w', tz: 'America/Los_Angeles', next: '2027-03-02T18:30:00-08:00', station: 1, welcome: true, starting: true, zip: '97214', country: 'US', guide: 'Grace Holloway', guideId: 'grace-holloway' },
		{ id: 'gc-online', type: 'guided', title: 'Guided Circle Online', format: 'online', book: '', day: 'weekday', dayText: 'Wednesday evenings, every other week', place: 'Online · video call (Pacific time)', region: 'online', lang: 'en', subtitle: 'Guided Circle · one station each meeting', desc: 'An online circle for people anywhere, with cameras optional and the same shared format as every Guided Circle.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/37da6348-8a09-424a-8ed7-0b956c4f24e1/image-64.png?format=1000w', tz: 'America/Los_Angeles', next: '2027-03-03T18:00:00-08:00', station: 4, welcome: true, zip: '', country: '', guide: 'Mei Tanaka', guideId: 'mei-tanaka' },
		{ id: 'gc-austin', type: 'guided', title: 'Austin Guided Circle', format: 'hybrid', book: '', day: 'weekend', dayText: 'First and third Sunday afternoons', place: 'Austin, TX · library room and video', region: 'west', lang: 'en', subtitle: 'Guided Circle · starting with the Heart', desc: 'A new circle beginning at the Heart in March. Half the group meets in the library, half on video.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/ec4f37a7-704d-43e8-b7a1-d574cf7bcd97/workshop-room-v2.webp?format=1000w', tz: 'America/Chicago', next: '2027-03-07T15:00:00-06:00', station: 1, welcome: true, starting: true, zip: '78701', country: 'US', guide: 'Marcus Bell', guideId: 'marcus-bell' },
		{ id: 'gc-cdmx', type: 'guided', title: 'Círculo Guiado CDMX', format: 'in-person', book: '', day: 'weekend', dayText: 'Saturday mornings, twice a month', place: 'Mexico City · Coyoacán', region: 'intl', lang: 'es', langs: ['es', 'en'], subtitle: 'Guided Circle · en español', desc: 'Un círculo en español, dos sábados al mes, siguiendo el mapa estación por estación. English speakers welcome.', image: 'https://images.squarespace-cdn.com/content/6b1a0ac7de86f9260fda9147/e1db4ade-8776-4426-a155-d4d5ce2d476d/client-yurt-gathering.webp?format=1000w', tz: 'America/Mexico_City', next: '2027-03-06T10:00:00-06:00', station: 12, welcome: true, zip: '', country: 'MX', guide: 'Rafael Ortiz', guideId: 'rafael-ortiz' }
	];
	window.EH_GROUPS = GROUPS.concat(OUTDOOR_GROUPS).concat(GUIDED_GROUPS);
	window.EH_PLAN_CH = PLAN_CH;

	/* Participant hub: sessions, tabs */
	var part = $('[data-participant]');
	if (part) {
		var sessions = [
			{
			"title": "Session 1 — Chapter 1: Heart",
			"summary": "Katie begins with the Heart—the essential identity she describes beneath experiences, protective patterns, and self-judgment. This gives the journey a point of origin and a place of return.",
			"reading": "Journey of The Empowered Heart (2021), Chapter 1, pp. 15–24.",
			"idea": "I feel as though one failure defines me.",
			"text": "A person makes a serious mistake at work. Instead of treating it as an event to acknowledge and address, they conclude that they are fundamentally unreliable. The Heart teaching invites a distinction between an action and an identity.",
			"question": "“What qualities do I value in myself that are not dependent on performance?” There is no requirement to answer aloud or disclose anything personal.",
			"link": "heart.html",
			"linkText": "The Heart teaching"
			},
			{
			"title": "Session 2 — Chapter 2: Wound",
			"summary": "Wound names the experiences that disrupt trust, openness, and a sense of safety. Katie includes both obvious events and hurts that may be minimized by observers or by the person who experienced them.",
			"reading": "Journey of The Empowered Heart (2021), Chapter 2, pp. 25–39.",
			"idea": "Maybe it was too small to matter.",
			"text": "Someone is repeatedly left out of a group and tells themselves they should not care. The experience can be explored without assigning a trauma label or comparing it with another person’s life.",
			"question": "“Have I dismissed the significance of an experience because someone else seemed to have it worse?” There is no requirement to answer aloud or disclose anything personal.",
			"link": "wound.html",
			"linkText": "The Wound teaching"
			},
			{
			"title": "Session 3 — Chapter 3: Pain",
			"summary": "Pain is Katie’s term for the distress and discomfort experienced in response to a wound. The chapter explores fear, insecurity, shame, sadness, and grief as different experiences of that discomfort.",
			"reading": "Journey of The Empowered Heart (2021), Chapter 3, pp. 40–55.",
			"idea": "Why does a past experience still hurt?",
			"text": "A friendship ends. Later, being excluded from a new group brings a familiar ache and a fear of not belonging. The Pain teaching offers language for noticing distress without assuming a single hidden cause.",
			"question": "“Is there a feeling I have treated as a verdict about myself?” There is no requirement to answer aloud or disclose anything personal.",
			"link": "pain.html",
			"linkText": "The Pain teaching"
			}
			];
		function showSession(n) {
			var s = sessions[n];
			$('[data-session-title]', part).textContent = s.title; $('[data-session-summary]', part).textContent = s.summary; $('[data-session-reading]', part).textContent = s.reading; $('[data-idea-title]', part).textContent = s.idea; $('[data-idea-text]', part).textContent = s.text; $('[data-group-question]', part).textContent = s.question; $('[data-side-session]', part).textContent = 'Session ' + (n + 1) + ' of ' + sessions.length; var sl = $('[data-session-link]', part); if (sl) { if (!sl.hasAttribute('data-base')) { sl.setAttribute('data-base', sl.getAttribute('href')); } sl.setAttribute('href', sl.getAttribute('data-base').replace('heart', s.link.replace('.html', ''))); sl.textContent = s.linkText; }
			$('[data-session-copy]', part).textContent = 'The Empowered Heart — participant guide\n' + s.title + '\nReading: ' + s.reading + '\nOverview: ' + s.summary + '\n' + s.idea + ': ' + s.text + '\nGroup question: ' + s.question;
		}
		$('[data-session-select]', part).addEventListener('change', function () { showSession(Number(this.value)); say('Showing ' + sessions[Number(this.value)].title + '.'); });
		$$('[data-ptab]', part).forEach(function (b) { b.addEventListener('click', function () { var name = b.getAttribute('data-ptab'); $$('[data-ptab]', part).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $$('[data-ppanel]', part).forEach(function (p) { p.hidden = p.getAttribute('data-ppanel') !== name; }); }); });
		showSession(0);
	}

	/* Host workspace: three gatherings, four views, message draft (nothing stored) */
	var ws = $('[data-workspace]');
	if (ws) {
		var wlabels = ['Gathering 1 — Welcome & intentions', 'Gathering 2 — Reading conversation', 'Gathering 3 — Continued exploration'];
		var wstate = [{}, {}, {}], wact = 0, fields = ['date', 'time', 'zone', 'duration', 'location', 'reading', 'agenda', 'note'];
		function wv(n) { var el = ws.querySelector('[name="' + n + '"]'); return el ? el.value : ''; }
		function fmtD(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); if (!m) { return d; } return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
		function wsave() { fields.forEach(function (f) { wstate[wact][f] = wv(f); }); wupdate(); }
		function wrestore() { fields.forEach(function (f) { var el = ws.querySelector('[name="' + f + '"]'); if (el) { el.value = wstate[wact][f] !== undefined ? wstate[wact][f] : (f === 'time' ? '18:00' : f === 'duration' ? '90' : ''); } }); $$('[data-session]', ws).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-session')) === wact)); }); wupdate(); }
		function wupdate() {
			var s = wstate[wact], date = wv('date'), time = wv('time'), zone = wv('zone');
			var when = date ? fmtD(date) + (time ? ' at ' + time : '') + (zone ? ' · ' + zone : '') : 'Not scheduled';
			var reading = (wv('reading') || '').trim() || 'No reading assigned yet', loc = (wv('location') || '').trim() || 'Meeting location / joining details not set', note = (wv('note') || '').trim(), book = wv('book'), fmt = wv('format');
			var set = function (sel, v) { $$(sel, ws).forEach(function (el) { el.textContent = v; }); };
			set('[data-s="session"],[data-r="session"]', wlabels[wact]); set('[data-s="when"]', when); set('[data-s="reading"]', reading.length > 64 ? reading.slice(0, 61) + '…' : reading);
			set('[data-r="book"]', book); set('[data-r="when"]', when + ' · ' + wv('duration') + ' minutes'); set('[data-r="location"]', loc + ' · ' + fmt); set('[data-r="reading"]', reading); set('[data-r="note"]', note || 'No note added');
			var msg = 'Hello everyone,\n\nHere are the details for our next gathering.\n\nGroup: Reading & Reflection Group\nMeeting: ' + wlabels[wact] + '\nBook: ' + book + '\nDate and time: ' + when + '\nFormat: ' + fmt + '\nWhere / how to join: ' + loc + '\nReading: ' + reading + (note ? '\n\nFrom the host: ' + note : '') + '\n\nYou are welcome to bring a question or reflection, and personal sharing is always optional.\n\n[Add your name and preferred reply method]';
			$('[data-message-preview]', ws).textContent = msg;
			return { message: msg, plan: 'THE EMPOWERED HEART — HOST PLANNING SUMMARY\n\n' + wlabels[wact] + '\nBook: ' + book + '\nWhen: ' + when + ' · ' + wv('duration') + ' minutes\nWhere: ' + loc + ' · ' + fmt + '\nReading: ' + reading + '\nNotes: ' + (note || 'No note added') };
		}
		function wtab(name) { $$('[data-wtab]', ws).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-wtab') === name)); }); $$('[data-wpanel]', ws).forEach(function (p) { p.hidden = p.getAttribute('data-wpanel') !== name; }); }
		$$('[data-wtab]', ws).forEach(function (b) { b.addEventListener('click', function () { wtab(b.getAttribute('data-wtab')); }); });
		$$('[data-go]', ws).forEach(function (b) { b.addEventListener('click', function () { wtab(b.getAttribute('data-go')); say('Showing ' + b.getAttribute('data-go') + '.'); }); });
		$$('[data-session]', ws).forEach(function (b) { b.addEventListener('click', function () { wsave(); wact = Number(b.getAttribute('data-session')); wrestore(); }); });
		ws.addEventListener('input', wsave); ws.addEventListener('change', wsave);
		$$('[data-copy-ws]', ws).forEach(function (b) { b.addEventListener('click', function () { copy(wupdate()[b.getAttribute('data-copy-ws')]); }); });
		wrestore(); wtab('schedule');
	}

	/* Print */
	$$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { say('Opening your print dialog with every view of the guide.'); window.print(); }); });

	/* Year in the footer */
	$$('.footer-bottom span').forEach(function (s) { s.textContent = s.textContent.replace(/© \d{4}/, '© ' + new Date().getFullYear()); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* The Map (Teachings): click a station or phase on the wheel, the panel shows Katie's words for it. Ported from Demo G. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var data = document.getElementById('map-data');
	var panel = document.getElementById('map-panel');
	if (!data || !panel) { return; }
	var d = JSON.parse(data.textContent);
	var hits = document.querySelectorAll('.wheel__hit');
	panel.addEventListener('click', function (e) {
		var t = e.target.closest && e.target.closest('.map-panel__toggle'); if (!t) { return; }
		var open = !panel.classList.contains('is-open');
		panel.classList.toggle('is-open', open);
		t.setAttribute('aria-expanded', String(open)); t.textContent = open ? 'Show less' : 'Read more';
	});
	function show(key) {
		var x = d[key]; if (!x) { return; }
		panel.querySelector('.map-panel__phase').textContent = x.kind === 'phase' ? 'Phase' : x.phase + ' phase';
		panel.querySelector('.map-panel__title').textContent = x.title;
		panel.querySelector('.map-panel__body').innerHTML = '<div class="map-panel__passage">' + x.html + '</div><button class="map-panel__toggle txtlink" type="button" aria-expanded="false">Read more</button>' + (x.more || '');
		panel.classList.remove('is-open');
		var cta = panel.querySelector('[data-map-cta]');
		if (cta && x.cta) { if (!cta.hasAttribute('data-base')) { cta.setAttribute('data-base', cta.getAttribute('href')); } cta.setAttribute('href', cta.getAttribute('data-base').replace('heart', x.cta[0].replace('.html', ''))); cta.textContent = x.cta[1]; }
		Array.prototype.forEach.call(hits, function (h) {
			var on = h.getAttribute('data-key') === key;
			h.classList.toggle('is-active', on);
			if (on) {
				var shape = h.getAttribute('data-lit') || h.querySelector('path').getAttribute('d');
				var veil = document.querySelector('.wheel__veil'); var lit = document.querySelector('.wheel__lit-shape');
				if (veil) { veil.setAttribute('d', 'M0 0H2280V2280H0Z ' + shape); }
				if (lit) { lit.setAttribute('d', shape); }
			}
		});
	}
	Array.prototype.forEach.call(hits, function (h) {
		h.addEventListener('click', function (e) { e.preventDefault(); show(h.getAttribute('data-key')); });
	});
	/* #station-x / #phase-x select that wedge. The phase list below carries the same ids (the no-JS fallback),
	   so after the browser's own jump, bring the wheel back into view. */
	var mapEl = document.querySelector('.map');
	function fromHash(scroll) {
		var h = (location.hash || '').match(/^#(?:station|phase)-([a-z]+)$/);
		if (!h || !d[h[1]]) { return false; }
		show(h[1]);
		if (scroll && mapEl) { setTimeout(function () { mapEl.scrollIntoView({ block: 'start' }); }, 0); }
		return true;
	}
	if (!fromHash(false)) { show('heart'); }
	window.addEventListener('load', function () { fromHash(true); });
	window.addEventListener('hashchange', function () { fromHash(true); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var t = document.querySelector('[data-dash-live="queue"]');
	if (!t || !window.GMT || !window.GMT.rest) { return; }
	var h = { 'Content-Type': 'application/json' };
	if (window.GMT.nonce) { h['X-WP-Nonce'] = window.GMT.nonce; }
	fetch(window.GMT.rest + 'approver/queue', { credentials: 'same-origin', headers: h }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
		if (!rows) { return; }
		t.querySelector('b').textContent = rows.length;
		var tn = document.querySelector('[data-dash-live="queue-n"]'); if (tn) { tn.textContent = rows.length; }
		var sm = t.querySelector('small'); if (sm) { sm.textContent = rows.length ? 'from the training records, live' : 'nothing waiting'; }
	}).catch(function () {});
})();


}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var el = document.getElementById('eco-data');
	var D = el ? JSON.parse(el.textContent) : {};
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
	function download(name, text) {
		var a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
		a.download = name; document.body.appendChild(a); a.click();
		setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
		say('Downloaded ' + name + '.');
	}
	function copy(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { say('Copied to your clipboard.'); }, function () { say('Copying isn’t available here. Select the text instead.'); }); }
		else { say('Copying isn’t available here. Select the text instead.'); }
	}
	function printEl(target) {
		say('Opening your print dialog.');
		document.body.classList.add('eco-printing'); target.classList.add('eco-print-target');
		setTimeout(function () { window.print(); document.body.classList.remove('eco-printing'); target.classList.remove('eco-print-target'); }, 300);
	}
	function toolbar(box, name) {
		var bar = document.createElement('div'); bar.className = 'eco-actions';
		bar.innerHTML = '<button class="btn secondary" type="button" data-x="copy">Copy</button><button class="btn secondary" type="button" data-x="dl">Download</button><button class="btn minor" type="button" data-x="print">Print or save as PDF</button>';
		var doc = $('.eco-doc', box);
		$('[data-x="copy"]', bar).addEventListener('click', function () { copy(doc.innerText); });
		$('[data-x="dl"]', bar).addEventListener('click', function () { download(name, doc.innerText); });
		$('[data-x="print"]', bar).addEventListener('click', function () { printEl(doc); });
		box.appendChild(bar);
	}

	/* print / download any marked element */
	$$('[data-eco-print]').forEach(function (b) { b.addEventListener('click', function () { var t = document.getElementById(b.getAttribute('data-eco-print')); if (t) { printEl(t); } }); });
	$$('[data-eco-download]').forEach(function (b) { b.addEventListener('click', function () { var t = document.getElementById(b.getAttribute('data-eco-download')); if (t) { download(b.getAttribute('data-eco-filename') || 'empowered-heart.txt', t.innerText); } }); });

	/* filters: buttons with data-eco-filter show matching [data-eco-type] cards in the same section */
	$$('[data-eco-filterable]').forEach(function (list) {
		var sec = list.closest('section') || document;
		var btns = $$('[data-eco-filter]', sec);
		btns.forEach(function (b) {
			b.addEventListener('click', function () {
				var f = b.getAttribute('data-eco-filter');
				btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
				$$('[data-eco-type]', list).forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-eco-type') !== f; });
			});
		});
	});

	/* Find your path */
	var path = $('[data-eco-path]');
	if (path && D.path) {
		var P = D.path, qBox = $('[data-eco-path-q]', path), rBox = $('[data-eco-path-res]', path), ans = {}, topic = null, step = 0;
		function ask(q, opts, onPick, back) {
			qBox.innerHTML = '<p class="eco-path__step">' + (topic ? 'Question ' + (step + 2) : 'Question 1') + '</p><h2 class="eco-path__title" tabindex="-1">' + esc(q) + '</h2><div class="eco-path__opts" role="group" aria-label="' + esc(q) + '">' +
				opts.map(function (o) { return '<button class="eco-opt" type="button" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>' +
				(back ? '<button class="txtlink" type="button" data-back>Back</button>' : '');
			$$('.eco-opt', qBox).forEach(function (b) { b.addEventListener('click', function () { onPick(b.getAttribute('data-v')); }); });
			var bk = $('[data-back]', qBox); if (bk) { bk.addEventListener('click', back); }
			var h = $('.eco-path__title', qBox); if (h && path.getAttribute('data-started')) { h.focus(); say(q); }
			path.setAttribute('data-started', '1');
		}
		function start() {
			topic = null; ans = {}; step = 0; rBox.hidden = true; qBox.hidden = false;
			ask(P.start.q, P.start.options, function (v) { topic = v; step = 0; next(); });
		}
		function next() {
			var fu = P.followups[topic] || [];
			if (step < fu.length) {
				var f = fu[step];
				ask(f.q, f.options, function (v) { ans[f.id] = v; step++; next(); }, function () { if (step === 0) { start(); } else { step--; next(); } });
				return;
			}
			show();
		}
		function show() {
			var items = (P.results[topic] || []).filter(function (r) {
				if (!r.if) { return true; }
				return Object.keys(r.if).every(function (k) { return !ans[k] || r.if[k].indexOf(ans[k]) > -1; });
			});
			qBox.hidden = true; rBox.hidden = false;
			var ORG = { corporate: 'corporate', education: 'higher-ed', community: 'community', health: 'healthcare', public: 'government', faith: 'faith' }, GOAL = { staff: 'communication', community: 'community' };
			function link(h) {
				if (topic !== 'org' || !/organizations\/(#|$)/.test(h)) { return h; }
				var q = [], o = ORG[ans.type], g = GOAL[ans.interest]; if (o) { q.push('org=' + o); } if (g) { q.push('goal=' + g); }
				var i = h.indexOf('#'); return q.length ? (i > -1 ? h.slice(0, i) + '?' + q.join('&') + h.slice(i) : h + '?' + q.join('&')) : h;
			}
			rBox.innerHTML = '<h2 tabindex="-1">Here’s where to start.</h2><div class="eco-cards">' + items.map(function (r) { return '<article class="eco-card"><h3><a href="' + esc(link(r.href)) + '">' + esc(r.t) + '</a></h3><p>' + esc(r.d) + '</p></article>'; }).join('') +
				'</div><div class="eco-actions"><button class="btn secondary" type="button" data-again>Start again</button></div>';
			$('[data-again]', rBox).addEventListener('click', start);
			$('h2', rBox).focus();
			say('Your suggestions are ready.');
		}
		start();
	}

	/* Organizations (0.35): choose an organization; its top picks come first, "show all" opens every match, the full catalog stays one click away */
	var osel = $('[data-eco-orgsel]');
	if (osel) {
		var ocards = $$('[data-eco-progs] .eco-prog'), omore = $('[data-eco-more]'), oall = $('[data-eco-showall]'), ocat = $('[data-eco-showcat]'), ocount = $('[data-eco-count]');
		var oexpanded = false;
		var has = function (c, attr, id) { return (' ' + (c.getAttribute(attr) || '') + ' ').indexOf(' ' + id + ' ') > -1; };
		function opick(id, quiet, expand) {
			oexpanded = !!expand;
			if (osel.value !== id) { osel.value = id; }
			$$('[data-eco-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-eco-panel') !== id; });
			var title = id === 'all' ? '' : osel.options[osel.selectedIndex].text;
			var match = 0, tops = 0;
			ocards.forEach(function (c) {
				var m = id === 'all' || has(c, 'data-aud', id), t = id !== 'all' && has(c, 'data-top', id);
				if (m) { match++; } if (t) { tops++; }
				c.hidden = !(id === 'all' ? true : (oexpanded ? m : t));
				c.style.order = t ? '-1' : '';
				c.classList.toggle('is-top', t);
			});
			if (id === 'all') {
				omore.hidden = true; ocount.textContent = 'All ' + ocards.length + ' programs';
			} else {
				omore.hidden = false;
				ocount.textContent = oexpanded ? 'All ' + match + ' programs for ' + title.toLowerCase() : 'Top ' + tops + ' picks for ' + title.toLowerCase();
				oall.hidden = match <= tops;
				oall.textContent = oexpanded ? 'Show the top picks only' : 'Show all ' + match + ' programs for ' + title.toLowerCase();
				oall.setAttribute('aria-expanded', String(oexpanded));
			}
			if (id !== 'all' && !quiet && window.gmEcoPickOrg) { window.gmEcoPickOrg(id); }
		}
		window.gmEcoOrgSel = function () { return osel.value; };
		osel.addEventListener('change', function () { opick(osel.value); });
		oall.addEventListener('click', function () { opick(osel.value, true, !oexpanded); say(ocount.textContent + '.'); });
		ocat.addEventListener('click', function () { opick('all', true); osel.focus(); say('Showing all ' + ocards.length + ' programs.'); });
		var qo = new URLSearchParams(location.search).get('org');
		opick(qo && osel.querySelector('option[value="' + qo + '"]') ? qo : 'all', true);
		/* Going to one program (comparison table, links, #p-… addresses): open the catalog if it is hidden, scroll it clear of the sticky bar, highlight it */
		var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		function barSpace() { var bar = $('[data-eco-orgbar]'); return bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight + 20 : 20; }
		function goTo(card, smooth) {
			if (card.hidden) { opick(osel.value, true, true); }
			if (card.hidden) { opick('all', true); }
			var checks = 0, stop = false, quit = function () { stop = true; };
			['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, quit, { once: true, passive: true }); });
			function place(beh) { window.scrollTo({ top: Math.max(0, card.getBoundingClientRect().top + window.pageYOffset - barSpace()), behavior: beh }); }
			/* images and fonts above can still shift the page while it moves: re-check a few times, unless the visitor scrolls */
			function settle() { if (stop) { return; } if (Math.abs(card.getBoundingClientRect().top - barSpace()) > 6) { place('instant'); } if (++checks < 4) { setTimeout(settle, 250); } }
			var smoothOk = smooth && !reduce && Math.abs(card.getBoundingClientRect().top) < 2500;
			requestAnimationFrame(function () { place(smoothOk ? 'smooth' : 'instant'); setTimeout(settle, smoothOk ? 700 : 120); });
			card.classList.remove('is-target'); void card.offsetWidth; card.classList.add('is-target');
			setTimeout(function () { card.classList.remove('is-target'); }, 2600);
			if (!card.hasAttribute('tabindex')) { card.setAttribute('tabindex', '-1'); }
			try { card.focus({ preventScroll: true }); } catch (e) { }
		}
		document.addEventListener('click', function (ev) {
			var a = ev.target.closest && ev.target.closest('a[href^="#p-"]'); if (!a) { return; }
			var card = document.getElementById(a.getAttribute('href').slice(1)); if (!card || !card.classList.contains('eco-prog')) { return; }
			ev.preventDefault();
			if (history.pushState) { history.pushState(null, '', '#' + card.id); }
			goTo(card, true);
		});
		function reveal() { var h = location.hash && document.getElementById(location.hash.slice(1)); if (h && h.classList.contains('eco-prog')) { goTo(h, false); } }
		window.addEventListener('hashchange', reveal); window.addEventListener('popstate', reveal); reveal();
	}

	/* Program builder: organization + goal suggest programs; a program's own options set length and price */
	var ex = $('[data-eco-explorer]');
	if (ex && D.explorer) {
		var X = D.explorer, PR = {}, OT = {}, CH = {};
		(D.programs || []).forEach(function (p) { PR[p.id] = p; });
		(D.orgTypes || []).forEach(function (o) { OT[o.id] = o; });
		(X.challenges || []).forEach(function (c) { CH[c.id] = c; });
		var out = $('[data-eco-outline]'), sug = $('[data-eco-suggest]', ex), F = ex.elements, extra = null;
		function label(list, v) { var m = list.filter(function (x) { return x[0] === v; })[0]; return m ? m[1] : v; }
		function usable(id) { return PR[id] && PR[id].explorer !== false && PR[id].options; }
		function suggestions() {
			var org = OT[F.org.value], ch = CH[F.goal.value], list = ch.programs.filter(function (id) { return org.programs.indexOf(id) > -1 && usable(id); });
			var fallback = !list.length;
			if (fallback) { list = org.programs.filter(usable); }
			list = list.slice(0, 4);
			if (extra && list.indexOf(extra) < 0) { list.unshift(extra); }
			return { list: list, fallback: fallback };
		}
		function chosen() { var r = $('input[name="program"]:checked', ex); return r ? PR[r.value] : null; }
		function fillOptions() {
			var p = chosen(); if (!p) { return; }
			var keep = F.option.value;
			F.option.innerHTML = p.options.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>'; }).join('');
			if (p.options.some(function (o) { return o.id === keep; })) { F.option.value = keep; }
		}
		function renderSuggest(pick) {
			var s = suggestions(), cur = pick || (chosen() || {}).id;
			if (s.list.indexOf(cur) < 0) { cur = s.list[0]; }
			sug.innerHTML = (s.fallback ? '<p class="eco-note">No program is aimed at exactly that combination. These are the closest fits for your setting.</p>' : '') + s.list.map(function (id) {
				var p = PR[id];
				return '<label class="eco-pick"><input type="radio" name="program" value="' + esc(id) + '"' + (id === cur ? ' checked' : '') + '><span><b>' + esc(p.title) + '</b><span>' + esc(p.short || p.summary) + '</span><span class="eco-pick__meta">' + esc(p.length) + ' · ' + esc(p.price) + '</span></span></label>';
			}).join('');
			$$('input[name="program"]', sug).forEach(function (r) { r.addEventListener('change', fillOptions); });
			fillOptions();
		}
		function schedule(agenda, opt) {
			if (opt.days) {
				var per = Math.ceil(agenda.length / opt.days), d = [];
				for (var i = 0; i < opt.days; i++) { d.push('Day ' + (i + 1) + ': ' + (agenda.slice(i * per, i * per + per).join('; ') || 'Practice, reflection and team agreements')); }
				return d;
			}
			if (opt.sessions > 1) {
				var s = [];
				for (var k = 0; k < opt.sessions; k++) { s.push('Session ' + (k + 1) + ': ' + (agenda[k] || (k === opt.sessions - 1 ? 'Review, reflection and next steps' : 'Practice in your own setting'))); }
				return s;
			}
			var t = 9 * 60, rows = [], step = Math.max(5, Math.round((opt.minutes - 30 - (opt.minutes >= 180 ? 15 : 0) - (opt.minutes >= 330 ? 45 : 0)) / agenda.length / 5) * 5);
			function hm(m) { var h = Math.floor(m / 60), mm = m % 60; return (h > 12 ? h - 12 : h) + ':' + (mm < 10 ? '0' : '') + mm; }
			rows.push(hm(t) + ' Welcome, intentions and a short grounding practice'); t += 15;
			agenda.forEach(function (a, i) {
				rows.push(hm(t) + ' ' + a); t += step;
				if (opt.minutes >= 180 && i === 1) { rows.push(hm(t) + ' Break'); t += 15; }
				if (opt.minutes >= 330 && i === 2) { rows.push(hm(t) + ' Lunch'); t += 45; }
			});
			rows.push(hm(t) + ' One practice to keep, and close');
			return rows;
		}
		function build() {
			var org = OT[F.org.value], ch = CH[F.goal.value], p = chosen();
			if (!p) { say('Choose a program first.'); return; }
			var opt = p.options.filter(function (o) { return o.id === F.option.value; })[0] || p.options[0];
			var size = +F.size.value, fmt = F.format.value, agenda = X.agenda[ch.topic] || [];
			var facs = Math.max(1, Math.ceil(size / 25)), scale = 1 + Math.max(0, facs - 1) * 0.35, of = fmt === 'online' ? X.onlineFactor : 1;
			var books = opt.sessions > 1 ? size * X.perPerson : 0;
			var price = opt.base ? money(Math.round((opt.base[0] * scale * of + books) / 100) * 100) + ' to ' + money(Math.round((opt.base[1] * scale * of + books) / 100) * 100) + (books ? ', including a book for each participant' : '') + (opt.venue ? ', plus venue and lodging' : '') + '.' : 'Scoped and budgeted with the partner.';
			var incl = (p.materials && p.materials.length ? p.materials : ['A printed map for every participant', 'Follow-up resources participants can keep']);
			var rel = org.programs.filter(function (id) { return id !== p.id && usable(id); }).slice(0, 3).map(function (id) { return PR[id].title; });
			var plan = schedule(agenda, opt);
			out.innerHTML = '<div class="eco-doc"><p class="eco-eyebrow">Sample program outline</p><h3>' + esc(p.title) + ': ' + esc(ch.title) + '</h3>' +
				'<p>For ' + esc(org.title.toLowerCase()) + ' · ' + esc(label(X.sizes, F.size.value)) + ' participants · ' + esc(opt.label) + ' · ' + esc(label(X.formats, fmt)) + '</p>' +
				'<h4>Goal</h4><p>' + esc(ch.goal) + '</p>' +
				'<h4>' + (opt.days ? 'Days' : opt.sessions > 1 ? 'Sessions' : 'Agenda') + '</h4><ol class="eco-agenda">' + plan.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol>' +
				'<h4>What participants take away</h4><ul>' + (p.objectives || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' +
				'<h4>Included</h4><ul>' + incl.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' +
				'<h4>Delivery</h4><ul><li>' + facs + ' certified facilitator' + (facs > 1 ? 's' : '') + (p.id === 'retreat' ? ', with Katie' : '') + '</li><li>' + (fmt === 'online' ? 'Delivered on video, with breakout rooms' : fmt === 'hybrid' ? 'In the room, with remote participants on video' : 'At your site or a venue you choose') + '</li>' +
				(org.note ? '<li>' + esc(org.note) + '</li>' : '') + '</ul>' +
				'<h4>How it would work</h4><ol><li>A 45-minute consultation call about your people and what you hope changes.</li><li>A proposal with format, dates and fee, built around those needs.</li><li>Delivery by certified facilitators.</li><li>A check-in 30 days later.</li></ol>' +
				'<h4>Typical investment</h4><p>' + price + ' Confirmed once the program is shaped with you.</p>' +
				(rel.length ? '<h4>Often paired with</h4><p>' + rel.map(esc).join(' · ') + '</p>' : '') + '</div>';
			out.hidden = false;
			var b = document.createElement('div'); b.className = 'eco-actions';
			b.innerHTML = '<a class="btn" href="' + esc(X.href || '#') + '">Talk to us about this</a>';
			if (!X.href) { b.innerHTML = ''; }
			out.appendChild(b);
			toolbar(out, 'empowered-heart-program-outline.txt');
			say('Your outline is ready.');
		}
		F.org.addEventListener('change', function () { extra = null; renderSuggest(); });
		F.goal.addEventListener('change', function () { extra = null; renderSuggest(); });
		ex.addEventListener('submit', function (ev) { ev.preventDefault(); build(); });
		var clr = $('[data-eco-clear]', ex);
		if (clr) { clr.addEventListener('click', function () { ex.reset(); extra = null; out.hidden = true; out.innerHTML = ''; renderSuggest(); say('Builder cleared. Choose your organization to start again.'); F.org.focus(); }); }
		window.gmEcoPickOrg = function (id) { if (OT[id]) { F.org.value = id; extra = null; renderSuggest(); } };
		$$('[data-eco-use]').forEach(function (b) {
			b.addEventListener('click', function () {
				var id = b.getAttribute('data-eco-use'); if (!usable(id)) { return; }
				var aud = (b.closest('[data-aud]') || {}).getAttribute ? b.closest('[data-aud]').getAttribute('data-aud') : '';
				var tv = window.gmEcoOrgSel ? window.gmEcoOrgSel() : 'all';
				if (tv !== 'all' && OT[tv]) { F.org.value = tv; } else if (aud && OT[aud.split(' ')[0]] && OT[F.org.value].programs.indexOf(id) < 0) { F.org.value = aud.split(' ')[0]; }
				var g = (X.challenges || []).filter(function (c) { return c.programs.indexOf(id) > -1; })[0]; if (g) { F.goal.value = g.id; }
				extra = id; renderSuggest(id); build(); document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
			});
		});
		var q = new URLSearchParams(location.search);
		if (q.get('org') && OT[q.get('org')]) { F.org.value = q.get('org'); }
		if (q.get('goal') && CH[q.get('goal')]) { F.goal.value = q.get('goal'); }
		renderSuggest();
	}

	/* Public sector explorer + proposal */
	var ps = $('[data-eco-ps]');
	if (ps && D.publicSector) {
		var PS = D.publicSector, scope = $('[data-eco-scope]'), AUD = {};
		PS.audiences.forEach(function (a) { AUD[a[0]] = a[1]; });
		function cat() { return PS.categories.filter(function (c) { return c.id === ps.elements.cat.value; })[0]; }
		function render() {
			var c = cat(), a = ps.elements.aud.value, fits = c['for'].indexOf(a) > -1;
			scope.innerHTML = '<div class="eco-doc"><p class="eco-eyebrow">' + esc(AUD[a]) + ' · ' + esc(c.title) + '</p>' +
				(fits ? '' : '<p class="eco-note">This program area is more often used by ' + c['for'].map(function (x) { return esc(AUD[x].toLowerCase()); }).join(', ') + ', but it can be adapted.</p>') +
				'<dl class="eco-facts eco-facts--stack"><div><dt>Use case</dt><dd>' + esc(c.use) + '</dd></div><div><dt>Typical scope</dt><dd>' + esc(c.scope) + '</dd></div>' +
				'<div><dt>Deliverables</dt><dd><ul>' + c.deliverables.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></dd></div>' +
				'<div><dt>How we could measure it</dt><dd><ul>' + c.measures.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></dd></div>' +
				'<div><dt>Partnership model</dt><dd>' + esc(c.model) + '</dd></div><div><dt>Reporting</dt><dd>' + esc(c.reporting) + '</dd></div></dl></div>';
		}
		ps.elements.aud.addEventListener('change', function () {
			var a = ps.elements.aud.value, first = PS.categories.filter(function (c) { return c['for'].indexOf(a) > -1; })[0];
			if (first) { ps.elements.cat.value = first.id; } render();
		});
		ps.elements.cat.addEventListener('change', render);
		/* a proposal already on screen follows the new choices */
		[ps.elements.aud, ps.elements.cat].forEach(function (el) { el.addEventListener('change', function () { var m2 = $('[data-eco-proposal-make]'), b2 = $('[data-eco-proposal]'); if (m2 && b2 && $('.eco-doc', b2)) { m2.click(); } }); });
		$$('[data-eco-example]').forEach(function (b) {
			b.addEventListener('click', function () {
				ps.elements.aud.value = b.getAttribute('data-aud'); ps.elements.cat.value = b.getAttribute('data-cat'); render();
				say('Showing the typical scope for this model.'); scope.scrollIntoView({ behavior: 'smooth', block: 'start' });
			});
		});
		ps.addEventListener('submit', function (ev) { ev.preventDefault(); render(); say('Showing a typical partnership.'); scope.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
		render();
		var mk = $('[data-eco-proposal-make]'), box = $('[data-eco-proposal]');
		if (mk) {
			mk.addEventListener('click', function () {
				var c = cat(), a = AUD[ps.elements.aud.value];
				box.innerHTML = '<div class="eco-doc"><p class="eco-eyebrow">Proposal</p><h3>' + esc(c.title) + ' for ' + esc(a.toLowerCase()) + '</h3>' +
					'<h4>Purpose</h4><p>' + esc(c.use) + '</p><h4>Scope</h4><p>' + esc(c.scope) + '</p>' +
					'<h4>Deliverables</h4><ul>' + c.deliverables.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
					'<h4>Measures</h4><ul>' + c.measures.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
					'<h4>Partnership model</h4><p>' + esc(c.model.replace(/\.$/, '')) + '. Final terms, schedule and budget are agreed together.</p><h4>Reporting</h4><p>' + esc(c.reporting.replace(/\.$/, '')) + '.</p>' +
					'<h4>About The Empowered Heart</h4><p>Group education in emotional awareness, communication and reflection, delivered by certified facilitators, with free public resources that continue after a program ends. Educational, not clinical.</p>' +
					'<h4>Contact</h4><p>' + esc(PS.capability.contact) + '</p></div>';
				toolbar(box, 'empowered-heart-proposal.txt');
				say('Your proposal preview is ready.');
			});
		}
	}

	/* Sponsor levels set what the give dialog opens with */
	$$('[data-eco-sponsor]').forEach(function (card) {
		var btn = $('[data-eco-give]', card);
		$$('input[type="radio"]', card).forEach(function (r) {
			r.addEventListener('change', function () { btn.setAttribute('data-give-preset', r.value); btn.setAttribute('data-give-what', r.getAttribute('data-what')); });
		});
	});

	/* Sustainability explorer: seven income categories, restricted money kept for its purpose,
	   delivery costs for funded programs, and what an unrestricted surplus could leave for free resources. */
	var su = $('[data-eco-sustain]');
	if (su && D.scenarios) {
		var S = D.scenarios, form = $('form', su), res = $('[data-eco-results]', su), cur = Object.keys(S.presets)[0];
		function load(k) { cur = k; var v = S.presets[k].values; Object.keys(v).forEach(function (n) { if (form.elements[n]) { form.elements[n].value = v[n]; } }); $$('[data-eco-scenario]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-eco-scenario') === k)); }); calc(); }
		function model(v) {
			var g = function (n) { var x = v ? +v[n] : parseFloat(form.elements[n] ? form.elements[n].value : 0); return isNaN(x) || x < 0 ? 0 : x; };
			var earned = g('trainees') * g('tuition') * g('cohorts') + g('contracts') * g('contractAvg') + g('courses') + g('members') * g('memberAvg') * 12;
			var product = g('books') * g('bookPrice');
			var unDon = g('donations') + g('recurring') * g('recurringAvg') * 12;
			var desDon = g('designated'), unGr = g('grantsUnrestricted'), reGr = g('grantsRestricted');
			var kitsIn = g('kits') * g('kitPrice'), spons = kitsIn + g('partners');
			var inc = [['Earned program revenue', earned, 'u'], ['Books and products', product, 'u'], ['Unrestricted donations', unDon, 'u'], ['Designated donations', desDon, 'r'], ['Unrestricted grants', unGr, 'u'], ['Restricted program grants', reGr, 'r'], ['Sponsorships and partnerships', spons, 'r']];
			var total = inc.reduce(function (a, r) { return a + r[1]; }, 0);
			var delivery = earned * g('deliveryPct') / 100, goods = g('books') * g('bookCost'), kitsOut = g('kits') * g('kitCost'), funded = g('fundedPrograms') * g('fundedCost');
			var direct = delivery + goods + kitsOut + funded, op = g('overhead'), surplus = total - direct - op;
			var restrictedIn = desDon + reGr + spons, restrictedOut = funded + kitsOut, rBal = restrictedIn - restrictedOut;
			var unSurplus = (earned + product + unDon + unGr) - delivery - goods - op + Math.min(0, rBal);
			return { inc: inc, total: total, direct: direct, op: op, surplus: surplus, held: Math.max(0, rBal), gap: Math.max(0, -rBal), unSurplus: unSurplus,
				free: unSurplus > 0 ? unSurplus * g('freeShare') / 100 : 0, costs: [['Delivering earned programs', delivery], ['Books and products sold', goods], ['Sponsored kits', kitsOut], ['Free or subsidized community programs', funded], ['Shared operating costs', op]], funded: funded };
		}
		function sign(n) { return (n < 0 ? '−' : '') + money(Math.abs(n)); }
		function bars(rows, label) {
			var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
			return '<div class="eco-bars" role="img" aria-label="' + esc(label) + ': ' + rows.map(function (r) { return esc(r[0]) + ' ' + money(r[1]); }).join(', ') + '">' + rows.map(function (r) {
				var col = r[2] === 'r' ? '#a8761f' : r[2] === 'c' ? '#7a5120' : '#1b6b71';
				return '<div class="eco-bar" aria-hidden="true"><span class="eco-bar__l">' + esc(r[0]) + '</span><span class="eco-bar__t"><span class="eco-bar__f" style="width:' + Math.max(1, r[1] / max * 100).toFixed(1) + '%;background:' + col + '"></span></span><span class="eco-bar__v">' + money(r[1]) + '</span></div>';
			}).join('') + '</div>';
		}
		function table(rows, cap) {
			return '<details class="eco-table"><summary>See the numbers</summary><div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(cap) + '"><table class="eco-tbl"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + (r[2] === 'r' ? ' <span class="eco-muted">(restricted)</span>' : '') + '</th><td>' + money(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
		}
		function calc() {
			var m = model();
			var tile = function (n, t) { return '<div class="eco-stat"><b>' + n + '</b><span>' + t + '</span></div>'; };
			var cmp = Object.keys(S.presets).map(function (k) { var x = k === cur ? m : model(S.presets[k].values); return '<tr' + (k === cur ? ' class="is-cur"' : '') + '><th scope="row">' + esc(S.presets[k].title) + '</th><td>' + money(x.total) + '</td><td>' + money(x.direct) + '</td><td>' + money(x.op) + '</td><td>' + sign(x.surplus) + '</td><td>' + money(x.free) + '</td></tr>'; }).join('');
			var split = (S.fundedSplit || []).map(function (s) { return [s[0], m.funded * s[1] / 100, 'c']; });
			var note = m.held > 0 ? money(m.held) + ' of the result is restricted money (designated gifts, program grants or sponsorships) not yet spent on its purpose. It stays with those programs and is not counted toward free resources.' :
				m.gap > 0 ? 'Restricted income doesn’t fully cover the funded programs and kits, so ' + money(m.gap) + ' comes from unrestricted funds.' : 'Restricted income exactly covers the funded programs and kits.';
			res.innerHTML = '<div class="eco-stats eco-stats--5">' + tile(money(m.total), 'total incoming funds') + tile(money(m.direct), 'direct program costs') + tile(money(m.op), 'shared operating costs') +
				tile(sign(m.surplus), m.surplus < 0 ? 'estimated shortfall' : 'estimated surplus') + tile(money(m.free), 'could support free resources') + '</div>' +
				'<p class="eco-note">' + note + '</p>' +
				'<h3 class="eco-h3">Incoming funds by category</h3><p class="eco-key"><span class="eco-key__u">Unrestricted</span><span class="eco-key__r">Restricted to a purpose</span></p><figure class="eco-fig">' + bars(m.inc, 'Incoming funds by category') + '</figure>' + table(m.inc, 'Incoming funds by category, as a table') +
				'<h3 class="eco-h3">Where the money goes</h3><figure class="eco-fig">' + bars(m.costs.map(function (c) { return [c[0], c[1], 'c']; }), 'Costs by type') + '</figure>' + table(m.costs, 'Costs by type, as a table') +
				(m.funded ? '<h3 class="eco-h3">What free community programs still cost</h3><p class="eco-muted">Free to participants is not free to deliver. A typical split of the ' + money(m.funded) + ' they cost:</p><figure class="eco-fig">' + bars(split, 'Funded program costs by type') + '</figure>' : '') +
				'<h3 class="eco-h3">The three scenarios side by side</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Scenarios compared"><table class="eco-tbl"><thead><tr><th scope="col">Scenario</th><th scope="col">Incoming</th><th scope="col">Direct costs</th><th scope="col">Shared costs</th><th scope="col">Surplus</th><th scope="col">For free resources</th></tr></thead><tbody>' + cmp + '</tbody></table></div>' +
				'<p class="eco-muted">The highlighted row shows your current figures; the others use each scenario\u2019s starting assumptions. Figures are assumptions to explore, not forecasts.</p>';
		}
		$$('[data-eco-scenario]').forEach(function (b) { b.addEventListener('click', function () { load(b.getAttribute('data-eco-scenario')); say(S.presets[b.getAttribute('data-eco-scenario')].title + ' scenario loaded.'); }); });
		form.addEventListener('input', calc);
		form.addEventListener('submit', function (ev) { ev.preventDefault(); calc(); say('Results updated.'); });
		var rs = $('[data-eco-reset]', su); if (rs) { rs.addEventListener('click', function () { load(cur); say('Scenario reset.'); }); }
		load(cur);
	}
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* The GoodMinded preview notice comes from the slot guard (shared across demos, home page only, once per browser). */

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var btns = Array.prototype.slice.call(document.querySelectorAll('[data-nav-sub]'));
	if (!btns.length) { return; }
	function set(btn, open) { var list = document.getElementById(btn.getAttribute('aria-controls')); btn.setAttribute('aria-expanded', String(open)); if (list) { list.hidden = !open; } }
	btns.forEach(function (btn) {
		btn.addEventListener('click', function () { var open = btn.getAttribute('aria-expanded') !== 'true'; btns.forEach(function (b) { set(b, false); }); set(btn, open); });
		set(btn, false);
	});
	document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') { return; } btns.forEach(function (b) { if (b.getAttribute('aria-expanded') === 'true') { set(b, false); b.focus(); } }); });
	document.addEventListener('click', function (e) { btns.forEach(function (b) { if (!b.parentNode.contains(e.target)) { set(b, false); } }); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
	var KEY = 'eh-course';
	function get() { var v = null; try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} v = v || {}; v.done = v.done || {}; v.notes = v.notes || {}; return v; }
	function put(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }

	/* checkout dialog */
	var d = $('[data-buy-dialog]');
	if (d) {
		var s = {};
		function total() { return s.pwyc ? s.amount : s.monthly != null ? (s.plan === 'annual' ? s.annual : s.monthly) : s.price; }
		function per() { return s.pwyc || (s.monthly != null && s.plan === 'monthly') ? ' a month' : s.monthly != null ? ' a year' : ''; }
		function paint() {
			$('[data-bd-kind]', d).textContent = s.kind;
			$('[data-bd-title]', d).textContent = s.title;
			$('[data-bd-plans]', d).hidden = s.monthly == null || !!s.pwyc;
			$$('[data-bd-plan]', d).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-bd-plan') === s.plan)); });
			var pw = $('[data-bd-pwyc]', d); pw.hidden = !s.pwyc;
			$$('[data-bd-amt]', pw).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-bd-amt') === s.amount)); });
			$('[data-bd-line]', d).textContent = s.pwyc ? 'A Foundation-funded Member place. Choose what you can pay each month; $0 is fine.' :
				s.monthly != null ? 'Billed ' + (s.plan === 'annual' ? 'once a year, two months free' : 'monthly') + '. Cancel any time.' : 'One payment, lifetime access.';
			$('[data-bd-total]', d).textContent = money(total()) + per();
			$('[data-bd-summary]', d).textContent = s.title + ': ' + money(total()) + per() + '.';
			$('[data-bd-paywrap]', d).hidden = total() === 0;
			var c = $('[data-bd-complete]', d);
			c.textContent = total() === 0 ? 'Request my place' : 'Pay ' + money(total()) + per();
			c.setAttribute('data-demo-message', total() === 0 ? 'Memberships aren’t connected yet. Nothing was set up.' : 'Payments aren’t connected yet. Nothing was charged.');
		}
		function step(n) {
			$$('[data-bd-step]', d).forEach(function (el) { el.hidden = el.getAttribute('data-bd-step') !== String(n); });
			$$('[data-bd-dot]', d).forEach(function (el) { if (el.getAttribute('data-bd-dot') === String(n)) { el.setAttribute('aria-current', 'step'); } else { el.removeAttribute('aria-current'); } });
			var f = $('[data-bd-step="' + n + '"] input, [data-bd-step="' + n + '"] button, [data-bd-step="' + n + '"] a', d); if (f) { f.focus(); }
		}
		$$('[data-buy-open]').forEach(function (b) {
			b.addEventListener('click', function () {
				var m = b.getAttribute('data-buy-monthly'), pw = b.getAttribute('data-buy-pwyc');
				var bill = $('[data-billing][aria-pressed="true"]');
				s = { kind: b.getAttribute('data-buy-kind'), title: b.getAttribute('data-buy-title'), price: +(b.getAttribute('data-buy-price') || 0),
					monthly: m != null ? +m : null, annual: m != null ? +b.getAttribute('data-buy-annual') : null, plan: bill ? bill.getAttribute('data-billing') : 'monthly',
					pwyc: pw ? pw.split(',').map(Number) : null, amount: 0 };
				var box = $('[data-bd-pwyc]', d);
				box.innerHTML = s.pwyc ? s.pwyc.map(function (a) { return '<button class="freq__btn" type="button" data-bd-amt="' + a + '" aria-pressed="false">' + money(a) + ' a month</button>'; }).join('') : '';
				$$('[data-bd-amt]', box).forEach(function (x) { x.addEventListener('click', function () { s.amount = +x.getAttribute('data-bd-amt'); paint(); }); });
				if (s.pwyc) { s.amount = s.pwyc[0]; }
				paint(); step(1);
				if (d.showModal) { d.showModal(); } else { d.setAttribute('open', ''); }
			});
		});
		$$('[data-bd-plan]', d).forEach(function (b) { b.addEventListener('click', function () { s.plan = b.getAttribute('data-bd-plan'); paint(); }); });
		$$('[data-bd-next]', d).forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-bd-next')); }); });
		$('[data-bd-close]', d).addEventListener('click', function () { if (d.close) { d.close(); } else { d.removeAttribute('open'); } say('Closed. Nothing was charged.'); });
	}

	/* monthly / annual switch on the membership plans */
	var bills = $$('[data-billing]');
	bills.forEach(function (b) {
		b.addEventListener('click', function () {
			var a = b.getAttribute('data-billing') === 'annual';
			bills.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
			$$('[data-price-monthly]').forEach(function (x) { x.hidden = a; });
			$$('[data-price-annual]').forEach(function (x) { x.hidden = !a; });
			say(a ? 'Showing annual prices.' : 'Showing monthly prices.');
		});
	});

	/* course progress wherever it appears */
	function progress() {
		var v = get(), n = Object.keys(v.done).length;
		$$('[data-course-progress]').forEach(function (p) { $('[data-course-done]', p).textContent = n; $('[data-course-bar]', p).style.width = (n / 15 * 100).toFixed(1) + '%'; });
		$$('[data-lesson-row]').forEach(function (r) { if (v.done[r.getAttribute('data-lesson-row')]) { $('[data-lesson-state]', r).textContent = 'Completed'; r.classList.add('is-done'); var l = $('[data-lesson-link]', r); if (l) { l.textContent = 'Review the lesson'; } } });
		var c = $('[data-lesson-complete]');
		if (c) { var on = !!v.done[c.getAttribute('data-lesson-complete')]; c.setAttribute('aria-pressed', String(on)); c.textContent = on ? '✓ Lesson 1 complete' : 'Mark lesson 1 complete'; }
	}
	progress();

	/* lesson: quiz */
	var quiz = $('[data-crs-quiz]');
	if (quiz) {
		quiz.addEventListener('submit', function (ev) {
			ev.preventDefault();
			var right = 0, all = $$('[data-q]', quiz);
			all.forEach(function (q) {
				var pick = $('input:checked', q), ok = pick && +pick.value === +q.getAttribute('data-answer');
				if (ok) { right++; }
				q.classList.toggle('is-right', !!ok); q.classList.toggle('is-wrong', !!pick && !ok);
				$('[data-why]', q).hidden = !pick;
			});
			var unanswered = all.filter(function (q) { return !$('input:checked', q); }).length;
			var msg = unanswered ? 'Answer all three to check them (' + unanswered + ' to go).' : right + ' of 3 correct.' + (right < 3 ? ' The notes under each question explain the answer.' : ' Well done.');
			$('[data-quiz-score]', quiz).textContent = msg; say(msg);
		});
	}

	/* lesson: mark complete */
	var done = $('[data-lesson-complete]');
	if (done) {
		done.addEventListener('click', function () {
			var v = get(), id = done.getAttribute('data-lesson-complete');
			if (v.done[id]) { delete v.done[id]; } else { v.done[id] = new Date().toISOString().slice(0, 10); }
			put(v); progress();
			var msg = v.done[id] ? 'Lesson 1 is complete. Lesson 2 opens when you enroll; the Wound companion is free now.' : 'Lesson 1 marked as not complete.';
			$('[data-lesson-msg]').textContent = msg; say(msg);
		});
	}

	/* member area: calendar file for the next live class */
	var ics = $('[data-crs-ics]');
	if (ics) {
		ics.addEventListener('click', function () {
			var w = $('[data-crs-when]'), day = w.getAttribute('data-date').replace(/-/g, '');
			var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Empowered Heart//Member area//EN', 'BEGIN:VEVENT', 'UID:live-' + day + '@theempoweredheart.love',
				'DTSTART;TZID=' + w.getAttribute('data-tz') + ':' + day + 'T' + w.getAttribute('data-start').replace(':', '') + '00',
				'DTEND;TZID=' + w.getAttribute('data-tz') + ':' + day + 'T' + w.getAttribute('data-end').replace(':', '') + '00',
				'SUMMARY:Live class: Returning to the Heart', 'DESCRIPTION:The Empowered Heart member live class. The join link appears in the member area on the day.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
			var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'empowered-heart-live-class.ics';
			document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
			say('Calendar file downloaded.');
		});
	}
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var D = window.EH_EMAILS; if (!D) { return; }
	var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var say = function (t) { if (window.gmDemoSay) { window.gmDemoSay(t); } };
	var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
	var P = {}; D.programs.forEach(function (p) { P[p.id] = p; });
	var INT = {}; D.interests.forEach(function (i) { INT[i[0]] = i; });
	var MARK = '/wp-content/themes/theempoweredheart-theme/assets/images/eh-mark.png';
	function chip(engine) { return '<span class="em-engine em-engine--' + esc(engine) + '">' + esc(D.engines[engine]) + '</span>'; }

	/* email preview dialog (one per page, filled by whichever "Preview" opened it) */
	var dlg = null, cur = null;
	function ensureDialog() {
		if (dlg) { return dlg; }
		dlg = document.createElement('dialog'); dlg.id = 'em-preview'; dlg.className = 'em-dialog'; dlg.setAttribute('aria-labelledby', 'em-prev-title');
		dlg.innerHTML = '<div class="em-dialog__head"><div><p class="eyebrow" data-em-prev-meta></p><h2 id="em-prev-title" tabindex="-1"></h2></div><button class="em-dialog__close" type="button" data-em-close aria-label="Close the preview">×</button></div><div class="em-dialog__tabs" data-em-tabs></div><div data-em-mail></div>';
		document.body.appendChild(dlg);
		$('[data-em-close]', dlg).addEventListener('click', function () { dlg.close(); });
		dlg.addEventListener('click', function (ev) { if (ev.target === dlg) { dlg.close(); } });
		return dlg;
	}
	function showMail(p, i) {
		var m = p.emails[i];
		$$('[data-em-tab]', dlg).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-em-tab') === i)); });
		$('[data-em-mail]', dlg).innerHTML = '<div class="em-mail"><p class="em-mail__meta"><span><b>From:</b> The Empowered Heart</span><span><b>Subject:</b> ' + esc(m.subject) + '</span><span class="em-mail__pre">' + esc(m.pre) + '</span></p>' +
			'<div class="em-mail__body"><div class="em-mail__brand"><img src="' + MARK + '" alt="" width="40" height="37"><span>THE <em>EMPOWERED</em> HEART</span></div>' + m.body.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
			(m.cta ? '<p><span class="em-mail__btn">' + esc(m.cta) + '</span></p>' : '') + '<p class="em-mail__sign">With care,<br>The Empowered Heart</p>' +
			'<p class="em-mail__foot">You’re getting this because you signed up for ' + esc(p.t.toLowerCase()) + '. Manage your emails · Unsubscribe</p></div></div>';
	}
	function openPreview(id, opener) {
		var p = P[id]; if (!p || !p.emails.length) { return; }
		ensureDialog(); cur = opener;
		$('#em-prev-title', dlg).textContent = p.t;
		$('[data-em-prev-meta]', dlg).innerHTML = esc(p.aud) + ' · ' + esc(D.engines[p.engine]) + ' · ' + esc(p.timing);
		$('[data-em-tabs]', dlg).innerHTML = p.emails.length > 1 ? p.emails.map(function (m, i) { return '<button class="filter" type="button" data-em-tab="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(m.day) + '</button>'; }).join('') : '<p class="em-dialog__day">' + esc(p.emails[0].day) + '</p>';
		$$('[data-em-tab]', dlg).forEach(function (b) { b.addEventListener('click', function () { showMail(p, +b.getAttribute('data-em-tab')); }); });
		showMail(p, 0);
		if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
		$('#em-prev-title', dlg).focus();
	}
	function wirePreviews(root) {
		$$('[data-em-preview]', root).forEach(function (b) { b.setAttribute('aria-controls', 'em-preview'); b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', function () { openPreview(b.getAttribute('data-em-preview'), b); }); });
	}

	/* "Coming up" and email preferences on each role's home page (the page's own person, whoever is viewing).
	   People see their next dates and what to do; the emails are only the reminders, so no previews here. */
	var SPOTS = { '/book-clubs/host-workspace/': 'dana', '/facilitator-hub/portal/training/': 'ruth', '/facilitator-hub/portal/my-events/': 'grace', '/for-individuals/membership/member-area/': 'member' };
	var who = SPOTS[location.pathname.replace(/\/?$/, '/')], Y = who && D.yours[who];
	var main = $('main') || $('#main');
	if (Y && main) {
		var sw = function (on, label, sub) { return '<li><button class="em-switch" type="button" role="switch" aria-checked="' + on + '" data-em-switch><span class="em-switch__track" aria-hidden="true"></span><span><b>' + esc(label) + '</b>' + (sub ? esc(sub) : '') + '</span></button></li>'; };
		var sec = document.createElement('section'); sec.className = 'section em-yours'; sec.id = 'coming-up'; sec.setAttribute('aria-labelledby', 'em-yours-h');
		sec.innerHTML = '<div class="wrap"><div class="section-intro"><div><p class="eyebrow">Coming up</p><h2 id="em-yours-h">What’s next for you.</h2><p>For ' + esc(Y.who) + '.</p></div></div>' +
			'<div class="em-yours__grid"><div class="em-box em-box--next"><ol class="em-next">' + Y.next.map(function (n) { return '<li><span class="em-next__date">' + esc(n[0]) + '</span><span class="em-next__what"><b>' + esc(n[1]) + '</b><span>' + esc(n[2]) + '</span></span><a class="txtlink" href="' + esc(n[4]) + '">' + esc(n[3]) + '</a></li>'; }).join('') + '</ol></div>' +
			'<div class="em-box"><h3>Email preferences</h3><p class="em-box__sub">Reminders</p><ul class="em-lists">' + Y.reminders.map(function (r) { return sw(r[2], r[1], ''); }).join('') + '</ul>' +
			'<p class="em-box__sub">Newsletters</p><ul class="em-lists">' + Y.lists.map(function (l) { var i = INT[l[0]]; return sw(l[1], i[1], i[2]); }).join('') + '</ul>' +
			'<p class="small muted">Changes here only show on this page; email settings aren’t connected yet.</p></div></div></div>';
		var foot = $('.band-teal', main) || null;
		if (foot && foot.parentNode === main) { main.insertBefore(sec, foot); } else { main.appendChild(sec); }
		$$('[data-em-switch]', sec).forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); say((on ? 'Turned on' : 'Turned off') + ' on this page only. Email settings aren’t connected yet.'); }); });
	}

	/* Katie's dashboard: every program, filterable by audience */
	var adm = $('[data-em-admin]');
	if (adm) {
		var lists = D.programs.filter(function (p) { return p.engine === 'mailpoet'; }), timed = D.programs.filter(function (p) { return p.engine === 'custom'; });
		var people = function (a) { return a.reduce(function (n, p) { return n + p.people; }, 0).toLocaleString('en-US'); };
		var tile = function (n, t, s) { return '<div class="dash-stat"><b>' + n + '</b><span>' + t + '</span>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
		var row = function (p) { return '<tr data-em-aud="' + esc(p.aud) + '"><th scope="row">' + esc(p.t) + '</th><td>' + esc(p.aud) + '</td><td>' + chip(p.engine) + '</td><td>' + esc(p.trigger) + '</td><td>' + esc(p.timing) + '</td><td>' + (p.people ? p.people.toLocaleString('en-US') : '—') + '</td><td>' +
			(p.emails.length ? '<button class="txtlink" type="button" data-em-preview="' + esc(p.id) + '">Preview<span class="screen-reader-text"> ' + esc(p.t) + '</span></button>' : '<span class="dash-muted">Sent by ' + esc(D.engines[p.engine]) + '</span>') + '</td></tr>'; };
		adm.innerHTML = '<div class="dash-stats">' + tile(lists.length, 'MailPoet programs', people(lists) + ' people on lists') + tile(timed.length, 'timed programs on the site', people(timed) + ' people') + tile('3', 'timed emails going out tomorrow', 'host prep, a lesson, a reminder') + tile('48%', 'average open rate', 'last 30 days') + '</div>' +
			'<div class="filters" role="group" aria-label="Show programs for">' + ['All'].concat(D.audiences).map(function (a, i) { return '<button class="filter" type="button" data-em-filter="' + esc(a) + '" aria-pressed="' + (i === 0) + '">' + esc(a) + '</button>'; }).join('') + '</div>' +
			'<div class="table-wrap" tabindex="0" role="region" aria-label="Email programs"><table class="dash-tbl em-tbl"><thead><tr><th scope="col">Program</th><th scope="col">Audience</th><th scope="col">Sent by</th><th scope="col">Starts when</th><th scope="col">Timing</th><th scope="col">People</th><th scope="col"><span class="screen-reader-text">Preview</span></th></tr></thead><tbody>' + D.programs.map(row).join('') + '</tbody></table></div>' +
			'<p class="dash-muted">Editing a program isn’t connected yet; MailPoet programs are edited in MailPoet, timed programs follow each person’s own dates.</p>';
		$$('[data-em-filter]', adm).forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-em-filter'); $$('[data-em-filter]', adm).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $$('tr[data-em-aud]', adm).forEach(function (r) { r.hidden = a !== 'All' && r.getAttribute('data-em-aud') !== a; }); }); });
		wirePreviews(adm);
	}

	/* member area: when the next course lesson opens */
	var my = $('.crs-mycourse');
	if (my && D.drip) {
		var s0 = new Date(D.drip.start + 'T12:00:00'), now = new Date(D.drip.asOf + 'T12:00:00'), k = 0;
		while (k < D.drip.lessons.length && new Date(s0.getTime() + k * D.drip.every * 864e5) <= now) { k++; }
		if (k < D.drip.lessons.length) {
			var when = new Date(s0.getTime() + k * D.drip.every * 864e5).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
			var p = document.createElement('p'); p.className = 'crs-next-open'; p.innerHTML = '<b>Next:</b> Lesson ' + (k + 1) + ', ' + esc(D.drip.lessons[k]) + ', opens ' + esc(when) + '. We’ll email you that morning.';
			var box = $('h3', my); if (box) { box.parentNode.insertBefore(p, box.nextSibling); }
		}
	}

	/* reading plan: optional reminder emails */
	var rm = $('[data-plan-remind]');
	if (rm) {
		var out = $('[data-plan-remind-out]'), lead = $('[data-plan-lead]'), form = rm.closest('[data-plan-form]');
		var paint = function () {
			var st = $('[name="pstart"]', form).value, ev = +$('[name="pevery"]', form).value || 14, l = +lead.value || 1;
			if (!rm.checked) { out.hidden = true; return; }
			if (!st) { out.textContent = 'Choose a first meeting date to see when the reminders would arrive.'; out.hidden = false; return; }
			var d0 = new Date(st + 'T12:00:00'), f = function (i) { return new Date(d0.getTime() + (i * ev - l) * 864e5).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
			out.textContent = 'Reminders would arrive ' + f(0) + ', ' + f(1) + ', ' + f(2) + ' and so on, one before each of the fifteen meetings.'; out.hidden = false;
		};
		rm.addEventListener('change', function () { paint(); if (rm.checked) { say('Reminder emails aren’t connected yet. Nothing was set up.'); } });
		[lead, $('[name="pstart"]', form), $('[name="pevery"]', form)].forEach(function (x) { if (x) { x.addEventListener('change', paint); x.addEventListener('input', paint); } });
	}
})();
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* em:end */

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var box = document.querySelector('[data-eh-bookings]');
	if (!box) { return; }
	var out = box.querySelector('[data-eh-bookings-out]');
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
	function day(s) { var d = new Date(s + ':00'); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
	function time(s) { var d = new Date(s + ':00'); return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
	var src = box.getAttribute('data-src') || '/wp-json/eh/v1/katie-bookings';
	fetch(src, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (d) {
		var asOf = new Date(d.asOf + 'T00:00:00'), weekEnd = new Date(asOf.getTime() + 7 * 864e5);
		var A = d.appointments || [], E = d.events || [];
		var week = A.filter(function (a) { var t = new Date(a.start + ':00'); return t >= asOf && t < weekEnd; });
		var pending = A.filter(function (a) { return a.status === 'pending'; });
		var seats = E.reduce(function (n, e) { return n + e.booked; }, 0), wait = E.reduce(function (n, e) { return n + e.waiting; }, 0);
		var pn = document.querySelector('[data-eh-pending-n]'); if (pn) { pn.textContent = pending.length; }
		var tile = function (n, t, s) { return '<div class="dash-stat"><b>' + n + '</b><span>' + t + '</span>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
		var rows = A.slice(0, 10).map(function (a) {
			return '<tr><th scope="row">' + esc(day(a.start)) + '<span class="bk-time">' + esc(time(a.start)) + '</span></th><td>' + esc(a.service) + '</td><td>' + esc(a.who) + '</td><td><span class="bk-chip bk-chip--' + esc(a.status) + '">' + (a.status === 'pending' ? 'Needs approval' : 'Confirmed') + '</span></td><td>' + (a.price ? (a.paid === 'paid' ? money(a.price) + ' paid' : money(a.price) + ' due') : 'Free') + '</td>' +
				'<td>' + (a.status === 'pending' ? '<button class="txtlink" type="button" data-demo-inert data-demo-message="Approving bookings isn’t connected yet. Nothing was changed.">Approve</button>' : '<button class="txtlink" type="button" data-demo-inert data-demo-message="Video links aren’t connected yet.">Join call</button>') + '</td></tr>';
		}).join('');
		var evs = E.map(function (e) {
			var pct = e.capacity ? Math.min(100, Math.round(e.booked / e.capacity * 100)) : 0;
			return '<li class="bk-event"><div><b>' + esc(e.name) + '</b><span>' + esc(day(e.start)) + ' · ' + esc(e.where) + '</span></div>' +
				'<div class="bk-bar" role="img" aria-label="' + e.booked + ' of ' + e.capacity + ' places taken"><span style="width:' + pct + '%"></span></div>' +
				'<p>' + e.booked + ' of ' + e.capacity + ' places' + (e.waiting ? ' · ' + e.waiting + ' waiting' : '') + (e.price ? ' · ' + money(e.received) + ' received' : ' · free') + '</p></li>';
		}).join('');
		out.innerHTML = '<div class="dash-stats">' + tile(week.length, 'calls this week', 'Jan 11 to 17') + tile(pending.length, 'bookings to approve', 'new requests') + tile(seats, 'places taken at your gatherings', E.length + ' gatherings') + tile(wait, 'on a waitlist', 'spring retreat') + '</div>' +
			'<div class="bk-two"><div><h3 class="dash-h3">Your next calls</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Your next calls"><table class="dash-tbl"><thead><tr><th scope="col">When</th><th scope="col">Service</th><th scope="col">With</th><th scope="col">Status</th><th scope="col">Payment</th><th scope="col"><span class="screen-reader-text">Action</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
			'<div><h3 class="dash-h3">Your gatherings</h3><ul class="bk-events">' + evs + '</ul></div></div>';
		if (window.gmDemoBind) { window.gmDemoBind(out); }
	}).catch(function () {
		out.innerHTML = '<p class="dash-muted">Bookings couldn’t be loaded just now. They come from Amelia, the booking system.</p>';
	});
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 1.13.14 Contact: hint text for listing a group */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var form = document.getElementById('message-form'), h = document.querySelector('[data-topic-hint]');
	if (!form || !h) { return; }
	var sel = form.querySelector('select[name="topic"]');
	function sync() { var o = sel.options[sel.selectedIndex]; h.hidden = !(o && o.getAttribute('data-topic') === 'bookclub'); }
	sel.addEventListener('change', sync); setTimeout(sync, 0);
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.35 Contact: ?topic=volunteer|planned|partner preselects the topic and brings the form into view. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var form = document.getElementById('message-form');
	if (!form) { return; }
	var m = /[?&]topic=([a-z]+)/.exec(location.search);
	if (!m) { return; }
	var opt = form.querySelector('option[data-topic="' + m[1] + '"]');
	if (!opt) { return; }
	opt.selected = true;
	form.scrollIntoView({ block: 'start' });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var root = document.querySelector('[data-opx-pick]') && document.getElementById('explore');
	if (!root) { return; }
	var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var say = function (t) { if (window.gmDemoSay) { window.gmDemoSay(t); } };
	var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
	var KEY = 'eh-opx', st = { list: [], notes: '' };
	try { var raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && raw.list) { st = raw; } } catch (e) { }
	function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
	var picks = $$('[data-opx-pick]'), panels = $$('[data-opx-panel]'), rows = $$('[data-opx-row]');
	function choose(id, focus) {
		if (!$('[data-opx-panel="' + id + '"]')) { return; }
		picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-opx-pick') === id)); });
		panels.forEach(function (p) { p.hidden = p.getAttribute('data-opx-panel') !== id; });
		rows.forEach(function (r) { r.classList.toggle('is-cur', r.getAttribute('data-opx-row') === id); });
		try { history.replaceState(null, '', location.pathname + '?for=' + id + location.hash.replace(/^#?(for-.*)?$/, '')); } catch (e) { }
		if (focus) { var h = $('#opx-' + id + ' h3'); var top = document.getElementById('explore').querySelector('.opx-choose'); top.scrollIntoView({ block: 'start' }); if (h) { h.focus({ preventScroll: true }); } }
	}
	picks.forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-opx-pick')); }); });
	$$('[data-opx-go]').forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-opx-go'), true); say('Showing ' + b.textContent.trim().toLowerCase() + '.'); }); });
	var q = /[?&]for=([a-z]+)/.exec(location.search);
	choose(q ? q[1] : picks[0].getAttribute('data-opx-pick'));

	/* shortlist */
	var list = $('.opx-list'), empty = $('[data-opx-empty]'), notes = $('[data-opx-notes]');
	function info(id) {
		var it = $('[data-opx-item="' + id + '"]'); if (!it) { return null; }
		var aud = $('#opx-' + it.getAttribute('data-opx-aud') + ' h3').textContent;
		return { id: id, el: it, title: $('h4', it).textContent, aud: aud, tier: $('.opx-tier', it).textContent, funded: $('.opx-facts div:nth-child(2) dd p', it).textContent,
			tries: $$('.opx-try a', it).map(function (a) { return [a.textContent, a.href]; }) };
	}
	function paint() {
		st.list = st.list.filter(function (id) { return !!info(id); });
		list.innerHTML = st.list.map(function (id) {
			var x = info(id);
			return '<li><div><b>' + esc(x.title) + '</b><span>' + esc(x.aud) + ' · ' + esc(x.tier) + '</span><span>' + esc(x.funded) + '</span></div><div class="opx-list__acts">' + x.tries.map(function (t) { return '<a href="' + esc(t[1]) + '">' + esc(t[0]) + '</a>'; }).join('') +
				'<button class="txtlink" type="button" data-opx-remove="' + esc(id) + '">Remove<span class="screen-reader-text"> ' + esc(x.title) + '</span></button></div></li>';
		}).join('');
		empty.hidden = st.list.length > 0;
		$$('[data-opx-add]').forEach(function (b) { var on = st.list.indexOf(b.getAttribute('data-opx-add')) > -1; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'On your shortlist ✓' : 'Add to shortlist'; });
		$$('[data-opx-remove]', list).forEach(function (b) { b.addEventListener('click', function () { toggle(b.getAttribute('data-opx-remove')); }); });
	}
	function toggle(id) {
		var i = st.list.indexOf(id), x = info(id);
		if (i > -1) { st.list.splice(i, 1); say('Removed ' + x.title + ' from your shortlist.'); } else { st.list.push(id); say('Added ' + x.title + ' to your shortlist (' + st.list.length + ').'); }
		save(); paint();
	}
	$$('[data-opx-add]').forEach(function (b) { b.addEventListener('click', function () { toggle(b.getAttribute('data-opx-add')); }); });
	notes.value = st.notes || '';
	notes.addEventListener('input', function () { st.notes = notes.value; save(); });
	function text() {
		var out = ['THE EMPOWERED HEART — OPPORTUNITY SHORTLIST', ''];
		if (!st.list.length) { out.push('(Nothing on the shortlist yet.)'); }
		st.list.forEach(function (id, n) { var x = info(id); out.push((n + 1) + '. ' + x.title + ' (' + x.aud + ', ' + x.tier.toLowerCase() + ')', '   How it could be funded: ' + x.funded); x.tries.forEach(function (t) { out.push('   ' + t[0] + ': ' + t[1]); }); out.push(''); });
		if (st.notes) { out.push('NOTES', st.notes, ''); }
		out.push('Explore again: ' + location.origin + location.pathname);
		return out.join('\n');
	}
	$('[data-opx-copy]').addEventListener('click', function () {
		if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text()).then(function () { say('Shortlist copied to your clipboard.'); }, function () { say('Copying isn’t available here. Use Download instead.'); }); } else { say('Copying isn’t available here. Use Download instead.'); }
	});
	$('[data-opx-dl]').addEventListener('click', function () {
		try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text()], { type: 'text/plain' })); a.download = 'empowered-heart-opportunities.txt'; document.body.appendChild(a); a.click(); a.remove(); say('Shortlist downloaded.'); } catch (e) { say('Your browser could not create the file. Use Copy instead.'); }
	});
	$('[data-opx-print]').addEventListener('click', function () {
		var t = document.getElementById('opx-shortlist-doc'); say('Opening your print dialog.');
		document.body.classList.add('eco-printing'); t.classList.add('eco-print-target');
		setTimeout(function () { window.print(); document.body.classList.remove('eco-printing'); t.classList.remove('eco-print-target'); }, 300);
	});
	$('[data-opx-clear]').addEventListener('click', function () { st = { list: [], notes: '' }; notes.value = ''; save(); paint(); say('Shortlist cleared.'); });
	paint();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.39 arriving at a #section on another page: images above can still be loading, so settle on the target once the page has loaded (unless the visitor has scrolled) */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	if (!location.hash || location.hash.length < 2 || /^#(p|book)-/.test(location.hash)) { return; } /* #book-…: the booking code places the page (1.17.13) */
	var t; try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
	if (!t) { return; }
	var moved = false, quit = function () { moved = true; };
	['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, quit, { once: true, passive: true }); });
	function settle() { if (!moved && Math.abs(t.getBoundingClientRect().top) > 8) { window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset, behavior: 'instant' }); } }
	if (document.readyState === 'complete') { setTimeout(settle, 50); } else { window.addEventListener('load', function () { setTimeout(settle, 50); setTimeout(settle, 600); }); }
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var box = document.querySelector('[data-gfilter]');
	if (!box) { return; }
	var tbl = document.getElementById(box.getAttribute('data-gfilter')), sels = box.querySelectorAll('[data-gf]'), out = box.querySelector('[data-gf-count]');
	if (!tbl) { return; }
	var rows = tbl.querySelectorAll('tbody tr');
	function apply() {
		var n = 0;
		Array.prototype.forEach.call(rows, function (tr) {
			var show = Array.prototype.every.call(sels, function (s) { return !s.value || tr.getAttribute('data-' + s.getAttribute('data-gf')) === s.value; });
			tr.hidden = !show; if (show) { n++; }
		});
		if (out) { out.textContent = n + ' of ' + rows.length + ' groups'; }
	}
	Array.prototype.forEach.call(sels, function (s) { s.addEventListener('change', apply); });
	apply();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var root = document.querySelector('[data-cov-root]');
	if (!root) { return; }
	var sels = root.querySelectorAll('[data-cov-f]'), out = root.querySelector('[data-cov-out]'), RANK = { active: 3, developing: 2, interested: 1 };
	var items = Array.prototype.slice.call(root.querySelectorAll('[data-cov]'));
	function apply() {
		var f = {}, n = { active: 0, developing: 0, interested: 0 };
		Array.prototype.forEach.call(sels, function (s) { f[s.getAttribute('data-cov-f')] = s.value; });
		items.forEach(function (el) {
			var best = 0, lv = '';
			JSON.parse(el.getAttribute('data-cov') || '[]').forEach(function (x) {
				if ((f.type && x[0] !== f.type) || (f.lang && x[1] !== f.lang) || (f.region && x[2] !== f.region)) { return; }
				if (x[3] === 'interested') { n.interested += x[4]; } else { n[x[3]]++; }
				if (RANK[x[3]] > best) { best = RANK[x[3]]; lv = x[3]; }
			});
			el.setAttribute('data-level', lv || 'none');
			if (el.tagName === 'LI') { el.hidden = !lv; }
		});
		if (out) { out.textContent = 'Showing ' + n.active + ' active and ' + n.developing + ' developing groups, and ' + n.interested + ' interested hosts.'; }
	}
	Array.prototype.forEach.call(sels, function (s) { s.addEventListener('change', apply); });
	apply();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	Array.prototype.forEach.call(document.querySelectorAll('[data-csv]'), function (b) {
		b.addEventListener('click', function () {
			var t = document.getElementById(b.getAttribute('data-csv')); if (!t) { return; }
			var rows = Array.prototype.map.call(t.querySelectorAll('tr'), function (tr) {
				return Array.prototype.map.call(tr.querySelectorAll('th,td'), function (c) { return '"' + c.textContent.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"'; }).join(',');
			}).join('\r\n');
			try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv' })); a.download = b.getAttribute('data-csv-name') || 'table.csv'; document.body.appendChild(a); a.click(); a.remove(); if (window.gmDemoSay) { window.gmDemoSay('Downloaded to this device.'); } } catch (e) {}
		});
	});
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.46 Outdoors: map lightbox and "print just this section" */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var dlg = document.querySelector('[data-out-lightbox]');
	var MAPS = { learning: { src: 'outdoor-learning-map.webp', title: 'The Empowered Heart outdoor learning map' }, journey: { src: 'outdoor-journey-map.webp', title: 'The Empowered Heart journey map' } };
	Array.prototype.forEach.call(document.querySelectorAll('[data-out-map]'), function (b) {
		b.addEventListener('click', function () {
			var m = MAPS[b.getAttribute('data-out-map')], small = b.querySelector('img');
			if (!dlg || !m || !small || typeof dlg.showModal !== 'function') { return; }
			var img = dlg.querySelector('[data-out-lightbox-img]');
			img.src = small.getAttribute('src').replace(/[^\/]+$/, m.src); img.alt = small.alt;
			dlg.querySelector('[data-out-lightbox-title]').textContent = m.title;
			dlg.showModal(); dlg.querySelector('[data-out-lightbox-close]').focus();
		});
	});
	if (dlg) {
		dlg.querySelector('[data-out-lightbox-close]').addEventListener('click', function () { dlg.close(); });
		dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
	}
	Array.prototype.forEach.call(document.querySelectorAll('[data-print-section]'), function (b) {
		b.addEventListener('click', function () {
			var sec = document.getElementById(b.getAttribute('data-print-section')); if (!sec) { return; }
			document.body.classList.add('print-one'); sec.classList.add('print-target');
			if (window.gmDemoSay) { window.gmDemoSay('Opening your print dialog with just this section.'); }
			var done = function () { document.body.classList.remove('print-one'); sec.classList.remove('print-target'); window.removeEventListener('afterprint', done); };
			window.addEventListener('afterprint', done);
			window.print(); setTimeout(done, 1500);
		});
	});
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.47 Find a group: one finder for book clubs and outdoor groups. The full directory ([data-finder="full"])
   and the small search bars on Groups, Book Clubs and Outdoors ([data-finder="mini"]) share it.
   ZIP distances use the theme's ZIP table (assets/data/us-zips.txt); "Use my location" asks the browser.
   Nothing is sent anywhere: asking to join opens a message preview that says it isn't connected. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var G = window.EH_GROUPS || [], PCH = window.EH_PLAN_CH || [];
	var roots = Array.prototype.slice.call(document.querySelectorAll('[data-finder]'));
	if (!G.length) { return; }
	function $(s, r) { return (r || document).querySelector(s); }
	function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	var mark = $('.brand__mark'), msrc = mark ? mark.getAttribute('src') : '';
	var ASSETS = msrc.indexOf('/assets/icons/') !== -1 ? msrc.split('/assets/icons/')[0] + '/assets/' : msrc.replace(/icons\/.*$/, '');
	function img(p) { return ASSETS + String(p).replace('../', ''); }
	function LV() { return document.documentElement.classList.contains('eh-launchview'); } /* 1.11 Guided Circles are Q1: not in the launch view */
	function GL() { return LV() ? G.filter(function (g) { return g.type !== 'guided' && g.type !== 'outdoor'; /* 1.13.28 Outdoors is Q1 with Open Roads */ }) : G; }
	var VERIFIED = { capitol: 1, rose: 1, mountain: 1, evening: 1, northstar: 1, blueridge: 1, toronto: 1, cdmx: 1, berlin: 1, online: 1, flatirons: 1 };
	var FORMAT = { 'in-person': 'In person', online: 'Online', hybrid: 'Hybrid' }, TYPE = { 'book-club': 'Book club', outdoor: 'Outdoor group', guided: 'Guided Circle' };
	var LANGNAME = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', ar: 'العربية', hi: 'हिन्दी' };
	function langPills(codes) { return '<p class="lang-pills"><span class="screen-reader-text">Language: </span>' + codes.map(function (c) { return '<span class="lang-pill" lang="' + esc(c) + '">' + esc(LANGNAME[c] || c) + '</span>'; }).join('') + '</p>'; }
	function glangs(g) { return g.langs || [g.lang]; }
	/* ZIP table, decoded once */
	var zipP = null;
	function zips() {
		if (!zipP) {
			var url = ASSETS.replace(/\/$/, '') + '/data/us-zips.txt';
			zipP = fetch(url).then(function (r) { if (!r.ok) { throw new Error('zip'); } return r.text(); }).then(function (t) {
				var m = new Map(), z = 0, a = 0, o = 0;
				t.split(';').forEach(function (row) { var f = row.split(','); z += parseInt(f[0], 36); a += parseInt(f[1], 36); o += parseInt(f[2], 36); m.set(('0000' + z).slice(-5), [a / 100, o / 100]); });
				return m;
			});
			zipP.catch(function () { zipP = null; });
		}
		return zipP;
	}
	function miles(p, q) {
		var R = 3958.8, r = Math.PI / 180, dl = (q[0] - p[0]) * r, dn = (q[1] - p[1]) * r;
		var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
		return 2 * R * Math.asin(Math.sqrt(h));
	}
	function when(g) {
		if (!g.next) { return '<b>Meets:</b> ' + esc(g.dayText); }
		var d = new Date(g.next), remote = g.format === 'online', /* 1.13.45 hybrid shows the meeting's local time */ o = { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
		if (!remote && g.tz) { o.timeZone = g.tz; }
		var w = d.toLocaleString('en-US', o) + (remote ? ' your time' : ' local time');
		if (g.type === 'outdoor') { return '<b>Next outing:</b> ' + w; }
		if (g.type === 'guided') { var st = g.station ? PCH[g.station - 1] : null; return '<b>Next circle:</b> ' + w + (st ? '<br>Station ' + st[0] + ': ' + st[2] : '') + (g.starting ? ' · <em>a new circle</em>' : ' · <em>join at any station</em>'); }
		var ch = g.reading ? PCH[g.reading - 1] : null;
		return '<b>Next meeting:</b> ' + w + '<br>' + (ch ? 'Now reading Chapter ' + ch[0] + ': ' + ch[2] + (g.welcome ? ' · <em>new members welcome</em>' : ' · full for now') : 'Starts with Chapter 1 · <em>new members welcome</em>');
	}
	var findUrl = (function () { var a = $('[data-finder-all]') || $('a[href*="find-a-book-club"]'); return a ? a.getAttribute('href').split('?')[0].split('#')[0] : '/find-near-you/'; })();
	var CAL = (document.querySelector('[data-near]') ? location.pathname : findUrl) + '?show=events';
	function card(g, mini, opts) {
		var dist = g._d != null ? '<span class="club-dist">' + (g._d < 1 ? 'Under a mile' : Math.round(g._d) + ' mi') + ' away</span>' : '';
		var about = '<button class="btn minor" type="button" data-finder-open="' + esc(g.id) + '">View Group Details</button>';
		return '<article class="club club--' + esc(g.type) + (opts && opts.noType ? ' club--notype' : '') + '"><div class="club-image"><img src="' + esc(img(g.image)) + '" alt="" loading="lazy">' + (opts && opts.noType ? '' : '<span class="label">' + esc(TYPE[g.type]) + '</span>') + '<span class="label label--fmt">' + esc(FORMAT[g.format]) + '</span>' + (g.reading === 0 || g.starting ? '<span class="label label--new">Starting soon</span>' : '') + '</div>' +
			'<div class="club-body"><h3>' + esc(g.title) + '</h3>' + (g.type === 'guided' ? '<p class="club-verified club-verified--guide"><span aria-hidden="true">◈</span> Circle Guide: ' + esc(g.guide) + ' · qualified in Guided Circle Facilitation</p>' : VERIFIED[g.id] ? '<p class="club-verified"><span aria-hidden="true">✓</span> Host-confirmed listing</p>' : '<p class="club-verified club-verified--host">Listed by the host</p>') +
			langPills(glangs(g)) + '<p class="club-sched">' + when(g) + '</p><div class="club-meta--list"><span>◉ ' + esc(g.subtitle) + '</span><span>⌖ ' + esc(g.place) + ' ' + dist + '</span><span>▦ ' + esc(g.dayText) + '</span></div>' + (mini ? '' : '<p>' + esc(g.desc) + '</p>') +
			(g.event && CAL && !(opts && opts.noType) ? '<p class="club-cal"><a class="txtlink" href="' + esc(CAL) + '#ev-' + esc(g.event) + '">See this outing in events</a></p>' : '') +
			'<div class="club-acts">' + about + '</div></div></article>';
	}

	roots.forEach(function (root) {
		var full = root.getAttribute('data-finder') === 'full', form = $('[data-finder-form]', root), cards = $('[data-finder-cards]', root);
		var countEl = $('[data-finder-count]', root), note = $('[data-finder-note]', root), empty = $('[data-finder-empty]', root), allA = $('[data-finder-all]', root), head = $('[data-finder-heading]', root);
		var limit = +root.getAttribute('data-finder-limit') || 0, origin = null, originLabel = '', searched = false;
		function f(n) { var el = root.querySelector('[name="' + n + '"]'); return el ? (el.type === 'checkbox' ? el.checked : el.value) : null; }
		function set(n, v) { var el = root.querySelector('[name="' + n + '"]'); if (el && v != null) { if (el.type === 'checkbox') { el.checked = v === true || v === '1'; } else { el.value = v; } } }
		function render() {
			var type = f('type') || 'all', loc = (f('loc') || '').trim(), mi = +(f('miles') || 50), ov = f('online'), online = ov === null ? true : ov;
			var q = (f('q') || '').trim().toLowerCase(), fmt = f('format') || 'all', lang = f('lang') || 'all', day = f('day') || 'all', jn = f('joining') || 'all';
			var city = loc && !/^\d{5}$/.test(loc) ? loc.toLowerCase() : '';
			var base = GL().filter(function (g) {
				return (type === 'all' || g.type === type) && (fmt === 'all' || g.format === fmt) && (lang === 'all' || g.lang === lang) && (day === 'all' || g.day === day) &&
					(jn === 'all' || (jn === 'starting' && (g.reading === 0 || g.starting)) || (jn === 'welcome' && g.welcome)) &&
					(!q || (g.title + ' ' + g.subtitle + ' ' + g.desc + ' ' + g.place + ' ' + TYPE[g.type]).toLowerCase().indexOf(q) !== -1);
			});
			var near = [], far = [], remote = [];
			base.forEach(function (g) {
				g._d = null;
				var isOnline = g.format === 'online';
				if (origin && g.zip && window._ehZips) { var pt = window._ehZips.get(g.zip); if (pt) { g._d = miles(origin, pt); } }
				if (isOnline) { if (online || !(origin || city)) { remote.push(g); } return; }
				if (origin) { if (g._d != null && g._d <= mi) { near.push(g); } else if (g.format === 'hybrid' && online) { remote.push(g); } else if (g._d != null) { far.push(g); } return; }
				if (city) { if (g.place.toLowerCase().indexOf(city) !== -1) { near.push(g); } else if (g.format === 'hybrid' && online) { remote.push(g); } return; }
				near.push(g);
			});
			near.sort(function (a, b) { return (a._d == null ? 1e9 : a._d) - (b._d == null ? 1e9 : b._d); });
			far.sort(function (a, b) { return a._d - b._d; });
			var located = !!(origin || city), msg = '', main = near.slice(), rem = [], mainHead = '';
			var kind = type === 'outdoor' ? 'outdoor groups' : type === 'book-club' ? 'book clubs' : type === 'guided' ? 'Guided Circles' : 'groups';
			if (located && !near.length) {
				msg = 'No ' + kind + ' meet within ' + (origin ? mi + ' miles of ' + originLabel : 'reach of ' + loc) + ' yet.' + (far.length ? ' The nearest are below.' : '') + (remote.length && online ? ' Online groups are open to anyone.' : '');
				main = far.slice(0, 3); mainHead = far.length ? 'Nearest ' + kind : '';
			} else if (located) {
				msg = near.length + ' ' + (near.length === 1 ? 'group' : 'groups') + (origin ? ' within ' + mi + ' miles of ' + originLabel : ' in ' + loc) + '.';
			}
			if (located || full) { rem = online ? remote.slice() : []; }
			else if (type === 'all') {
				/* a mixed starting set: book clubs welcoming members, an outdoor group and an online group */
				var pick = function (fn, n) { return near.concat(remote).filter(fn).filter(function (g) { return main.indexOf(g) === -1; }).slice(0, n); };
				main = []; main = main.concat(pick(function (g) { return g.type === 'book-club' && g.format !== 'online' && g.welcome; }, 2)); main = main.concat(pick(function (g) { return g.type === 'outdoor'; }, 1)); main = main.concat(pick(function (g) { return g.format === 'online'; }, 1));
				rem = [];
			} else { main = near.concat(remote).sort(function (a, b) { return (b.welcome ? 1 : 0) - (a.welcome ? 1 : 0); }); }
			var total = main.length + rem.length, room = limit ? Math.max(0, limit - main.length) : rem.length;
			var mainShown = limit ? main.slice(0, limit) : main, remShown = rem.slice(0, room), shownN = mainShown.length + remShown.length;
			cards.innerHTML = (mainHead ? '<p class="finder-sub">' + esc(mainHead) + '</p>' : '') + mainShown.map(function (g) { return card(g, !full); }).join('') +
				(remShown.length ? '<p class="finder-sub">' + (located ? 'Online and hybrid, open from anywhere' : 'Online and hybrid groups') + '</p>' + remShown.map(function (g) { return card(g, !full); }).join('') : '');
			if (!full && !located && type === 'all') { total = GL().length; }
			if (note) { note.textContent = msg; note.hidden = !msg; }
			if (empty) { empty.hidden = shownN > 0; }
			if (countEl) { countEl.textContent = full ? total + ' of ' + GL().length + ' groups' : (total > shownN ? 'Showing ' + shownN + ' of ' + total : ''); }
			if (head) { head.textContent = (type === 'outdoor' ? 'Outdoor groups' : type === 'book-club' ? 'Book clubs' : 'All groups') + (located ? ' near ' + (origin ? originLabel : loc) : ''); }
			var params = new URLSearchParams();
			if (type !== 'all') { params.set('type', type); }
			if (loc) { params.set('loc', loc); } else if (origin && originLabel === 'you') { params.set('near', 'me'); }
			if (full && mi !== 50) { params.set('miles', mi); }
			if (allA) { allA.setAttribute('href', findUrl + (params.toString() ? '?' + params : '') + '#groups'); allA.textContent = total > shownN ? 'See all ' + total + ' ' + (type === 'outdoor' ? 'outdoor groups' : type === 'book-club' ? 'book clubs' : 'groups') : 'Open the full directory'; }
			if (full && searched && history.replaceState) { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); }
		}
		function resolve() {
			var loc = (f('loc') || '').trim();
			if (/^\d{5}$/.test(loc)) {
				return zips().then(function (t) { window._ehZips = t; var p = t.get(loc); if (!p) { origin = null; say('We couldn’t find ZIP code ' + loc + '. Try a nearby one, or Use my location.'); } else { origin = p; originLabel = loc; } render(); }, function () { origin = null; render(); });
			}
			origin = null; render(); return Promise.resolve();
		}
		if (form) {
			form.addEventListener('submit', function (e) { e.preventDefault(); searched = true; resolve().then(function () { var n = $$('.club', cards).length; say(n ? 'Showing ' + n + ' group' + (n === 1 ? '' : 's') + '.' : 'No groups match yet.'); }); });
			$$('select', form).forEach(function (el) { el.addEventListener('change', function () { searched = true; render(); }); });
			var li = $('[name="loc"]', form); if (li) { li.addEventListener('input', function () { if (!li.value.trim()) { origin = null; render(); } }); }
		}
		$$('.dir-filters input, .dir-filters select', root).forEach(function (el) { el.addEventListener(el.type === 'search' ? 'input' : 'change', function () { searched = true; render(); }); });
		$$('[data-finder-reset]', root).forEach(function (b) { b.addEventListener('click', function () { if (form) { form.reset(); } $$('.dir-filters input[type="search"]', root).forEach(function (x) { x.value = ''; }); $$('.dir-filters select', root).forEach(function (x) { x.value = 'all'; }); set('online', true); origin = null; searched = true; render(); say('Filters cleared.'); }); });
		var loc8 = $('[data-finder-locate]', root);
		if (loc8) { loc8.addEventListener('click', function () {
			if (!navigator.geolocation) { say('Your browser can’t share a location. Enter a ZIP code instead.'); return; }
			say('Asking your browser for your location…');
			navigator.geolocation.getCurrentPosition(function (pos) {
				zips().then(function (t) { window._ehZips = t; }, function () {}).then(function () { origin = [pos.coords.latitude, pos.coords.longitude]; originLabel = 'you'; set('loc', ''); searched = true; render(); say('Showing groups near you. Your location stays in this browser.'); });
			}, function () { say('Location isn’t available. Enter a ZIP code instead.'); }, { timeout: 8000, maximumAge: 600000 });
		}); }
		/* the full directory picks up ?type=, ?loc=, ?miles= and ?group= */
		if (full) {
			var P = new URLSearchParams(location.search);
			if (P.get('type')) { set('type', P.get('type')); }
			if (P.get('loc')) { set('loc', P.get('loc')); }
			if (P.get('miles')) { set('miles', P.get('miles')); }
		}
		zips().then(function (t) { window._ehZips = t; }, function () {}).then(resolve).then(function () {
			if (full) { var gid = new URLSearchParams(location.search).get('group'); if (gid) { openGroup(gid); } }
		});
		render();
	});

	/* 0.87 group details (J2-03..J2-06): facts the visitor needs before joining, and the host's own way to join.
	   Hosts manage sign-ups themselves; the site never sends messages for them or treats a click as a registration.
	   contact: register | contact | website | email | '' (none yet). Unknown details read "Ask the host". */
	var GINFO = {
		weekend: ['Helen', 'contact', 'Free', 'About a chapter every two weeks'],
		capitol: ['Dana', 'email', 'Free · tea provided by members', 'One chapter a fortnight', 'Read the chapter before each meeting if you can'],
		rose: ['Marisol', 'register', 'Free', 'One chapter at each meeting'],
		bay: ['Sam', 'contact', 'Free', 'Slow, sometimes one chapter over two meetings', 'None; come whether or not you have read'],
		evening: ['Corinne', 'register', 'Free', 'One chapter a week'],
		mountain: ['Jenna', 'website', 'Free · studio asks for a $5 donation', 'One chapter a week, with a short walk first'],
		santafe: ['Elena', '', '', ''],
		hybrid: ['Nora', 'register', 'Free', ''],
		northstar: ['Pat', 'email', 'Free', 'One chapter a week'],
		lakeside: ['Andre', 'contact', 'Free', ''],
		blueridge: ['Lou', 'contact', 'Free', ''],
		toronto: ['Priya', 'website', 'Free', 'One chapter a month'],
		london: ['Clare', 'register', 'Free', 'One chapter a month'],
		berlin: ['Jonas', 'website', 'Free', ''],
		madrid: ['Inés', 'email', 'Free', ''],
		cdmx: ['Lucía', 'register', 'Free', ''],
		online: ['Theo', 'register', 'Free', 'One chapter a week'],
		enlinea: ['Sofía', 'contact', 'Free', ''],
		flatirons: ['Jenna', 'register', 'Free · parking fee at some trailheads', '', '', 'About 3 miles · 2½ hours with stops', 'Rocky, steady climbs; moderate', 'Not suitable for wheelchairs or strollers', 'Water, layers, sturdy shoes', 'Called off for lightning or snow; the host posts by 7 a.m.'],
		discovery: ['Dana', 'email', 'Free', '', '', '2-mile loop · about 90 minutes', 'Mostly level paved and gravel paths', 'Mostly level; one short hill. Ask the host about mobility needs', 'Layers and water', 'Goes ahead in light rain; the host emails if it is called off'],
		harz: ['Jonas', 'website', 'Free', '', '', 'About 10 km · most of the day', 'Forest trails, some climbs; moderate', '', 'Lunch, water, walking boots'],
		hillcountry: ['Ramón', '', '', '', '', 'About 2 miles', 'Easy greenbelt trails'],
		'gc-portland': ['Grace Holloway', 'contact', 'Free · donations to the room welcome'],
		'gc-online': ['Mei Tanaka', 'register', 'Free'],
		'gc-austin': ['Marcus Bell', 'register', 'Free'],
		'gc-cdmx': ['Rafael Ortiz', 'email', 'Free']
	};
	var JOIN = {
		register: ['Register with the host', 'The host takes sign-ups on their own registration page.', 'The host’s registration page isn’t connected yet. Opening it doesn’t register you; the host confirms your place.'],
		contact: ['Contact the host', 'The host answers questions through their own contact form.', 'The host’s contact form isn’t connected yet. Nothing was sent.'],
		website: ['Visit the group’s website', 'The group keeps its own website with dates and sign-up details.', 'The group’s website isn’t connected yet.'],
		email: ['Email the host', 'The host has chosen to share an email address for questions.', 'Email links aren’t connected yet. Nothing was sent.']
	};
	var ASK = '<span class="muted">Ask the host</span>';
	function tzName(tz) { try { return new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'long' }).formatToParts(new Date()).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (x) { return tz || ''; } }
	/* 0.98 the group details panel opens in place on any page with group cards (Find Your Community, Book Clubs, Outdoors); one template, built on first use */
	var DLG_TPL = '<dialog class="dlg dlg--group" data-dir-dialog aria-labelledby="dlg-title"> <div class="dlg-body"> <button class="dlg-x" type="button" data-dlg-close aria-label="Close">&times;</button> <p class="eyebrow" data-dlg-kind>Group details</p> <h3 id="dlg-title" data-dlg-title>Group</h3> <p class="small muted" data-dlg-sub></p> <p data-dlg-desc style="margin-top:10px"></p> <div class="grp-join"> <h4>How to join</h4> <p class="small" data-dlg-joinnote></p> <div class="selected-actions" data-dlg-actions></div> <p class="small muted" data-dlg-extnote></p> </div> <dl class="grp-facts" data-dlg-facts></dl> <p class="grp-indep small">This group is organized independently. Its host manages sign-ups, membership and replies; The Empowered Heart provides free materials but doesn&rsquo;t run, screen or supervise groups. Hosts aren&rsquo;t necessarily trained facilitators. Sharing is always optional, and a group is a place to learn together, not therapy.</p> <p class="small" data-dlg-res></p> <p class="small" data-dlg-more hidden></p> <div class="selected-actions"><button class="btn minor" type="button" data-dlg-close>Close</button></div> </div> </dialog>';
	var dlg = null, active = null, FINDER = !!document.querySelector('[data-near], [data-finder="full"]');
	function closeDlg() { if (!dlg) { return; } if (dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); } }
	function ensureDlg() {
		if (dlg) { return dlg; }
		dlg = $('[data-dir-dialog]');
		if (!dlg) { var w = document.createElement('div'); w.innerHTML = DLG_TPL; dlg = w.firstElementChild; (document.querySelector('main') || document.body).appendChild(dlg); }
		$$('[data-dlg-close]', dlg).forEach(function (b) { b.addEventListener('click', closeDlg); });
		dlg.addEventListener('click', function (e) { if (e.target === dlg) { closeDlg(); } });
		dlg.addEventListener('close', function () { if (!FINDER && history.replaceState && /[?&]group=/.test(location.search)) { history.replaceState(null, '', location.pathname + location.hash); } });
		return dlg;
	}
	function openGroup(id) {
		active = G.filter(function (g) { return g.id === id; })[0];
		if (!active) { return; }
		ensureDlg();
		var g = active, i = GINFO[g.id] || [], out = g.type === 'outdoor', gc = g.type === 'guided', rows = [];
		function row(k, v) { rows.push('<dt>' + k + '</dt><dd>' + (v || ASK) + '</dd>'); }
		$('[data-dlg-kind]', dlg).textContent = TYPE[g.type];
		$('[data-dlg-title]', dlg).textContent = g.title;
		$('[data-dlg-sub]', dlg).textContent = g.subtitle;
		$('[data-dlg-desc]', dlg).textContent = g.desc;
		if (gc) { row('Circle Guide', '<a href="' + esc(FACF) + '#' + esc(g.guideId) + '">' + esc(g.guide) + '</a>'); row('Guide’s qualification', 'Guided Circle Facilitation · qualified<br><span class="small muted">Completed Foundational Facilitation, then the Guided Circle specialization</span>'); }
		else { row('Host', i[0] ? esc(i[0]) + ' · independent host' : ''); }
		row('Format', esc(FORMAT[g.format]));
		row('Where', esc(g.place));
		row('When', esc(g.dayText) + (g.next ? '<br>' + when(g).replace(/<br>.*$/, '').replace(/<b>[^<]*<\/b>\s*/, 'Next: ') : ''));
		row('Time zone', g.tz ? esc(tzName(g.tz)) + (g.format !== 'in-person' ? ' (times shown in yours)' : '') : '');
		row('Language', esc(glangs(g).map(function (l) { return LANGNAME[l] || l; }).join(', ')));
		row('New members', g.welcome === false ? 'Full for now; ask the host about a waiting list' : (g.reading === 0 || g.starting ? 'Welcome; the group is just starting' : 'Welcome'));
		row('Cost', esc(i[2] || ''));
		if (gc) {
			var st = g.station ? PCH[g.station - 1] : null;
			row('Each meeting', '60 minutes, the shared Guided Circle format: a short teaching, a guided reflection and a circle conversation');
			row('Next station', st ? 'Station ' + st[0] + ': ' + esc(st[2]) : 'Starting with the Heart');
			row('Joining midway', 'Yes; each meeting explains its station from the beginning');
			row('What to expect', 'Sharing is voluntary and exercises are optional. A circle is for learning together; it isn’t therapy');
		} else if (!out) {
			var ch = g.reading ? PCH[g.reading - 1] : null;
			row('Reading now', ch ? 'Chapter ' + ch[0] + ': ' + esc(ch[2]) : 'Starting with Chapter 1');
			row('Pace', esc(i[3] || ''));
			row('Joining midway', g.welcome === false ? '' : (g.reading ? 'Yes; the <a href="' + esc(PART) + 'catch-up/">catch-up guide</a> helps' : 'Not needed; it starts at the beginning'));
			row('Before you come', esc(i[4] || ''));
			row('Book', '<em>Journey of The Empowered Heart</em> (any edition; ask the host if it matters)');
		} else {
			row('Distance and time', esc(i[5] || ''));
			row('Terrain', esc(i[6] || ''));
			row('Accessibility', esc(i[7] || ''));
			row('What to bring', esc(i[8] || ''));
			row('Weather', esc(i[9] || ''));
		}
		$('[data-dlg-facts]', dlg).innerHTML = rows.join('');
		var j = JOIN[i[1]], acts = $('[data-dlg-actions]', dlg);
		if (j) {
			$('[data-dlg-joinnote]', dlg).textContent = j[1];
			acts.innerHTML = '<a class="btn" href="#" data-demo-inert data-demo-message="' + esc(j[2]) + '">' + esc(j[0]) + ' <span aria-hidden="true">↗</span><span class="screen-reader-text">' + (i[1] === 'email' ? ' (opens your email app)' : ' (opens the host’s own page)') + '</span></a>';
			$('[data-dlg-extnote]', dlg).textContent = (i[1] === 'email' ? 'Opens your own email app, addressed to the host. ' : 'Opens a page run by the host, outside this site. ') + 'Following it doesn’t sign you up; the host confirms membership and answers questions.';
		} else {
			$('[data-dlg-joinnote]', dlg).textContent = 'This host hasn’t added a way to get in touch yet. Check back soon, or look for another group nearby.';
			acts.innerHTML = '<a class="btn minor" href="' + esc(findUrl) + '?show=groups&type=' + esc(g.type) + '#groups" data-dlg-close>See other groups</a>';
			$('[data-dlg-extnote]', dlg).textContent = '';
		}
		$('[data-dlg-res]', dlg).innerHTML = gc ? 'About the format: <a href="' + esc(GCP) + '">What a Guided Circle is</a>' : out ? 'Getting ready: <a href="' + esc(OUTP) + '#before-you-head-out">Outdoor preparation and resources</a>' : 'Getting ready: <a href="' + esc(PART) + '">Book club participant resources</a> (free, no account)';
		var more = $('[data-dlg-more]', dlg); if (more) { more.hidden = FINDER; more.innerHTML = FINDER ? '' : '<a href="' + esc(findUrl) + '?show=groups&type=' + esc(g.type) + '">See more groups near you</a>'; }
		if (!FINDER && history.replaceState) { history.replaceState(null, '', location.pathname + '?group=' + encodeURIComponent(g.id) + location.hash); }
		if (dlg.showModal) { if (!dlg.open) { dlg.showModal(); } } else { dlg.setAttribute('open', ''); }
		var h = $('[data-dlg-title]', dlg); h.setAttribute('tabindex', '-1'); h.focus(); dlg.scrollTop = 0; var bd = $('.dlg-body', dlg); if (bd) { bd.scrollTop = 0; }
	}
	var PART = (function () { var a = $('a[href*="/participants/"], a[href*="participants.html"]'); return a ? a.getAttribute('href').split('#')[0].replace(/[^/]*\.html$/, '').replace(/\/?$/, '/') : '/book-clubs/participants/'; })();
	var OUTP = '/outdoors/', GCP = '/groups/guided-circles/', FACF = '/facilitators/find/';
	/* 1.11 group lists placed on a page: <div data-eh-group-list="guided"> */
	function lists() { $$('[data-eh-group-list]').forEach(function (el) { var t = el.getAttribute('data-eh-group-list'); el.innerHTML = GL().filter(function (g) { return g.type === t; }).map(function (g) { return card(g, false); }).join(''); }); }
	lists(); document.addEventListener('eh-view', lists);
	document.addEventListener('click', function (e) {
		var o = e.target.closest && e.target.closest('[data-finder-open],[data-finder-join]');
		if (!o) { return; }
		openGroup(o.getAttribute('data-finder-open') || o.getAttribute('data-finder-join'));
	});
	if (!FINDER) { var gq = new URLSearchParams(location.search).get('group'); if (gq) { setTimeout(function () { openGroup(gq); }, 300); } }
	window.EH_FIND = { zips: zips, miles: miles, card: card, openGroup: openGroup, esc: esc, langPills: langPills, glangs: glangs, LANGNAME: LANGNAME };
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.48 Find Your Community: one search for groups, events and facilitators.
   Groups come from the shared group list, events and facilitators from the directory data on the page.
   Tabs: All (a few of each, with "See all") or one kind with its own filters. Nothing is sent anywhere. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var root = document.querySelector('[data-near]'), F = window.EH_FIND, G = window.EH_GROUPS || [];
	var dataEl = document.getElementById('eh-near-data');
	if (!root || !F || !dataEl) { return; }
	var D = JSON.parse(dataEl.textContent), esc = F.esc, form = document.querySelector('[data-near-form]');
	function $(s, r) { return (r || document).querySelector(s); }
	function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	var TYPES = {}; D.types.forEach(function (t) { TYPES[t[0]] = t[1]; });
	var LANGS = {}; D.langs.forEach(function (t) { LANGS[t[0]] = t[1]; });
	var BGS = {}; D.bgs.forEach(function (t) { BGS[t[0]] = t[1]; });
	var CTRY = {}; D.countries.forEach(function (t) { CTRY[t[0]] = t[1]; });
	var tab = 'all', origin = null, originLabel = '', table = null, ALL = { groups: 2, events: 4, people: 2 }, evLimit = 12, grpAll = false, view = 'list', shownMonth = '', keepHash = '';
	function v(n) { var el = (form && form.querySelector('[name="' + n + '"]')) || root.querySelector('[name="' + n + '"]'); return el ? (el.type === 'checkbox' ? el.checked : el.value) : null; }
	function setv(n, x) { var el = (form && form.querySelector('[name="' + n + '"]')) || root.querySelector('[name="' + n + '"]'); if (el && x != null) { if (el.type === 'checkbox') { el.checked = !!x; } else { el.value = x; } } }
	function place(x) { return x.country === 'US' || !x.country ? x.town + (x.region ? ', ' + x.region : '') : x.town + ', ' + (CTRY[x.country] || x.country); }
	function dist(x) { if (!origin || !table || !x.zip) { return null; } var p = table.get(x.zip); return p ? F.miles(origin, p) : null; }
	function dTag(d) { return d == null ? '' : ' <span class="club-dist">' + (d < 1 ? 'Under a mile' : Math.round(d) + ' mi') + ' away</span>'; }
	function clock(t) { var h = +t.slice(0, 2), m = t.slice(3); return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? ' am' : ' pm'); }
	function day(s) { var d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
	/* a place filter shared by every kind: within the distance, in the named city, or online */
	function locMatch(x, isOnline) {
		var loc = (v('loc') || '').trim(), city = loc && !/^\d{5}$/.test(loc) ? loc.toLowerCase() : '', mi = +(v('miles') || 50), online = v('online');
		if (isOnline) { return online ? { ok: true, remote: true } : { ok: !(origin || city), remote: true }; }
		if (origin) { var d = dist(x); return { ok: d != null && d <= mi, d: d }; }
		if (city) { return { ok: (x.town + ' ' + (x.place || '') + ' ' + (CTRY[x.country] || '')).toLowerCase().indexOf(city) !== -1 }; }
		return { ok: true };
	}
	function qm(text) { var q = (v('q') || '').trim().toLowerCase(); return !q || text.toLowerCase().indexOf(q) !== -1; }
	function groups() {
		var t = v('gtype'), dy = v('gday'), jn = v('gjoin'), fm = v('gfmt') || 'all', lg = v('lang'), out = [];
		G.forEach(function (g) {
			if ((g.type === 'guided' || g.type === 'outdoor') && document.documentElement.classList.contains('eh-launchview')) { return; } /* 1.13.28 */
			g._lok = lg === 'all' || F.glangs(g).indexOf(lg) !== -1;
			if ((t !== 'all' && g.type !== t) || (dy !== 'all' && g.day !== dy) || (jn === 'starting' && !(g.reading === 0 || g.starting)) || (jn === 'welcome' && !g.welcome) || (fm === 'online' && g.format === 'in-person') || (fm === 'in-person' && g.format === 'online')) { return; }
			if (!qm(g.title + ' ' + g.subtitle + ' ' + g.desc + ' ' + g.place)) { return; }
			var m = locMatch({ zip: g.zip, town: g.place, country: g.country }, g.format === 'online');
			if (!m.ok && g.format === 'hybrid' && v('online')) { m = { ok: true, remote: true }; }
			if (!m.ok) { return; }
			g._d = m.remote ? null : (m.d != null ? m.d : null); g._remote = !!m.remote; out.push(g);
		});
		return out.sort(function (a, b) { return (b._lok - a._lok) || (a._remote - b._remote) || ((a._d == null ? 1e9 : a._d) - (b._d == null ? 1e9 : b._d)); });
	}
	function events() {
		var t = v('etype'), mo = v('emonth'), lg = v('lang'), og = v('eorg') || 'all', out = [];
		D.events.forEach(function (e) {
			if ((e.endDate || e.date) < D.asOf) { return; }
			if (document.documentElement.classList.contains('eh-launchview') && (e.org !== 'host' || e.type === 'outdoor')) { return; } /* 1.5 launch: only group hosts' events; Foundation, facilitator and partner events are planned for early 2027 */
			if ((t !== 'all' && e.type !== t && !(t === 'community' && e.type === 'intro')) || (mo !== 'all' && e.date.slice(0, 7) !== mo) || (og !== 'all' && e.org !== og)) { return; }
			e._lok = lg === 'all' || (e.langs || ['en']).indexOf(lg) !== -1;
			if (!qm(e.title + ' ' + e.desc + ' ' + e.town + ' ' + e.leader + ' ' + (TYPES[e.type] || ''))) { return; }
			var m = locMatch(e, e.format === 'online'); if (!m.ok) { return; }
			e._d = m.d != null ? m.d : null; e._remote = !!m.remote; out.push(e);
		});
		return out.sort(function (a, b) { return b._lok - a._lok; });
	}
	function people() {
		var bg = v('pbg'), lg = v('lang'), out = [];
		D.people.forEach(function (p) {
			p._lok = lg === 'all' || p.langs.indexOf(lg) !== -1;
			if (bg !== 'all' && p.tags.indexOf(bg) === -1) { return; }
			if (!qm(p.name + ' ' + p.town + ' ' + p.bio)) { return; }
			var inPerson = p.formats.indexOf('in-person') !== -1, m = inPerson ? locMatch(p, false) : { ok: false };
			if (!m.ok && p.formats.indexOf('online') !== -1 && v('online')) { m = { ok: true, remote: true }; }
			if (!m.ok) { return; }
			p._d = m.remote ? null : (m.d != null ? m.d : null); p._remote = !!m.remote; out.push(p);
		});
		return out.sort(function (a, b) { return (b._lok - a._lok) || (a._remote - b._remote) || ((a._d == null ? 1e9 : a._d) - (b._d == null ? 1e9 : b._d)); });
	}
	/* in-person events show the place's own time; online events show the visitor's time */
	function whenText(e) {
		if (e.endDate) { return day(e.date) + ' – ' + day(e.endDate); }
		if (e.format === 'online' && e.startUtc) {
			var a = new Date(e.startUtc), b = new Date(e.endUtc || e.startUtc), o = { hour: 'numeric', minute: '2-digit' };
			return a.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + a.toLocaleTimeString('en-US', o).replace(':00', '').toLowerCase() + '–' + b.toLocaleTimeString('en-US', o).replace(':00', '').toLowerCase() + ' your time';
		}
		if (!e.time && e.timeText) { return day(e.date) + ' · ' + e.timeText; }
		return day(e.date) + ' · ' + clock(e.time) + '–' + clock(e.end) + (e.tzl ? ' ' + e.tzl : '');
	}
	function evHtml(e) {
		var d = new Date(e.date + 'T12:00:00'), when = whenText(e) + (e.series ? ' · ' + e.series : '');
		var where = e.format === 'online' ? 'Online' : place(e);
		return '<li class="near-ev" id="ev-' + esc(e.id) + '" tabindex="-1"><div class="near-ev__date" aria-hidden="true"><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span></div><div class="near-ev__body">' +
			'<p class="gmd-eyebrow">' + esc(TYPES[e.type] || e.type) + ' · ' + esc(where) + dTag(e._d) + '</p><h3>' + esc(e.title) + '</h3>' + F.langPills(e.langs || ['en']) + '<p class="near-ev__when">' + esc(when) + '</p><p>' + esc(e.desc) + '</p>' +
			'<p class="near-ev__meta">' + (e.href ? (e.org === 'host' ? 'Hosted by ' : 'Led by ') + '<a href="' + esc(e.href) + '">' + esc(e.leader) + '</a>' : 'Led by ' + esc(e.leader)) + (e.price ? ' · <b>' + esc(e.price) + '</b>' : '') + (e.avail ? ' · ' + esc(e.avail) : '') + '</p>' +
			'<div class="club-acts">' + (e.register ? '<a class="btn minor" href="' + esc(e.register) + '">' + (e.avail === 'Waitlist' ? 'Join the waitlist' : 'Register') + '</a>' : e.type === 'partner' ? '<button class="btn minor" type="button" data-demo-inert data-demo-message="Registration with partners isn\'t connected yet. Nothing was sent.">Register with the partner</button>' : '<button class="btn minor" type="button" data-demo-inert data-demo-message="Saving a spot isn\'t connected yet. Nothing was reserved.">Save a spot</button>') + '<button class="txtlink" type="button" data-near-ics="' + esc(e.id) + '">Add to calendar</button></div></div></li>';
	}
	function pHtml(p) {
		var ini = p.name.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('');
		var tags = p.formats.map(function (f) { return f === 'online' ? 'Online' : 'In person'; }).concat(p.langs.map(function (l) { return LANGS[l] || l; }), p.tags.map(function (t) { return BGS[t] || t; }));
		return '<article class="near-person"><div class="near-person__head"><span class="gmd-avatar" aria-hidden="true">' + esc(ini) + '</span><div><h3>' + esc(p.name) + '</h3><p class="small">' + esc(place(p)) + dTag(p._d) + (p._remote ? ' · online' : '') + '</p></div></div>' +
			'<p class="near-person__tags">' + tags.map(function (t) { return '<span class="gmd-tag">' + esc(t) + '</span>'; }).join('') + '</p><p class="small">' + esc(p.bio) + '</p>' +
			'<div class="club-acts"><a class="txtlink" href="' + esc(p.href) + '">Profile and events</a><button class="btn minor" type="button" data-demo-inert data-demo-message="Messages to facilitators aren\'t connected yet. Nothing was sent.">Contact</button></div></article>';
	}
	document.addEventListener('eh-view', function () { try { render(); } catch (x) {} });
	function render() {
		var R = { groups: groups(), events: events(), people: people() }, any = false, loc = (v('loc') || '').trim();
		root.setAttribute('data-tab', tab);
		$$('[data-near-tab]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-near-tab') === tab)); });
		$$('[data-near-for]', root).forEach(function (el) { el.hidden = !(tab === 'all' ? false : el.getAttribute('data-near-for') === tab); });
		['groups', 'events', 'people'].forEach(function (k) {
			var list = R[k], sec = $('[data-near-sec="' + k + '"]', root), box = $('[data-near-list="' + k + '"]', root), more = $('[data-near-more="' + k + '"]', root);
			var inLang = list.filter(function (x) { return x._lok; }).length;
			$('[data-near-n="' + k + '"]', root).textContent = '(' + (v('lang') === 'all' ? list.length : inLang) + ')';
			if (list.length) { any = true; }
			var show = tab === 'all' || tab === k; sec.hidden = !show; if (!show) { return; }
			var browse = k === 'groups' && !grpAll && !origin && !loc && !(v('q') || '').trim() && (v('gfmt') || 'all') === 'all'; /* 0.71: six to start when nobody has searched */
			var shown = tab === 'all' ? list.slice(0, ALL[k]) : (k === 'events' && view === 'list' ? list.slice(0, evLimit) : browse ? list.slice(0, 6) : list), lg = v('lang'), divided = false;
			box.innerHTML = shown.map(function (x) {
				var pre = '';
				if (lg !== 'all' && !x._lok && !divided) { divided = true; pre = /^(UL|OL)$/.test(box.tagName) ? '<li class="finder-sub near-other">In other languages</li>' : '<p class="finder-sub near-other">In other languages</p>'; }
				return pre + (k === 'groups' ? F.card(x, false) : k === 'events' ? evHtml(x) : pHtml(x));
			}).join('') || (/^(UL|OL)$/.test(box.tagName) ? '<li class="muted small near-none">None ' + (origin || loc ? 'nearby' : 'yet') + '.</li>' : '<p class="muted small">None ' + (origin || loc ? 'nearby' : 'yet') + '.</p>');
			$('[data-near-count="' + k + '"]', root).textContent = lg === 'all' ? list.length + ' ' + (list.length === 1 ? 'result' : 'results') : inLang + ' in ' + (F.LANGNAME[lg] || lg) + (list.length > inLang ? ', ' + (list.length - inLang) + ' in other languages' : '');
			more.hidden = !(list.length > shown.length); more.textContent = tab === 'all' ? 'See all ' + list.length + ' ' + (k === 'people' ? 'facilitators' : k) : k === 'groups' ? 'View all ' + list.length + ' groups' : 'Load more (' + (list.length - shown.length) + ' more)';
			var qa = $('[data-near-quick]', root); if (qa && k === 'groups') { qa.hidden = !(tab === 'groups' && browse); }
		});
		$('[data-near-empty]', root).hidden = any;
		var note = $('[data-near-note]', root), where = origin ? 'within ' + v('miles') + ' miles of ' + originLabel : loc ? 'in ' + loc : '';
		note.hidden = !where; function nn(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
		/* 1.2: say plainly what is near and what meets online; say when a place isn't recognised */
		function cnt(list, rem) { return list.filter(function (x) { return !!x._remote === rem; }).length; }
		var nG = cnt(R.groups, false), nE = cnt(R.events, false), nP = cnt(R.people, false), oN = cnt(R.groups, true) + cnt(R.events, true) + cnt(R.people, true);
		var zipOnly = /^\d{5}$/.test(loc), unknown = !origin && loc && !zipOnly && !(nG + nE + nP);
		if (!where) { note.textContent = ''; }
		else if (zipOnly && !origin) { note.textContent = 'We couldn\u2019t find ZIP code ' + loc + '. Try a nearby one, or use your location.'; }
		else if (unknown) { note.innerHTML = 'We don\u2019t recognise \u201c' + esc(loc) + '\u201d yet. Try a ZIP code, or use your location.' + (oN ? ' Meanwhile, here is what meets online.' : ''); } /* 1.13.24 ZIP only (Alex) */
		else if (!(nG + nE + nP)) { note.innerHTML = 'Nothing meets in person ' + esc(origin ? 'within ' + v('miles') + ' miles of ' + originLabel : 'near ' + loc) + ' yet. ' + (oN ? 'These meet online. You could also ' : 'You could ') + '<a href="host-a-book-club.html">start a group</a>, or <a href="contact.html?topic=bookclub">tell us about one</a>.'; }
		else { var LVn = document.documentElement.classList.contains('eh-launchview'); note.textContent = 'In person ' + where + ': ' + (LVn ? nn(nG, 'group', 'groups') + ' and ' + nn(nE, 'event', 'events') : nn(nG, 'group', 'groups') + ', ' + nn(nE, 'event', 'events') + ' and ' + nn(nP, 'facilitator', 'facilitators')) + (oN ? '. Plus ' + oN + ' online.' : '.'); }
		var vb = $('[data-near-viewbar]', root); if (vb) { vb.hidden = tab !== 'events'; }
		if (tab !== 'events') { view = 'list'; }
		$$('[data-near-view]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-near-view') === view)); });
		var grid = $('[data-near-grid]', root), evl = $('[data-near-list="events"]', root);
		if (grid) { grid.hidden = view !== 'month'; evl.hidden = view === 'month'; if (view === 'month') { drawMonth(R.events); } }
		var P = new URLSearchParams(); if (tab !== 'all') { P.set('show', tab); } if ((v('gfmt') || 'all') !== 'all') { P.set('format', v('gfmt')); } if (view === 'month') { P.set('view', 'month'); } if ((v('eorg') || 'all') !== 'all') { P.set('org', v('eorg')); } if (v('emonth') !== 'all') { P.set('month', v('emonth')); } if (loc) { P.set('loc', loc); } if (v('gtype') !== 'all') { P.set('type', v('gtype')); } if (v('etype') !== 'all') { P.set('event', v('etype')); }
		var rvView = (location.search.match(/[?&]view=(launch|full)\b/) || [])[1]; if (rvView && !P.get('view')) { P.set('view', rvView); } /* 1.2: keep the review view switch */
		if (history.replaceState) { history.replaceState(null, '', location.pathname + (P.toString() ? '?' + P : '') + (keepHash || '') /* 0.91: no #groups added, so arriving visitors start at the search bar */); }
		if (/^#ev-/.test(keepHash)) { var kt = document.getElementById(keepHash.slice(1)); if (kt) { kt.classList.add('is-target'); } } /* keep the opened event marked when the list redraws */
	}
	/* 0.51 month view of the events that match the filters; a day's events open in the list */
	function mLabel(m) { return new Date(m + '-01T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); }
	function evMonths(list) { var ms = []; list.forEach(function (e) { var m = e.date.slice(0, 7); if (ms.indexOf(m) === -1) { ms.push(m); } }); return ms.sort(); }
	function drawMonth(list) {
		var grid = $('[data-near-grid]', root), months = evMonths(list);
		if (!months.length) { grid.innerHTML = '<p class="muted small">No events match these choices.</p>'; return; }
		if (months.indexOf(shownMonth) === -1) { shownMonth = v('emonth') !== 'all' && months.indexOf(v('emonth')) !== -1 ? v('emonth') : months[0]; }
		var i = months.indexOf(shownMonth), y = +shownMonth.slice(0, 4), mo = +shownMonth.slice(5) - 1, days = new Date(y, mo + 1, 0).getDate(), lead = new Date(y, mo, 1).getDay();
		var by = {}; list.forEach(function (e) { if (e.date.slice(0, 7) === shownMonth) { var n = +e.date.slice(8); (by[n] = by[n] || []).push(e); } });
		var h = '<div class="near-grid__bar"><button class="btn minor" type="button" data-near-month="-1" aria-controls="near-ev-box"' + (i <= 0 ? ' disabled' : '') + '>Previous month</button><h3 class="near-grid__h">' + esc(mLabel(shownMonth)) + '</h3><button class="btn minor" type="button" data-near-month="1" aria-controls="near-ev-box"' + (i >= months.length - 1 ? ' disabled' : '') + '>Next month</button></div><ol class="near-cal">';
		['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (w) { h += '<li class="near-cal__wk" aria-hidden="true">' + w + '</li>'; });
		for (var k = 0; k < lead; k++) { h += '<li class="near-cal__d is-pad" aria-hidden="true"></li>'; }
		for (var dd = 1; dd <= days; dd++) {
			var evs = by[dd] || [];
			h += '<li class="near-cal__d' + (evs.length ? ' has-ev' : ' is-empty') + '"><span class="near-cal__n"><span class="near-cal__wd">' + esc(new Date(y, mo, dd).toLocaleDateString('en-US', { weekday: 'short' }) + ', ' + new Date(y, mo, dd).toLocaleDateString('en-US', { month: 'short' })) + ' </span>' + dd + '</span>' +
				evs.map(function (e) { return '<button class="near-cal__ev near-cal__ev--' + esc(e.type) + '" type="button" data-near-goto="' + esc(e.id) + '" aria-controls="near-ev-box">' + esc(e.title) + '</button>'; }).join('') + '</li>';
		}
		grid.innerHTML = h + '</ol>';
	}
	root.addEventListener('click', function (ev) {
		var t = ev.target.closest('[data-near-view],[data-near-month],[data-near-goto],[data-near-ics]');
		if (!t) { return; }
		if (t.hasAttribute('data-near-view')) { view = t.getAttribute('data-near-view'); keepHash = ''; render(); return; }
		if (t.hasAttribute('data-near-month')) {
			var ms = evMonths(events()), dir = t.getAttribute('data-near-month');
			shownMonth = ms[Math.max(0, Math.min(ms.length - 1, ms.indexOf(shownMonth) + +dir))] || shownMonth; render();
			var b = $('[data-near-month="' + dir + '"]', root); if (b && !b.disabled) { b.focus(); } else { b = $('[data-near-month]:not([disabled])', root); if (b) { b.focus(); } } return;
		}
		if (t.hasAttribute('data-near-goto')) { goTo(t.getAttribute('data-near-goto')); return; }
		ics(t.getAttribute('data-near-ics'));
	});
	function find(id) { return D.events.filter(function (e) { return e.id === id; })[0]; }
	function icsEsc(x) { return String(x || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
	function ics(id) {
		var e = find(id); if (!e) { return; }
		var z = function (u) { return u.replace(/[-:]/g, '').replace(/\.\d+/, ''); }, dOnly = function (x) { return x.replace(/-/g, ''); };
		var next = ''; if (e.endDate) { var n = new Date(e.endDate + 'T12:00:00Z'); n.setUTCDate(n.getUTCDate() + 1); next = n.toISOString().slice(0, 10); }
		var when = e.endDate ? ['DTSTART;VALUE=DATE:' + dOnly(e.date), 'DTEND;VALUE=DATE:' + dOnly(next)] : ['DTSTART:' + z(e.startUtc), 'DTEND:' + z(e.endUtc || e.startUtc)];
		var link = location.origin + location.pathname + '?show=events#ev-' + e.id;
		var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Empowered Heart//Events//EN', 'BEGIN:VEVENT', 'UID:' + e.id + '@' + location.hostname, 'DTSTAMP:' + z(new Date().toISOString())].concat(when,
			['SUMMARY:' + icsEsc(e.title), 'LOCATION:' + icsEsc(e.format === 'online' ? 'Online' : [e.venue, place(e)].filter(Boolean).join(', ')), 'DESCRIPTION:' + icsEsc(e.desc + '\n' + link), 'URL:' + link, 'END:VEVENT', 'END:VCALENDAR']).join('\r\n');
		var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
		a.download = e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.ics';
		document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
		say('Calendar file downloaded. Open it to add \u201c' + e.title + '\u201d to your calendar.');
	}
	/* open one event in the list: from a link (#ev-…), the month view or a group card */
	function goTo(id) {
		var e = find(id); if (!e) { return false; }
		tab = 'events'; view = 'list';
		if (events().indexOf(e) === -1) { setv('etype', 'all'); setv('emonth', 'all'); setv('eorg', 'all'); setv('q', ''); }
		if (events().indexOf(e) === -1) { setv('loc', ''); origin = null; originLabel = ''; setv('online', true); }
		var at = events().indexOf(e); if (at >= evLimit) { evLimit = Math.ceil((at + 1) / 12) * 12; } /* a linked event is always drawn, even past the first page */
		keepHash = '#ev-' + id; render();
		var el = document.getElementById('ev-' + id); if (!el) { return false; }
		$$('.near-ev.is-target', root).forEach(function (x) { x.classList.remove('is-target'); });
		el.classList.add('is-target'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true });
		return true;
	}
	function hashEv() { var m = /^#ev-(.+)$/.exec(location.hash); return m ? decodeURIComponent(m[1]) : ''; }
	window.addEventListener('hashchange', function () { var id = hashEv(); if (id) { goTo(id); } });
	document.addEventListener('click', function (ev) {
		var a = ev.target.closest && ev.target.closest('a[href*="#ev-"]'); if (!a) { return; }
		var u = new URL(a.href, location.href); if (u.pathname !== location.pathname) { return; }
		var id = decodeURIComponent(u.hash.slice(4)); if (!find(id)) { return; }
		ev.preventDefault(); var dl = a.closest('dialog'); if (dl && dl.open) { dl.close(); } goTo(id);
	});
	/* events published by facilitators through the training showcase join the list */
	var GMT = window.GMT && window.GMT.rest ? window.GMT : null, live = GMT ? fetch(GMT.rest + 'events', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
		(rows || []).forEach(function (x) {
			if (find('p' + x.id)) { return; }
			D.events.push({ id: 'p' + x.id, type: x.type, title: x.title, date: x.date, endDate: '', time: '', end: '', timeText: x.timeText, startUtc: x.startUtc, endUtc: x.endUtc || x.startUtc, format: x.format, venue: x.venue || '', town: x.town || '', region: x.region || '', zip: x.zip || '', country: x.country || '', desc: x.desc || '', series: '', leader: x.leader, href: x.leaderSlug ? '/facilitators/find/#' + x.leaderSlug : '', langs: ['en'] });
		});
		D.events.sort(function (a, b) { return (a.date + (a.startUtc || a.time)).localeCompare(b.date + (b.startUtc || b.time)); });
		render();
	}, function () {}) : Promise.resolve();
	function resolve() {
		var loc = (v('loc') || '').trim();
		if (/^\d{5}$/.test(loc)) {
			return F.zips().then(function (t) { table = t; var p = t.get(loc); if (!p) { origin = null; say('We couldn’t find ZIP code ' + loc + '. Try a nearby one, or Use my location.'); } else { origin = p; originLabel = loc; } render(); }, function () { origin = null; render(); });
		}
		if (originLabel !== 'you') { origin = null; } render(); return Promise.resolve();
	}
	if (form) {
		form.addEventListener('submit', function (e) { e.preventDefault(); originLabel = ''; resolve().then(function () { say('Results updated below.'); var t = document.getElementById('groups'); if (t && t.scrollIntoView) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); });
		$$('select, input[type="checkbox"]', form).forEach(function (el) { el.addEventListener('change', render); });
		$('[name="loc"]', form).addEventListener('input', function () { if (!this.value.trim()) { origin = null; originLabel = ''; render(); } });
		$('[data-near-locate]', form).addEventListener('click', function () {
			if (!navigator.geolocation) { say('Your browser can’t share a location. Enter a ZIP code instead.'); return; }
			say('Asking your browser for your location…');
			navigator.geolocation.getCurrentPosition(function (pos) { F.zips().then(function (t) { table = t; }, function () {}).then(function () { origin = [pos.coords.latitude, pos.coords.longitude]; originLabel = 'you'; setv('loc', ''); render(); say('Showing what’s near you. Your location stays in this browser.'); }); },
				function () { say('Location isn’t available. Enter a ZIP code instead.'); }, { timeout: 8000, maximumAge: 600000 });
		});
	}
	$$('[data-near-tab]', root).forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-near-tab'); keepHash = ''; render(); }); });
	$$('[data-near-more]', root).forEach(function (b) { b.addEventListener('click', function () { if (tab === 'groups') { grpAll = true; render(); say('Showing every group.'); return; } if (tab !== 'all') { evLimit += 12; render(); say('Showing more events.'); return; } tab = b.getAttribute('data-near-more'); render(); var t = $('.near-tabs', root); if (t && t.scrollIntoView) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); });
	$$('[data-near-filters] select, [data-near-filters] input', root).forEach(function (el) { el.addEventListener(el.type === 'search' ? 'input' : 'change', render); });
	$$('[data-near-reset]', root).forEach(function (b) { b.addEventListener('click', function () { grpAll = false; if (form) { form.reset(); } $$('[data-near-filters] select', root).forEach(function (x) { x.value = 'all'; }); $$('[data-near-filters] input', root).forEach(function (x) { x.value = ''; }); origin = null; originLabel = ''; render(); say('Filters cleared.'); }); });
	/* language preference: ?lang=, else what this browser chose before, else the browser's own language for Spanish and German */
	var Q = new URLSearchParams(location.search), saved = null;
	try { saved = localStorage.getItem('eh-lang'); } catch (x) {}
	var nav0 = (navigator.language || '').slice(0, 2);
	var want = Q.get('lang') || saved || (nav0 === 'es' || nav0 === 'de' ? nav0 : 'all');
	setv('lang', /^(en|es|de)$/.test(want) ? want : 'all'); /* launch languages: English, Spanish, German */
	var lsel = form && form.querySelector('[name="lang"]');
	if (lsel) { lsel.addEventListener('change', function () { try { localStorage.setItem('eh-lang', lsel.value); } catch (x) {} }); }
	/* links from elsewhere: ?show= ?loc= ?type= (group kind) ?event= (event kind) ?group= (open a group) */
	if (/^(groups|events|people)$/.test(Q.get('show') || '')) { tab = Q.get('show'); }
	var hs = /^#show-(groups|events|people)$/.exec(location.hash); if (hs) { tab = hs[1]; } /* links from data blocks can't carry ?show= */
	if (Q.get('type')) { setv('gtype', Q.get('type')); if (!Q.get('show')) { tab = 'groups'; } }
	if (Q.get('format')) { setv('gfmt', Q.get('format')); if (!Q.get('show')) { tab = 'groups'; } }
	root.addEventListener('click', function (e) {
		var q = e.target.closest && e.target.closest('[data-near-quick-act]'); if (!q) { return; }
		var a = q.getAttribute('data-near-quick-act');
		if (a === 'loc') { var li = form && form.querySelector('[name="loc"]'); if (li) { li.focus(); li.scrollIntoView({ behavior: 'smooth', block: 'center' }); } say('Enter a ZIP code to see what meets near you.'); }
		if (a === 'online') { setv('gfmt', 'online'); render(); say('Showing groups that meet online.'); }
		if (a === 'all') { grpAll = true; render(); say('Showing every group.'); }
	});
	if (Q.get('event')) { setv('etype', Q.get('event')); if (!Q.get('show')) { tab = 'events'; } }
	if (Q.get('org')) { setv('eorg', Q.get('org')); } if (Q.get('month')) { setv('emonth', Q.get('month')); }
	if (Q.get('loc')) { setv('loc', Q.get('loc')); }
	if (Q.get('miles')) { setv('miles', Q.get('miles')); }
	if (Q.get('view') === 'month' && tab === 'events') { view = 'month'; }
	var startId = hashEv(); if (startId) { tab = 'events'; }
	render();
	F.zips().then(function (t) { table = t; }, function () {}).then(resolve).then(function () { if (Q.get('group')) { tab = tab === 'all' ? 'groups' : tab; render(); F.openGroup(Q.get('group')); } })
		.then(function () { return startId && !goTo(startId) ? live.then(function () { goTo(startId); }) : null; });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.49 a short row of groups meeting soon (Book Clubs, Outdoors, Groups) with one "Find one in your area" button.
   No search box here: searching lives on Find Your Community. A grid on wider screens; on phones a row you swipe. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var F = window.EH_FIND, G = window.EH_GROUPS || [];
	if (document.documentElement.classList.contains('eh-launchview')) { G = G.filter(function (g) { return g.type !== 'outdoor'; }); } /* 1.13.28 Outdoors is Q1 */
	var boxes = document.querySelectorAll('[data-carousel]');
	if (!F || !G.length || !boxes.length) { return; }
	function soon(a, b) { return (a.next ? Date.parse(a.next) : 9e15) - (b.next ? Date.parse(b.next) : 9e15); }
	function pick(kind) {
		var bc = G.filter(function (g) { return g.type === 'book-club'; }).sort(soon), out = [], seen = {};
		function take(list, n) { list.forEach(function (g) { if (n > 0 && out.indexOf(g) === -1) { out.push(g); n--; } }); }
		if (kind === 'outdoor') { return G.filter(function (g) { return g.type === 'outdoor'; }).sort(soon); }
		var inPerson = bc.filter(function (g) { return g.format !== 'online' && g.welcome && g.country === 'US'; });
		var oneEach = inPerson.filter(function (g) { if (seen[g.region]) { return false; } seen[g.region] = 1; return true; });
		if (kind === 'book-club') { take(oneEach, 3); take(bc.filter(function (g) { return g.format === 'online'; }), 1); take(inPerson, 4 - out.length); return out; }
		take(oneEach, 2); take(G.filter(function (g) { return g.type === 'outdoor'; }).sort(soon), 1); take(bc.filter(function (g) { return g.format === 'online'; }), 1); return out;
	}
	Array.prototype.forEach.call(boxes, function (box) {
		var kind = box.getAttribute('data-carousel'), track = box.querySelector('[data-carousel-track]');
		track.innerHTML = pick(kind).map(function (g) { g._d = null; return F.card(g, true, { noType: kind !== 'mixed' }); }).join('');
	});
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.50 events calendar: each event shows its language(s); a "Your language" choice shows events in that language
   (kept in this browser with the Find Your Community choice). Events in several languages match any of them. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var data = document.getElementById('eh-ev-langs'), F = window.EH_FIND;
	if (!data || !F) { return; }
	var L = JSON.parse(data.textContent), items = Array.prototype.slice.call(document.querySelectorAll('li.gmd-event[id^="ev-"]'));
	items.forEach(function (li) { var codes = L[li.id.slice(3)] || ['en'], h = li.querySelector('h3'); li.setAttribute('data-langs', codes.join(' ')); if (h) { h.insertAdjacentHTML('afterend', F.langPills(codes)); } });
	var form = document.querySelector('[data-gmd-search]'); if (!form) { return; }
	var act = form.querySelector('.gmd-search__act'), saved = null; try { saved = localStorage.getItem('eh-lang'); } catch (x) {}
	var nav0 = (navigator.language || '').slice(0, 2), pref = saved || (nav0 === 'es' || nav0 === 'de' ? nav0 : 'all'); if (!/^(en|es|de)$/.test(pref)) { pref = 'all'; }
	var lab = document.createElement('label'); lab.innerHTML = 'Language <select name="evlang"><option value="all">Any language</option><option value="en">English</option><option value="es" lang="es">Español</option><option value="de" lang="de">Deutsch</option></select>';
	form.insertBefore(lab, act); var sel = lab.querySelector('select'); sel.value = pref;
	var note = document.createElement('p'); note.className = 'small muted eh-lang-note'; note.setAttribute('aria-live', 'polite'); form.parentNode.insertBefore(note, form.nextSibling);
	function apply() {
		var lg = sel.value, n = 0;
		items.forEach(function (li) { var ok = lg === 'all' || (li.getAttribute('data-langs') || '').split(' ').indexOf(lg) !== -1; li.classList.toggle('eh-lang-hide', !ok); if (!ok) { n++; } });
		Array.prototype.forEach.call(document.querySelectorAll('[data-gmd-month]'), function (m) { m.classList.toggle('eh-lang-hide', !m.querySelector('li.gmd-event:not(.eh-lang-hide)')); });
		note.textContent = lg === 'all' ? '' : n + ' event' + (n === 1 ? ' is' : 's are') + ' hidden because they aren’t in ' + F.LANGNAME[lg] + '. Choose “Any language” to see everything.';
	}
	sel.addEventListener('change', function () { try { localStorage.setItem('eh-lang', sel.value); } catch (x) {} apply(); });
	apply();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.99 Full plan / Launch views and review marks (Alex, Nov 7). Data: window.EH_REVIEW from design/src/review.json (review.py).
   Full plan: everything, with marks — red "Not at launch" (pages, sections, links) and content tags:
     created = Created for this site · input = Needs your input · check = Please check. Untagged content is Katie's own.
   Launch: what goes live — later sections hidden or replaced, later links hidden or pointed elsewhere; content marks still show (1.3, Alex).
   The choice is remembered in this browser (eh-view); ?view=launch|full sets it. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var R = window.EH_REVIEW || { out: [], later: {}, pages: {} };
	/* 1.14.4 (Alex 2026-12-02): launchView back on; views named Launch / Post-launch (no date yet). 1.13.52 (Alex 2026-11-11, launch pushed back): review.json launchView false = the whole site is in scope: no Launch/Full toggle and no "Not at launch" marks.
	   The lists stay in review.json; set launchView true to bring the views back near a launch window. */
	var LV = R.launchView !== false;
	var KEY = 'eh-view', view = 'full';
	if (LV) { try { view = localStorage.getItem(KEY) === 'launch' ? 'launch' : 'full'; } catch (x) {}
	if (window.ehTempState && /^(launch|full)$/.test(window.ehTempState.view || '')) { view = window.ehTempState.view; } /* 1.15.6 a note's view, this page only */
	var qv = (location.search.match(/[?&]view=(launch|full)\b/) || [])[1]; if (qv) { view = qv; try { localStorage.setItem(KEY, qv); } catch (x) {} } }
	/* 1.10 reviewers from the GoodMinded review round open the site with ?marks=off: no content marks for them (remembered; ?marks=on brings them back) */
	var MK = 'eh-marks-off', marksOff = false;
	try { marksOff = localStorage.getItem(MK) === '1'; } catch (x) {}
	var qmk = (location.search.match(/[?&]marks=(off|on)\b/) || [])[1]; if (qmk) { marksOff = qmk === 'off'; try { if (marksOff) { localStorage.setItem(MK, '1'); } else { localStorage.removeItem(MK); } } catch (x) {} }
	/* 1.13.55 (Alex 2026-11-11): review.json "marks": false turns the review labels and the review bar off for everyone (the next review round).
	   ?marks=on shows them in this browser (remembered; ?marks=off forgets). Set "marks" back to true to bring them back for everyone. */
	var MARKS = R.marks !== false, FK = 'eh-marks-on';
	if (!MARKS) { if (qmk === 'on') { try { localStorage.setItem(FK, '1'); } catch (x) {} } if (qmk === 'off') { try { localStorage.removeItem(FK); } catch (x) {} }
		var forced = false; try { forced = localStorage.getItem(FK) === '1'; } catch (x) {} marksOff = !forced; }
	/* 1.15.9 (Alex 2026-12-04): pinned questions ("always") show only to reviewers, i.e. while the notes tool is on (a notes link in this visit); everyone else sees the clean site. Katie answers with a note on that section. */
	var NOTESON = false; try { NOTESON = /[?&]notes=/.test(location.search) || sessionStorage.getItem('gm-notes-session') === '1'; } catch (x) {}
	var TAG = { created: 'Made up · approve or replace', check: 'Based on Katie’s material · confirm', input: 'Question for Katie' };
	/* 1.3 (Alex): say what each mark asks for; marks show in both views */
	var ASK = { created: 'We wrote or invented this (wording, names, numbers, examples). Keep it, change it, or give us the real version.', check: 'Taken from Katie’s current sites or books, then shortened or reworded. Is it still right?', input: 'Something only Katie can decide or supply is missing; what you see is a stand-in. The note says what we need.' };
	var path = location.pathname.replace(/\/index\.html$/, '/');
	var OUT = LV ? (R.out || []) : [], OUT_FILES = OUT.map(function (p) { return (R.files || {})[p] || ''; }).filter(Boolean);
	function isOut(u) { if (u.host && u.host !== location.host) { return false; } var p = u.pathname.replace(/\/index\.html$/, '/'); return OUT.indexOf(p) !== -1 || OUT_FILES.indexOf(p.split('/').pop()) !== -1; }
	var here = isOut(location), items = [], done = [];
	Object.keys(R.pages || {}).forEach(function (k) { // exact paths, plus page families like /teachings/STAR/ (one path segment)
		var ok = k === path || (k.indexOf('*') !== -1 && new RegExp('^' + k.replace(/[.?+^$()|[\]\\{}]/g, '\\$&').replace(/\*/g, '[^/]+') + '$').test(path));
		if (ok) { items = items.concat(R.pages[k]); }
	});
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function laterText(t) { return 'Post-launch' + (t ? ' · planned ' + esc(t) : ''); }
	/* 1.16.11 (Alex 2026-12-06): a list label is the item's own words, spaced, without the chips the marks add */
	function label(el) {
		var hh = el.querySelector && el.querySelector('h2,h3'); if (hh) { el = hh; }
		var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentElement && n.parentElement.closest('.eh-out-label, .rv-tag, .rv-secrow, .rv-sr, .screen-reader-text') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
		while (w.nextNode()) { out.push(w.currentNode.nodeValue); }
		var t = out.join(' ').replace(/\s+/g, ' ').replace(/\s([,.;:!?)’])/g, '$1').trim();
		return t.length > 70 ? t.slice(0, 70).replace(/\s+\S*$/, '') + '…' : t;
	}
	function shown(el) { return !!(el && el.isConnected && el.getClientRects().length); } /* not in a closed menu or the other home layout */
	/* links to later pages */
	function mark(a) {
		if (a._rv) { return; } a._rv = 1;
		var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
		if (!isOut(u) || u.pathname === location.pathname) { return; }
		a.classList.add('eh-out'); a.insertAdjacentHTML('beforeend', '<span class="screen-reader-text rv-sr"> (post-launch)</span>');
		if (a.hasAttribute('data-rv-launch-href')) { return; } /* has its own launch stand-in */
		/* 1.4: a link inside a sentence keeps its words at launch and just stops being a link */
		var para = !a.matches('.btn, .txtlink') && a.parentElement && a.parentElement.closest('p, li, dd, td');
		if (para && !a.closest('nav, .nav-sub, .footer-col') && para.textContent.trim().length > a.textContent.trim().length + 20) { a.classList.add('rv-unlink-launch'); a.setAttribute('data-rv-href', a.getAttribute('href')); return; }
		var box = a.closest('.eco-card, .deeper, .offer-strip__item, .focus, .out-path, .hw-need, li, .life-card');
		if (box && box.querySelectorAll('a[href]').length === 1 && !box.matches('.nav-sub li, .footer-col')) { box.classList.add('rv-hide-launch'); } else { a.classList.add('rv-hide-launch'); }
	}
	function all(root) { Array.prototype.forEach.call((root || document).querySelectorAll('a[href]'), mark); }
	/* page items: later sections, launch stand-ins, content tags */
	function tag(el, it) {
		var k = it.tag, inline = /^(SPAN|B|STRONG|EM|A|DD|DT|LI)$/.test(el.tagName) && !it.block;
		var note = (it.note ? esc(it.note) : '') + (it.cq ? ' <span class="rv-cq">Question ' + esc(it.cq) + '</span>' : '');
		if (el._rvChip) { /* a second mark on the same element joins the first chip */
			var c0 = el._rvChip, sm = c0.querySelector('summary'), nt = c0.querySelector('.rv-note');
			if (sm.textContent.indexOf(TAG[k]) === -1) { sm.insertAdjacentHTML('beforeend', ' <span class="rv-plus">+ ' + TAG[k] + '</span>'); }
			if (!nt) { c0.insertAdjacentHTML('beforeend', '<div class="rv-note"></div>'); nt = c0.querySelector('.rv-note'); }
			nt.insertAdjacentHTML('beforeend', '<p class="rv-also"><b>' + TAG[k] + ':</b> ' + note + '</p>');
			return false;
		}
		var chip = '<details class="rv-tag rv-tag--' + k + '"><summary title="' + esc(ASK[k]) + '"><span class="rv-ico" aria-hidden="true">' + (k === 'input' ? '?' : k === 'check' ? '✓' : '✎') + '</span>' + TAG[k] + '</summary>' + (note ? '<div class="rv-note">' + note + '</div>' : '') + '</details>';
		if (inline) { el.classList.add('rv-inline', 'rv-inline--' + k); el.insertAdjacentHTML('afterend', chip.replace('rv-tag ', 'rv-tag rv-tag--mini ')); el._rvChip = el.nextElementSibling; }
		else { el.classList.add('rv-block', 'rv-block--' + k); var w = el.matches('section') ? (el.querySelector('.wrap') || el) : /^(LI|TR|DT|DD)$/.test(el.tagName) ? el : null; /* list items keep their list valid: the chip goes inside */ if (w && w !== el && w.classList.contains('wrap')) { /* sections: the chip sits in its own row above the content, so grids and splits keep their layout */ var row = document.createElement('div'); row.className = 'wrap rv-secrow'; row.innerHTML = chip; w.parentNode.insertBefore(row, w); el._rvChip = row.firstElementChild; } else if (w) { w.insertAdjacentHTML('afterbegin', chip); el._rvChip = w.firstElementChild; } else { var box = el.parentNode.classList && el.parentNode.classList.contains('rv-wrap') ? el.parentNode : null; if (!box) { box = document.createElement('div'); box.className = 'rv-wrap'; el.parentNode.insertBefore(box, el); box.appendChild(el); } box.insertBefore(document.createRange().createContextualFragment(chip), el); el._rvChip = el.previousElementSibling; } }
	}
	items.forEach(function (it) {
		Array.prototype.forEach.call(document.querySelectorAll(it.sel), function (el) { if (el.classList.contains('gm-wrap')) { return; } /* native-block edition: WordPress's wrapper paragraphs are not marks' targets */
			if (LV && it.later !== undefined) {
				el.classList.add('eh-out-sec', 'rv-later'); el.insertAdjacentHTML('afterbegin', '<p class="eh-out-label">' + laterText(it.later) + '</p>');
				if (it.launch === 'hide' || !it.launch) { el.classList.add('rv-hide-launch'); }
				done.push({ k: 'later', t: label(el), el: el });
			}
			if (LV && it.launch && typeof it.launch === 'object') {
				if (it.launch.href) { el.setAttribute('data-rv-full-href', el.getAttribute('href') || ''); el.setAttribute('data-rv-launch-href', it.launch.href); }
				if (it.launch.html) { el.classList.add('rv-hide-launch'); el.insertAdjacentHTML('afterend', '<div class="rv-launch-only">' + it.launch.html + '</div>'); }
			}
			if (it.tag && TAG[it.tag] && (!marksOff || (it.always && NOTESON))) { var lb = it.label || label(el); tag(el, it); done.push({ k: it.tag, t: lb, el: el, always: !!it.always }); } /* 1.14.11: "always" marks show even with review marks off */
		});
	});
	function unlink() { Array.prototype.forEach.call(document.querySelectorAll('a.rv-unlink-launch'), function (a) { if (view === 'launch') { a.removeAttribute('href'); } else { a.setAttribute('href', a.getAttribute('data-rv-href')); } }); }
	function relink() { unlink(); Array.prototype.forEach.call(document.querySelectorAll('[data-rv-launch-href]'), function (a) { a.setAttribute('href', view === 'launch' ? a.getAttribute('data-rv-launch-href') : a.getAttribute('data-rv-full-href')); }); }
	/* the bar */
	function counts() { var c = { later: 0, created: 0, input: 0, check: 0 }; done.forEach(function (d) { if (!shown(d.el)) { return; } /* 1.16.14: same items as the list */ if (!marksOff || d.k === 'later' || d.always) { c[d.k]++; } }); return c; }
	function summary() {
		var c = counts(), parts = [];
		if (c.later) { parts.push(c.later + ' post-launch'); } if (c.created) { parts.push(c.created + ' made up'); } if (c.check) { parts.push(c.check + ' to confirm'); } if (c.input) { parts.push(c.input + (c.input === 1 ? ' question' : ' questions') + ' for Katie'); }
		return parts;
	}
	function vis() { return done.filter(function (x) { return marksOff ? (x.always || (x.k === 'later' && view === 'full')) : (view === 'full' || x.k !== 'later'); }); }
	function bar() {
		var hd = document.querySelector('.site-header'); if (!hd) { return; }
		if (!LV && marksOff) { var old = document.querySelector('.eh-launch'); if (old) { old.remove(); } return; } /* 1.13.55: nothing to show */
		var d = document.querySelector('.eh-launch'); if (!d) { d = document.createElement('aside'); d.className = 'eh-launch'; d.setAttribute('aria-label', 'Review views'); hd.parentNode.insertBefore(d, hd.nextSibling); }
		var parts = summary();
		var tags = done.filter(function (x) { return x.k !== 'later' && (!marksOff || x.always); }).length;
		var txt = view === 'launch' ? (here ? '<b>Launch view.</b> This page comes after launch.' : '<b>Launch view.</b> Showing only what goes live at launch.' + (tags ? ' On this page: ' + summary().filter(function (x) { return x.indexOf('post-launch') === -1; }).join(' · ') + '.' : ''))
			: (here ? '<b>Post-launch.</b> This page comes after launch.' : (LV ? '<b>Post-launch.</b> ' : '<b>For Katie&rsquo;s review.</b> ') + (parts.length ? 'On this page: ' + parts.join(' · ') + '.' : (marksOff ? 'This page goes live at launch as it is.' : 'This page hasn’t been marked for review yet.')));
		d.innerHTML = '<div class="wrap eh-launch__in"><p>' + txt + (vis().length ? ' <button type="button" class="eh-launch__list" data-rv-list aria-expanded="false">Show list</button>' : '') + '</p>' + (LV ? '<div class="eh-view" role="group" aria-label="View"><button type="button" data-rv-view="launch" aria-pressed="' + (view === 'launch') + '">Launch</button><button type="button" data-rv-view="full" aria-pressed="' + (view === 'full') + '">Post-launch</button></div>' : '') + '</div>' +
			(vis().length ? '<div class="wrap rv-list" hidden></div>' : '');
		d.classList.toggle('is-launch', view === 'launch'); d.classList.toggle('is-out', here && view === 'full');
	}
	/* 1.16.11 (Alex 2026-12-06): no legend; each chip explains itself on hover; built when opened, so it lists only what is on screen */
	var WHAT = { later: 'Comes after launch.', created: ASK.created, check: ASK.check, input: ASK.input };
	function listHtml() {
		var li = done.map(function (x, i) { if ((view === 'launch' && x.k === 'later') || vis().indexOf(x) === -1 || !shown(x.el)) { return ''; } return '<li><button type="button" class="rv-jump" data-rv-jump="' + i + '"><span class="rv-key rv-key--' + x.k + '" title="' + esc(WHAT[x.k]) + '">' + (x.k === 'later' ? 'Post-launch' : TAG[x.k]) + '</span> ' + esc(x.t) + '</button></li>'; }).join('');
		return (li ? '<ol>' + li + '</ol>' : '<p class="rv-own">Nothing marked is showing in this view.</p>') + '<p class="rv-own">No mark: Katie’s own words, as on her current sites.</p>';
	}
	function empties() { /* 1.5: a menu group or footer column whose every link is later disappears at launch */
		Array.prototype.forEach.call(document.querySelectorAll('.nav-has-sub, .footer-col'), function (g) {
			var links = g.querySelectorAll('a[href], a[data-rv-href]'); if (!links.length) { return; }
			var later = Array.prototype.every.call(links, function (a) { return a.closest('.rv-hide-launch'); });
			g.classList.toggle('rv-hide-launch', later);
		});
	}
	function apply() { empties(); document.documentElement.classList.toggle('eh-tags', !marksOff || done.some(function (x) { return x.always; })); document.documentElement.classList.toggle('eh-marks', view === 'full'); document.documentElement.classList.toggle('eh-launchview', view === 'launch'); relink(); bar(); try { document.dispatchEvent(new Event('eh-view')); } catch (x) {} }
	document.addEventListener('click', function (e) {
		var v = e.target.closest && e.target.closest('[data-rv-view]');
		if (v) { view = v.getAttribute('data-rv-view'); try { localStorage.setItem(KEY, view); } catch (x) {} apply(); if (window.gmDemoSay) { window.gmDemoSay(view === 'launch' ? 'Showing the launch version.' : 'Showing launch and post-launch.'); } return; }
		var l = e.target.closest && e.target.closest('[data-rv-list]');
		if (l) { var p = document.querySelector('.rv-list'); var open = p.hidden; if (open) { p.innerHTML = listHtml(); } p.hidden = !open; l.setAttribute('aria-expanded', String(open)); l.textContent = open ? 'Hide list' : 'Show list'; return; }
		var j = e.target.closest && e.target.closest('[data-rv-jump]');
		if (j) { var t = done[+j.getAttribute('data-rv-jump')].el; for (var dd = t.closest('details'); dd; dd = dd.parentElement && dd.parentElement.closest('details')) { dd.open = true; } /* 1.16.12: open a folded part (e.g. "Choose what you get") first */ t.scrollIntoView({ behavior: 'smooth', block: 'start' }); t.classList.add('rv-flash'); setTimeout(function () { t.classList.remove('rv-flash'); }, 1600); }
	});
	all(); apply();
	if (window.MutationObserver) { new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('a[href]')) { mark(n); } all(n); } }); }); }).observe(document.body, { childList: true, subtree: true }); }
})();
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* rv:end */

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	/* the administration menu's "Detailed administration" list */
	Array.prototype.forEach.call(document.querySelectorAll('[data-adm-more]'), function (b) {
		var menu = document.getElementById(b.getAttribute('aria-controls'));
		function set(o) { b.setAttribute('aria-expanded', String(o)); menu.hidden = !o; }
		b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); b.focus(); } });
		document.addEventListener('click', function (e) { if (!menu.hidden && !b.parentNode.contains(e.target)) { set(false); } });
	});
	Array.prototype.forEach.call(document.querySelectorAll('[data-adm-toggle]'), function (b) {
		var nav = b.closest('.adm');
		b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
		nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) { b.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); } });
	});
	/* Katie's Home header: one line on what needs her, mirrored from the attention list */
	var sum = document.querySelector('[data-home-sum]'), cnt = document.querySelector('[data-home-count]');
	if (sum && cnt) { var mirror = function () { var t = (cnt.textContent || '').trim(); sum.textContent = t || 'Nothing needs you right now.'; }; mirror(); new MutationObserver(mirror).observe(cnt, { childList: true, characterData: true, subtree: true }); }
	var hd = document.getElementById('eh-health-data');
	if (!hd) { return; }
	var H = JSON.parse(hd.textContent), M = H.months, N = M.length, DEF = {}, PEOPLE = {};
	H.defs.forEach(function (d) { DEF[d.key] = d; });
	H.people.forEach(function (p) { PEOPLE[p.id] = p; });
	function $(s, r) { return (r || document).querySelector(s); }
	function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
	function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
	var mk = $('.brand__mark'), msrc = mk ? mk.getAttribute('src') : '';
	var ASSETS = msrc.indexOf('/assets/icons/') !== -1 ? msrc.split('/assets/icons/')[0] + '/assets/' : msrc.replace(/icons\/.*$/, '');
	function img(p) { return p ? (/^https?:|^\//.test(p) ? p : ASSETS + String(p).replace('../', '')) : ''; }
	var ASOF = H.asOf, LK = {}; (H.links || []).forEach(function (l) { LK[l.k] = l.href; });
	function link(k) { return LK[k] || ''; }

	/* ---------- formatting ---------- */
	function num(v) { return Math.round(v).toLocaleString('en-US'); }
	function usd(v) { return (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
	function fmt(key, v) { var u = DEF[key] ? DEF[key].unit : ''; return u === 'usd' ? usd(v) : u === 'pct' ? Math.round(v) + '%' : num(v); }
	function mName(m, short) { return new Date(m + '-01T12:00:00').toLocaleDateString('en-US', { month: short ? 'short' : 'long', year: 'numeric' }); }
	function mShort(m) { return new Date(m + '-01T12:00:00').toLocaleDateString('en-US', { month: 'short' }) + ' ' + m.slice(2, 4); }
	function dLabel(s) { return new Date(s.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
	function span(idx) { if (!idx || !idx.length) { return ''; } var a = M[idx[0]], b = M[idx[idx.length - 1]]; if (a === b) { return mName(a); } return a.slice(0, 4) === b.slice(0, 4) ? new Date(a + '-01T12:00:00').toLocaleDateString('en-US', { month: 'short' }) + '–' + mName(b, true) : mName(a, true) + '–' + mName(b, true); }
	function range(a, b) { var r = []; for (var i = a; i <= b; i++) { r.push(i); } return r; }

	/* ---------- periods and aggregation ---------- */
	function period(kind, from, to) {
		var idx, prev = null, label;
		if (kind === '90') { idx = range(N - 3, N - 1); prev = range(N - 6, N - 4); label = 'Rolling 90 days (the last three complete months)'; }
		else if (kind === '12') { idx = range(N - 12, N - 1); prev = range(N - 24, N - 13); label = 'Last 12 months'; }
		else if (kind === 'custom') { var a = M.indexOf(from), b = M.indexOf(to); if (a < 0 || b < 0) { return period('90'); } if (a > b) { var t = a; a = b; b = t; } idx = range(a, b); var L = idx.length; prev = a - L >= 0 ? range(a - L, a - 1) : null; label = 'Custom'; }
		else { idx = range(0, N - 1); label = 'All time'; }
		return { kind: kind, idx: idx, prev: prev, label: label };
	}
	function agg(key, idx, hist) { hist = hist || H.history; if (!idx) { return null; } var v = idx.map(function (i) { return hist[key][i]; }); return DEF[key].agg === 'sum' ? v.reduce(function (a, b) { return a + b; }, 0) : v[v.length - 1]; }
	function change(a, b) { if (b == null || a == null) { return null; } if (b === 0) { return { abs: a, pct: a === 0 ? 0 : null }; } return { abs: a - b, pct: (a - b) / Math.abs(b) * 100 }; }
	function chText(key, c, prevLabel) {
		if (!c) { return '<span class="hl-ch hl-ch--none">No earlier period to compare</span>'; }
		var up = c.abs > 0, dn = c.abs < 0, bad = key === 'expenses' ? up : dn, good = key === 'expenses' ? dn : up;
		var abs = (c.abs > 0 ? '+' : c.abs < 0 ? '−' : '') + (DEF[key] && DEF[key].unit === 'usd' ? usd(Math.abs(c.abs)).replace('−', '') : num(Math.abs(c.abs)));
		var pct = c.pct == null ? 'new' : (c.pct > 0 ? '+' : c.pct < 0 ? '−' : '') + Math.abs(c.pct).toFixed(Math.abs(c.pct) < 10 && c.pct !== 0 ? 1 : 0).replace(/\.0$/, '') + '%';
		return '<span class="hl-ch' + (good ? ' hl-ch--up' : bad ? ' hl-ch--down' : '') + '"><span aria-hidden="true">' + (up ? '▲ ' : dn ? '▼ ' : '') + '</span>' + abs + ' (' + pct + ')' + (prevLabel ? ' <span class="hl-ch__vs">vs ' + esc(prevLabel) + '</span>' : '') + '</span>';
	}
	function earned(idx, hist) { return agg('program_revenue', idx, hist) + agg('book_revenue', idx, hist); }
	function income(idx, hist) { return earned(idx, hist) + agg('contributions', idx, hist) + agg('sponsorships', idx, hist); }
	function quarterOf(m) { return m.slice(0, 4) + '-Q' + (Math.floor((+m.slice(5) - 1) / 3) + 1); }

	/* impact: quarterly entries from health.json, plus measures added in this browser */
	function mission() {
		var rows = JSON.parse(JSON.stringify(H.mission)), add = load('eh-impact', []);
		add.forEach(function (a) { var r = rows.filter(function (x) { return x.period === a.period; })[0]; if (!r) { r = { period: a.period, outcome: null, responses: 0, partnerReports: 0, stories: 0, continued: 0, added: true }; rows.push(r); } r[a.measure] = +a.value; r.edited = true; });
		return rows.sort(function (a, b) { return a.period < b.period ? -1 : 1; });
	}
	function impactFor(idx) {
		if (!idx) { return null; }
		var qs = {}; idx.forEach(function (i) { qs[quarterOf(M[i])] = 1; });
		var rows = mission().filter(function (r) { return qs[r.period]; });
		if (!rows.length) { return null; }
		var withO = rows.filter(function (r) { return r.outcome != null; });
		return { quarters: rows.map(function (r) { return r.period; }), outcome: withO.length ? withO[withO.length - 1].outcome : null, responses: rows.reduce(function (a, r) { return a + (r.responses || 0); }, 0),
			partnerReports: rows.reduce(function (a, r) { return a + (r.partnerReports || 0); }, 0), stories: rows.reduce(function (a, r) { return a + (r.stories || 0); }, 0), continued: rows[rows.length - 1].continued || 0 };
	}

	/* ---------- category status: simple, explained rules (no composite score) ---------- */
	var CATNAME = {}; H.cats.forEach(function (c) { CATNAME[c.id] = c.name; });
	function status(cat, P, get) {
		get = get || function (k, idx) { return agg(k, idx); };
		if (!P.prev) { return { s: 'Insufficient data', why: 'There is no earlier period of the same length to compare with.' }; }
		if (cat === 'impact') {
			var a = 'impact' in P ? P.impact : impactFor(P.idx), b = 'impactPrev' in P ? P.impactPrev : impactFor(P.prev);
			if (!a || !b || a.outcome == null || b.outcome == null) { return { s: 'Insufficient data', why: 'Impact is reported by quarter; there aren’t two reported quarters to compare.' }; }
			var d = a.outcome - b.outcome;
			return { s: d >= 2 ? 'Growing' : d <= -2 ? 'Slowing' : 'Stable', why: Math.round(a.outcome) + '% of participants who answered said they understand their feelings better (' + (d >= 0 ? '+' : '−') + Math.abs(d) + ' points), from ' + num(a.responses) + ' responses. Self-reported.' };
		}
		if (cat === 'money') {
			var gi = function (idx) { return get('program_revenue', idx) + get('book_revenue', idx) + get('contributions', idx) + get('sponsorships', idx); };
			var ci = change(gi(P.idx), gi(P.prev)), ce = change(get('expenses', P.idx), get('expenses', P.prev));
			var ip = ci && ci.pct != null ? ci.pct : 0, ep = ce && ce.pct != null ? ce.pct : 0;
			var s = ip >= 5 && ip >= ep ? 'Growing' : (ip <= -5 || ip < ep - 10) ? 'Slowing' : 'Stable';
			return { s: s, why: 'Income ' + (ip >= 0 ? 'rose ' : 'fell ') + Math.abs(ip).toFixed(0) + '% while expenses ' + (ep >= 0 ? 'rose ' : 'fell ') + Math.abs(ep).toFixed(0) + '%.' };
		}
		var keys = H.defs.filter(function (d) { return d.cat === cat && d.headline; }).map(function (d) { return d.key; });
		var parts = [], up = 0, dn = 0, known = 0;
		keys.forEach(function (k) { var c = change(get(k, P.idx), get(k, P.prev)); if (!c) { return; } known++; var p = c.pct == null ? 100 : c.pct; if (p >= 5) { up++; } else if (p <= -5) { dn++; } parts.push(DEF[k].name + ' ' + (c.pct == null ? 'new' : (p >= 0 ? '+' : '−') + Math.abs(p).toFixed(0) + '%')); });
		if (!known) { return { s: 'Insufficient data', why: 'No comparable figures yet.' }; }
		var st = up > known / 2 ? 'Growing' : dn >= known / 2 && dn > up ? 'Slowing' : 'Stable';
		return { s: st, why: parts.slice(0, 4).join(', ') + '.' };
	}
	function statuses(P, get) { var o = {}; H.cats.forEach(function (c) { o[c.id] = status(c.id, P, get); }); return o; }
	function summary(P, S) {
		if (!P.prev) { return 'Showing everything since ' + mName(M[P.idx[0]]) + '. Choose a shorter period to see trends against the period before.'; }
		var g = [], st = [], sl = [];
		H.cats.forEach(function (c) { var s = S[c.id].s; (s === 'Growing' ? g : s === 'Stable' ? st : s === 'Slowing' ? sl : []).push(c.name.replace('Financial ', '').toLowerCase().replace(/^./, function (x) { return x; })); });
		function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
		var t = [];
		if (g.length) { t.push(cap(list(g)) + (g.length > 1 ? ' are' : ' is') + ' growing.'); }
		if (st.length) { t.push(cap(list(st)) + (st.length > 1 ? ' are' : ' is') + ' holding steady.'); }
		if (sl.length) { t.push(cap(list(sl)) + (sl.length > 1 ? ' are' : ' is') + ' slowing.'); }
		var cc = change(agg('contributions', P.idx), agg('contributions', P.prev)), cg = change(agg('guide_visits', P.idx), agg('guide_visits', P.prev));
		if (cc && cg && cc.pct != null && cg.pct != null && cg.pct - cc.pct > 15) { t.push('Contributions ' + (cc.pct >= 0 ? 'rose ' : 'fell ') + Math.abs(cc.pct).toFixed(0) + '%, more slowly than curriculum engagement (' + (cg.pct >= 0 ? '+' : '−') + Math.abs(cg.pct).toFixed(0) + '%).'); }
		return t.join(' ');
	}
	function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

	/* ---------- charts: plain SVG with a table alternative ---------- */
	var COLORS = ['#1b6b71', '#b0632a', '#5b7f3a', '#7a5120'];
	function chart(el, opts) {
		/* opts: labels (months), series [{name, values, key, axis}], bars, markers [{i, id, title}], height */
		var W = 720, Hh = opts.height || 260, pl = 58, pr = opts.series.some(function (s) { return s.axis === 'right'; }) ? 58 : 30, pt = 16, pb = 30, n = opts.labels.length;
		var iw = W - pl - pr, ih = Hh - pt - pb;
		function scale(axis) { var vals = []; opts.series.forEach(function (s) { if ((s.axis || 'left') === axis) { vals = vals.concat(s.values); } }); var mx = Math.max.apply(null, vals.concat([0])), mn = Math.min.apply(null, vals.concat([0])); if (mx === mn) { mx = mn + 1; } var step = nice((mx - mn) / 4); mx = Math.ceil(mx / step) * step; mn = Math.floor(mn / step) * step; return { mn: mn, mx: mx, step: step }; }
		function nice(x) { var p = Math.pow(10, Math.floor(Math.log10(x || 1))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
		var SL = scale('left'), SR = scale('right');
		function x(i) { return pl + (n === 1 ? iw / 2 : (opts.bars ? (i + .5) * iw / n : i * iw / (n - 1))); }
		function y(v, ax) { var s = ax === 'right' ? SR : SL; return pt + ih - (v - s.mn) / (s.mx - s.mn) * ih; }
		function tick(v, ax) { var s = opts.series.filter(function (z) { return (z.axis || 'left') === ax; })[0]; if (!s) { return ''; } var u = s.key && DEF[s.key] ? DEF[s.key].unit : s.unit; return u === 'usd' ? (Math.abs(v) >= 1000 ? '$' + (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : '$' + v) : u === 'index' ? v : Math.abs(v) >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : v; }
		var g = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="hl-svg" role="img" aria-label="' + esc(opts.title || 'Chart') + '. The numbers are in the table below.">';
		for (var v = SL.mn; v <= SL.mx + 1e-9; v += SL.step) { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="hl-grid"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="hl-tick">' + tick(v, 'left') + '</text>'; }
		if (pr > 30) { for (var r = SR.mn; r <= SR.mx + 1e-9; r += SR.step) { g += '<text x="' + (W - pr + 8) + '" y="' + (y(r, 'right') + 4) + '" class="hl-tick">' + tick(r, 'right') + '</text>'; } }
		var every = Math.ceil(n / 8);
		opts.labels.forEach(function (m, i) { if (i % every === 0 || i === n - 1) { g += '<text x="' + x(i) + '" y="' + (Hh - 8) + '" text-anchor="middle" class="hl-tick">' + mShort(m) + '</text>'; } });
		opts.series.forEach(function (s, si) {
			var c = s.color || COLORS[si % COLORS.length], ax = s.axis || 'left';
			if (opts.bars) { var bw = Math.max(4, iw / n * .7 / opts.series.length); s.values.forEach(function (v, i) { var bx = x(i) - bw * opts.series.length / 2 + si * bw; g += '<rect x="' + bx + '" y="' + Math.min(y(v, ax), y(0, ax)) + '" width="' + (bw - 1) + '" height="' + Math.abs(y(0, ax) - y(v, ax)) + '" fill="' + c + '"><title>' + esc(s.name + ', ' + mName(opts.labels[i]) + ': ' + (s.key ? fmt(s.key, v) : num(v))) + '</title></rect>'; }); return; }
			g += '<polyline fill="none" stroke="' + c + '" stroke-width="2.5" ' + (si ? 'stroke-dasharray="' + (ax === 'right' ? '7 4' : '0') + '"' : '') + ' points="' + s.values.map(function (v, i) { return x(i) + ',' + y(v, ax); }).join(' ') + '"/>';
			s.values.forEach(function (v, i) { g += '<circle cx="' + x(i) + '" cy="' + y(v, ax) + '" r="3.5" fill="' + c + '"><title>' + esc(s.name + ', ' + mName(opts.labels[i]) + ': ' + (s.key ? fmt(s.key, v) : (s.unit === 'index' ? Math.round(v) : num(v)))) + '</title></circle>'; });
		});
		g += '</svg>';
		var legend = '<p class="hl-legend">' + opts.series.map(function (s, si) { return '<span><i style="background:' + (s.color || COLORS[si % COLORS.length]) + '"></i>' + esc(s.name) + (pr > 30 ? ' (' + (s.axis === 'right' ? 'right' : 'left') + ' scale)' : '') + '</span>'; }).join('') + '</p>';
		el.innerHTML = '<div class="hl-svgwrap">' + g + '<div class="hl-tip" hidden></div>' + (opts.markers ? '<div class="tl-marks">' + opts.markers.map(function (mm) { return '<button type="button" class="tl-mark tl-mark--' + esc(mm.cat) + '" style="left:' + (x(mm.i) / W * 100) + '%" data-tl-ms="' + esc(mm.id) + '" aria-label="Milestone: ' + esc(mm.title + ', ' + dLabel(mm.date)) + '"><span aria-hidden="true">◆</span></button>'; }).join('') + '</div>' : '') + '</div>' + legend;
		/* hover: the values for the nearest month */
		var svg = $('svg', el), tip = $('.hl-tip', el);
		svg.addEventListener('mousemove', function (ev) {
			var rc = svg.getBoundingClientRect(), px = (ev.clientX - rc.left) / rc.width * W, i = Math.round(opts.bars ? (px - pl) / (iw / n) - .5 : (px - pl) / (iw / Math.max(1, n - 1)));
			if (i < 0 || i >= n) { tip.hidden = true; return; }
			tip.innerHTML = '<b>' + esc(mName(opts.labels[i])) + '</b>' + opts.series.map(function (s) { return '<span>' + esc(s.name) + ': ' + (s.key ? fmt(s.key, s.values[i]) : (s.unit === 'index' ? Math.round(s.values[i]) : num(s.values[i]))) + '</span>'; }).join('');
			tip.hidden = false; tip.style.left = Math.min(rc.width - 170, Math.max(0, x(i) / W * rc.width + 10)) + 'px';
		});
		svg.addEventListener('mouseleave', function () { tip.hidden = true; });
	}
	function table(labels, series) {
		return '<div class="table-wrap" tabindex="0" role="region" aria-label="Chart values"><table class="dash-tbl"><thead><tr><th scope="col">Month</th>' + series.map(function (s) { return '<th scope="col">' + esc(s.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
			labels.map(function (m, i) { return '<tr><th scope="row">' + esc(mName(m)) + '</th>' + series.map(function (s) { return '<td>' + (s.key ? fmt(s.key, s.values[i]) : (s.unit === 'index' ? Math.round(s.values[i]) : num(s.values[i]))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
	}
	function series(key, idx, name, extra) { var s = { name: name || DEF[key].name, key: key, values: idx.map(function (i) { return H.history[key][i]; }) }; for (var k in extra || {}) { s[k] = extra[k]; } return s; }
	function chartIdx(P) { var e = P.idx[P.idx.length - 1]; return P.idx.length >= 6 ? P.idx : range(Math.max(0, e - 11), e); }

	window.EH_HEALTH = { H: H, DEF: DEF, PEOPLE: PEOPLE, period: period, agg: agg, change: change, chText: chText, statuses: statuses, status: status, summary: summary, chart: chart, table: table, series: series, chartIdx: chartIdx,
		link: link, fmt: fmt, num: num, usd: usd, esc: esc, $: $, $$: $$, say: say, load: load, save: save, img: img, mName: mName, span: span, dLabel: dLabel, range: range, impactFor: impactFor, mission: mission, earned: earned, income: income, quarterOf: quarterOf, ASOF: ASOF, CATNAME: CATNAME };
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.54 Katie's Home: what needs her, what's coming, opportunities, delegated work and a Foundation Health card.
   Status changes, notes, delegation and stages are kept in this browser ("eh-home"); nothing is sent. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var X = window.EH_HEALTH, hd = document.getElementById('eh-home-data');
	if (!X || !hd) { return; }
	var D = JSON.parse(hd.textContent), $ = X.$, $$ = X.$$, esc = X.esc, ASOF = X.ASOF, P = X.PEOPLE;
	var ST = X.load('eh-home', { t: {}, o: {}, d: [] });
	function persist() { X.save('eh-home', ST); }
	function role() { try { return localStorage.getItem('eh-signedin') ? JSON.parse(localStorage.getItem('eh-role')) : null; } catch (e) { return null; } }
	/* a board member sees Foundation Health, not Katie's operational queue */
	if (role() === 'board') {
		var first = $('#attention');
		if (first) {
			$$('.home-sec, .adm').forEach(function (s) { s.hidden = true; });
			first.insertAdjacentHTML('beforebegin', '<section class="section eh-gate" aria-labelledby="bd-h"><div class="wrap"><div class="eh-gate__card"><p class="eyebrow">Board access</p><h2 id="bd-h">Katie&rsquo;s Home is for the people running the Foundation day to day.</h2><p>As a board member you can see how the Foundation is doing and every report, without the operational tasks and private records.</p><div class="cta-row"><a class="btn" href="health.html">View Foundation Health</a><a class="btn secondary" href="health-snapshots.html">Reports</a></div></div></div></section>');
			$$('#cohort, #december, #wantgroup, #searches, #email, #circles, #reports, #delegated, #project-card, #bookings, #facilitators, #groups, #partners, #opportunities, #tools, #details').forEach(function (s) { s.hidden = true; });
		}
		return;
	}
	function days(a, b) { return Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5); }
	function who(id) { return P[id] ? P[id].name : id; }
	function opt(sel) { return D.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name + ' (' + p.role.toLowerCase() + ')') + '</option>'; }).join(''); }
	function task(t) { var s = ST.t[t.id] || {}; return { id: t.id, title: t.title, type: t.type, desc: t.desc, received: t.received, due: s.due || t.due, status: s.status || t.status, assignee: s.assignee || t.assignee, action: t.action, href: t.href, inert: t.inert, priority: t.priority, notes: s.notes || [], log: s.log || [] }; }
	function log(id, text) { var s = ST.t[id] = ST.t[id] || {}; (s.log = s.log || []).push({ date: ASOF, text: text }); }
	function dueBadge(due, done) {
		if (!due || done) { return ''; }
		var n = days(due, ASOF);
		return n < 0 ? '<span class="hm-due hm-due--over">Overdue · ' + esc(X.dLabel(due).replace(/, \d{4}$/, '')) + '</span>' : n <= 3 ? '<span class="hm-due hm-due--soon">Due ' + (n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days') + '</span>' : '<span class="hm-due">Due ' + esc(X.dLabel(due).replace(/, \d{4}$/, '')) + '</span>';
	}
	/* A. needs your attention */
	function attention() {
		var all = D.attention.map(task), mine = all.filter(function (t) { return t.status !== 'Done' && t.assignee === 'katie'; }), done = all.filter(function (t) { return t.status === 'Done'; });
		mine.sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
		var over = mine.filter(function (t) { return t.due && days(t.due, ASOF) < 0; }).length;
		$('[data-home-count]').textContent = mine.length ? mine.length + ' item' + (mine.length === 1 ? ' needs' : 's need') + ' you' + (over ? ' · ' + over + ' overdue' : '') + '.' : 'Nothing needs you right now.';
		$('[data-home-attention]').innerHTML = mine.map(function (t) {
			var pid = 'hm-p-' + t.id;
			return '<li class="hm-item' + (t.due && days(t.due, ASOF) < 0 ? ' is-over' : '') + '" id="item-' + t.id + '"><div class="hm-item__top"><span class="hm-type">' + esc(t.type) + '</span>' + dueBadge(t.due) + '</div>' +
				'<h3>' + esc(t.title) + '</h3><p>' + esc(t.desc) + '</p>' +
				'<p class="hm-meta">Received ' + esc(X.dLabel(t.received)) + ' · Status: ' + esc(t.status) + ' · Assigned to ' + esc(who(t.assignee)) + '</p>' +
				(t.notes.length ? '<ul class="hm-notes">' + t.notes.map(function (n) { return '<li>' + esc(n.text) + ' <span class="muted">(' + esc(X.dLabel(n.date)) + ')</span></li>'; }).join('') + '</ul>' : '') +
				'<div class="hm-acts">' + (t.inert ? '<button class="btn minor" type="button" data-demo-inert data-demo-message="' + esc(t.inert) + '">' + esc(t.action) + '</button>' : '<a class="btn minor" href="' + esc(t.href) + '">' + esc(t.action) + '</a>') +
				'<button class="txtlink" type="button" data-hm-done="' + t.id + '">Mark complete</button>' +
				'<button class="txtlink" type="button" data-hm-panel="del" data-id="' + t.id + '" aria-expanded="false" aria-controls="' + pid + '">Delegate</button>' +
				'<button class="txtlink" type="button" data-hm-panel="note" data-id="' + t.id + '" aria-expanded="false" aria-controls="' + pid + '">Add note</button>' +
				'<button class="txtlink" type="button" data-hm-panel="due" data-id="' + t.id + '" aria-expanded="false" aria-controls="' + pid + '">Snooze or change date</button></div>' +
				'<div class="hm-panel" id="' + pid + '" hidden></div></li>';
		}).join('') || '<li class="hm-empty">All clear. New decisions will appear here.</li>';
		$('[data-home-done-wrap]').hidden = !done.length;
		$('[data-home-done]').innerHTML = done.map(function (t) { return '<li class="hm-item hm-item--done"><b>' + esc(t.title) + '</b> <span class="muted">Completed</span> <button class="txtlink" type="button" data-hm-undo="' + t.id + '">Undo</button></li>'; }).join('');
	}
	function panel(kind, id, btn) {
		var t = task(D.attention.filter(function (x) { return x.id === id; })[0]), p = $('#hm-p-' + id), wasOpen = btn.getAttribute('aria-expanded') === 'true';
		$$('[data-hm-panel][data-id="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
		if (wasOpen) { p.hidden = true; return; }
		btn.setAttribute('aria-expanded', 'true'); p.hidden = false;
		p.innerHTML = kind === 'del' ? '<form class="hm-form" data-hm-form="del" data-id="' + id + '" data-demo-allow><label>Delegate to <select name="who">' + opt('maya').replace(/<option value="katie"[^<]*<\/option>/, '') + '</select></label><label>Due <input type="date" name="due" value="' + esc(t.due || '') + '"></label><button class="btn minor" type="submit">Delegate</button></form>'
			: kind === 'note' ? '<form class="hm-form" data-hm-form="note" data-id="' + id + '" data-demo-allow><label>Note <textarea name="note" rows="2" required></textarea></label><button class="btn minor" type="submit">Save the note</button></form>'
			: '<form class="hm-form" data-hm-form="due" data-id="' + id + '" data-demo-allow><label>New due date <input type="date" name="due" value="' + esc(t.due || '') + '" required></label><div class="hm-snooze"><button class="txtlink" type="button" data-hm-snooze="1">Tomorrow</button><button class="txtlink" type="button" data-hm-snooze="7">In a week</button></div><button class="btn minor" type="submit">Save the date</button></form>';
		var f = $('form', p); f.elements[0].focus();
	}
	function addDays(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
	document.addEventListener('submit', function (ev) {
		var f = ev.target; if (!f.matches || !f.matches('[data-hm-form]')) { return; }
		ev.preventDefault(); var id = f.getAttribute('data-id'), k = f.getAttribute('data-hm-form'), s = ST.t[id] = ST.t[id] || {}, t = D.attention.filter(function (x) { return x.id === id; })[0];
		if (k === 'del') { s.assignee = f.who.value; s.status = 'Delegated'; if (f.due.value) { s.due = f.due.value; } ST.d.push({ id: 'dl-' + id, title: t.title, desc: t.desc, assignee: f.who.value, status: 'Not started', due: f.due.value || t.due, updated: ASOF, update: 'Delegated by Katie.', from: id }); log(id, 'Delegated to ' + who(f.who.value)); X.say('Delegated to ' + who(f.who.value) + '. It now shows under Delegated work.'); }
		if (k === 'note') { (s.notes = s.notes || []).push({ date: ASOF, text: f.note.value.trim() }); log(id, 'Note added'); X.say('Note saved.'); }
		if (k === 'due') { s.due = f.due.value; log(id, 'Due date changed to ' + f.due.value); X.say('Due ' + X.dLabel(f.due.value) + '.'); }
		persist(); attention(); delegated();
		var it = $('#item-' + id + ' h3'); if (it) { it.setAttribute('tabindex', '-1'); it.focus(); } else { var c = $('[data-home-count]'); if (c) { c.setAttribute('tabindex', '-1'); c.focus(); } }
	});
	document.addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-hm-done],[data-hm-undo],[data-hm-panel],[data-hm-snooze],[data-home-reset],[data-up-range],[data-opp-stage],[data-opp-note]'); if (!b) { return; }
		if (b.hasAttribute('data-hm-done')) { var id = b.getAttribute('data-hm-done'); (ST.t[id] = ST.t[id] || {}).status = 'Done'; log(id, 'Marked complete'); persist(); attention(); X.say('Marked complete. You can undo it under Done recently.'); }
		else if (b.hasAttribute('data-hm-undo')) { var u = b.getAttribute('data-hm-undo'); ST.t[u].status = 'Waiting'; log(u, 'Reopened'); persist(); attention(); X.say('Back on your list.'); }
		else if (b.hasAttribute('data-hm-panel')) { panel(b.getAttribute('data-hm-panel'), b.getAttribute('data-id'), b); }
		else if (b.hasAttribute('data-hm-snooze')) { var f = b.closest('form'); f.due.value = addDays(ASOF, +b.getAttribute('data-hm-snooze')); }
		else if (b.hasAttribute('data-home-reset')) { ST = { t: {}, o: {}, d: [] }; persist(); attention(); opps(); delegated(); X.say('The sample items are back as they were.'); }
		else if (b.hasAttribute('data-up-range')) { upRange = +b.getAttribute('data-up-range'); $$('[data-up-range]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); upcoming(); }
		else if (b.hasAttribute('data-opp-stage')) { oppStage = b.getAttribute('data-opp-stage'); $$('[data-opp-stage]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); opps(); }
	});
	/* B. upcoming commitments: partner meetings and training (records), Katie's gatherings (directory), calls (Amelia) */
	var upRange = 30, calls = [];
	function upcoming() {
		var end = addDays(ASOF, upRange), items = [];
		D.commitments.forEach(function (c) { items.push({ when: c.date, tz: c.tz, title: c.title, kind: c.kind, where: c.where }); });
		D.katieEvents.forEach(function (e) { items.push({ when: e.date + 'T' + e.time, tz: 'local time', title: e.title, kind: 'Gathering', where: e.format === 'online' ? 'Online' : e.town, href: X.link('find') + (X.link('find').indexOf('?') === -1 ? '?' : '&') + 'show=events#ev-' + e.id }); });
		calls.forEach(function (a) { items.push({ when: a.start.replace(' ', 'T'), tz: 'Pacific', title: a.service + ' with ' + a.who, kind: a.status === 'pending' ? 'Call (to approve)' : 'Call', where: 'Video call', href: '#bookings' }); });
		items = items.filter(function (i) { return i.when.slice(0, 10) >= ASOF && i.when.slice(0, 10) <= end; }).sort(function (a, b) { return a.when < b.when ? -1 : 1; });
		$('[data-home-upcoming]').innerHTML = items.map(function (i) {
			var d = new Date(i.when.slice(0, 16) + ':00');
			return '<li class="hm-up__i"><div class="hm-up__d"><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + ', ' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span></div><div><p class="hm-type">' + esc(i.kind) + '</p><h3>' + (i.href ? '<a href="' + esc(i.href) + '">' + esc(i.title) + '</a>' : esc(i.title)) + '</h3><p class="hm-meta">' + esc(d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' ' + i.tz + ' · ' + i.where) + '</p></div></li>';
		}).join('') || '<li class="hm-empty">Nothing in the next ' + upRange + ' days.</li>';
	}
	var bsrc = ($('[data-eh-bookings]') || { getAttribute: function () { return ''; } }).getAttribute('data-src') || '/wp-json/eh/v1/katie-bookings';
	if (location.protocol.indexOf('http') === 0) { fetch(bsrc, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && d.appointments) { calls = d.appointments; upcoming(); } }).catch(function () { }); }
	/* C. opportunities */
	var oppStage = 'open';
	function opp(o) { var s = ST.o[o.id] || {}; return Object.assign({}, o, { stage: s.stage || o.stage, notes: (o.notes ? [{ date: o.received, text: o.notes }] : []).concat(s.notes || []) }); }
	function opps() {
		var all = D.opportunities.map(opp), open = all.filter(function (o) { return o.stage !== 'Closed'; }), need = open.filter(function (o) { return o.needsKatie; });
		$('[data-opp-summary]').textContent = need.length + ' of ' + open.length + ' open opportunities are waiting for your input. Stages: ' + D.stages.join(' → ') + '.';
		var counts = {}; all.forEach(function (o) { counts[o.stage] = (counts[o.stage] || 0) + 1; });
		$('[data-opp-stages]').innerHTML = [['open', 'Open (' + open.length + ')'], ['mine', 'Needs you (' + need.length + ')']].concat(D.stages.map(function (s) { return [s, s + ' (' + (counts[s] || 0) + ')']; })).map(function (s) { return '<button type="button" class="near-view__b" data-opp-stage="' + s[0] + '" aria-pressed="' + (s[0] === oppStage) + '" aria-controls="hm-opps">' + esc(s[1]) + '</button>'; }).join('');
		var list = all.filter(function (o) { return oppStage === 'open' ? o.stage !== 'Closed' : oppStage === 'mine' ? o.stage !== 'Closed' && o.needsKatie : o.stage === oppStage; });
		$('[data-home-opps]').innerHTML = list.map(function (o) {
			var late = o.follow && days(o.follow, ASOF) < 0;
			return '<article class="hm-opp" id="opp-' + o.id + '"><div class="hm-item__top"><span class="hm-type">' + esc(o.type) + '</span>' + (o.needsKatie ? '<span class="hm-due hm-due--soon">Needs your input</span>' : '') + '</div><h3>' + esc(o.who) + '</h3><p>' + esc(o.desc) + '</p>' +
				'<dl class="hm-dl"><div><dt>Received</dt><dd>' + esc(X.dLabel(o.received)) + '</dd></div><div><dt>Owner</dt><dd>' + esc(who(o.owner)) + '</dd></div><div><dt>Next step</dt><dd>' + esc(o.next) + '</dd></div><div><dt>Follow up</dt><dd' + (late ? ' class="hm-late"' : '') + '>' + esc(X.dLabel(o.follow)) + (late ? ' (late)' : '') + '</dd></div></dl>' +
				'<form class="hm-form hm-form--row" data-opp-form="' + o.id + '" data-demo-allow><label>Stage <select name="stage">' + D.stages.map(function (s) { return '<option' + (s === o.stage ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label><label class="hm-grow">Add a note <input type="text" name="note" autocomplete="off"></label><button class="btn minor" type="submit">Save</button></form>' +
				(o.notes.length ? '<ul class="hm-notes">' + o.notes.map(function (n) { return '<li>' + esc(n.text) + ' <span class="muted">(' + esc(X.dLabel(n.date)) + ')</span></li>'; }).join('') + '</ul>' : '') +
				'<p><a class="txtlink" href="' + esc(o.href) + '">' + esc(o.hrefText) + '</a></p></article>';
		}).join('') || '<p class="muted">None at this stage.</p>';
	}
	document.addEventListener('submit', function (ev) {
		var f = ev.target; if (!f.matches || !f.matches('[data-opp-form]')) { return; }
		ev.preventDefault(); var id = f.getAttribute('data-opp-form'), s = ST.o[id] = ST.o[id] || {}, o = D.opportunities.filter(function (x) { return x.id === id; })[0], msg = [];
		if (f.stage.value !== (s.stage || o.stage)) { s.stage = f.stage.value; msg.push('Moved to ' + f.stage.value); (s.notes = s.notes || []).push({ date: ASOF, text: 'Stage: ' + f.stage.value }); }
		if (f.note.value.trim()) { (s.notes = s.notes || []).push({ date: ASOF, text: f.note.value.trim() }); msg.push('note saved'); }
		persist(); opps(); X.say(msg.length ? msg.join('; ') + '.' : 'Nothing changed.');
		if (s.stage === 'Active' && o.stage !== 'Active') { X.say('Moved to Active. Once confirmed, it counts in Foundation Health and can be added to the timeline as a milestone.'); }
		var h = $('#opp-' + id + ' h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
	});
	/* D. delegated work */
	function delegated() {
		var list = D.delegated.concat(ST.d);
		$('[data-home-delegated]').innerHTML = list.map(function (d) {
			var late = d.due && days(d.due, ASOF) < 0;
			return '<tr><th scope="row">' + esc(d.title) + '<span class="hm-sub">' + esc(d.desc) + '</span></th><td>' + esc(who(d.assignee)) + '</td><td><span class="hm-st hm-st--' + d.status.toLowerCase().replace(/[^a-z]+/g, '-') + '">' + esc(d.status) + '</span></td><td' + (late ? ' class="hm-late"' : '') + '>' + esc(X.dLabel(d.due)) + (late ? ' (late)' : '') + '</td><td>' + esc(X.dLabel(d.updated)) + '<span class="hm-sub">' + esc(d.update) + '</span></td></tr>';
		}).join('');
	}
	/* E. Foundation Health card: trend, two good things, one to watch */
	function card() {
		var Pd = X.period('90'), S = X.statuses(Pd), ups = [];
		X.H.defs.forEach(function (d) { if (!d.headline || d.key === 'expenses') { return; } var c = X.change(X.agg(d.key, Pd.idx), X.agg(d.key, Pd.prev)); if (c && c.pct != null) { ups.push({ d: d, c: c }); } });
		ups.sort(function (a, b) { return b.c.pct - a.c.pct; });
		var watch = X.H.cats.filter(function (c) { return S[c.id].s === 'Slowing'; })[0], low = ups[ups.length - 1];
		$('[data-hc-body]').innerHTML = '<p class="hc-sum">' + esc(X.summary(Pd, S)) + '</p><ul class="hc-list"><li class="hc-good"><b>Going well:</b> ' + ups.slice(0, 2).map(function (u) { return esc(u.d.name) + ' ' + X.chText(u.d.key, u.c); }).join('; ') + '</li><li class="hc-watch"><b>Worth watching:</b> ' +
			(watch ? esc(watch.name) + ': ' + esc(S[watch.id].why) : esc(low.d.name) + ' ' + X.chText(low.d.key, low.c)) + '</li></ul><p class="small muted">' + esc(X.span(Pd.idx)) + ' compared with ' + esc(X.span(Pd.prev)) + '.</p>';
	}
	attention(); upcoming(); opps(); delegated(); card();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.54 Foundation Health overview: period selector, status summary, five categories. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var X = window.EH_HEALTH, root = document.querySelector('[data-health]');
	if (!X || !root) { return; }
	var H = X.H, $ = X.$, $$ = X.$$, esc = X.esc, P = X.period('90'), parCat = 'all', eduKey = 'guide_visits';
	var M = H.months;
	$$('[data-month-opts]', root).forEach(function (s, k) { s.innerHTML = M.map(function (m) { return '<option value="' + m + '">' + esc(X.mName(m)) + '</option>'; }).join(''); s.value = k ? M[M.length - 1] : M[M.length - 12]; });
	function prevLabel() { return P.prev ? X.span(P.prev) : ''; }

	function card(key, value, ch, extra) {
		var d = X.DEF[key] || {};
		return '<article class="hl-card"><p class="hl-card__k">' + esc(extra && extra.name || d.name) + (d.kind && d.kind !== 'measured' ? ' <span class="hl-kind">' + esc(d.kind) + '</span>' : '') + '</p><p class="hl-card__v">' + esc(extra && extra.text || X.fmt(key, value)) + '</p>' +
			(ch === false ? '' : '<p class="hl-card__c">' + X.chText(key, ch, prevLabel()) + '</p>') + '<p class="hl-card__d">' + esc(extra && extra.desc || d.desc) + '</p></article>';
	}
	function cards(cat) {
		var box = $('[data-cards="' + cat + '"]', root); if (!box) { return; }
		var html = H.defs.filter(function (d) { return d.cat === cat; }).map(function (d) { return card(d.key, X.agg(d.key, P.idx), X.change(X.agg(d.key, P.idx), X.agg(d.key, P.prev))); }).join('');
		if (cat === 'money') {
			var inc = X.income(P.idx), incP = P.prev ? X.income(P.prev) : null, ex = X.agg('expenses', P.idx), exP = P.prev ? X.agg('expenses', P.prev) : null;
			var need = Math.max(0, ex - X.earned(P.idx)), needP = P.prev ? Math.max(0, exP - X.earned(P.prev)) : null;
			html += card('contributions', inc, X.change(inc, incP), { name: 'Total income', text: X.usd(inc), desc: 'Gifts, programs, books and sponsorships together.' }) +
				card('contributions', inc - ex, P.prev ? X.change(inc - ex, incP - exP) : null, { name: 'Income minus expenses', text: X.usd(inc - ex), desc: inc - ex >= 0 ? 'A surplus for the period.' : 'A shortfall for the period.' }) +
				card('expenses', need, P.prev ? X.change(need, needP) : null, { name: 'Funding still needed', text: X.usd(need), desc: 'Costs that earned income doesn’t cover; gifts and sponsorships fill this.' });
		}
		if (cat === 'impact') {
			var a = X.impactFor(P.idx), b = X.impactFor(P.prev);
			if (!a) { box.innerHTML = '<p class="muted">No impact reports for this period yet.</p>'; return; }
			function ic(name, v, pv, desc, pct) { var c = pv == null ? null : X.change(v, pv); return '<article class="hl-card"><p class="hl-card__k">' + esc(name) + ' <span class="hl-kind">self-reported</span></p><p class="hl-card__v">' + (v == null ? '—' : pct ? v + '%' : X.num(v)) + '</p><p class="hl-card__c">' + (c ? X.chText('impact', c, prevLabel()) : '<span class="hl-ch hl-ch--none">No earlier report to compare</span>') + '</p><p class="hl-card__d">' + esc(desc) + '</p></article>'; }
			html = ic('Say they understand their feelings better', a.outcome, b && b.outcome, 'Share of participants answering the end-of-book survey (' + X.num(a.responses) + ' responses in ' + a.quarters.join(', ').replace(/-Q/g, ' Q') + ').', true) +
				ic('Survey responses', a.responses, b && b.responses, 'Answers to the short survey at the end of a book or program.') +
				ic('Partner outcome reports', a.partnerReports, b && b.partnerReports, 'Reports partners shared about their programs.') +
				ic('Communities reporting continued use', a.continued, b && b.continued, 'Groups and partners still using the teachings after a year or a program.');
		}
		box.innerHTML = html;
	}
	function reachChart() {
		var idx = X.chartIdx(P), el = $('[data-chart="reach"]', root);
		var S = [X.series('clubs_registered', idx), X.series('clubs_active', idx), X.series('outdoor_groups', idx)];
		X.chart(el, { labels: idx.map(function (i) { return M[i]; }), series: S, title: 'Registered and confirmed active book clubs, and outdoor groups, by month' });
		el.insertAdjacentHTML('beforeend', '<details class="hl-table"><summary>Show the numbers</summary>' + X.table(idx.map(function (i) { return M[i]; }), S) + '</details>');
	}
	/* geographic coverage: US tile map plus places outside the US */
	var fform = $('[data-reach-filters]', root);
	(function () {
		var cs = {}, rs = {};
		H.groups.forEach(function (g) { cs[g.country || 'online'] = 1; if (g.region) { rs[g.region] = 1; } });
		var CN = { US: 'United States', CA: 'Canada', MX: 'Mexico', GB: 'United Kingdom', DE: 'Germany', ES: 'Spain', online: 'Online only' };
		fform.country.innerHTML = '<option value="all">Every country</option>' + Object.keys(cs).sort().map(function (c) { return '<option value="' + c + '">' + esc(CN[c] || c) + '</option>'; }).join('');
		fform.region.innerHTML = '<option value="all">Everywhere</option>' + Object.keys(rs).sort().map(function (r) { return '<option value="' + esc(r) + '">' + esc(H.stateNames[r] || r) + '</option>'; }).join('');
		$$('select', fform).forEach(function (s) { s.addEventListener('change', drawMap); });
		fform.addEventListener('submit', function (ev) { ev.preventDefault(); drawMap(); X.say('Map updated.'); });
	})();
	function drawMap() {
		var end = M[P.idx[P.idx.length - 1]], start = M[P.idx[0]], f = fform;
		var list = H.groups.filter(function (g) {
			if (g.joined > end) { return false; }
			if (f.since.value === 'in' && g.joined < start) { return false; }
			if (f.type.value !== 'all' && g.type !== f.type.value) { return false; }
			if (f.country.value !== 'all' && (g.country || 'online') !== f.country.value) { return false; }
			if (f.region.value !== 'all' && g.region !== f.region.value) { return false; }
			return true;
		});
		var by = {}; list.forEach(function (g) { var k = g.region || 'Online'; (by[k] = by[k] || { all: 0, act: 0 }); by[k].all++; if (g.verified) { by[k].act++; } });
		var mx = 1; Object.keys(H.grid).forEach(function (s) { if (by[s]) { mx = Math.max(mx, by[s].all); } });
		var tiles = Object.keys(H.grid).map(function (s) {
			var c = H.grid[s], b = by[s], lv = b ? Math.ceil(b.all / mx * 3) : 0;
			return '<li class="hl-tile hl-tile--' + lv + '" style="grid-column:' + (c[0] + 1) + ';grid-row:' + (c[1] + 1) + '" title="' + esc((H.stateNames[s] || s) + (b ? ': ' + b.all + ' registered, ' + b.act + ' confirmed active' : ': none yet')) + '"><span>' + s + '</span>' + (b ? '<b>' + b.all + '</b>' : '') + '</li>';
		}).join('');
		var abroad = Object.keys(by).filter(function (k) { return !H.grid[k]; }).sort().map(function (k) { return '<li><b>' + esc(k) + '</b> ' + by[k].all + ' registered · ' + by[k].act + ' confirmed active</li>'; }).join('');
		$('[data-reach-map]', root).innerHTML = '<ol class="hl-tiles" aria-label="Groups by US state">' + tiles + '</ol>' + (abroad ? '<h4 class="hl-h4">Outside the US and online</h4><ul class="hl-abroad">' + abroad + '</ul>' : '');
		var regs = Object.keys(by).filter(function (k) { return k !== 'Online'; }).length, act = list.filter(function (g) { return g.verified; }).length;
		$('[data-reach-note]', root).textContent = list.length + ' groups (' + act + ' confirmed active, ' + (list.length - act) + ' registered only) in ' + regs + ' states and countries, as of the end of ' + X.mName(end) + '.';
	}
	/* education */
	var esel = $('[data-edu-metric]', root);
	esel.innerHTML = H.defs.filter(function (d) { return d.cat === 'education'; }).map(function (d) { return '<option value="' + d.key + '">' + esc(d.name) + '</option>'; }).join('');
	esel.value = eduKey; esel.addEventListener('change', function () { eduKey = esel.value; eduChart(); });
	function eduChart() {
		var idx = X.chartIdx(P), el = $('[data-chart="education"]', root), S = [X.series(eduKey, idx)];
		X.chart(el, { labels: idx.map(function (i) { return M[i]; }), series: S, bars: true, title: X.DEF[eduKey].name + ' by month' });
		el.insertAdjacentHTML('beforeend', '<details class="hl-table"><summary>Show the numbers</summary>' + X.table(idx.map(function (i) { return M[i]; }), S) + '</details>');
	}
	function eduCompare() {
		var groups = {}; H.defs.filter(function (d) { return d.cat === 'education'; }).forEach(function (d) { (groups[d.unit] = groups[d.unit] || []).push(d); });
		var html = Object.keys(groups).map(function (u) {
			var rows = groups[u].map(function (d) { return { d: d, v: X.agg(d.key, P.idx), c: X.change(X.agg(d.key, P.idx), X.agg(d.key, P.prev)) }; }), mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
			return '<h4 class="hl-h4">' + esc(u.charAt(0).toUpperCase() + u.slice(1)) + '</h4><ul class="hl-bars">' + rows.map(function (r) { return '<li><span class="hl-bars__k">' + esc(r.d.name) + '</span><span class="hl-bars__bar"><i style="width:' + (r.v / mx * 100) + '%"></i></span><span class="hl-bars__v">' + X.num(r.v) + ' ' + X.chText(r.d.key, r.c) + '</span></li>'; }).join('') + '</ul>';
		}).join('');
		$('[data-edu-compare]', root).innerHTML = html;
	}
	/* partnerships */
	var STG = ['New', 'Exploring', 'Discussion', 'Proposal', 'Active', 'Closed'], PC = {}; H.partnerCategories.forEach(function (c) { PC[c[0]] = c[1]; });
	var pcats = $('[data-par-cats]', root);
	pcats.innerHTML = [['all', 'All categories']].concat(H.partnerCategories).map(function (c) { return '<button type="button" class="near-view__b" data-pcat="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '" aria-controls="hl-par-rows">' + esc(c[1]) + '</button>'; }).join('');
	$('[data-par-rows]', root).id = 'hl-par-rows';
	pcats.addEventListener('click', function (ev) { var b = ev.target.closest('[data-pcat]'); if (!b) { return; } parCat = b.getAttribute('data-pcat'); $$('[data-pcat]', pcats).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); partners(); });
	function stageAt(p, m) { var s = null; Object.keys(p.stages).sort(function (a, b) { return p.stages[a] < p.stages[b] ? -1 : 1; }).forEach(function (k) { if (p.stages[k].slice(0, 7) <= m) { s = k; } }); return s; }
	function partners() {
		var end = M[P.idx[P.idx.length - 1]];
		var rows = H.partners.filter(function (p) { return (parCat === 'all' || p.category === parCat) && stageAt(p, end); }).sort(function (a, b) { var O = ['Active', 'Proposal', 'Discussion', 'Exploring', 'New', 'Closed']; return O.indexOf(stageAt(a, end)) - O.indexOf(stageAt(b, end)); });
		$('[data-par-rows]', root).innerHTML = rows.map(function (p) { var st = stageAt(p, end), first = Object.keys(p.stages).map(function (k) { return p.stages[k]; }).sort()[0];
			return '<tr><th scope="row">' + esc(p.name) + '</th><td>' + esc(PC[p.category]) + '</td><td><span class="hl-stage hl-stage--' + st.toLowerCase() + '">' + esc(st) + '</span></td><td>' + esc(X.dLabel(first)) + '</td><td>' + esc(p.program) + '</td><td>' + (p.participants && st === 'Active' ? X.num(p.participants) + ' per cohort' : '—') + '</td></tr>'; }).join('') || '<tr><td colspan="6">No partnerships in this category by ' + esc(X.mName(end)) + '.</td></tr>';
	}
	/* money */
	function moneyChart() {
		var idx = X.chartIdx(P), el = $('[data-chart="money"]', root), L = idx.map(function (i) { return M[i]; });
		var inc = { name: 'Total income', unit: 'usd', key: 'contributions', values: idx.map(function (i) { return X.income([i]); }) }, ex = X.series('expenses', idx, 'Operating expenses');
		X.chart(el, { labels: L, series: [inc, ex], title: 'Income and expenses by month' });
		el.insertAdjacentHTML('beforeend', '<details class="hl-table"><summary>Show the numbers</summary>' + X.table(L, [inc, ex, X.series('contributions', idx), X.series('program_revenue', idx), X.series('book_revenue', idx), X.series('sponsorships', idx)]) + '</details>');
		var qs = []; for (var q = 0; q < M.length / 3; q++) { qs.push([3 * q, 3 * q + 1, 3 * q + 2]); }
		$('[data-money-quarters]', root).innerHTML = '<div class="table-wrap" tabindex="0" role="region" aria-label="Income and expenses by quarter"><table class="dash-tbl"><thead><tr><th scope="col">Quarter</th><th scope="col">Income</th><th scope="col">Expenses</th><th scope="col">Net</th><th scope="col">Income vs a year before</th></tr></thead><tbody>' +
			qs.slice().reverse().map(function (ix) { var inc2 = X.income(ix), e2 = X.agg('expenses', ix), ly = ix[0] >= 12 ? ix.map(function (i) { return i - 12; }) : null, c = ly ? X.change(inc2, X.income(ly)) : null;
				var inP = ix.some(function (i) { return P.idx.indexOf(i) !== -1; });
				return '<tr' + (inP ? ' class="is-in"' : '') + '><th scope="row">' + esc(X.quarterOf(M[ix[0]]).replace('-', ' ')) + '</th><td>' + X.usd(inc2) + '</td><td>' + X.usd(e2) + '</td><td>' + X.usd(inc2 - e2) + '</td><td>' + (c ? X.chText('contributions', c) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
	}
	/* impact */
	function impact() {
		var rows = X.mission(), qs = {}; P.idx.forEach(function (i) { qs[X.quarterOf(M[i])] = 1; });
		$('[data-impact-table]', root).innerHTML = '<div class="table-wrap" tabindex="0" role="region" aria-label="Impact by quarter"><table class="dash-tbl"><thead><tr><th scope="col">Quarter</th><th scope="col">Understand feelings better</th><th scope="col">Responses</th><th scope="col">Partner reports</th><th scope="col">Stories</th><th scope="col">Continued use</th></tr></thead><tbody>' +
			rows.slice().reverse().map(function (r) { return '<tr' + (qs[r.period] ? ' class="is-in"' : '') + '><th scope="row">' + esc(r.period.replace('-', ' ')) + (r.edited ? ' <span class="hl-kind">added here</span>' : '') + '</th><td>' + (r.outcome == null ? '—' : r.outcome + '%') + '</td><td>' + X.num(r.responses || 0) + '</td><td>' + (r.partnerReports || 0) + '</td><td>' + (r.stories || 0) + '</td><td>' + (r.continued || 0) + '</td></tr>'; }).join('') + '</tbody></table></div>';
		$('[data-impact-stories]', root).innerHTML = H.stories.map(function (s) { return '<li><blockquote>' + esc(s.text) + '</blockquote><p class="small muted">' + esc(s.source + ' · ' + s.period.replace('-', ' ')) + '</p></li>'; }).join('');
	}
	var iform = $('[data-impact-form]', root);
	iform.addEventListener('submit', function (ev) {
		ev.preventDefault(); var a = X.load('eh-impact', []);
		a.push({ period: iform.period.value, measure: iform.measure.value, value: iform.value.value, source: iform.source.value });
		X.save('eh-impact', a); iform.reset(); render(); X.say('Added to ' + a[a.length - 1].period.replace('-', ' ') + '. Saved in this browser.');
	});
	/* overview */
	function overview() {
		var S = X.statuses(P);
		$('[data-health-summary]', root).textContent = X.summary(P, S);
		$('[data-health-status]', root).innerHTML = H.cats.map(function (c) { var s = S[c.id]; return '<li class="hl-st hl-st--' + s.s.toLowerCase().replace(/ /g, '-') + '"><a href="#' + c.anchor + '"><span class="hl-st__n">' + esc(c.name) + '</span><span class="hl-st__s">' + esc(s.s) + '</span><span class="hl-st__w">' + esc(s.why) + '</span></a></li>'; }).join('');
	}
	function render() {
		var r = new Date(H.refreshed);
		$('[data-health-meta]', root).innerHTML = 'Data refreshed ' + esc(r.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' }) + ', ' + r.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' }) + ' Pacific') + ' · Showing <b>' + esc(X.span(P.idx)) + '</b>' + (P.prev ? ' compared with ' + esc(X.span(P.prev)) : ' (no comparison)') + '.';
		overview(); ['reach', 'education', 'partners', 'money', 'impact'].forEach(cards);
		reachChart(); drawMap(); eduChart(); eduCompare(); partners(); moneyChart(); impact();
	}
	$$('[data-period]', root).forEach(function (b) {
		b.addEventListener('click', function () {
			var k = b.getAttribute('data-period');
			$$('[data-period]', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
			$('[data-health-custom]', root).hidden = k !== 'custom';
			if (k !== 'custom') { P = X.period(k); render(); X.say('Showing ' + X.span(P.idx) + '.'); } else { var f = $('[data-health-custom]', root); f.from.focus(); }
		});
	});
	$('[data-health-custom]', root).addEventListener('submit', function (ev) { ev.preventDefault(); P = X.period('custom', this.from.value, this.to.value); render(); X.say('Showing ' + X.span(P.idx) + (P.prev ? ', compared with ' + X.span(P.prev) : '') + '.'); });
	render();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.54 Reporting snapshots: archive, report, optional review log, compare, print / PDF / CSV.
   A snapshot keeps the values it was generated with; corrections live in a newer version. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var X = window.EH_HEALTH, root = document.querySelector('[data-snapshots]'), sd = document.getElementById('eh-snapshots');
	if (!X || !root || !sd) { return; }
	var SD = JSON.parse(sd.textContent), $ = X.$, $$ = X.$$, esc = X.esc, H = X.H;
	var ALL = SD.snapshots, sortBy = 'generated', dir = -1, open = null;
	function latest() { var o = {}; ALL.forEach(function (s) { if (!o[s.id] || o[s.id].version < s.version) { o[s.id] = s; } }); return Object.keys(o).map(function (k) { return o[k]; }); }
	function versions(id) { return ALL.filter(function (s) { return s.id === id; }).sort(function (a, b) { return a.version - b.version; }); }
	function reviews(id) { return SD.reviews.concat(X.load('eh-reviews', [])).filter(function (r) { return r.snapshot === id; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
	function rstatus(id) { var r = reviews(id); return r.length ? r[r.length - 1] : null; }
	var f = $('[data-snap-filters]', root);
	function rows() {
		var q = (f.q.value || '').trim().toLowerCase();
		var list = latest().filter(function (s) {
			var r = rstatus(s.id), st = r ? (r.status === 'Follow-up needed' ? 'followup' : 'reviewed') : 'unreviewed';
			if (f.year.value !== 'all' && s.months[0].slice(0, 4) !== f.year.value) { return false; }
			if (f.type.value !== 'all' && s.type !== f.type.value) { return false; }
			if (f.review.value !== 'all' && st !== f.review.value) { return false; }
			if (q && (s.label + ' ' + s.type + ' ' + s.months.join(' ')).toLowerCase().indexOf(q) === -1) { return false; }
			return true;
		});
		list.sort(function (a, b) {
			var ka = sortBy === 'period' ? a.months[0] + a.type : sortBy === 'type' ? a.type + a.months[0] : sortBy === 'status' ? (rstatus(a.id) || { status: 'Available' }).status : a.generated + a.type;
			var kb = sortBy === 'period' ? b.months[0] + b.type : sortBy === 'type' ? b.type + b.months[0] : sortBy === 'status' ? (rstatus(b.id) || { status: 'Available' }).status : b.generated + b.type;
			return ka < kb ? -dir : ka > kb ? dir : 0;
		});
		$('[data-snap-count]', root).textContent = list.length + ' of ' + latest().length + ' reports';
		$('[data-snap-rows]', root).innerHTML = list.map(function (s) {
			var r = rstatus(s.id), st = r ? r.status : 'Available';
			return '<tr id="row-' + s.id + '"><th scope="row">' + esc(s.label) + (s.version > 1 ? ' <span class="hl-kind">corrected · v' + s.version + '</span>' : '') + '</th><td>' + (s.type === 'quarterly' ? 'Quarterly' : 'Monthly') + '</td><td>' + esc(X.dLabel(s.generated)) + '</td><td><span class="hl-rev hl-rev--' + st.toLowerCase().replace(/[^a-z]+/g, '-') + '">' + esc(st) + '</span></td><td>' + esc(r ? r.by : '—') + '</td><td>' + esc(r ? X.dLabel(r.date) : '—') + '</td><td><button class="txtlink" type="button" data-snap-open="' + s.id + '" >View report</button></td></tr>';
		}).join('') || '<tr><td colspan="7">No reports match.</td></tr>';
	}
	$$('select, input', f).forEach(function (el) { el.addEventListener(el.type === 'search' ? 'input' : 'change', rows); });
	f.addEventListener('submit', function (ev) { ev.preventDefault(); rows(); });
	$$('[data-sort]', root).forEach(function (b) {
		b.addEventListener('click', function () {
			var k = b.getAttribute('data-sort'); if (sortBy === k) { dir = -dir; } else { sortBy = k; dir = k === 'generated' ? -1 : 1; }
			$$('[data-sort]', root).forEach(function (x) { x.parentNode.setAttribute('aria-sort', x === b ? (dir < 0 ? 'descending' : 'ascending') : 'none'); });
			rows(); X.say('Sorted by ' + b.textContent.toLowerCase() + (dir < 0 ? ', newest first.' : '.'));
		});
	});
	/* category summaries use the snapshot's own preserved values */
	function getter(s) { return function (k, idx) { return idx === 'cur' ? s.values[k] : s.previous[k]; }; }
	function report(s) {
		var P = { idx: 'cur', prev: s.previous && Object.keys(s.previous).length ? 'prev' : null };
		var idxs = s.months.map(function (m) { return H.months.indexOf(m); }), pidx = idxs.map(function (i) { return i - idxs.length; });
		P.impact = X.impactFor(idxs); P.impactPrev = pidx[0] >= 0 ? X.impactFor(pidx) : null;
		var S = {}; H.cats.forEach(function (c) { S[c.id] = X.status(c.id, P, getter(s)); });
		var vs = versions(s.id), plabel = s.type === 'quarterly' ? 'the quarter before' : 'the month before';
		var changes = H.defs.map(function (d) { var c = P.prev ? X.change(s.values[d.key], s.previous[d.key]) : null; return { d: d, c: c }; }).filter(function (x) { return x.c && x.c.pct != null && x.c.abs !== 0 && x.d.key !== 'expenses'; });
		changes.sort(function (a, b) { return b.c.pct - a.c.pct; });
		var notable = changes.slice(0, 3).concat(changes.length > 3 ? [changes[changes.length - 1]] : []).filter(function (x, i, a) { return a.indexOf(x) === i; });
		var rv = reviews(s.id);
		var html = '<div class="hl-rep" id="rep-' + s.id + '"><div class="section-intro"><div><p class="eyebrow">' + (s.type === 'quarterly' ? 'Quarterly report' : 'Monthly report') + '</p><h2 id="rep-h">' + esc(s.label) + '</h2>' +
			'<p class="small">Generated ' + esc(X.dLabel(s.generated)) + ' · data as of ' + esc(X.dLabel(s.dataAsOf)) + ' · version ' + s.version + (vs.length > 1 ? ' of ' + vs.length : '') + '</p></div>' +
			'<div class="hl-rep__acts"><button class="btn minor" type="button" data-snap-print>Print</button><button class="btn minor" type="button" data-snap-pdf>Download as PDF</button><button class="btn minor" type="button" data-snap-csv>Download CSV</button></div></div>' +
			(s.version > 1 ? '<p class="callout">' + esc(s.note) + ' This corrected version was added on ' + esc(X.dLabel(s.generated)) + '. The original, as first reviewed, is kept: <button class="txtlink" type="button" data-snap-ver="' + s.id + ':1" aria-controls="report">view version 1</button>.</p>' : '') +
			(vs.length > 1 && s.version === 1 ? '<p class="callout">This is the original version. A later correction is in <button class="txtlink" type="button" data-snap-ver="' + s.id + ':' + vs[vs.length - 1].version + '" aria-controls="report">version ' + vs[vs.length - 1].version + '</button>.</p>' : '') +
			'<h3 class="dash-h3">Summary</h3><ul class="hl-status hl-status--rep">' + H.cats.map(function (c) { return '<li class="hl-st hl-st--' + S[c.id].s.toLowerCase().replace(/ /g, '-') + '"><div><span class="hl-st__n">' + esc(c.name) + '</span><span class="hl-st__s">' + esc(S[c.id].s) + '</span><span class="hl-st__w">' + esc(S[c.id].why) + '</span></div></li>'; }).join('') + '</ul>' +
			(notable.length ? '<h3 class="dash-h3">Notable changes on ' + plabel + '</h3><ul class="hl-notable">' + notable.map(function (x) { return '<li><b>' + esc(x.d.name) + '</b> ' + X.fmt(x.d.key, s.values[x.d.key]) + ' ' + X.chText(x.d.key, x.c) + '</li>'; }).join('') + '</ul>' : '') +
			'<h3 class="dash-h3">All figures</h3>' + H.cats.filter(function (c) { return c.id !== 'impact'; }).map(function (c) {
				return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(c.name) + '"><table class="dash-tbl hl-rep__t"><caption>' + esc(c.name) + '</caption><thead><tr><th scope="col">Measure</th><th scope="col">This period</th><th scope="col">' + (s.type === 'quarterly' ? 'Quarter before' : 'Month before') + '</th><th scope="col">Change</th></tr></thead><tbody>' +
					H.defs.filter(function (d) { return d.cat === c.id; }).map(function (d) { return '<tr><th scope="row">' + esc(d.name) + (d.kind !== 'measured' ? ' <span class="hl-kind">' + esc(d.kind) + '</span>' : '') + '</th><td>' + X.fmt(d.key, s.values[d.key]) + '</td><td>' + (P.prev ? X.fmt(d.key, s.previous[d.key]) : '—') + '</td><td>' + (P.prev ? X.chText(d.key, X.change(s.values[d.key], s.previous[d.key])) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
			}).join('') +
			'<h3 class="dash-h3">Review log</h3>' + (rv.length ? '<ul class="hl-reviews">' + rv.map(function (r) { return '<li><b>' + esc(r.status) + '</b> · ' + esc(r.by) + ', ' + esc(X.dLabel(r.date)) + (r.notes ? '<br>' + esc(r.notes) : '') + (r.task ? '<br><span class="small">Follow-up: ' + esc(r.task) + '</span>' : '') + (r.local ? ' <span class="hl-kind">saved here</span>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="muted">Not reviewed. Reviewing is optional; the report stays in the archive either way.</p>') +
			'<details class="hl-add"><summary>Record a review</summary><form class="form grp-form" data-snap-review data-demo-allow><div class="row"><label>Reviewed by <select name="by">' + H.people.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('') + '<option>Morgan Ellis (board)</option></select></label><label>Review date <input type="date" name="date" value="' + X.ASOF + '" required></label></div>' +
			'<div class="row"><label>Status <select name="status"><option>Reviewed</option><option>Follow-up needed</option></select></label><label>Related task or decision <input type="text" name="task" autocomplete="off"></label></div><label>Observations <textarea name="notes" rows="3"></textarea></label><div class="selected-actions"><button class="btn" type="submit">Save the review</button></div><p class="small muted">Saved in this browser for now.</p></form></details></div>';
		$('[data-snap-report]', root).innerHTML = html; open = s;
		var sec = $('#report', root); sec.hidden = false;
		$('[data-snap-review]', root).addEventListener('submit', function (ev) {
			ev.preventDefault(); var t = ev.target, a = X.load('eh-reviews', []);
			a.push({ snapshot: s.id, by: t.by.value, date: t.date.value, status: t.status.value, notes: t.notes.value, task: t.task.value, local: true }); X.save('eh-reviews', a);
			report(s); rows(); X.say('Review saved for ' + s.label + '.');
		});
	}
	function openId(id, ver, focus) {
		var vs = versions(id); if (!vs.length) { return; }
		var s = ver ? vs.filter(function (x) { return x.version === ver; })[0] : vs[vs.length - 1];
		report(s); X.say('Showing ' + s.label + (s.version > 1 ? ', version ' + s.version : '') + '.'); if (history.replaceState) { history.replaceState(null, '', '#' + id); }
		var h = $('#rep-h', root); if (focus !== false && h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); $('#report', root).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
	}
	function csv(s) {
		var lines = [['Report', 'Category', 'Measure', 'Kind', 'This period', 'Previous period', 'Change', 'Generated', 'Version']];
		H.defs.forEach(function (d) { var p = s.previous[d.key]; lines.push([s.label, X.CATNAME[d.cat], d.name, d.kind, s.values[d.key], p == null ? '' : p, p == null ? '' : s.values[d.key] - p, s.generated, s.version]); });
		var body = lines.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
		var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' })); a.download = 'foundation-health-' + s.id + (s.version > 1 ? '-v' + s.version : '') + '.csv';
		document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
		X.say('CSV downloaded.');
	}
	root.addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-snap-open],[data-snap-ver],[data-snap-print],[data-snap-pdf],[data-snap-csv]'); if (!b) { return; }
		if (b.hasAttribute('data-snap-open')) { openId(b.getAttribute('data-snap-open')); }
		else if (b.hasAttribute('data-snap-ver')) { var p = b.getAttribute('data-snap-ver').split(':'); openId(p[0], +p[1]); }
		else if (b.hasAttribute('data-snap-csv')) { csv(open); }
		else { document.body.classList.add('print-report'); if (b.hasAttribute('data-snap-pdf')) { X.say('In the print window, choose “Save as PDF”.'); } setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('print-report'); }, 500); }, b.hasAttribute('data-snap-pdf') ? 700 : 50); }
	});
	/* compare two reports side by side */
	var cf = $('[data-snap-compare]', root), L = latest().sort(function (a, b) { return a.months[0] < b.months[0] ? 1 : -1; });
	var opts = L.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
	cf.a.innerHTML = opts; cf.b.innerHTML = opts;
	cf.a.value = 'q-2026-Q4'; cf.b.value = 'q-2025-Q4';
	function compare() {
		var a = versions(cf.a.value).pop(), b = versions(cf.b.value).pop();
		$('[data-snap-compare-out]', root).innerHTML = '<div class="table-wrap" tabindex="0" role="region" aria-label="Two reports side by side"><table class="dash-tbl"><thead><tr><th scope="col">Measure</th><th scope="col">' + esc(a.label) + '</th><th scope="col">' + esc(b.label) + '</th><th scope="col">Difference</th></tr></thead><tbody>' +
			H.defs.map(function (d) { return '<tr><th scope="row">' + esc(d.name) + '</th><td>' + X.fmt(d.key, a.values[d.key]) + '</td><td>' + X.fmt(d.key, b.values[d.key]) + '</td><td>' + X.chText(d.key, X.change(a.values[d.key], b.values[d.key])) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
			(a.type !== b.type ? '<p class="small muted">A monthly and a quarterly report cover different lengths of time, so totals differ for that reason too.</p>' : '');
	}
	cf.addEventListener('change', compare); cf.addEventListener('submit', function (ev) { ev.preventDefault(); compare(); X.say('Comparison updated.'); });
	rows(); compare();
	var hash = location.hash.slice(1); if (/^[mq]-\d{4}/.test(hash)) { openId(hash, null, true); }
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.54 Growth timeline: metrics over time with milestone markers (Chart view, default) or the milestones
   as a story (History view); milestones can be added, edited and archived (kept in this browser). */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var X = window.EH_HEALTH, root = document.querySelector('[data-timeline]');
	if (!X || !root) { return; }
	var H = X.H, M = H.months, $ = X.$, $$ = X.$$, esc = X.esc;
	var sel = ['clubs_registered', 'guide_visits'], idx = X.range(0, M.length - 1), rangeKind = '24', cat = 'all';
	var ST = X.load('eh-ms', { added: [], edits: {}, archived: {} });
	function ms(all) {
		var list = H.milestones.map(function (m) { var e = ST.edits[m.id]; return e ? Object.assign({}, m, e) : m; }).concat(ST.added.map(function (m) { var e = ST.edits[m.id]; return e ? Object.assign({}, m, e) : m; }));
		return list.filter(function (m) { return all || !ST.archived[m.id]; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
	}
	function persist() { X.save('eh-ms', ST); }
	/* metric chooser: up to two */
	var box = $('[data-tl-metrics]', root);
	box.innerHTML = H.cats.filter(function (c) { return c.id !== 'impact'; }).map(function (c) {
		return '<div class="tl-mg"><p class="tl-mg__h">' + esc(c.name) + '</p>' + H.defs.filter(function (d) { return d.cat === c.id; }).map(function (d) { return '<label><input type="checkbox" value="' + d.key + '"' + (sel.indexOf(d.key) !== -1 ? ' checked' : '') + '> ' + esc(d.name) + '</label>'; }).join('') + '</div>';
	}).join('');
	function lock() { $$('input', box).forEach(function (i) { i.disabled = !i.checked && sel.length >= 2; }); }
	box.addEventListener('change', function (ev) {
		var i = ev.target; if (i.checked) { sel.push(i.value); } else { sel = sel.filter(function (k) { return k !== i.value; }); }
		if (!sel.length) { sel = [i.value]; i.checked = true; X.say('Keep at least one measure.'); }
		lock(); draw();
	});
	$$('[data-month-opts]', root).forEach(function (s, k) { s.innerHTML = M.map(function (m) { return '<option value="' + m + '">' + esc(X.mName(m)) + '</option>'; }).join(''); s.value = k ? M[M.length - 1] : M[0]; });
	$$('[data-tl-range]', root).forEach(function (b) {
		b.addEventListener('click', function () {
			rangeKind = b.getAttribute('data-tl-range'); $$('[data-tl-range]', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
			$('[data-tl-custom]', root).hidden = rangeKind !== 'custom';
			if (rangeKind === '12') { idx = X.range(M.length - 12, M.length - 1); } else if (rangeKind !== 'custom') { idx = X.range(0, M.length - 1); }
			draw();
		});
	});
	$('[data-tl-custom]', root).addEventListener('submit', function (ev) { ev.preventDefault(); var a = M.indexOf(this.from.value), b = M.indexOf(this.to.value); if (a > b) { var t = a; a = b; b = t; } idx = X.range(a, b); draw(); X.say('Showing ' + X.span(idx) + '.'); });
	var norm = $('[data-tl-norm]', root); norm.addEventListener('change', draw);
	/* milestone categories */
	var cats = $('[data-tl-cats]', root);
	cats.innerHTML = '<span class="tl-cats__l">Milestones:</span>' + [['all', 'All']].concat(H.milestoneCategories.map(function (c) { return [c, c]; })).map(function (c) { return '<button type="button" class="near-view__b" data-tl-cat="' + esc(c[0]) + '" aria-pressed="' + (c[0] === 'all') + '" aria-controls="tl-chartview">' + esc(c[1]) + '</button>'; }).join('');
	cats.addEventListener('click', function (ev) { var b = ev.target.closest('[data-tl-cat]'); if (!b) { return; } cat = b.getAttribute('data-tl-cat'); $$('[data-tl-cat]', cats).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); history(); });
	function catKey(c) { return c.toLowerCase().replace(/[^a-z]+/g, '-'); }
	function draw() {
		var L = idx.map(function (i) { return M[i]; }), units = sel.map(function (k) { return X.DEF[k].unit; }), dual = sel.length === 2 && units[0] !== units[1];
		norm.closest('label').hidden = sel.length < 2;
		var useNorm = norm.checked && sel.length === 2;
		var S = sel.map(function (k, i) {
			var s = X.series(k, idx);
			if (useNorm) { var base = s.values.filter(function (v) { return v; })[0] || 1; s.values = s.values.map(function (v) { return v / base * 100; }); s.unit = 'index'; delete s.key; s.name += ' (start = 100)'; }
			else if (dual && i === 1) { s.axis = 'right'; }
			return s;
		});
		var marks = ms().filter(function (m) { return (cat === 'all' || m.category === cat) && L.indexOf(m.date.slice(0, 7)) !== -1; }).map(function (m) { return { i: L.indexOf(m.date.slice(0, 7)), id: m.id, title: m.title, date: m.date, cat: catKey(m.category) }; });
		X.chart($('[data-tl-chart]', root), { labels: L, series: S, markers: marks, height: 300, title: S.map(function (s) { return s.name; }).join(' and ') + ', ' + X.span(idx) });
		$('[data-tl-table]', root).innerHTML = X.table(L, S);
		var note = [];
		if (rangeKind === '60' || rangeKind === 'all') { note.push('History starts in January 2025, so this shows everything there is.'); }
		if (dual && !useNorm) { note.push('The two measures use different units, so each has its own scale (left and right). Tick “Compare as change” to see them on one scale.'); }
		note.push(marks.length + ' milestone' + (marks.length === 1 ? '' : 's') + ' in this range.');
		$('[data-tl-note]', root).textContent = note.join(' ');
	}
	var panel = $('[data-tl-panel]', root); panel.id = 'tl-panel';
	function show(id) {
		var m = ms(true).filter(function (x) { return x.id === id; })[0]; if (!m) { return; }
		panel.innerHTML = (m.image ? '<img src="' + esc(X.img(m.image)) + '" alt="" loading="lazy">' : '') + '<div><p class="eyebrow">' + esc(m.category) + ' · ' + esc(X.dLabel(m.date)) + (m.visibility === 'internal' ? ' · internal' : '') + '</p><h3>' + esc(m.title) + '</h3><p>' + esc(m.desc || '') + '</p>' +
			(m.program ? '<p class="small"><b>Related:</b> ' + esc(m.program) + '</p>' : '') + (m.href ? '<p><a class="txtlink" href="' + esc(m.href) + '">Read more</a></p>' : '') +
			'<p class="small muted">Milestones show when something happened. A change in the figures afterwards may have other causes.</p><button class="btn minor" type="button" data-tl-close aria-controls="tl-panel">Close</button></div>';
		panel.hidden = false; X.say(m.title + ', ' + X.dLabel(m.date) + '.'); var h = $('h3', panel); h.setAttribute('tabindex', '-1'); h.focus();
		$$('.tl-mark', root).forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-tl-ms') === id); });
	}
	root.addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-tl-ms],[data-tl-close],[data-ms-edit],[data-ms-archive],[data-ms-restore],[data-tl-view]'); if (!b) { return; }
		if (b.hasAttribute('data-tl-ms')) { show(b.getAttribute('data-tl-ms')); }
		else if (b.hasAttribute('data-tl-close')) { panel.hidden = true; var on = $('.tl-mark.is-on', root); if (on) { on.classList.remove('is-on'); on.focus(); } }
		else if (b.hasAttribute('data-tl-view')) { var v = b.getAttribute('data-tl-view'); $$('[data-tl-view]', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('[data-tl-chartview]', root).hidden = v !== 'chart'; $('[data-tl-history]', root).hidden = v !== 'history'; if (v === 'history') { history(); } }
		else if (b.hasAttribute('data-ms-edit')) { edit(b.getAttribute('data-ms-edit')); }
		else if (b.hasAttribute('data-ms-archive')) { ST.archived[b.getAttribute('data-ms-archive')] = 1; persist(); refresh(); X.say('Milestone archived. You can restore it from the archived list.'); }
		else if (b.hasAttribute('data-ms-restore')) { delete ST.archived[b.getAttribute('data-ms-restore')]; persist(); refresh(); X.say('Milestone restored.'); }
	});
	function history() {
		$('[data-tl-history]', root).innerHTML = '<ol class="tl-hist">' + ms().filter(function (m) { return cat === 'all' || m.category === cat; }).map(function (m) {
			return '<li class="tl-hist__i">' + (m.image ? '<img src="' + esc(X.img(m.image)) + '" alt="" loading="lazy">' : '') + '<div><p class="eyebrow">' + esc(X.dLabel(m.date)) + ' · ' + esc(m.category) + (m.visibility === 'internal' ? ' · internal' : '') + '</p><h3>' + esc(m.title) + '</h3><p>' + esc(m.desc || '') + '</p>' + (m.href ? '<a class="txtlink" href="' + esc(m.href) + '">Read more</a>' : '') + '</div></li>';
		}).join('') + '</ol>';
	}
	/* administration */
	var form = $('[data-ms-form]', root), sortSel = $('[data-ms-sort]', root);
	form.category.innerHTML = H.milestoneCategories.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
	function li(m, archived) { return '<li class="ms-i"><div><p class="eyebrow">' + esc(X.dLabel(m.date)) + ' · ' + esc(m.category) + (m.visibility === 'internal' ? ' · internal' : '') + '</p><b>' + esc(m.title) + '</b></div><div class="ms-i__acts">' + (archived ? '<button class="txtlink" type="button" data-ms-restore="' + esc(m.id) + '">Restore</button>' : '<button class="txtlink" type="button" data-ms-edit="' + esc(m.id) + '">Edit</button><button class="txtlink" type="button" data-ms-archive="' + esc(m.id) + '">Archive</button>') + '</div></li>'; }
	function list() {
		var a = ms(); if (sortSel.value === 'desc') { a = a.slice().reverse(); }
		$('[data-ms-list]', root).innerHTML = a.map(function (m) { return li(m, false); }).join('');
		var ar = ms(true).filter(function (m) { return ST.archived[m.id]; });
		$('[data-ms-archived-list]', root).innerHTML = ar.map(function (m) { return li(m, true); }).join('') || '<li class="muted">Nothing archived.</li>';
	}
	sortSel.addEventListener('change', list);
	var arBtn = $('[data-ms-archived]', root);
	arBtn.addEventListener('click', function () { var o = arBtn.getAttribute('aria-expanded') !== 'true'; arBtn.setAttribute('aria-expanded', String(o)); $('[data-ms-archived-list]', root).hidden = !o; arBtn.textContent = o ? 'Hide archived' : 'Show archived'; });
	function edit(id) {
		var m = ms(true).filter(function (x) { return x.id === id; })[0]; if (!m) { return; }
		['title', 'date', 'category', 'desc', 'program', 'image', 'visibility'].forEach(function (k) { if (form[k]) { form[k].value = m[k] || ''; } });
		form.link.value = /^https?:/.test(m.href || '') ? m.href : ''; form.id.value = m.id;
		$('[data-ms-form-title]', root).textContent = 'Edit “' + m.title + '”'; $('[data-ms-submit]', root).textContent = 'Save changes'; $('[data-ms-cancel]', root).hidden = false;
		form.title.focus(); X.say('Editing “' + m.title + '”.');
	}
	function reset() { form.reset(); form.id.value = ''; $('[data-ms-form-title]', root).textContent = 'Add a Foundation milestone'; $('[data-ms-submit]', root).textContent = 'Add the milestone'; $('[data-ms-cancel]', root).hidden = true; }
	$('[data-ms-cancel]', root).addEventListener('click', function () { reset(); X.say('Editing cancelled.'); });
	form.addEventListener('submit', function (ev) {
		ev.preventDefault();
		var d = { title: form.title.value.trim(), date: form.date.value, category: form.category.value, desc: form.desc.value.trim(), program: form.program.value.trim(), image: form.image.value, visibility: form.visibility.value };
		if (form.link.value) { d.href = form.link.value; }
		if (!d.title || !d.date) { X.say('Add a title and a date.'); return; }
		if (form.id.value) { ST.edits[form.id.value] = d; X.say('Milestone updated.'); }
		else { d.id = 'u-' + Date.now().toString(36); ST.added.push(d); X.say('Milestone added' + (d.date.slice(0, 7) > M[M.length - 1] ? '. It is after the last month of figures, so it shows in History.' : '.')); }
		persist(); reset(); refresh();
	});
	function refresh() { list(); draw(); if (!$('[data-tl-history]', root).hidden) { history(); } }
	lock(); refresh();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.54 Strategy & Planning: Strategic Initiatives tracker (seed from health.json; changes kept in this browser).
   Shortlisted opportunities (eh-opx) can become initiatives; launched ones can add a Growth Timeline milestone (eh-ms). */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var dEl = document.getElementById('eh-init-data');
	function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
	function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	/* counts on Katie's Home and the Strategy page */
	function all(D) { var st = load('eh-init', { added: [], edits: {}, removed: {} }); return D.initiatives.concat(st.added).map(function (i) { return st.edits[i.id] ? Object.assign({}, i, st.edits[i.id]) : i; }).filter(function (i) { return !st.removed[i.id]; }); }
	if (!dEl) {
		var hc = document.querySelector('[data-init-count]');
		if (hc) { var hd = document.getElementById('eh-health-data'); /* the home page carries no initiative data; read the saved ones */ var n = 6 + load('eh-init', { added: [] }).added.length; hc.textContent = '(' + n + ' initiatives)'; }
		return;
	}
	var D = JSON.parse(dEl.textContent), LK = {}; (D.links || []).forEach(function (l) { LK[l.k] = l.href; });
	var root = document.querySelector('[data-initiatives]');
	var sp = document.querySelector('[data-sp-count]');
	if (sp) { var A0 = all(D); sp.textContent = A0.length + ' initiatives · ' + A0.filter(function (i) { return i.status === 'In Progress'; }).length + ' in progress · ' + A0.filter(function (i) { return i.status === 'Launched'; }).length + ' launched'; }
	if (!root) { return; }
	var ST = load('eh-init', { added: [], edits: {}, removed: {} }), P = {}, show = 'all';
	D.people.forEach(function (p) { P[p.id] = p.name; });
	function persist() { save('eh-init', ST); }
	function dl(s) { return s ? new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'; }
	function list() {
		var L = all(D), counts = {};
		L.forEach(function (i) { counts[i.status] = (counts[i.status] || 0) + 1; });
		document.querySelector('[data-init-stages]').innerHTML = [['all', 'All (' + L.length + ')']].concat(D.stages.map(function (s) { return [s, s + ' (' + (counts[s] || 0) + ')']; })).map(function (s) { return '<button type="button" class="near-view__b" data-init-show="' + esc(s[0]) + '" aria-pressed="' + (s[0] === show) + '" aria-controls="in-list">' + esc(s[1]) + '</button>'; }).join('');
		var ms = load('eh-ms', { added: [] }), mids = {}; D.milestones.concat(ms.added || []).forEach(function (m) { mids[m.id] = m; });
		var rows = L.filter(function (i) { return show === 'all' || i.status === show; }).sort(function (a, b) { return D.stages.indexOf(a.status) - D.stages.indexOf(b.status); });
		document.querySelector('[data-init-list]').innerHTML = rows.map(function (i) {
			var m = i.milestone && mids[i.milestone], late = i.target && i.target < D.asOf && D.stages.indexOf(i.status) < 4;
			return '<article class="in-card in-card--' + esc(i.status.toLowerCase().replace(/[^a-z]+/g, '-')) + '" id="' + esc(i.id) + '"><div class="hm-item__top"><span class="hl-stage">' + esc(i.status) + '</span><span class="hm-type">' + esc(i.audience) + '</span>' + (late ? '<span class="hm-due hm-due--over">Past its target</span>' : '') + '</div>' +
				'<h3>' + esc(i.name) + '</h3><p>' + esc(i.desc) + '</p><dl class="hm-dl"><div><dt>Owner</dt><dd>' + esc(P[i.owner] || i.owner) + '</dd></div><div><dt>Target</dt><dd>' + esc(dl(i.target)) + '</dd></div></dl>' +
				(i.notes && i.notes.length ? '<ul class="hm-notes">' + i.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') +
				(i.links && i.links.length ? '<ul class="in-links">' + i.links.map(function (h) { return '<li><a href="' + esc(h.href) + '">' + esc(h.t) + '</a></li>'; }).join('') + '</ul>' : '') +
				'<div class="hm-acts"><button class="txtlink" type="button" data-init-edit="' + esc(i.id) + '">Edit</button><button class="txtlink" type="button" data-init-remove="' + esc(i.id) + '">Remove</button>' +
				(m ? '<a class="txtlink" href="' + esc(LK.timeline) + '#milestones">Milestone: ' + esc(m.title) + '</a>' : (i.status === 'Launched' || i.status === 'Completed / Closed') ? '<button class="txtlink" type="button" data-init-ms="' + esc(i.id) + '">Add a milestone to the timeline</button>' : '') + '</div></article>';
		}).join('') || '<p class="muted">No initiatives at this status.</p>';
		var opx = load('eh-opx', { list: [] }), from = {}; L.forEach(function (i) { if (i.from) { from[i.from] = i; } });
		document.querySelector('[data-init-shortlist]').innerHTML = (opx.list || []).filter(function (id) { return D.opps[id]; }).map(function (id) {
			var o = D.opps[id]; return '<li class="ms-i"><div><p class="eyebrow">' + esc(o.aud) + '</p><b>' + esc(o.t) + '</b><p class="small">' + esc(o.d) + '</p></div><div class="ms-i__acts">' + (from[id] ? '<span class="small muted">An initiative: ' + esc(from[id].name) + '</span>' : '<button class="btn minor" type="button" data-init-from="' + esc(id) + '" aria-controls="add-h">Make it an initiative</button>') + '</div></li>';
		}).join('') || '<li class="muted">Nothing shortlisted in this browser yet. Use “Add to shortlist” in <a href="' + esc(LK.opps) + '">Foundation Growth Opportunities</a>.</li>';
	}
	var f = document.querySelector('[data-init-form]');
	f.audience.innerHTML = D.audiences.concat(['Other']).map(function (a) { return '<option>' + esc(a) + '</option>'; }).join('');
	f.status.innerHTML = D.stages.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
	f.owner.innerHTML = D.people.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
	function reset() { f.reset(); f.id.value = ''; f.from.value = ''; document.querySelector('[data-init-form-title]').textContent = 'Add an initiative'; document.querySelector('[data-init-submit]').textContent = 'Add the initiative'; document.querySelector('[data-init-cancel]').hidden = true; }
	function edit(i) {
		f.name.value = i.name; f.desc.value = i.desc || ''; f.audience.value = i.audience; f.status.value = i.status; f.owner.value = i.owner; f.target.value = i.target || '';
		f.notes.value = (i.notes || []).join('\n'); var h = (i.links || [])[0] || { t: '', href: '' }; f.linkText.value = h.t; f.link.value = h.href; f.id.value = i.id || ''; f.from.value = i.from || '';
		document.querySelector('[data-init-form-title]').textContent = i.id ? 'Edit “' + i.name + '”' : 'New initiative from the shortlist';
		document.querySelector('[data-init-submit]').textContent = i.id ? 'Save changes' : 'Add the initiative'; document.querySelector('[data-init-cancel]').hidden = false;
		document.getElementById('add').scrollIntoView({ behavior: 'smooth', block: 'start' }); f.name.focus({ preventScroll: true }); say(i.id ? 'Editing “' + i.name + '”.' : 'Fill in the new initiative below.');
	}
	document.querySelector('[data-init-cancel]').addEventListener('click', function () { reset(); say('Editing cancelled.'); });
	f.addEventListener('submit', function (ev) {
		ev.preventDefault();
		var d = { name: f.name.value.trim(), desc: f.desc.value.trim(), audience: f.audience.value, status: f.status.value, owner: f.owner.value, target: f.target.value, notes: f.notes.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), links: f.link.value ? [{ t: f.linkText.value || 'Related link', href: f.link.value }] : [] };
		if (!d.name) { say('Give the initiative a name.'); return; }
		if (f.id.value) { var old = all(D).filter(function (i) { return i.id === f.id.value; })[0]; d.milestone = old.milestone || ''; d.from = old.from; ST.edits[f.id.value] = d; say('Initiative updated.'); }
		else { d.id = 'iu-' + Date.now().toString(36); d.from = f.from.value; d.milestone = ''; ST.added.push(d); say('Initiative added.'); }
		persist(); reset(); list();
	});
	root.addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-init-show],[data-init-edit],[data-init-remove],[data-init-from],[data-init-ms],[data-init-reset]'); if (!b) { return; }
		if (b.hasAttribute('data-init-show')) { show = b.getAttribute('data-init-show'); list(); return; }
		if (b.hasAttribute('data-init-reset')) { ST = { added: [], edits: {}, removed: {} }; persist(); list(); say('The sample initiatives are back as they were.'); return; }
		if (b.hasAttribute('data-init-from')) { var o = D.opps[b.getAttribute('data-init-from')]; edit({ name: o.t, desc: o.d, audience: o.aud, status: 'Under Consideration', owner: 'katie', from: b.getAttribute('data-init-from') }); return; }
		var id = b.getAttribute('data-init-edit') || b.getAttribute('data-init-remove') || b.getAttribute('data-init-ms'), i = all(D).filter(function (x) { return x.id === id; })[0]; if (!i) { return; }
		if (b.hasAttribute('data-init-edit')) { edit(i); }
		else if (b.hasAttribute('data-init-remove')) { ST.removed[id] = 1; persist(); list(); say('Removed. “Restore the sample initiatives” brings the examples back.'); }
		else {
			var ms = load('eh-ms', { added: [], edits: {}, archived: {} }), mid = 'u-' + id;
			ms.added = ms.added || []; ms.added.push({ id: mid, date: i.target && i.target <= D.asOf ? i.target : D.asOf, title: i.name + ' launched', category: 'Program', desc: i.desc, program: i.name, image: '', href: LK.initiatives + '#' + id, visibility: 'internal' });
			save('eh-ms', ms); ST.edits[id] = Object.assign({}, i, { milestone: mid }); persist(); list(); say('Milestone added to the Growth Timeline.');
		}
	});
	list();
	if (location.hash && document.getElementById(location.hash.slice(1))) { document.getElementById(location.hash.slice(1)).scrollIntoView(); }
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.55 Project Hub (Alex's brief): shared updates, actions, decisions and the launch plan for Alex and Katie.
   Data is stored on the site (/wp-json/eh/v1/project) so both see the same thing; "Viewing as" is remembered
   in this browser and is a convenience, not a login. Refreshes every 30 seconds while the page is open. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var API = '/wp-json/eh/v1/project', KEY = 'eh-pj-me';
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function say(t) { if (window.gmDemoSay) { window.gmDemoSay(t); } }
	function me() { try { var v = localStorage.getItem(KEY); return v === 'alex' || v === 'katie' ? v : 'katie'; } catch (e) { return 'katie'; } }
	function setMe(v) { try { localStorage.setItem(KEY, v); } catch (e) { } }
	var NAME = { alex: 'Alex', katie: 'Katie', both: 'Alex and Katie' };
	function other(p) { return p === 'alex' ? 'katie' : 'alex'; }
	function when(t) { if (!t) { return ''; } var d = new Date(t); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
	function day(s) { return s ? new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
	var OPEN = { action: ['To Do', 'In Progress', 'Waiting / Blocked'], decision: ['Open', 'Discussing'], milestone: ['Planned', 'In Progress', 'Blocked'], update: [''] };
	var STAT = { action: ['To Do', 'In Progress', 'Waiting / Blocked', 'Done'], decision: ['Open', 'Discussing', 'Decided', 'Deferred'], milestone: ['Planned', 'In Progress', 'Complete', 'Blocked'] };
	var TYPE = { update: 'Update', action: 'Action', decision: 'Decision', milestone: 'Milestone' };
	/* ---- shared model helpers ---- */
	function comments(S, id) { return S.comments.filter(function (c) { return c.item === id; }); }
	function readAt(S, id, p) { var r = S.reads && S.reads[id]; return r && r[p] ? r[p] : ''; }
	function activity(S, it, p) { /* latest thing the other person did on this item */
		var t = it.by !== p ? it.created : '';
		if (it.updatedBy && it.updatedBy !== p && it.updated > t) { t = it.updated; }
		comments(S, it.id).forEach(function (c) { if (c.by !== p && c.created > t) { t = c.created; } });
		return t;
	}
	function isOpen(it) { return it.type === 'update' ? true : OPEN[it.type].indexOf(it.status) !== -1; }
	function forMe(it, p) { return it.to === p || it.to === 'both' || it.by === p; }
	function unread(S, it, p) { var a = activity(S, it, p); return !!a && a > readAt(S, it.id, p); }
	function newComments(S, it, p) { var r = readAt(S, it.id, p); return comments(S, it.id).filter(function (c) { return c.by !== p && c.created > r; }).length; }
	function inbox(S, p) { return S.items.filter(function (it) { return it.type !== 'milestone' || it.to === p; }).filter(function (it) { return (forMe(it, p) || newComments(S, it, p)) && unread(S, it, p); }); }
	function summary(S, p) {
		var ib = inbox(S, p), ms = S.items.filter(function (i) { return i.type === 'milestone' && OPEN.milestone.indexOf(i.status) !== -1; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
		return { updates: ib.filter(function (i) { return i.type === 'update'; }).length, inbox: ib.length,
			actions: S.items.filter(function (i) { return i.type === 'action' && i.to === p && isOpen(i); }).length,
			decisions: S.items.filter(function (i) { return i.type === 'decision' && i.to === p && isOpen(i); }).length,
			next: ms[0] ? ms[0].title : '' };
	}
	function get() { return fetch(API, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }); }
	function post(body) { body.me = me(); return fetch(API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) { throw new Error(j && j.message ? j.message : 'That didn’t save. Please try again.'); } return j; }); }); }

	/* ---- the shortcut card on Katie's Home ---- */
	var card = document.querySelector('[data-pj-card]');
	if (card) {
		var csel = card.querySelector('[data-pj-me]');
		function cardDraw(S) { var p = me(), s = summary(S, p); csel.value = p;
			card.querySelector('[data-pj-card-body]').innerHTML = '<ul class="pj-card__list"><li><b>' + s.updates + '</b> new update' + (s.updates === 1 ? '' : 's') + ' for ' + NAME[p] + '</li><li><b>' + s.actions + '</b> open action' + (s.actions === 1 ? '' : 's') + ' assigned to ' + NAME[p] + '</li><li><b>' + s.decisions + '</b> decision' + (s.decisions === 1 ? '' : 's') + ' awaiting ' + NAME[p] + '</li>' + (s.next ? '<li>Next milestone: <b>' + esc(s.next) + '</b></li>' : '') + '</ul>'; }
		var CS = null;
		csel.addEventListener('change', function () { setMe(csel.value); if (CS) { cardDraw(CS); } });
		get().then(function (S) { CS = S; cardDraw(S); }).catch(function () { card.querySelector('[data-pj-card-body]').innerHTML = '<p class="muted">The Project Hub couldn’t load just now.</p>'; });
	}
	var root = document.querySelector('[data-project]');
	if (!root) { return; }

	var S = null, tab = 'inbox', filter = 'unread', showDone = false, open = null, collapsed = {}, q = { text: '', type: 'all', status: 'all', to: 'all', by: 'all', phase: 'all', read: 'all', state: 'all' };
	var sel = root.querySelector('[data-pj-me]'), main = root.querySelector('[data-pj-main]'), sync = root.querySelector('[data-pj-sync]');
	sel.value = me();
	sel.addEventListener('change', function () { setMe(sel.value); draw(); say('Viewing as ' + NAME[sel.value] + '.'); });
	function phaseName(id) { var p = S.phases.filter(function (x) { return x.id === id; })[0]; return p ? p.name : ''; }
	function msName(id) { var m = S.items.filter(function (x) { return x.id === id; })[0]; return m ? m.title : ''; }
	function chip(it) { return '<span class="pj-type pj-type--' + it.type + '">' + TYPE[it.type] + '</span>' + (it.draft ? '<span class="pj-draft">Draft</span>' : ''); }
	function row(it) {
		var p = me(), n = comments(S, it.id).length, nc = newComments(S, it, p), un = unread(S, it, p), last = [it.updated].concat(comments(S, it.id).map(function (c) { return c.created; })).sort().pop();
		var who = it.type === 'update' ? NAME[it.by] + ' → ' + NAME[it.to] : it.type === 'decision' ? 'Decision owner: ' + NAME[it.to] : it.type === 'milestone' ? 'Responsible: ' + NAME[it.to] : 'Assigned to ' + NAME[it.to];
		return '<li class="pj-row' + (un ? ' is-unread' : '') + '"><div class="pj-row__top">' + chip(it) + (it.status ? '<span class="pj-st">' + esc(it.status) + '</span>' : '') + (un ? '<span class="pj-new">' + (nc ? nc + ' new comment' + (nc === 1 ? '' : 's') : 'New') + '</span>' : '') + '</div>' +
			'<h3><button type="button" class="pj-open" data-pj-open="' + it.id + '" >' + esc(it.title) + '</button></h3>' +
			'<p class="pj-meta">' + esc(who) + (it.due ? ' · ' + (it.type === 'milestone' ? 'Planned ' : 'Due ') + esc(day(it.due)) : '') + (it.phase ? ' · ' + esc(phaseName(it.phase)) : '') + ' · ' + n + ' comment' + (n === 1 ? '' : 's') + ' · latest ' + esc(when(last)) + '</p>' +
			'<div class="pj-row__acts">' + (un ? '<button class="txtlink pj-ack" type="button" data-pj-read="' + it.id + '">Mark read</button>' : '') + '<button class="txtlink pj-ack" type="button" data-pj-edit-open="' + it.id + '">Edit</button><button class="txtlink pj-ack pj-delbtn" type="button" data-pj-del-open="' + it.id + '">Delete</button></div></li>';
	}
	function list(items, empty) { return items.length ? '<ul class="pj-list">' + items.map(row).join('') + '</ul>' : '<p class="muted pj-empty">' + empty + '</p>'; }
	function latest(it) { return [it.updated].concat(comments(S, it.id).map(function (c) { return c.created; })).sort().pop(); }
	function byLatest(a, b) { return latest(a) < latest(b) ? 1 : -1; }
	function chips(name, opts, cur) { return '<div class="hl-chips" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button type="button" class="near-view__b" data-pj-f="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" aria-controls="pj-main">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
	function viewInbox() {
		var p = me(), ib = inbox(S, p), rel = S.items.filter(function (it) { return forMe(it, p) && it.type !== 'milestone'; });
		var sets = {
			unread: ib, read: rel.filter(function (it) { return !unread(S, it, p); }),
			updates: rel.filter(function (it) { return it.type === 'update'; }),
			mine: S.items.filter(function (it) { return it.to === p && it.type !== 'update' && isOpen(it); }),
			comments: S.items.filter(function (it) { return newComments(S, it, p); }),
			all: S.items.slice()
		};
		var L = (sets[filter] || ib).slice().sort(byLatest);
		return '<div class="section-intro"><div><p class="eyebrow">Inbox · ' + NAME[p] + '</p><h2>' + (ib.length ? ib.length + ' thing' + (ib.length === 1 ? '' : 's') + ' for you' : 'You&rsquo;re all caught up') + '</h2></div></div>' +
			chips('Inbox filter', [['unread', 'Unread (' + ib.length + ')'], ['read', 'Show read'], ['updates', 'Updates'], ['mine', 'Assigned to me'], ['comments', 'New comments'], ['all', 'All activity']], filter) +
			list(L, filter === 'unread' ? 'Nothing new. Use “Show read” to find earlier items.' : 'Nothing here.');
	}
	function viewWork() {
		var p = me(), A = S.items.filter(function (i) { return i.type === 'action' && (showDone || isOpen(i)); }), Dd = S.items.filter(function (i) { return i.type === 'decision' && (showDone || isOpen(i)); });
		function mineFirst(a, b) { return (b.to === p) - (a.to === p) || (a.due || '9') .localeCompare(b.due || '9'); }
		return '<div class="section-intro"><div><p class="eyebrow">Actions &amp; Decisions</p><h2>What&rsquo;s outstanding.</h2></div><label class="tl-norm"><input type="checkbox" data-pj-done' + (showDone ? ' checked' : '') + '> Show done and decided</label></div>' +
			'<div class="hl-two"><div><h3 class="dash-h3">Actions</h3>' + list(A.sort(mineFirst), 'No open actions.') + '</div><div><h3 class="dash-h3">Decisions</h3>' + list(Dd.sort(mineFirst), 'No open decisions.') + '</div></div>';
	}
	function progress(items) { var t = items.length, d = items.filter(function (i) { return !isOpen(i) && i.status !== 'Deferred'; }).length; return { t: t, d: d, pct: t ? Math.round(d / t * 100) : 0 }; }
	function bar(pr, label) { return '<div class="pj-prog"><div class="pj-prog__bar" role="img" aria-label="' + esc(label) + ': ' + pr.d + ' of ' + pr.t + ' done"><span style="width:' + pr.pct + '%"></span></div><span class="small">' + pr.d + ' of ' + pr.t + ' done</span></div>'; }
	var phaseEdit = null, phaseDel = null;
	function viewPlan() {
		var work = S.items.filter(function (i) { return i.type !== 'update'; });
		var html = '<div class="section-intro"><div><p class="eyebrow">Implementation Plan</p><h2>Where we&rsquo;re going and what&rsquo;s left.</h2></div></div>' + bar(progress(work), 'Whole project');
		var P = S.phases.slice().sort(function (a, b) { return a.order - b.order; });
		if (work.some(function (i) { return !i.phase; })) { P.push({ id: '', name: 'No phase', desc: 'Milestones, actions and decisions that aren’t in a phase.', order: 0, none: true }); }
		P.forEach(function (ph, pi) {
			var its = work.filter(function (i) { return (i.phase || '') === ph.id; }), ms = its.filter(function (i) { return i.type === 'milestone'; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
			var pr = progress(its), key = ph.id || 'none', c = collapsed[key], real = P.filter(function (x) { return !x.none; }).length;
			html += '<article class="pj-phase"><div class="pj-phase__top"><h3 class="pj-phase__h"><button type="button" data-pj-phase="' + key + '" aria-expanded="' + !c + '" aria-controls="pj-ph-' + key + '">' + (ph.none ? '' : 'Phase ' + ph.order + ' · ') + esc(ph.name) + '</button></h3>' +
				(ph.none ? '' : '<div class="pj-phase__tools"><button type="button" class="txtlink" data-pj-ph-edit="' + ph.id + '" aria-expanded="' + (phaseEdit === ph.id) + '" aria-controls="pj-phf-' + ph.id + '">Edit</button><button type="button" class="pj-mv" data-pj-ph-move="' + ph.id + '" data-dir="up" aria-label="Move phase up"' + (pi ? '' : ' disabled') + '>↑</button><button type="button" class="pj-mv" data-pj-ph-move="' + ph.id + '" data-dir="down" aria-label="Move phase down"' + (pi < real - 1 ? '' : ' disabled') + '>↓</button><button type="button" class="txtlink pj-delbtn" data-pj-ph-del="' + ph.id + '">Delete</button></div>') + '</div>' +
				(phaseDel === ph.id ? '<p class="pj-del">Delete “' + esc(ph.name) + '”? Its ' + its.length + ' item' + (its.length === 1 ? '' : 's') + ' will stay, under “No phase”. <button class="btn minor" type="button" data-pj-ph-del-yes="' + ph.id + '">Delete the phase</button> <button class="txtlink" type="button" data-pj-ph-del-no>Keep it</button></p>' : '') +
				(phaseEdit === ph.id ? '<form class="hm-form pj-phf" id="pj-phf-' + ph.id + '" data-pj-phform="' + ph.id + '" data-demo-allow><label>Name <input type="text" name="name" value="' + esc(ph.name) + '" maxlength="120" required></label><label class="hm-grow">Description <input type="text" name="desc" value="' + esc(ph.desc || '') + '" maxlength="600"></label><button class="btn minor" type="submit">Save</button><button class="txtlink" type="button" data-pj-ph-cancel>Cancel</button></form>' : '') +
				bar(pr, ph.name) +
				'<div id="pj-ph-' + key + '"' + (c ? ' hidden' : '') + '><p class="small muted">' + esc(ph.desc || '') + '</p><ol class="pj-ms">' + ms.map(function (m, k) {
					var linked = S.items.filter(function (i) { return i.milestone === m.id; });
					return '<li class="pj-ms__i pj-ms__i--' + m.status.toLowerCase().replace(/[^a-z]+/g, '-') + '"><div class="pj-ms__main"><button type="button" class="pj-open" data-pj-open="' + m.id + '" >' + esc(m.title) + '</button>' +
						'<span class="small muted"><span class="pj-owner pj-owner--' + m.to + '">' + esc(NAME[m.to]) + '</span>' + (m.due ? ' · ' + esc(day(m.due)) : '') + (comments(S, m.id).length ? ' · ' + comments(S, m.id).length + ' comments' : '') + '</span>' +
						(linked.length ? '<ul class="pj-linked">' + linked.map(function (l) { return '<li>' + chip(l) + ' <button type="button" class="pj-open" data-pj-open="' + l.id + '" >' + esc(l.title) + '</button> <span class="pj-owner pj-owner--' + l.to + '">' + esc(NAME[l.to]) + '</span> <span class="small muted">' + esc(l.status) + '</span></li>'; }).join('') + '</ul>' : '') + '</div>' +
						'<div class="pj-ms__acts"><label class="screen-reader-text" for="pjs-' + m.id + '">Status</label><select id="pjs-' + m.id + '" data-pj-status="' + m.id + '">' + STAT.milestone.map(function (s) { return '<option' + (s === m.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
						'<button type="button" class="pj-mv" data-pj-move="' + m.id + '" data-dir="up" aria-label="Move up"' + (k ? '' : ' disabled') + '>↑</button><button type="button" class="pj-mv" data-pj-move="' + m.id + '" data-dir="down" aria-label="Move down"' + (k < ms.length - 1 ? '' : ' disabled') + '>↓</button></div></li>';
				}).join('') + '</ol>' +
				(its.filter(function (i) { return i.type !== 'milestone' && !i.milestone; }).length ? '<p class="small"><b>Also in this phase:</b> ' + its.filter(function (i) { return i.type !== 'milestone' && !i.milestone; }).map(function (l) { return '<button type="button" class="pj-open" data-pj-open="' + l.id + '">' + esc(l.title) + '</button> <span class="pj-owner pj-owner--' + l.to + '">' + esc(NAME[l.to]) + '</span>'; }).join(' · ') + '</p>' : '') +
				(ph.none ? '' : '<button class="txtlink" type="button" data-pj-addms="' + ph.id + '" aria-controls="pj-new">Add a milestone to this phase</button>') + '</div></article>';
		});
		html += '<form class="hm-form pj-phf pj-phadd" data-pj-phadd data-demo-allow><h3 class="pj-edit__h">Add a phase</h3><label>Name <input type="text" name="name" maxlength="120" required autocomplete="off"></label><label class="hm-grow">Description (optional) <input type="text" name="desc" maxlength="600" autocomplete="off"></label><button class="btn" type="submit">Add the phase</button></form>';
		return html;
	}
	function viewAll() {
		var p = me();
		var L = S.items.filter(function (it) {
			if (q.text && (it.title + ' ' + it.desc + ' ' + comments(S, it.id).map(function (c) { return c.text; }).join(' ')).toLowerCase().indexOf(q.text.toLowerCase()) === -1) { return false; }
			if (q.type !== 'all' && it.type !== q.type) { return false; }
			if (q.status !== 'all' && it.status !== q.status) { return false; }
			if (q.to !== 'all' && it.to !== q.to) { return false; }
			if (q.by !== 'all' && it.by !== q.by) { return false; }
			if (q.phase !== 'all' && it.phase !== q.phase) { return false; }
			if (q.read === 'unread' && !unread(S, it, p)) { return false; }
			if (q.read === 'read' && unread(S, it, p)) { return false; }
			if (q.state === 'open' && !(it.type !== 'update' && isOpen(it))) { return false; }
			if (q.state === 'done' && (it.type === 'update' || isOpen(it))) { return false; }
			return true;
		}).sort(byLatest);
		var statuses = ['Draft'].concat(STAT.action, STAT.decision, STAT.milestone).filter(function (s, i, a) { return a.indexOf(s) === i && s !== 'Draft'; });
		function so(name, label, opts) { return '<label>' + label + ' <select data-pj-q="' + name + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (q[name] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
		return '<div class="section-intro"><div><p class="eyebrow">All Items</p><h2>Everything, including read and done.</h2></div></div>' +
			'<form class="hl-filters" data-pj-filters data-demo-allow role="search" aria-label="Search all items"><label>Search <input type="search" data-pj-q="text" value="' + esc(q.text) + '" autocomplete="off"></label>' +
			so('type', 'Type', [['all', 'Any'], ['update', 'Updates'], ['action', 'Actions'], ['decision', 'Decisions'], ['milestone', 'Milestones']]) +
			so('status', 'Status', [['all', 'Any']].concat(statuses.map(function (s) { return [s, s]; }))) +
			so('to', 'Assigned to', [['all', 'Anyone'], ['alex', 'Alex'], ['katie', 'Katie'], ['both', 'Both']]) +
			so('by', 'Created by', [['all', 'Anyone'], ['alex', 'Alex'], ['katie', 'Katie']]) +
			so('phase', 'Phase', [['all', 'Any']].concat(S.phases.map(function (ph) { return [ph.id, ph.order + '. ' + ph.name]; }))) +
			so('read', 'Read', [['all', 'Read or unread'], ['unread', 'Unread'], ['read', 'Read']]) +
			so('state', 'Open or done', [['all', 'Both'], ['open', 'Open'], ['done', 'Completed or decided']]) + '</form>' +
			'<p class="small muted">' + L.length + ' of ' + S.items.length + ' items</p>' + list(L, 'Nothing matches.');
	}
	function draw() {
		if (!S) { return; }
		var p = me(), s = summary(S, p);
		root.querySelector('[data-pj-n="inbox"]').textContent = '(' + s.inbox + ')';
		root.querySelector('[data-pj-n="work"]').textContent = '(' + (s.actions + s.decisions) + ' yours)';
		var focusSel = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-pj-q');
		main.innerHTML = tab === 'inbox' ? viewInbox() : tab === 'work' ? viewWork() : tab === 'plan' ? viewPlan() : viewAll();
		if (focusSel) { var fe = main.querySelector('[data-pj-q="' + focusSel + '"]'); if (fe) { fe.focus(); if (fe.type === 'search') { fe.setSelectionRange(fe.value.length, fe.value.length); } } }
		if (open) { item(open, false); }
		fillSelects();
	}
	function closeItem() { open = null; root.querySelector('#pj-item').hidden = true; main.parentNode.hidden = false; }
	/* ---- one item in detail (it takes the list's place; "Back to the list" or any tab returns) ---- */
	var pendingDelete = null;
	function item(id, focus) {
		var it = S.items.filter(function (x) { return x.id === id; })[0], box = root.querySelector('[data-pj-item]'), sec = root.querySelector('#pj-item');
		if (!it) { sec.hidden = true; main.parentNode.hidden = false; open = null; return; }
		open = id; var p = me(), un = unread(S, it, p), r = readAt(S, it.id, p), C = comments(S, it.id);
		var reads = S.reads && S.reads[it.id] ? Object.keys(S.reads[it.id]).map(function (k) { return NAME[k] + ' read it ' + when(S.reads[it.id][k]); }).join(' · ') : 'Not read yet';
		var ownerCan = it.type !== 'decision' || it.to === p || it.to === 'both';
		box.innerHTML = '<div class="pj-detail"><div class="pj-row__top">' + chip(it) + (it.status ? '<span class="pj-st">' + esc(it.status) + '</span>' : '') + '</div>' +
			'<h2 class="pj-detail__h" tabindex="-1">' + esc(it.title) + '</h2>' +
			'<p class="pj-meta">Created by ' + esc(NAME[it.by]) + ', ' + esc(when(it.created)) + (it.updated !== it.created ? ' · updated ' + esc(when(it.updated)) : '') + ' · ' + esc(reads) + '</p>' +
			(it.draft ? '<p class="callout pj-draftnote">This is a <b>Draft</b> starter item, shown to both Alex and Katie. Keep it to remove the Draft label, or delete it for good. <button class="btn minor" type="button" data-pj-undraft="' + it.id + '">Keep it</button></p>' : '') +
			(it.desc ? '<p class="pj-desc">' + esc(it.desc).replace(/\n/g, '<br>') + '</p>' : '') +
			(it.options ? '<div class="pj-opts"><b>Options</b><ul>' + it.options.split('\n').filter(Boolean).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' : '') +
			(it.type === 'decision' && it.outcome ? '<p class="callout"><b>Decision:</b> ' + esc(it.outcome) + (it.decidedOn ? ' <span class="small">(' + esc(NAME[it.decidedBy] || '') + ', ' + esc(when(it.decidedOn)) + ')</span>' : '') + '</p>' : '') +
			(it.link ? '<p><a class="txtlink" href="' + esc(it.link) + '">Open the link</a></p>' : '') +
			'<form class="pj-edit hm-form" data-pj-edit="' + it.id + '" data-demo-allow><h3 class="pj-edit__h">Edit</h3>' +
			'<label>Type <select name="type" data-pj-type>' + ['update', 'action', 'decision', 'milestone'].map(function (t) { return '<option value="' + t + '"' + (t === it.type ? ' selected' : '') + '>' + TYPE[t] + '</option>'; }).join('') + '</select></label>' +
			'<label class="pj-wide">Title <input type="text" name="title" maxlength="200" required value="' + esc(it.title) + '" autocomplete="off"></label>' +
			'<label class="pj-wide">' + (it.type === 'update' ? 'Message' : it.type === 'decision' ? 'Question or description' : 'Description') + ' <textarea name="desc" rows="3">' + esc(it.desc || '') + '</textarea></label>' +
			(it.type === 'decision' ? '<label class="pj-wide">Options (one per line) <textarea name="options" rows="2">' + esc(it.options || '') + '</textarea></label>' : '') +
			'<label class="pj-wide">Link <input type="text" name="link" value="' + esc(it.link || '') + '" placeholder="https://" autocomplete="off"></label>' +
			(STAT[it.type] ? '<label>Status <select name="status">' + STAT[it.type].map(function (s) { return '<option' + (s === it.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' : '') +
			'<label>' + (it.type === 'update' ? 'For' : it.type === 'decision' ? 'Decision owner' : it.type === 'milestone' ? 'Responsible' : 'Assigned to') + ' <select name="to"><option value="katie"' + (it.to === 'katie' ? ' selected' : '') + '>Katie</option><option value="alex"' + (it.to === 'alex' ? ' selected' : '') + '>Alex</option>' + (it.type === 'update' ? '<option value="both"' + (it.to === 'both' ? ' selected' : '') + '>Both</option>' : '') + '</select></label>' +
			(it.type !== 'update' ? '<label>' + (it.type === 'milestone' ? 'Planned' : 'Due') + ' <input type="date" name="due" value="' + esc(it.due || '') + '"></label>' : '') +
			'<label>Phase <select name="phase">' + '<option value="">None</option>' + S.phases.map(function (ph) { return '<option value="' + ph.id + '"' + (ph.id === it.phase ? ' selected' : '') + '>' + esc(ph.order + '. ' + ph.name) + '</option>'; }).join('') + '</select></label>' +
			(it.type !== 'milestone' ? '<label>Milestone <select name="milestone"><option value="">None</option>' + S.items.filter(function (m) { return m.type === 'milestone'; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).map(function (m) { return '<option value="' + m.id + '"' + (m.id === it.milestone ? ' selected' : '') + '>' + esc(m.title) + '</option>'; }).join('') + '</select></label>' : '') +
			(it.type === 'decision' ? '<label class="hm-grow">Agreed outcome' + (ownerCan ? '' : ' (the decision owner records this)') + ' <input type="text" name="outcome" value="' + esc(it.outcome || '') + '"' + (ownerCan ? '' : ' disabled') + ' autocomplete="off"></label>' : '') +
			'<p class="pj-edit__save"><button class="btn" type="submit">Save changes</button></p></form>' +
			'<div class="pj-detail__acts">' + (un ? '<button class="btn secondary" type="button" data-pj-read="' + it.id + '">Mark read</button>' : '<button class="txtlink" type="button" data-pj-unread="' + it.id + '">Mark unread</button>') +
			(pendingDelete === it.id ? '<span class="pj-del">Delete this ' + TYPE[it.type].toLowerCase() + ' and its comments for good? <button class="btn minor" type="button" data-pj-delete-yes="' + it.id + '">Delete it</button> <button class="txtlink" type="button" data-pj-delete-no>Keep it</button></span>' : '<button class="txtlink pj-delbtn" type="button" data-pj-delete="' + it.id + '">Delete</button>') +
			'<button class="btn minor" type="button" data-pj-close>Back to the list</button></div>' +
			'<h3 class="dash-h3">Comments (' + C.length + ')</h3><ol class="pj-comments">' + C.map(function (c) {
				var isNew = c.by !== p && c.created > r;
				return '<li class="pj-c' + (isNew ? ' is-new' : '') + ' pj-c--' + c.by + '"><p class="pj-c__h"><b>' + esc(NAME[c.by]) + '</b> <span class="small muted">' + esc(when(c.created)) + '</span>' + (isNew ? ' <span class="pj-new">New</span>' : '') + (c.draft ? ' <span class="pj-draft">Draft</span>' : '') + '</p><p>' + esc(c.text).replace(/\n/g, '<br>') + '</p>' + (c.link ? '<p><a class="txtlink" href="' + esc(c.link) + '">Link</a></p>' : '') +
					'<p class="pj-c__acts"><button class="txtlink" type="button" data-pj-convert="action" data-c="' + c.id + '" aria-controls="pj-new">Make it an action</button><button class="txtlink" type="button" data-pj-convert="decision" data-c="' + c.id + '" aria-controls="pj-new">Make it a decision</button></p></li>';
			}).join('') + '</ol>' +
			'<form class="hm-form pj-cform" data-pj-comment="' + it.id + '" data-demo-allow><label class="hm-grow">Add a comment as ' + esc(NAME[p]) + ' <textarea name="text" rows="2" required></textarea></label><label>Link (optional) <input type="text" name="link" placeholder="https://" autocomplete="off"></label><button class="btn" type="submit">Comment</button></form></div>';
		sec.hidden = false; main.parentNode.hidden = true;
		if (focus) { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); var h = box.querySelector('.pj-detail__h'); if (h) { h.focus({ preventScroll: true }); } }
	}
	/* ---- new item form ---- */
	var form = root.querySelector('[data-pj-form]'), newSec = root.querySelector('#pj-new'), newBtn = root.querySelector('[data-pj-new]');
	function fillSelects() {
		var ph = form.querySelector('[data-pj-phases]'), ms = form.querySelector('[data-pj-ms]'), v1 = ph.value, v2 = ms.value;
		ph.innerHTML = '<option value="">None</option>' + S.phases.map(function (x) { return '<option value="' + x.id + '">' + esc(x.order + '. ' + x.name) + '</option>'; }).join(''); ph.value = v1;
		ms.innerHTML = '<option value="">None</option>' + S.items.filter(function (m) { return m.type === 'milestone'; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).map(function (m) { return '<option value="' + m.id + '">' + esc(m.title) + '</option>'; }).join(''); ms.value = v2;
	}
	function typeUI() {
		var t = form.type.value;
		Array.prototype.forEach.call(form.querySelectorAll('[data-pj-only]'), function (el) { el.hidden = el.getAttribute('data-pj-only').split(' ').indexOf(t) === -1; });
		form.querySelector('[data-pj-desc-l]').textContent = t === 'update' ? 'Message' : t === 'decision' ? 'Question or description' : 'Description';
		form.querySelector('[data-pj-to-l]').textContent = t === 'update' ? 'For' : t === 'decision' ? 'Decision owner' : t === 'milestone' ? 'Responsible' : 'Assigned to';
		var both = form.querySelector('[data-pj-both]'); both.hidden = t !== 'update'; both.disabled = t !== 'update'; if (t !== 'update' && form.to.value === 'both') { form.to.value = other(me()); }
	}
	Array.prototype.forEach.call(form.type, function (r) { r.addEventListener('change', typeUI); });
	function openNew(pre) {
		newSec.hidden = false; newBtn.setAttribute('aria-expanded', 'true'); form.reset(); form.to.value = other(me());
		if (pre) { Object.keys(pre).forEach(function (k) { if (k === 'type') { Array.prototype.forEach.call(form.type, function (r) { r.checked = r.value === pre.type; }); } else if (form[k]) { form[k].value = pre[k]; } }); }
		typeUI(); newSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); form.title.focus({ preventScroll: true });
	}
	function closeNew() { newSec.hidden = true; newBtn.setAttribute('aria-expanded', 'false'); }
	newBtn.addEventListener('click', function () { if (newSec.hidden) { openNew(); } else { closeNew(); } });
	root.querySelector('[data-pj-cancel]').addEventListener('click', function () { closeNew(); newBtn.focus(); });
	form.addEventListener('submit', function (ev) {
		ev.preventDefault();
		var t = form.type.value, body = { op: 'create', type: t, title: form.title.value, desc: form.desc.value, to: form.to.value, due: form.due.value, phase: form.phase.value, milestone: t === 'milestone' ? '' : form.milestone.value, options: t === 'decision' ? form.options.value : '', link: form.link.value, from: form.from.value };
		busy(post(body).then(function (ns) { S = ns; closeNew(); var made = S.items[S.items.length - 1]; draw(); item(made.id, true); say(TYPE[t] + ' added. ' + NAME[made.to] + ' will see it in their inbox.'); }));
	});
	/* ---- actions ---- */
	function busy(pr) { sync.textContent = 'Saving…'; return pr.then(function () { stamp(); }, function (e) { sync.textContent = e.message; say(e.message); }); }
	function stamp() { sync.textContent = 'Shared with Alex and Katie · updated ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. Refreshes every 30 seconds.'; }
	root.addEventListener('click', function (ev) {
		var b = ev.target.closest('button'); if (!b || !root.contains(b)) { return; }
		var a = function (n) { return b.getAttribute(n); };
		if (a('data-pj-tab')) { closeItem(); tab = a('data-pj-tab'); Array.prototype.forEach.call(root.querySelectorAll('[data-pj-tab]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }
		else if (a('data-pj-f')) { filter = a('data-pj-f'); draw(); }
		else if (a('data-pj-open')) { pendingDelete = null; item(a('data-pj-open'), true); var oi = S.items.filter(function (x) { return x.id === a('data-pj-open'); })[0]; if (oi) { say('Opened “' + oi.title + '”.'); } }
		else if (a('data-pj-read')) { busy(post({ op: 'read', id: a('data-pj-read') }).then(function (ns) { S = ns; draw(); say('Marked read. It stays under All Items.'); })); }
		else if (a('data-pj-undraft')) { busy(post({ op: 'update', id: a('data-pj-undraft'), fields: { draft: false } }).then(function (ns) { S = ns; draw(); say('Kept. The Draft label is gone.'); })); }
		else if (a('data-pj-unread')) { busy(post({ op: 'unread', id: a('data-pj-unread') }).then(function (ns) { S = ns; draw(); })); }
		else if (b.hasAttribute('data-pj-close')) { closeItem(); draw(); say('Back to the list.'); }
		else if (a('data-pj-edit-open')) { pendingDelete = null; item(a('data-pj-edit-open'), true); var tf = root.querySelector('[data-pj-edit] [name=title]'); if (tf) { tf.focus(); } say('Edit the item, then Save changes.'); }
		else if (a('data-pj-del-open')) { pendingDelete = a('data-pj-del-open'); item(pendingDelete, true); var y2 = root.querySelector('[data-pj-delete-yes]'); if (y2) { y2.focus(); } say('Confirm to delete it for good.'); }
		else if (a('data-pj-delete')) { pendingDelete = a('data-pj-delete'); item(pendingDelete, false); var y = root.querySelector('[data-pj-delete-yes]'); if (y) { y.focus(); } }
		else if (b.hasAttribute('data-pj-delete-no')) { var k = pendingDelete; pendingDelete = null; item(k, false); }
		else if (a('data-pj-delete-yes')) { var id = a('data-pj-delete-yes'); pendingDelete = null; busy(post({ op: 'delete', id: id }).then(function (ns) { S = ns; closeItem(); draw(); say('Deleted for good.'); })); }
		else if (a('data-pj-phase')) { var ph = a('data-pj-phase'); collapsed[ph] = !collapsed[ph]; draw(); var nb = root.querySelector('[data-pj-phase="' + ph + '"]'); if (nb) { nb.focus(); } }
		else if (a('data-pj-move')) { busy(post({ op: 'move', id: a('data-pj-move'), dir: a('data-dir') }).then(function (ns) { S = ns; draw(); })); }
		else if (a('data-pj-ph-edit')) { phaseEdit = phaseEdit === a('data-pj-ph-edit') ? null : a('data-pj-ph-edit'); phaseDel = null; draw(); var pf = root.querySelector('[data-pj-phform] [name=name]'); if (pf) { pf.focus(); } }
		else if (b.hasAttribute('data-pj-ph-cancel')) { var pe = phaseEdit; phaseEdit = null; draw(); var eb = root.querySelector('[data-pj-ph-edit="' + pe + '"]'); if (eb) { eb.focus(); } say('Editing cancelled.'); }
		else if (a('data-pj-ph-move')) { var pm = a('data-pj-ph-move'), dir = a('data-dir'); busy(post({ op: 'phase_move', id: pm, dir: dir }).then(function (ns) { S = ns; draw(); var mb = root.querySelector('[data-pj-ph-move="' + pm + '"][data-dir="' + dir + '"]'); if (mb && !mb.disabled) { mb.focus(); } say('Phase moved.'); })); }
		else if (a('data-pj-ph-del')) { phaseDel = a('data-pj-ph-del'); phaseEdit = null; draw(); var dy = root.querySelector('[data-pj-ph-del-yes]'); if (dy) { dy.focus(); } }
		else if (b.hasAttribute('data-pj-ph-del-no')) { phaseDel = null; draw(); say('Kept.'); }
		else if (a('data-pj-ph-del-yes')) { var pd = a('data-pj-ph-del-yes'); phaseDel = null; busy(post({ op: 'phase_delete', id: pd }).then(function (ns) { S = ns; draw(); say('Phase deleted. Its items are under “No phase”.'); })); }
		else if (a('data-pj-addms')) { openNew({ type: 'milestone', phase: a('data-pj-addms') }); }
		else if (a('data-pj-convert')) { var c = S.comments.filter(function (x) { return x.id === a('data-c'); })[0], par = S.items.filter(function (x) { return x.id === c.item; })[0]; openNew({ type: a('data-pj-convert'), title: c.text.slice(0, 120), desc: c.text + '\n\n(From a comment on “' + par.title + '”.)', phase: par.phase || '', milestone: par.type === 'milestone' ? par.id : (par.milestone || ''), from: c.id }); }
	});
	root.addEventListener('change', function (ev) {
		var t = ev.target;
		if (t.matches('[data-pj-done]')) { showDone = t.checked; draw(); }
		else if (t.matches('[data-pj-status]')) { busy(post({ op: 'update', id: t.getAttribute('data-pj-status'), fields: { status: t.value } }).then(function (ns) { S = ns; draw(); say('Status: ' + t.value + '.'); })); }
		else if (t.matches('select[data-pj-q]')) { q[t.getAttribute('data-pj-q')] = t.value; draw(); }
	});
	root.addEventListener('input', function (ev) { var t = ev.target; if (t.matches('input[data-pj-q]')) { q.text = t.value; draw(); } });
	root.addEventListener('submit', function (ev) {
		var f = ev.target;
		if (f.matches('[data-pj-edit]')) {
			ev.preventDefault(); var fields = {};
			var cur = S.items.filter(function (x) { return x.id === f.getAttribute('data-pj-edit'); })[0], typeChanged = f.type && cur && f.type.value !== cur.type;
			['type', 'title', 'desc', 'options', 'link', 'status', 'to', 'due', 'phase', 'milestone', 'outcome'].forEach(function (k) {
				if (typeChanged && (k === 'status' || k === 'milestone' || k === 'outcome')) { return; } if (f[k] && !f[k].disabled) { fields[k] = f[k].value; } });
			busy(post({ op: 'update', id: f.getAttribute('data-pj-edit'), fields: fields }).then(function (ns) { S = ns; draw(); say(typeChanged ? 'Saved. It is now ' + (fields.type === 'action' ? 'an ' : 'a ') + TYPE[fields.type].toLowerCase() + '; check its status and owner.' : 'Saved.'); }));
		} else if (f.matches('[data-pj-comment]')) {
			ev.preventDefault(); var id = f.getAttribute('data-pj-comment');
			busy(post({ op: 'comment', id: id, text: f.text.value, link: f.link.value }).then(function (ns) { S = ns; draw(); say('Comment added. ' + NAME[other(me())] + ' will see it as new.'); }));
		} else if (f.matches('[data-pj-phform]')) {
			ev.preventDefault(); busy(post({ op: 'phase_update', id: f.getAttribute('data-pj-phform'), name: f.name.value, desc: f.desc.value }).then(function (ns) { S = ns; phaseEdit = null; draw(); say('Phase saved.'); }));
		} else if (f.matches('[data-pj-phadd]')) {
			ev.preventDefault(); busy(post({ op: 'phase_add', name: f.name.value, desc: f.desc.value }).then(function (ns) { S = ns; draw(); say('Phase added at the end of the plan.'); }));
		} else if (f.matches('[data-pj-filters]')) { ev.preventDefault(); }
	});
	function refresh() { return get().then(function (ns) { var was = S && S.updated; S = ns; if (was !== S.updated || !main.innerHTML) { var keep = document.activeElement && root.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName); if (!keep) { draw(); } } stamp(); }).catch(function () { sync.textContent = 'Couldn’t reach the hub just now. Retrying.'; }); }
	refresh().then(function () { var h = location.hash.slice(1); if (h && S && S.items.some(function (x) { return x.id === h; })) { item(h, true); } });
	setInterval(function () { if (!document.hidden) { refresh(); } }, 30000);
	document.addEventListener('visibilitychange', function () { if (!document.hidden) { refresh(); } });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* hl:end */

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.65: Start Here retired; its address forwards to Home. An old bookmark to the reflection goes on to For Individuals. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var p = location.pathname;
	if ((p === '/' || /\/index\.html$/.test(p)) && location.hash === '#reflection') { location.replace(p.replace(/index\.html$/, '').replace(/\/$/, '/') === '/' ? '/for-individuals/#reflection' : 'for-individuals.html#reflection'); }
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.76 Partnerships: three broad intentions narrow the ten partner types; Contact carries the chosen type */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var say = function (t) { if (window.gmDemoSay) { window.gmDemoSay(t); } };
	var picks = Array.prototype.slice.call(document.querySelectorAll('[data-intent-pick]'));
	var types = document.getElementById('types');
	if (picks.length && types) {
		var note = types.querySelector('[data-intent-note]'), all = types.querySelector('[data-eco-filter="all"]');
		var cards = Array.prototype.slice.call(types.querySelectorAll('[data-intent]'));
		function clear() { if (note) { note.hidden = true; } picks.forEach(function (p) { p.setAttribute('aria-pressed', 'false'); }); }
		picks.forEach(function (b) {
			b.setAttribute('aria-pressed', 'false');
			b.addEventListener('click', function () {
				var k = b.getAttribute('data-intent-pick'), title = b.closest('article').querySelector('h3').textContent;
				if (all) { all.click(); }
				var n = 0; cards.forEach(function (c) { var hit = c.getAttribute('data-intent') === k; c.hidden = !hit; if (hit) { n++; } });
				picks.forEach(function (p) { p.setAttribute('aria-pressed', String(p === b)); });
				if (note) { note.hidden = false; note.innerHTML = 'Showing ' + n + ' partner types for <b>' + title + '</b>. <button class="txtlink" type="button" data-intent-clear>Show all ten</button>'; }
				types.scrollIntoView({ behavior: 'smooth', block: 'start' });
				say('Showing ' + n + ' partner types for ' + title + '.');
			});
		});
		types.addEventListener('click', function (e) {
			if (e.target.closest('[data-intent-clear]')) { if (all) { all.click(); } clear(); say('Showing all ten partner types.'); return; }
			if (e.target.closest('[data-eco-filter]')) { clear(); }
		});
	}
	var form = document.getElementById('message-form');
	var m = form && /[?&]type=([^&#]+)/.exec(location.search);
	if (m) {
		var type = decodeURIComponent(m[1].replace(/\+/g, ' ')), ta = form.querySelector('textarea');
		if (ta && !ta.value) { ta.value = 'I’m interested in a partnership: ' + type + '.\n\n'; }
	}
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-hw-tab]'));
	if (!tabs.length) { return; }
	function panelOf(el) { return el && el.closest ? el.closest('[data-hw-panel]') : null; }
	function show(k, focusTab) {
		tabs.forEach(function (t) { var on = t.getAttribute('data-hw-tab') === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focusTab) { t.focus(); } });
		Array.prototype.forEach.call(document.querySelectorAll('[data-hw-panel]'), function (p) { p.hidden = p.getAttribute('data-hw-panel') !== k; });
	}
	function go(id, smooth) {
		var el = id && document.getElementById(id), p = panelOf(el);
		if (!p) { return false; }
		show(p.getAttribute('data-hw-panel'));
		requestAnimationFrame(function () { el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }); });
		return true;
	}
	tabs.forEach(function (t, i) {
		t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
		t.addEventListener('click', function () { show(t.getAttribute('data-hw-tab')); if (history.replaceState) { history.replaceState(null, '', location.pathname + location.search + '#hwp-' + t.getAttribute('data-hw-tab')); } });
		t.addEventListener('keydown', function (e) {
			var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) { return; }
			e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; show(n.getAttribute('data-hw-tab'), true);
		});
	});
	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) { return; }
		var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
		if (u.pathname !== location.pathname) { return; }
		var id = u.hash.slice(1);
		if (id === 'overview') { return; }
		if (go(id, true)) { e.preventDefault(); if (history.replaceState) { history.replaceState(null, '', location.pathname + location.search + '#' + id); } }
	});
	var h = location.hash.slice(1);
	if (/^hwp-/.test(h)) { show(h.slice(4)); } else if (h) { go(h, false); }
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.86: whole-card click. A card with exactly one link (and no buttons or form fields) becomes clickable as a whole;
   the link stays the real target (keyboard, screen readers, middle-click) and is stretched over the card in CSS. */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
  var sel = '.eco-card, .eco-route, .focus, .out-path';
  function wire(root) {
    (root || document).querySelectorAll(sel).forEach(function (c) {
      if (c.classList.contains('card-link')) return;
      var links = c.querySelectorAll('a[href]');
      if (links.length !== 1) return;
      if (c.querySelector('button, input, select, textarea, details, [data-demo-inert]')) return;
      c.classList.add('card-link');
      links[0].classList.add('card-link__a');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { wire(); }); else wire();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.88 "More filters" panels open themselves when one of their choices isn't the default (e.g. a remembered language) */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var ds = document.querySelectorAll('details[data-more]');
	if (!ds.length) { return; }
	function check() { Array.prototype.forEach.call(ds, function (d) { var set = Array.prototype.some.call(d.querySelectorAll('select'), function (s) { var def = s.querySelector('option[selected]') || s.options[0]; return s.value !== def.value; }); if (set) { d.open = true; } }); }
	setTimeout(check, 600); document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('details[data-more]')) { return; } setTimeout(check, 50); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.95 the Practice Library lives in the Resource Library: /explore/?show=practice (old /explore/practices/ links forward here,
   keeping any #p-… anchor) opens the "Practice Library" pill and brings the practice into view */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	if (!/^\/explore\/?$|explore\.html$/.test(location.pathname)) { return; }
	var q = new URLSearchParams(location.search).get('show'), h = location.hash;
	if (q !== 'practice' && !/^#p-[a-z-]+$/.test(h)) { return; }
	var b = document.querySelector('[data-filter="practice"]'); if (!b) { return; }
	b.click();
	function go() {
		var t = /^#p-[a-z-]+$/.test(h) && document.getElementById(h.slice(1));
		var el = t || b;
		el.scrollIntoView({ block: t ? 'center' : 'start' });
		if (t) { t.classList.add('is-target'); var d = t.querySelector('details'); if (d) { d.open = true; } }
	}
	setTimeout(go, 60); window.addEventListener('load', function () { setTimeout(go, 200); });
	b.addEventListener('click', function () { if (history.replaceState) { history.replaceState(null, '', location.pathname + '?show=practice'); } });
	Array.prototype.forEach.call(document.querySelectorAll('[data-filter]:not([data-filter="practice"])'), function (o) { o.addEventListener('click', function () { if (history.replaceState && /show=practice/.test(location.search)) { history.replaceState(null, '', location.pathname); } }); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 0.95 Practice Library filters (time, kind, what's on your mind): only while the "Practice Library" pill is pressed */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var panel = document.querySelector('[data-pfilter]'); if (!panel) { return; }
	var pill = document.querySelector('[data-filter="practice"]'), cards = Array.prototype.slice.call(document.querySelectorAll('.practice--explore'));
	var sel = { time: 'all', kind: 'all', phase: 'all' }, count = panel.querySelector('[data-pf-count]'), clear = panel.querySelector('[data-pf-clear]'), none = panel.querySelector('[data-pf-none]');
	function on() { return pill && pill.getAttribute('aria-pressed') === 'true'; }
	function fits(c, keys) { return keys.every(function (k) { return sel[k] === 'all' || c.getAttribute('data-' + k) === sel[k]; }); }
	function apply() {
		panel.hidden = !on(); if (!on()) { return; }
		var n = 0; cards.forEach(function (c) { var ok = fits(c, ['time', 'kind', 'phase']); c.hidden = !ok; if (ok) { n++; } });
		var any = sel.time !== 'all' || sel.kind !== 'all' || sel.phase !== 'all';
		count.textContent = n === 16 ? 'All 16 practices' : n + ' of 16 practices'; clear.hidden = !any; none.hidden = n > 0;
	}
	panel.addEventListener('click', function (e) {
		var b = e.target.closest('[data-pf]');
		if (b) { var k = b.getAttribute('data-pf'); sel[k] = b.getAttribute('data-v'); Array.prototype.forEach.call(panel.querySelectorAll('[data-pf="' + k + '"]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); apply(); return; }
		if (e.target.closest('[data-pf-clear]')) { ['time', 'kind', 'phase'].forEach(function (k) { sel[k] = 'all'; Array.prototype.forEach.call(panel.querySelectorAll('[data-pf="' + k + '"]'), function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === 'all')); }); }); apply(); return; }
		if (e.target.closest('[data-pf-loosen]')) { sel.phase = 'all'; Array.prototype.forEach.call(panel.querySelectorAll('[data-pf="phase"]'), function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === 'all')); }); apply(); }
	});
	Array.prototype.forEach.call(document.querySelectorAll('[data-filter-group="topics"] [data-filter]'), function (b) { b.addEventListener('click', apply); });
	apply();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	function say(m) { if (window.gmDemoSay) { window.gmDemoSay(m); } }
	document.addEventListener('submit', function (e) {
		var f = e.target && e.target.closest && e.target.closest('form[data-eh-subscribe]'); if (!f) { return; }
		e.preventDefault();
		var src = f.getAttribute('data-eh-subscribe'), em = f.querySelector('input[type="email"]'), fn = f.querySelector('input[name="first"]'), hp = f.querySelector('input[name="hp"]'), out = f.querySelector('[data-eh-sub-status]');
		var ints = Array.prototype.map.call(f.querySelectorAll('input[name="interest"]:checked, input[type="hidden"][name="interest"]'), function (i) { return i.value; });
		var body = { email: em ? em.value.trim() : '', first: fn ? fn.value.trim() : '', interests: ints, source: src, hp: hp ? hp.value : '' };
		if (src === 'plan') { body.plan = window.EH_PLAN_URL ? window.EH_PLAN_URL() : ''; if (!body.plan) { say('Choose a first meeting date in step 2 first.'); return; } body.plan = new URL(body.plan, location.href).href; }
		function show(msg, kind) { if (out) { out.textContent = msg; out.className = 'em-signup__status is-' + kind; } say(msg); }
		var btn = f.querySelector('button[type="submit"]'); if (btn) { btn.disabled = true; }
		fetch('/wp-json/eh/v1/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' })
			.then(function (r) { return r.json().catch(function () { return { status: 'error', message: 'That didn’t work. Please try again.' }; }); })
			.then(function (d) { show(d.message || 'That didn’t work. Please try again.', d.status || 'error'); if (d.status === 'pending' || d.status === 'subscribed' || d.status === 'demo') { if (em) { em.value = ''; } } })
			.catch(function () { show(f.getAttribute('data-demo-message') || 'Email sign-up isn’t connected yet. Nothing was sent.', 'demo'); })
			.then(function () { if (btn) { btn.disabled = false; } });
	}, true);
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var GIVE_BANNER = false; /* 1.13.52 (Alex 2026-11-11): off; launch moved past December. Set true with new dates for a future campaign. */
	if (!GIVE_BANNER) { return; }
	var start = new Date('2026-12-01T00:00:00-08:00'), end = new Date('2027-01-01T00:00:00-08:00'), now = new Date();
	var preview = /^(demo-[a-z]|theempoweredheart2)\.goodminded\.org$/.test(location.hostname);
	if (!(now >= start && now < end) && !(preview && now < end)) { return; }
	if (/\/foundation\/donate\/?$/.test(location.pathname)) { return; }
	try { if (sessionStorage.getItem('eh-give-banner') === 'closed') { return; } } catch (x) {}
	var main = document.querySelector('main'); if (!main) { return; }
	var LBL = now >= new Date('2026-12-02T00:00:00-08:00') ? 'Year-end giving' : 'Giving Tuesday'; /* 1.13.13: Giving Tuesday is December 1 only */
	var b = document.createElement('aside'); b.className = 'give-banner'; b.id = 'give-banner'; b.setAttribute('aria-label', LBL);
	var chip = document.documentElement.classList.contains('eh-tags') ? '<details class="rv-tag rv-tag--created rv-tag--mini"><summary><span class="rv-ico" aria-hidden="true">\u270e</span>Made up \u00b7 approve or replace</summary><div class="rv-note">The campaign line, its dates and wording are made up to show how Katie&rsquo;s December fundraising push could appear on every page. What should it say? <span class="rv-cq">Question 94</span></div></details>' : '';
	b.innerHTML = '<div class="wrap give-banner__in"><p><b>' + LBL + ':</b> help put the books in more hands this season.' + (preview && now < start && document.documentElement.classList.contains('eh-tags') ? ' <span class="give-banner__when eh-katie-note">Shown December 1&ndash;31; &ldquo;Year-end giving&rdquo; from December 2.</span>' : '') + '</p><a class="btn minor" href="/foundation/donate/#give">Give</a><button type="button" class="give-banner__x" aria-label="Close" aria-controls="give-banner" aria-expanded="true">&times;</button>' + chip + '</div>';
	main.parentNode.insertBefore(b, main);
	b.querySelector('.give-banner__x').addEventListener('click', function () { this.setAttribute('aria-expanded', 'false'); b.querySelector('.give-banner__in').hidden = true; try { sessionStorage.setItem('eh-give-banner', 'closed'); } catch (x) {} });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var views = Array.prototype.slice.call(document.querySelectorAll('[data-eh-dev]'));
	if (!views.length) { return; }
	var btns = Array.prototype.slice.call(document.querySelectorAll('[data-eh-dev-show]'));
	function show(who) {
		views.forEach(function (v) { v.hidden = v.getAttribute('data-eh-dev') !== who; });
		btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-eh-dev-show') === who ? 'true' : 'false'); });
	}
	var role = null; try { role = JSON.parse(localStorage.getItem('eh-role')); } catch (e) { }
	show(role === 'ruth' ? 'ruth' : 'grace');
	btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-eh-dev-show')); }); });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
/* 1.13.3 launch view: options marked lv-hide can't be chosen (Safari ignores display:none on <option>) */
}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	function sync() { var lv = document.documentElement.classList.contains('eh-launchview'); Array.prototype.forEach.call(document.querySelectorAll('option.lv-hide'), function (o) { o.disabled = lv; o.hidden = lv; if (lv && o.selected) { o.selected = false; if (o.parentNode) { o.parentNode.selectedIndex = 0; } } }); }
	sync(); document.addEventListener('eh-view', sync);
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var hd = document.querySelector('.site-header'); /* 1.13.77 (Alex): on every page, so the choices stay at hand */
	if (!hd) { return; }
	/* 1.13.67 (Alex): the controls sit in a thin bar above the header, so a change is visible at once */
	var bar = document.createElement('aside'); bar.className = 'look-bar'; bar.setAttribute('aria-label', 'Preview options');
	bar.innerHTML = '<div class="wrap look-bar__in"><span class="look-bar__k">Preview</span></div>';
	hd.parentNode.insertBefore(bar, hd);
	var end = bar.querySelector('.look-bar__in');
	/* 1.13.82: the bar floats, so jumps to #sections stop below it */
	function pad() { try { document.documentElement.style.scrollPaddingTop = (bar.offsetHeight + 8) + 'px'; } catch (x) {} }
	pad(); window.addEventListener('resize', pad);
	/* 1.14.4 (Alex 2026-12-02): colours, text, icons and the recommendations are off until the branding package arrives;
	   one choice remains: the current site's home page or the interactive map home page. (CSS for the others stays, unused.) */
	var h = document.documentElement;
	var w = document.createElement('label'); w.className = 'look-pick look-pick--rec';
	w.innerHTML = '<span>Home page</span><select aria-label="Home page"><option value="map">Interactive map</option><option value="previous">Current site</option></select>';
	var sel = w.querySelector('select'), v = null; try { v = localStorage.getItem('eh-layout'); } catch (x) {}
	var TS = window.ehTempState || null; if (TS && TS.home) { v = TS.home === 'previous' ? 'previous' : null; } /* 1.15.6 */
	sel.value = v === 'previous' ? 'previous' : 'map';
	sel.addEventListener('change', function () {
		h.classList.toggle('lay-previous', sel.value === 'previous');
		try { if (sel.value === 'previous') { localStorage.setItem('eh-layout', 'previous'); } else { localStorage.removeItem('eh-layout'); } } catch (x) {}
	});
	end.appendChild(w);
	/* 1.15.0 (Alex 2026-12-04): Katie's branding package (colours, fonts, wordmark, textures) next to the current look */
	var bw = document.createElement('label'); bw.className = 'look-pick look-pick--rec';
	bw.innerHTML = '<span>Branding</span><select aria-label="Branding"><option value="current">Current</option><option value="new">New branding</option></select>';
	var bsel = bw.querySelector('select'), bv = null; try { bv = localStorage.getItem('eh-brand'); } catch (x) {}
	if (TS && TS.brand) { bv = TS.brand === 'new' ? 'new' : null; }
	bsel.value = bv === 'new' ? 'new' : 'current';
	bsel.addEventListener('change', function () {
		var on = bsel.value === 'new'; h.classList.toggle('br-new', on); h.classList.toggle('c-map', on);
		try { if (on) { localStorage.setItem('eh-brand', 'new'); } else { localStorage.removeItem('eh-brand'); } } catch (x) {}
	});
	end.appendChild(bw);
	var gl = document.createElement('a'); gl.className = 'look-bar__link'; gl.href = '/colour-guide/'; gl.textContent = 'Colour guide'; end.appendChild(gl); /* 1.15.2 */
	pad();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var f = document.querySelector('[data-near-mini]'); if (!f) { return; }
	f.addEventListener('submit', function (e) {
		e.preventDefault();
		var a = f.querySelector('[data-near-target]'), z = (f.querySelector('input[name="loc"]').value || '').trim();
		var u = a.getAttribute('href'); if (z) { u += (u.indexOf('?') === -1 ? '?' : '&') + 'loc=' + encodeURIComponent(z); }
		location.href = u;
	});
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var cards = document.querySelectorAll('.fperson'); if (!cards.length) { return; }
	Array.prototype.forEach.call(cards, function (c) {
		var bio = c.querySelector('.fperson__bio'); if (!bio || bio.scrollHeight <= bio.clientHeight + 2) { return; }
		var b = document.createElement('button'); b.type = 'button'; b.className = 'fperson__more'; b.setAttribute('aria-expanded', 'false');
		b.textContent = 'Read more'; bio.insertAdjacentElement('afterend', b);
		b.addEventListener('click', function () { var o = !c.classList.contains('is-open'); c.classList.toggle('is-open', o); b.setAttribute('aria-expanded', String(o)); b.textContent = o ? 'Show less' : 'Read more'; });
	});
})();


}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	try { localStorage.removeItem('eh-sitenotes'); localStorage.removeItem('eh-sitenotes-on'); } catch (x) {} /* the theme's old notes tool */
	/* 1.15.6 (GM-92): how to show exactly what this person is viewing; the portal stores it with each note and adds
	   &gm-state=… to "Show me where" (the head script applies it for that page only). */
	window.gmNotesState = function () {
		var T = window.ehTempState, lay = null, view = null, br = null, cs = {};
		try { lay = localStorage.getItem('eh-layout'); view = localStorage.getItem('eh-view'); br = localStorage.getItem('eh-brand'); cs = JSON.parse(localStorage.getItem('eh-brand-colors') || '{}') || {}; } catch (x) {}
		if (T) { return Object.keys(T).map(function (k) { return k + '=' + T[k]; }).join('|').slice(0, 300); }
		var CODE = { '--br-bg': 'C1', '--br-section': 'C2', '--br-section2': 'C3', '--br-tint': 'C4', '--br-band': 'C5', '--br-text': 'C6', '--br-head': 'C7', '--br-action': 'C8', '--br-donate': 'C9', '--br-label': 'C10', '--br-line': 'C11', '--br-accent': 'C12', '--ph-home': 'C13', '--ph-exp': 'C14', '--ph-avoid': 'C15', '--ph-aware': 'C16', '--ph-res': 'C17' };
		var out = ['home=' + (lay === 'previous' ? 'previous' : 'map'), 'view=' + (view === 'launch' ? 'launch' : 'full'), 'brand=' + (br === 'new' ? 'new' : 'current')];
		if (br === 'new') { Object.keys(cs).forEach(function (k) { if (CODE[k] && /^#[0-9a-fA-F]{6}$/.test(cs[k])) { out.push(CODE[k] + '=' + cs[k].slice(1).toUpperCase()); } }); }
		return out.join('|').slice(0, 300);
	};
	window.gmNotesLook = function () {
		var lay = null, view = null; try { lay = localStorage.getItem('eh-layout'); view = localStorage.getItem('eh-view'); } catch (x) {}
		var br = null; try { br = localStorage.getItem('eh-brand'); } catch (x) {}
		var cs = {}, CODE = { '--br-bg': 'C1', '--br-section': 'C2', '--br-section2': 'C3', '--br-tint': 'C4', '--br-band': 'C5', '--br-text': 'C6', '--br-head': 'C7', '--br-action': 'C8', '--br-donate': 'C9', '--br-label': 'C10', '--br-line': 'C11', '--br-accent': 'C12', '--ph-home': 'C13', '--ph-exp': 'C14', '--ph-avoid': 'C15', '--ph-aware': 'C16', '--ph-res': 'C17' };
		try { cs = JSON.parse(localStorage.getItem('eh-brand-colors') || '{}') || {}; } catch (x) {}
		var mine = Object.keys(cs).filter(function (k) { return CODE[k]; }).map(function (k) { return CODE[k] + ' ' + cs[k]; });
		return 'Home: ' + (lay === 'previous' ? 'current site' : 'interactive map') + ' · View: ' + (view === 'launch' ? 'Launch' : 'Post-launch') + ' · Branding: ' + (br === 'new' ? 'new' : 'current') + (br === 'new' && mine.length ? ' · Colours chosen: ' + mine.join(', ') : '');
	};
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var root = document.querySelector('[data-colour-guide]'); if (!root) { return; }
	var h = document.documentElement, KEY = 'eh-brand-colors';
	var PAL = [['#FFFDFA', 'Warm white'], ['#FDF2E1', 'Cream'], ['#FFE9C8', 'Sand'], ['#F8D6C5', 'Blush'], ['#CEB07C', 'Wheat'], ['#E3A73C', 'Honey gold'], ['#F4BB10', 'Marigold'], ['#EE9B00', 'Amber'], ['#D37238', 'Terracotta'], ['#FF5400', 'Orange'], ['#BD0000', 'Red'], ['#CC007E', 'Magenta'], ['#C7FF28', 'Lime'], ['#94D2DB', 'Aqua'], ['#1D7010', 'Forest'], ['#005F73', 'Deep teal'], ['#4E7572', 'Slate teal'], ['#555555', 'Charcoal'],
		['#FFFFFF', 'White (added)'], ['#EAF5F6', 'Light aqua (added)'], ['#7A5120', 'Dark gold (added)'], ['#222222', 'Near black (added)']];
	var BG = ['--br-bg', '--br-section', '--br-section2', '--br-tint', '--br-band'];
	var ROLES = [
		['C1', '--br-bg', 'Page background', 'Behind most pages and the header', '#FFFDFA', 'bg'],
		['C2', '--br-section', 'Section background', 'Alternate sections and the footer', '#FDF2E1', 'bg'],
		['C3', '--br-section2', 'Second section background', '"Start where you are" on Home, the email sign-up band', '#FFE9C8', 'bg'],
		['C4', '--br-tint', 'Cool section background', 'The Resource Library band on Home, light panels', '#EAF5F6', 'bg'],
		['C5', '--br-band', 'Quote band', 'Testimonials ("In their words")', '#F8D6C5', 'bg'],
		['C6', '--br-text', 'Text', 'Paragraphs everywhere', '#555555', 'text'],
		['C7', '--br-head', 'Headings', 'Page and section titles', '#005F73', 'head'],
		['C8', '--br-action', 'Links and main buttons', 'Buttons like "Explore the Heart teaching" and links like "Browse all resources"', '#005F73', 'action'],
		['C9', '--br-donate', 'Donate', 'Donate in the menu and the giving buttons', '#F4BB10', 'donate'],
		['C10', '--br-label', 'Small labels', 'The small capitals above headings', '#7A5120', 'label'],
		['C11', '--br-line', 'Lines and rings', 'The rings behind page tops, dividers', '#E3A73C', 'line'],
		['C12', '--br-accent', 'Small highlights', 'Quote marks', '#CC007E', 'accent'],
		['C13', '--ph-home', 'Map: Home phase', 'Card tops and tags for the Home phase', '#CC007E', 'phase'],
		['C14', '--ph-exp', 'Map: Experience phase', 'Card tops and tags for the Experience phase', '#BD0000', 'phase'],
		['C15', '--ph-avoid', 'Map: Avoidance phase', 'Card tops and tags for the Avoidance phase', '#FF5400', 'phase'],
		['C16', '--ph-aware', 'Map: Awareness phase', 'Card tops and tags for the Awareness phase', '#E3A73C', 'phase'],
		['C17', '--ph-res', 'Map: Resolution phase', 'Card tops and tags for the Resolution phase', '#1D7010', 'phase']
	];
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function lum(hex) { var c = hex.replace('#', ''); return [0, 2, 4].map(function (i) { var v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
	function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
	function get(v) { return (getComputedStyle(h).getPropertyValue(v) || '').trim().toUpperCase(); }
	function saved() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (x) { return {}; } }
	function name(hex) { var p = PAL.filter(function (x) { return x[0] === hex.toUpperCase(); })[0]; return p ? p[1] : hex; }
	function ink(bg) { return ratio('#FFFFFF', bg) >= ratio('#222222', bg) ? '#FFFFFF' : '#222222'; }
	function apply(v, hex) {
		var s = saved(); var def = ROLES.filter(function (r) { return r[1] === v; })[0][4];
		if (hex.toUpperCase() === def.toUpperCase()) { delete s[v]; h.style.removeProperty(v); } else { s[v] = hex; h.style.setProperty(v, hex); }
		h.style.setProperty('--br-action-ink', ink(get('--br-action'))); h.style.setProperty('--br-donate-ink', ink(get('--br-donate')));
		try { if (Object.keys(s).length) { localStorage.setItem(KEY, JSON.stringify(s)); } else { localStorage.removeItem(KEY); } } catch (x) {}
		draw();
	}
	function example(r) {
		var k = r[5];
		if (k === 'bg') { return '<div class="cg-ex" style="background:var(' + r[1] + ')"><strong style="color:var(--br-head);font-family:var(--serif);font-size:22px;font-weight:500">A heading</strong><span style="color:var(--br-text)">and some text on this background.</span></div>'; }
		if (k === 'text') { return '<div class="cg-ex"><span style="color:var(--br-text)">The Empowered Heart is a map of fourteen stations.</span></div>'; }
		if (k === 'head') { return '<div class="cg-ex"><span style="color:var(--br-head);font-family:var(--serif);font-size:28px;font-weight:500;line-height:1.1">Start where you are.</span></div>'; }
		if (k === 'action') { return '<div class="cg-ex"><span class="btn" style="pointer-events:none">Explore the teaching</span><span style="color:var(--br-action);font-weight:700">Browse all resources →</span></div>'; }
		if (k === 'donate') { return '<div class="cg-ex"><span class="btn btn--gold" style="pointer-events:none">Donate</span></div>'; }
		if (k === 'label') { return '<div class="cg-ex"><span class="eyebrow">Ways to begin</span></div>'; }
		if (k === 'line') { return '<div class="cg-ex"><span style="display:block;width:100%;border-top:3px solid var(--br-line)"></span><span style="width:44px;height:44px;border-radius:50%;border:2px solid var(--br-line);flex:none"></span></div>'; }
		if (k === 'accent') { return '<div class="cg-ex"><span style="color:var(--br-accent);font-family:var(--serif);font-size:44px;line-height:.6">“</span><span style="color:var(--br-text)">I never knew I could fully heal.</span></div>'; }
		return '<div class="cg-ex"><span style="display:block;width:150px;background:var(--br-bg);border:1px solid var(--line);border-top:6px solid var(' + r[1] + ');border-radius:8px;padding:8px 10px;color:var(--br-text);font-size:14px">A card</span></div>';
	}
	/* Accessibility checks shown as pills: text contrast (WCAG 1.4.3: 4.5:1, headings 3:1), button text, the keyboard focus outline
	   against the page (1.4.11: 3:1; links in sentences are underlined in the new branding, so colour isn't their only cue),
	   map phase colours that look alike with the two common colour-blindness types (simulated; Viénot 1999), and phase
	   colours too faint on the page. */
	var CVD = { protan: [[0.11238, 0.88762, 0], [0.11238, 0.88762, 0], [0.00401, -0.00401, 1]], deutan: [[0.29275, 0.70725, 0], [0.29275, 0.70725, 0], [-0.02234, 0.02234, 1]] };
	function linrgb(hex) { var c = hex.replace('#', ''); return [0, 2, 4].map(function (i) { var v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }
	function lab(c) { var X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047, Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883; var f = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }; return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; }
	function cvdDist(a, b, m) { var s = function (hx) { var c = linrgb(hx); return m.map(function (row) { return Math.max(0, Math.min(1, row[0] * c[0] + row[1] * c[1] + row[2] * c[2])); }); }; var x = lab(s(a)), y = lab(s(b)); return Math.sqrt(Math.pow(x[0] - y[0], 2) + Math.pow(x[1] - y[1], 2) + Math.pow(x[2] - y[2], 2)); }
	function warn(r) {
		var out = [], k = r[5], v = r[1];
		function low(fg, bg, min) { var c = ratio(get(fg), get(bg)); return c < min ? c : 0; }
		function worst(fg, bgs, min) { var w = 0; bgs.forEach(function (b) { var c = low(fg, b, min); if (c && (!w || c < w)) { w = c; } }); return w; }
		function pill(t, n) { out.push('<span class="cg-warn">' + t + (n ? ' (' + n.toFixed(1) + ':1)' : '') + '</span>'); }
		var c;
		if (k === 'bg') {
			c = Math.min(low('--br-text', v, 4.5) || 99, low('--br-label', v, 4.5) || 99); if (c < 99) { pill('Text hard to read here', c); }
			if ((c = low('--br-head', v, 3))) { pill('Headings hard to read here', c); }
			var f = ratio('#2A7879', get(v)); if (f < 3) { pill('Keyboard focus outline hard to see', f); }
		}
		if (k === 'text' || k === 'label') { if ((c = worst(v, BG, 4.5))) { pill('Hard to read', c); } }
		if (k === 'head') { if ((c = worst(v, BG, 3))) { pill('Hard to read', c); } }
		if (k === 'action') {
			if ((c = worst(v, ['--br-bg', '--br-section'], 4.5))) { pill('Links hard to read', c); }
			if ((c = low('--br-action-ink', v, 4.5))) { pill('Button text hard to read', c); }
		}
		if (k === 'donate') { if ((c = low('--br-donate-ink', v, 4.5))) { pill('Button text hard to read', c); } }
		if (k === 'phase') {
			var me = get(v), alike = [];
			ROLES.filter(function (o) { return o[5] === 'phase' && o[1] !== v; }).forEach(function (o) {
				var other = get(o[1]); if (cvdDist(me, other, CVD.protan) < 15 || cvdDist(me, other, CVD.deutan) < 15) { alike.push(o[0]); }
			});
			if (alike.length) { pill('Looks like ' + alike.join(' and ') + ' to some colour-blind readers', 0); }
			if ((c = low(v, '--br-bg', 3))) { pill('Faint on the page', c); }
		}
		return out.length ? out.join(' ') : '<span class="cg-pill cg-pill--ok">Checks out</span>';
	}
	function draw() {
		var on = h.classList.contains('br-new');
		var html = on ? '' : '<p class="cg-bar"><strong>The colour guide shows the new branding.</strong> <button type="button" class="btn" data-cg-on>Show the new branding</button></p>';
		html += '<p class="cg-legend"><span class="cg-key cg-key--on"></span> In use <span class="cg-key cg-key--prop"></span> Proposed <span class="cg-pill cg-pill--ok">Checks out</span> or a pill like <span class="cg-warn">Hard to read</span> says what to watch for.</p>';
		html += '<ol class="cg-roles">' + ROLES.map(function (r) {
			var now = get(r[1]);
			return '<li class="cg-role" id="' + r[0].toLowerCase() + '"><div><h3><span class="cg-code">' + r[0] + '</span>' + esc(r[2]) + '</h3><p class="cg-where">' + esc(r[3]) + '</p></div>' + example(r) +
				'<div class="cg-pick" role="group" aria-label="' + esc(r[0] + ' ' + r[2]) + ' colour">' + PAL.map(function (p) {
					var prop = p[0] === r[4].toUpperCase();
					return '<button type="button" class="cg-sw' + (prop ? ' is-proposed' : '') + '" style="background:' + p[0] + '" data-v="' + r[1] + '" data-c="' + p[0] + '" aria-pressed="' + (now === p[0]) + '" title="' + esc(p[1] + ' ' + p[0] + (prop ? ' (proposed)' : '')) + '"><span class="screen-reader-text">' + esc(p[1] + (prop ? ', proposed' : '')) + '</span></button>';
				}).join('') + '</div><div class="cg-checks">' + warn(r) + '</div></li>';
		}).join('') + '</ol><p class="cg-bar"><button type="button" class="btn secondary" data-cg-reset>Back to the proposed colours</button><span class="small muted">' + (Object.keys(saved()).length ? 'You have changed ' + Object.keys(saved()).length + ' of ' + ROLES.length + ' roles.' : 'These are the proposed colours.') + '</span></p>';
		root.innerHTML = html;
	}
	root.addEventListener('click', function (e) {
		var b = e.target.closest('.cg-sw'); if (b) { var y = window.pageYOffset; apply(b.getAttribute('data-v'), b.getAttribute('data-c')); window.scrollTo(0, y); var nb = root.querySelector('.cg-sw[data-v="' + b.getAttribute('data-v') + '"][data-c="' + b.getAttribute('data-c') + '"]'); if (nb) { nb.focus(); } return; }
		if (e.target.closest('[data-cg-reset]')) { ROLES.forEach(function (r) { h.style.removeProperty(r[1]); }); h.style.removeProperty('--br-action-ink'); h.style.removeProperty('--br-donate-ink'); try { localStorage.removeItem(KEY); } catch (x) {} draw(); return; }
		if (e.target.closest('[data-cg-on]')) { var sel = document.querySelector('.look-bar select[aria-label="Branding"]'); if (sel) { sel.value = 'new'; sel.dispatchEvent(new Event('change')); } else { h.classList.add('br-new', 'c-map'); try { localStorage.setItem('eh-brand', 'new'); } catch (x) {} } draw(); }
	});
	var pal = document.querySelector('[data-colour-palette]');
	if (pal) { pal.innerHTML = PAL.map(function (p, i) { return '<li><span style="background:' + p[0] + '"></span><b>P' + (i + 1) + ' · ' + esc(p[1]) + '</b><small>' + p[0] + '</small></li>'; }).join(''); }
	window.ehColourGuideRoles = ROLES;
	draw();
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var f = document.querySelector('.book-forms');
	if (!f) { return; }
	var opts = f.querySelectorAll('[data-book]');
	function pick(id, scroll) {
		var p = document.getElementById(id);
		if (!p || !p.classList.contains('book-panel')) { return false; }
		Array.prototype.forEach.call(f.querySelectorAll('.book-panel'), function (x) { x.hidden = x !== p; });
		Array.prototype.forEach.call(opts, function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-book') === id)); });
		if (scroll) { document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
		return true;
	}
	Array.prototype.forEach.call(opts, function (o) { o.addEventListener('click', function () { pick(o.getAttribute('data-book')); }); });
	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a[href^="#book-"]');
		if (a && pick(a.getAttribute('href').slice(1), true)) { e.preventDefault(); try { history.replaceState(null, '', a.getAttribute('href')); } catch (x) {} }
	});
	/* Arriving from another page with #book-…: choose that form and bring the booking section into view, again once the page has settled */
	if (/^#book-/.test(location.hash) && pick(location.hash.slice(1), false)) {
		try { history.replaceState(null, '', location.pathname + location.search + '#book'); } catch (x) {} /* the browser's own jump then lands on the section, not the form */
		var go = function () { document.getElementById('book').scrollIntoView({ block: 'start' }); };
		go(); window.addEventListener('load', function () { setTimeout(go, 300); });
	}
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
try{
(function () {
	var f = document.querySelector('.book-forms');
	if (!f || !window.MutationObserver) { return; }
	var W = { 'Date & Time': 'Choose a time', 'Your Information': 'Your details', 'Service Selection': 'Choose a call', 'First Name:': 'First name', 'Last Name:': 'Last name', 'Email:': 'Email (optional)', 'Phone:': 'Phone (optional)' };
	function fix(root) {
		var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
		while ((n = w.nextNode())) { var t = n.nodeValue.trim(); if (W[t]) { n.nodeValue = n.nodeValue.replace(t, W[t]); } }
	}
	/* Amelia marks each calendar day as a button inside a grid row; a grid row may only hold cells */
	function cells() { Array.prototype.forEach.call(f.querySelectorAll('td[role="button"]'), function (td) { td.setAttribute('role', 'gridcell'); }); }
	fix(f); cells();
	new MutationObserver(function (m) { cells(); m.forEach(function (r) { Array.prototype.forEach.call(r.addedNodes, function (x) { if (x.nodeType === 1) { fix(x); } else if (x.nodeType === 3 && W[x.nodeValue.trim()]) { fix(x.parentNode); } }); if (r.type === 'characterData' && r.target.parentNode) { fix(r.target.parentNode); } }); }).observe(f, { childList: true, subtree: true, characterData: true });
})();

}catch(e){if(window.console)console.warn("eh-port module",e);}
};

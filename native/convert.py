#!/usr/bin/env python3
"""Demo F page fragments -> native Squarespace Fluid Engine sections (GoodMinded).

For each page in port/dist/pages/<slug>.json, writes native/dist/<slug>.json:
  {"slug":..., "sections":[ <FLUID_ENGINE section JSON> ...], "assets":[uuid,...]}
Image blocks carry "imageId": "__ASSET:<uuid>" which the browser runner swaps for a
content-item id (POST /api/uploads/images/asset-reference).
Sections that stay interactive become a text block holding a marker link
#eh-port:nat-<slug>/<n>; their markup goes to port/dist/pages/nat-<slug>.json.
"""
import json, glob, os, re, sys, math, secrets, copy, html as H
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.abspath(__file__))
SQ = os.path.dirname(ROOT)
PAGES = os.path.join(SQ, 'port', 'dist', 'pages')
OUT = os.path.join(ROOT, 'dist')
os.makedirs(OUT, exist_ok=True)

INTER_TAGS = {'form', 'button', 'select', 'input', 'textarea', 'audio', 'video', 'dialog', 'iframe', 'canvas', 'slot'}
DROP_CLASSES = {'print-only', 'screen-reader-text', 'hero-caption', 'quote-mark', 'comp-plan', 'deeper__play'}
GRID_RX = re.compile(r'(grid|cards|cols|statrow|offer-grid|testi|deeper-grid|eco-cards|ways|tiles|steps|list-grid)')
SPLIT_CLASSES = {'split', 'hero-grid', 'hero-home-grid', 'band-row', 'two-col', 'cycle'}
CARD_RX = re.compile(r'(card|offer|stat|concept|deeper|tile|testi|quote|step|way|path|route|item|link)')
EYEBROW = {'eyebrow', 'labelcaps', 'section-num', 'crumb', 'deeper__k', 'practice__top', 'qrow__kind', 'chap__phase', 'meta'}
SMALL = {'small', 'muted', 'toc-note', 'comp-src', 'cite', 'desc', 'session-meta'}
LARGE = {'lede', 'lead', 'station-sub', 'comp-glance__sum', 'hero-quote'}

import hashlib
_SEED = ['', 0]
def oid(n=24):
    """Stable ids (same page + same position -> same id), so measurements survive a rebuild."""
    _SEED[1] += 1
    return hashlib.md5(('%s:%d' % (_SEED[0], _SEED[1])).encode()).hexdigest()[:n]

def cls(el): return set(el.get('class', [])) if isinstance(el, Tag) else set()

def is_interactive(el):
    el = copy.copy(el); de_inert(el); prune(el)
    for x in [el] + el.find_all(True):
        if cls(x) & DROP_CLASSES: continue
        if x.name in INTER_TAGS:
            # a lone print/copy helper button inside dropped tools is ignored above
            return True
        if any(a.startswith('data-') and a not in ('data-u', 'data-rv', 'data-rv-href', 'data-demo-message', 'data-eh-map', 'data-comp')
               for a in x.attrs):
            return True
        if x.name == 'details':
            continue
    return False

INERT_ATTRS = {'data-demo-inert', 'data-real-href', 'data-eh-host-account', 'data-demo-message'}

def de_inert(el):
    """Inert demo controls become plain links to #eh-inert (the site script shows the notice)."""
    for x in [el] + el.find_all(True):
        if x.attrs is None: continue
        if INERT_ATTRS & set(x.attrs):
            msg = x.get('data-demo-message', '')
            target = '#eh-inert-page' if 'isn’t on the site' in msg else '#eh-inert'
            if x.name == 'button':
                x.name = 'a'
                for a in ('type', 'aria-pressed', 'aria-expanded'): x.attrs.pop(a, None)
            if x.name == 'a': x['href'] = target
            for a in list(x.attrs):
                if a in INERT_ATTRS: del x[a]

def prune(el):
    for x in [y for at in ('data-print-page', 'data-share-link', 'data-print-section', 'data-copy') for y in el.find_all(attrs={at: True})]:
        x.decompose()
    for x in el.find_all(True):
        if x.attrs is not None and cls(x) & DROP_CLASSES: x.decompose()
    for x in el.find_all(['script', 'style', 'svg', 'noscript']):
        x.decompose()

# ---------- rich text ----------
P = '<p style="white-space:pre-wrap;" data-rte-preserve-empty="true"%s>%s</p>'
HD = '<h%d style="white-space:pre-wrap;%s" data-rte-preserve-empty="true">%s</h%d>'

def inline(el):
    """Inline HTML for an element's children: keeps a, strong, em, br."""
    out = []
    for c in el.children:
        if isinstance(c, NavigableString):
            out.append(H.escape(str(c), quote=False)); continue
        if not isinstance(c, Tag): continue
        if c.name == 'a':
            href = c.get('href') or '#'
            t = inline(c).strip()
            if t: out.append('<a href="%s">%s</a>' % (H.escape(href), t))
        elif c.name in ('strong', 'b'):
            t = inline(c)
            if t.strip():
                out.append('<strong>%s</strong>' % t)
                nx = c.next_sibling
                if isinstance(nx, NavigableString) and re.match(r'[A-Za-z0-9‘“]', str(nx)):
                    out.append('<br>')  # a bold label sitting on its own line (display:block in Demo F)
        elif c.name in ('em', 'i', 'cite'):
            t = inline(c)
            if t.strip(): out.append('<em>%s</em>' % t)
        elif c.name == 'br':
            out.append('<br>')
        elif c.name in ('img', 'svg'):
            continue
        elif c.name in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'blockquote', 'figcaption'):
            t = inline(c).strip()
            if not t: continue
            if c.name[0] == 'h': t = '<strong>%s</strong>' % t
            if out and not ''.join(out).rstrip().endswith('<br>'): out.append('<br>')
            out.append(t + '<br>')  # block pieces keep their own line
        else:
            t = inline(c)
            out.append(t + (' ' if c.name == 'span' and t and not t.endswith(' ') else ''))
    s = re.sub(r'\s+', ' ', ''.join(out))
    s = re.sub(r'</a>\s*<a ', '</a> · <a ', s)
    s = re.sub(r'(\s*<br>\s*)+', '<br>', s)
    return re.sub(r'^(\s*<br>)+|(<br>\s*)+$', '', s)

SYMBOLS = re.compile(r'^[\u2190-\u21ff\u279c\u203a\u00bb>\-\u2013\u2014\u2022\u00b7\u2726\u273a\u2735\u2736\s]+$')

def para(el, center=False, kind=None):
    t = inline(el).strip()
    if not t: return ''
    if SYMBOLS.match(re.sub(r'<[^>]+>', '', t)): return ''
    if re.fullmatch(r'\d{1,2}', re.sub(r'<[^>]+>', '', t).strip()):
        kind = 'eyebrow'; t = re.sub(r'<[^>]+>', '', t).strip().zfill(2)
    c = cls(el)
    al = ' style="text-align:center;white-space:pre-wrap;"' if center else ''
    if kind == 'eyebrow' or c & EYEBROW:
        cl = ' class="sqsrte-small"'
        t = '<span class="sqsrte-text-color--accent"><strong>%s</strong></span>' % t
    elif c & LARGE: cl = ' class="sqsrte-large"'
    elif c & SMALL or el.name == 'small': cl = ' class="sqsrte-small"'
    else: cl = ''
    if al:
        return '<p style="text-align:center;white-space:pre-wrap;"%s data-rte-preserve-empty="true">%s</p>' % (cl, t)
    return P % (cl, t)

def heading(el, center=False, level=None):
    t = inline(el).strip()
    if not t: return ''
    n = level or int(el.name[1])
    n = max(1, min(4, n))
    return HD % (n, 'text-align:center;' if center else '', t, n)

def rich(el, center=False):
    """Block-level element -> list of RTE html strings (never None)."""
    if not isinstance(el, Tag):
        t = str(el).strip()
        return [P % ('', H.escape(t))] if t else []
    n = el.name
    if n in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'): return [heading(el, center)]
    if n == 'p': return [para(el, center)]
    if n in ('ul', 'ol'):
        items = []
        for li in el.find_all('li', recursive=False):
            t = inline(li).strip()
            if n == 'ol': t = re.sub(r'^(<[^>]+>)*\s*\d{1,2}\s*(</[^>]+>)*\s*', lambda m: '' if m.group(2) else (m.group(1) or ''), t, count=1)
            if t: items.append('<li><p style="white-space:pre-wrap;">%s</p></li>' % t)
        if not items: return []
        tag = 'ol' if n == 'ol' else 'ul'
        return ['<%s data-rte-list="default">%s</%s>' % (tag, ''.join(items), tag)]
    if n == 'blockquote':
        cite = el.find(['cite', 'figcaption', 'footer'])
        who = ''
        if cite is not None:
            who = ' · '.join(x for x in [inline(c).strip() if isinstance(c, Tag) else str(c).strip() for c in cite.children] if x)
            cite.extract()
        t = inline(el).strip()
        out = ['<blockquote><p style="white-space:pre-wrap;">%s</p></blockquote>' % t] if t else []
        if who: out.append(P % (' class="sqsrte-small"', '— ' + who))
        return out
    if n == 'dl':
        out = []
        for dt in el.find_all('dt'):
            out.append(P % ('', '<strong>%s</strong>' % inline(dt).strip()))
            sib = dt.find_next_sibling()
            while sib is not None and sib.name == 'dd':
                out += [x for x in rich(sib) if x] if sib.find(['p', 'ul', 'ol']) else [P % ('', inline(sib).strip())]
                sib = sib.find_next_sibling()
        return [x for x in out if x]
    if n == 'details':
        out = []
        s = el.find('summary')
        if s: out.append(HD % (3, '', inline(s).strip(), 3)); s.extract()
        for c in el.children:
            out += rich(c, center)
        return [x for x in out if x]
    if n in ('figure', 'figcaption', 'span', 'small', 'a', 'strong', 'em', 'time', 'label', 'summary'):
        t = inline(el).strip()
        if not t: return []
        if n == 'a':
            kids = [c for c in el.children if isinstance(c, Tag)]
            if len(kids) >= 2 and all(c.name in ('span', 'b', 'strong', 'em', 'small', 'p', 'h3', 'h4') for c in kids):
                return blocky(el, center)
            return [P % ('', '<a href="%s">%s</a>' % (H.escape(el.get('href') or '#'), t))]
        return [para(el, center)]
    # generic container: recurse into block children; text-only divs become paragraphs
    blocks = [c for c in el.children if isinstance(c, Tag)]
    if not blocks or all(c.name in ('a', 'strong', 'em', 'span', 'br', 'small', 'b', 'i', 'time') for c in blocks):
        if el.find(['p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol']) is None:
            if len([c for c in blocks if c.name in ('span', 'b', 'strong')]) >= 2 and not el.find(string=lambda x: isinstance(x, NavigableString) and x.parent is el and x.strip()):
                return blocky(el, center)
            return [para(el, center)]
    out = []
    for c in el.children:
        if isinstance(c, NavigableString):
            t = str(c).strip()
            if t: out.append(P % ('', H.escape(t)))
        elif isinstance(c, Tag):
            out += rich(c, center)
    return [x for x in out if x]

def blocky(el, center=False):
    """<a|div><span class=k>Label</span><b>Title</b><span>Text</span></a|div> -> separate paragraphs."""
    href = el.get('href') if el.name == 'a' else None
    out = []
    for c in el.children:
        if not isinstance(c, Tag):
            t = str(c).strip()
            if t: out.append(P % ('', H.escape(t)))
            continue
        t = inline(c).strip()
        if not t or SYMBOLS.match(re.sub(r'<[^>]+>', '', t)): continue
        if c.name in ('b', 'strong', 'h3', 'h4'):
            tt = '<a href="%s">%s</a>' % (H.escape(href), t) if href else t
            out.append(HD % (3, 'text-align:center;' if center else '', tt, 3))
        elif cls(c) & EYEBROW or (not out and c.name == 'span' and len(t) < 40):
            out.append(para(c, center, 'eyebrow'))
        else:
            out.append(para(c, center))
    return out

# ---------- height estimates (grid rows) ----------
DESK_W = 1340  # content width px at 1440
def est_rows(htmls, cols, mobile=False):
    width = (DESK_W * cols / 24) if not mobile else 350 * cols / 8
    pitch = 40.0 if not mobile else 34.0
    px = 0
    for h in htmls:
        txt = re.sub(r'<[^>]+>', '', h)
        txt = H.unescape(txt)
        L = len(txt)
        if h.startswith('<h1'): size, cw = 64, 0.62
        elif h.startswith('<h2'): size, cw = 44, 0.62
        elif h.startswith('<h3'): size, cw = 30, 0.6
        elif h.startswith('<h4'): size, cw = 24, 0.58
        elif 'sqsrte-large' in h: size, cw = 30, 0.47
        elif 'sqsrte-small' in h: size, cw = 22, 0.47
        else: size, cw = 28, 0.47
        if mobile and size > 30: size *= 0.7
        chars = max(8, width / ((size * 0.62 if size > 30 else 16.5) * (cw / 0.47 if size > 30 else 1)))
        lines = max(1, math.ceil(L / chars))
        if h.startswith(('<ul', '<ol')):
            n = h.count('<li>'); lines = max(lines, n) + n * 0.3
        px += lines * size + (18 if size <= 30 else 22)
    return max(1, math.ceil(px * 0.78 / pitch))

# ---------- blocks ----------
def text_block(htmls, card=False):
    cs = {"backgroundEnabled": bool(card),
          "borderRadii": {k: {"unit": "px", "value": 18 if card else 0} for k in ('topLeft', 'topRight', 'bottomLeft', 'bottomRight')},
          "padding": {k: {"unit": "%", "value": 7 if card else 0} for k in ('top', 'right', 'bottom', 'left')},
          "stretchedToFill": bool(card),
          "backgroundColor": {"type": "THEME_COLOR"},
          "stroke": {"style": "none", "color": {"type": "THEME_COLOR"}, "thickness": {"unit": "px", "value": 1},
                     "dashLength": {"unit": "px", "value": 5}, "gapLength": {"unit": "px", "value": 15}, "linecap": "square"},
          "blendMode": "normal", "blur": {"enabled": False, "filterType": "backdrop", "blurRadius": {"unit": "px", "value": 15}}}
    h = ''.join(htmls)
    return {"id": oid(20), "type": 1337, "definitionName": "website.components.html",
            "value": {"html": h, "source": h, "engine": "wysiwyg", "containerStyles": cs, "textAttributes": []}}

def button_block(text, link, align='left'):
    return {"id": oid(20), "type": 1337, "definitionName": "website.components.button",
            "value": {"buttonText": text, "buttonLink": link, "buttonSize": "medium", "buttonAlignment": align,
                      "newWindow": False, "containerStyles": {"backgroundEnabled": False, "stretchedToFill": False}}}

def image_block(uuid, alt='', mask=None):
    v = {"layout": "caption-hidden", "linkTo": "", "imageLink": "", "imageId": "__ASSET:" + uuid,
         "lightbox": False, "lightboxTheme": "dark", "stretch": True,
         "description": {"source": "", "engine": "wysiwyg", "html": ""},
         "title": {"source": "", "engine": "wysiwyg", "html": ""},
         "subtitle": {"source": "", "engine": "wysiwyg", "html": ""},
         "designLayout": "fluid", "imagePosition": "left", "combinationAnimation": "none",
         "individualImageAnimation": "none", "individualTextAnimation": "none",
         "imageMask": mask or "none", "imageCropType": "css_styles",
         "borderRadii": {k: {"unit": "px", "value": 24} for k in ('topLeft', 'topRight', 'bottomLeft', 'bottomRight')},
         "imageOverlay": {"enabled": False, "color": {"type": "THEME_COLOR"}, "blendMode": "normal"},
         "imageEffect": {"type": "none"}, "containerStyles": {"backgroundEnabled": False, "stretchedToFill": True},
         "altText": alt}
    return {"id": oid(20), "type": 1337, "definitionName": "website.components.imageFluid", "value": v}

ASSET_RX = re.compile(r'squarespace-cdn\.com/content/[0-9a-f]{24}/([0-9a-f-]{36})/')

# ---------- layout engine ----------
class Grid:
    """Places blocks on a 24-col desktop grid and an 8-col mobile stack."""
    def __init__(self):
        self.items = []  # (block, dx0, dy0, dx1, dy1, my_rows, order)
        self.y = 0
        self.order = 0
    def put(self, block, x0, x1, y0, rows, mrows, valign='top'):
        self.items.append([block, x0, y0, x1, y0 + rows, mrows, self.order, valign]); self.order += 1
        return y0 + rows
    def build(self):
        gc = []; my = 0; maxy = 0; z = 1
        prev = None
        for it in sorted(self.items, key=lambda i: i[6]):
            b, x0, y0, x1, y1, mr, o, va = it[:8]
            if len(it) > 8 and it[8] == 'overlay' and prev is not None:
                m0 = prev[0] + max(0, (prev[1] - mr) // 2)
            else:
                m0 = my; my += mr
            prev = (m0, mr)
            maxy = max(maxy, y1)
            gc.append({"layout": {
                "desktop": {"start": {"x": x0, "y": y0}, "end": {"x": max(x0, min(24, x1 - 1)), "y": max(y0, y1 - 1)}, "verticalAlignment": va,
                            "visible": True, "isLocked": False, "zIndex": z},
                "mobile": {"start": {"x": 1, "y": m0}, "end": {"x": 8, "y": m0 + max(1, mr) - 1}, "verticalAlignment": va,
                           "visible": True, "isLocked": False, "zIndex": z}},
                "content": {"value": b}})
            z += 1
        return gc, maxy, my

def section_json(gc, drows, mrows, theme, anchor=None):
    sid = oid()
    d = {"sectionName": "FLUID_ENGINE", "id": sid, "isCloneable": False,
            "video": {"playbackSpeed": 1, "filter": 1, "filterStrength": 0, "zoom": 0},
            "styles": {"backgroundWidth": "background-width--full-bleed", "imageOverlayOpacity": 0.15,
                       "sectionHeight": "section-height--small", "customSectionHeight": 1,
                       "horizontalAlignment": "horizontal-alignment--center", "verticalAlignment": "vertical-alignment--middle",
                       "contentWidth": "content-width--wide", "customContentWidth": 50, "sectionTheme": theme,
                       "sectionAnimation": "none", "backgroundMode": "image"},
            "sourceType": "blank", "parentSectionId": sid,
            "backgroundMediaEffect": {"type": "none"}, "divider": {"enabled": False},
            "fluidEngineContext": {"id": oid(), "gridSettings": {
                "rowGap": {"unit": "px", "value": 11}, "columnGap": {"unit": "px", "value": 11}, "rowStretch": False,
                "breakpointSettings": {"desktop": {"rows": max(drows, 2), "columns": 24, "rowSize": {"unit": "vw", "value": 2}},
                                       "mobile": {"rows": max(mrows, 2), "columns": 8, "rowSize": {"unit": "vw", "value": 6}}}},
                "gridContents": gc}}
    if anchor: d['customId'] = anchor
    return d

def theme_for(sec):
    c = cls(sec)
    if c & {'band-teal', 'quote-band'}: return 'dark'
    if c & {'section--mint', 'section--sand', 'section--paper', 'section--rose', 'free-note', 'notice-band', 'bookstrip'}: return 'light'
    return 'white'

class Converter:
    def __init__(self, slug):
        self.slug = slug; self.assets = []; self.markers = {}; self.report = []

    # --- flow a container into the grid between columns x0..x1 starting at y ---
    def flow(self, g, el, x0, x1, y, center=False):
        pending = []
        def flush(y):
            nonlocal pending
            hs = [h for h in pending if h]
            pending = []
            if not hs: return y
            a, b = x0, x1
            if b - a + 1 >= 22:
                if center: a, b = x0 + 3, x1 - 3
                else: b = x0 + 15
            cols = b - a + 1
            return g.put(text_block(hs), a, b + 1, y, est_rows(hs, cols), est_rows(hs, 8, True))
        kids = [c for c in el.children if (isinstance(c, Tag) or (isinstance(c, NavigableString) and str(c).strip()))]
        for c in kids:
            if isinstance(c, NavigableString):
                pending.append(P % ('', H.escape(str(c).strip()))); continue
            cc = cls(c)
            if c.name == 'img' or (c.name in ('div', 'figure', 'picture') and c.find('img') and not c.get_text(strip=True) and len(c.find_all('img')) == 1):
                y = flush(y); y = self.image(g, c if c.name == 'img' else c.find('img'), x0, x1, y); continue
            if 'cta-row' in cc or (c.name == 'div' and c.find_all('a', class_='btn') and not c.find(['p', 'h2', 'h3'])):
                y = flush(y); y = self.buttons(g, c, x0, x1, y, center); continue
            if c.name == 'a' and ('btn' in cc):
                y = flush(y); y = self.buttons(g, c.parent, x0, x1, y, center, only=[c]); continue
            if cc & SPLIT_CLASSES or (c.name == 'div' and self.looks_split(c)):
                y = flush(y); y = self.split(g, c, x0, x1, y); continue
            if c.name in ('div', 'ul', 'section', 'ol') and (GRID_RX.search(' '.join(cc)) or self.looks_grid(c)):
                y = flush(y); y = self.grid(g, c, x0, x1, y); continue
            if c.name in ('section', 'article', 'aside', 'div', 'nav', 'header', 'footer') and c.find(['img', 'a']) and c.find(class_='btn'):
                y = flush(y); y = self.flow(g, c, x0, x1, y, center or 'center' in cc); continue
            if c.name in ('section', 'article', 'aside', 'div', 'header') and c.find(['p', 'h1', 'h2', 'h3', 'ul', 'img']):
                if c.find('img') or 'center' in cc or 'section-intro' in cc:
                    y = flush(y); y = self.flow(g, c, x0, x1, y, center or 'center' in cc); continue
            if c.name == 'a' and c.find('img'):
                y = flush(y); y = self.image(g, c.find('img'), x0, x1, y); continue
            pending += rich(c, center)
        return flush(y)

    def looks_split(self, el):
        k = [c for c in el.children if isinstance(c, Tag)]
        if len(k) != 2: return False
        imgish = [c for c in k if c.name == 'img' or (c.find('img') and len(c.get_text(strip=True)) < 60) or 'video' in cls(c)]
        return len(imgish) == 1

    def looks_grid(self, el):
        k = [c for c in el.children if isinstance(c, Tag)]
        if len(k) < 2: return False
        names = {(c.name, tuple(sorted(cls(c)))) for c in k}
        return len(names) == 1 and k[0].name in ('article', 'div', 'li', 'a') and all(c.get_text(strip=True) for c in k) \
            and any(CARD_RX.search(' '.join(cls(c))) for c in k)

    def image(self, g, img, x0, x1, y, mask=None):
        src = img.get('src', '')
        m = ASSET_RX.search(src)
        if not m:
            self.report.append('skipped image ' + src[:80]); return y
        u = m.group(1); self.assets.append(u)
        w, h = int(img.get('width') or 4), int(img.get('height') or 3)
        cols = x1 - x0 + 1
        style = (img.get('style') or '')
        if 'max-width' in style and cols > 8:  # narrow portrait: centre it
            pad = max(0, (cols - 8) // 2); x0, x1 = x0 + pad, x0 + pad + 7; cols = 8
        maxc = max(4, int(w / 58))  # display width (cols x ~56px at 1440) stays within the file's own width
        if cols > maxc and not mask:
            pad = (cols - maxc) // 2; x0, x1 = x0 + pad, x0 + pad + maxc - 1; cols = maxc
        rows = max(3, round((DESK_W * cols / 24) * h / w / 40))
        mrows = max(3, round(350 * h / w / 34))
        return g.put(image_block(u, img.get('alt', ''), mask), x0, x1 + 1, y, rows, mrows)

    def buttons(self, g, row, x0, x1, y, center=False, only=None):
        bw = lambda a: max(3, min(9, math.ceil((len(a.get_text(' ', strip=True)) * 8.2 + 48) / 56)))
        links = only or [a for a in row.find_all('a') if a.get_text(strip=True)]
        btns = [a for a in links if 'btn' in cls(a) and not (cls(a) & {'minor'})]
        rest = [a for a in links if a not in btns]
        x = x0
        if center and btns:
            total = sum(bw(a) for a in btns)
            x = max(x0, x0 + (x1 - x0 + 1 - total) // 2)
        ny = y
        for a in btns:
            t = a.get_text(' ', strip=True); w = bw(a)
            if x + w - 1 > x1: x = x0; y = ny
            ny = max(ny, g.put(button_block(t, a.get('href') or '#', 'center' if center else 'left'), x, x + w, y, 2, 2, 'center'))
            x += w
        y = ny if btns else y
        if rest:
            hs = [P % (' style="text-align:center;"' if center else '', ' · '.join('<a href="%s">%s</a>' % (H.escape(a.get('href') or '#'), inline(a).strip()) for a in rest))]
            y = g.put(text_block(hs), x0, x1 + 1, y, 1, 2)
        return y

    def split(self, g, el, x0, x1, y):
        k = [c for c in el.children if isinstance(c, Tag)]
        if len(k) < 2:
            return self.flow(g, k[0] if k else el, x0, x1, y)
        a, b = k[0], k[1]
        cols = x1 - x0 + 1
        narrow = 'split--narrow-img' in cls(el)
        left_w = cols // 2 - (2 if narrow else 0)
        ax0, ax1 = x0, x0 + left_w - 1
        bx0, bx1 = ax1 + 3, x1
        ya = self.part(g, a, ax0, ax1, y)
        yb = self.part(g, b, bx0, bx1, y)
        rest = k[2:]
        yy = max(ya, yb)
        for r in rest:
            yy = self.flow(g, BeautifulSoup('<div>%s</div>' % r, 'html.parser').div, x0, x1, yy)
        return yy

    def part(self, g, el, x0, x1, y):
        if el.name == 'img': return self.image(g, el, x0, x1, y)
        if el.name == 'a' and 'btn' in cls(el):
            return self.buttons(g, el.parent, x0, x1, y, False, only=[el])
        if 'video' in cls(el):
            href = el.get('href') or '#'
            t = el.get_text(' ', strip=True) or 'Watch the video'
            im = el.find('img')
            if im: y = self.image(g, im, x0, x1, y)
            return g.put(text_block([P % ('', '<a href="%s">▶ %s</a>' % (H.escape(href), H.escape(t)))]), x0, x1 + 1, y, 1, 2)
        if el.find('img') and len(el.get_text(strip=True)) < 60:
            return self.image(g, el.find('img'), x0, x1, y, 'none')
        return self.flow(g, el, x0, x1, y)

    def grid(self, g, el, x0, x1, y):
        k = [c for c in el.children if isinstance(c, Tag) and c.get_text(strip=True) or (isinstance(c, Tag) and c.find('img'))]
        if not k: return y
        m = re.search(r'--(\d)', ' '.join(cls(el)))
        n = int(m.group(1)) if m else (5 if len(k) == 5 else 3 if len(k) % 3 == 0 or len(k) > 4 else min(len(k), 4) if len(k) != 4 else 2)
        if len(k) == 5 and n == 4: n = 5
        n = max(1, min(n, 5))
        cols = x1 - x0 + 1
        gap = 1
        w = (cols - gap * (n - 1)) // n
        x0 = x0 + (cols - (w * n + gap * (n - 1))) // 2
        cardish = any(CARD_RX.search(' '.join(cls(c))) for c in k) or el.name in ('ul', 'ol') \
            or sum(1 for c in k if c.find(['h3', 'h4', 'b', 'strong'])) >= 2
        rowy = y
        for i in range(0, len(k), n):
            row = []
            for j, c in enumerate(k[i:i + n]):
                cx0 = x0 + j * (w + gap); cx1 = cx0 + w - 1
                img = c.find('img')
                body = copy.copy(c)
                has_img = bool(img and ASSET_RX.search(img.get('src', '')))
                if has_img:
                    for im in body.find_all('img'): im.decompose()
                btns = body.find_all('a', class_='btn')
                for bt in btns: bt.extract()
                hs = rich(body) if body.name not in ('li',) else [P % ('', inline(body).strip())]
                if w <= 5:
                    hs = [re.sub(r'<h3 ', '<h4 ', re.sub(r'</h3>', '</h4>', h)) for h in hs]
                row.append((cx0, cx1, img if has_img else None, hs, btns))
            trows = max([est_rows(r[3], w) + (2 if cardish else 0) for r in row if r[3]] or [0])
            maxy = rowy
            for cx0, cx1, img, hs, btns in row:
                yy = rowy
                if img is not None: yy = self.image(g, img, cx0, cx1, yy)
                if hs:
                    yy = g.put(text_block(hs, card=cardish), cx0, cx1 + 1, yy, trows, est_rows(hs, 8, True) + (2 if cardish else 0))
                for bt in btns:
                    yy = g.put(button_block(bt.get_text(' ', strip=True), bt.get('href') or '#'), cx0, cx0 + min(w, 6), yy, 2, 2, 'center')
                maxy = max(maxy, yy)
            rowy = maxy + 1
        return rowy - 1

    def section(self, sec):
        de_inert(sec); prune(sec)
        theme = theme_for(sec)
        g = Grid()
        wrap = sec.find(class_='wrap', recursive=False) or sec
        cc = cls(sec)
        center = bool(wrap.find(class_='center', recursive=False)) and len(list(wrap.children)) <= 3
        x0, x1 = (1, 24)
        if cls(wrap) & {'article-layout'}:
            return self.article(wrap)
        elif 'photo-band' in cc or ('band' in ' '.join(cc) and sec.find('img', recursive=False) is not None):
            # picture behind, words in front (Fluid Engine allows overlapping blocks)
            theme = 'dark'
            img = sec.find('img', recursive=False)
            cp = sec.find(class_=re.compile('copy')) or wrap
            hs = rich(cp, True) if cp is not None else []
            tr = est_rows(hs, 16) if hs else 0
            rows = max(9, tr + 4)
            if img is not None and ASSET_RX.search(img.get('src', '')):
                u = ASSET_RX.search(img['src']).group(1); self.assets.append(u)
                ib = image_block(u, img.get('alt', ''))
                ib['value']['imageOverlay'] = {"enabled": True, "color": {"type": "THEME_COLOR"}, "blendMode": "normal"}
                ib['value']['borderRadii'] = {k: {"unit": "px", "value": 0} for k in ('topLeft', 'topRight', 'bottomLeft', 'bottomRight')}
                g.put(ib, 1, 25, 1, rows, max(8, est_rows(hs, 8, True) + 3))
                g.order -= 0
            if hs:
                tb = text_block(hs, card=True)
                y0 = 1 + max(1, (rows - tr) // 2)
                g.items.append([tb, 5, y0, 21, y0 + tr, est_rows(hs, 8, True), g.order, 'center']); g.order += 1
                # phones: words over the picture too
                g.items[-1].append('overlay')
            y = rows
        elif 'hero' in cc and not (cc & {'hero--split'}) and not wrap.find(class_=re.compile('hero-grid')):
            y = self.flow(g, wrap, 1, 18, 1)
        elif wrap is not sec and (cls(wrap) & SPLIT_CLASSES or self.looks_split(wrap)):
            y = self.split(g, wrap, x0, x1, 1)
        else:
            y = self.flow(g, wrap, x0, x1, 1, center)
        gc, drows, mrows = g.build()
        if not gc: return None
        return section_json(gc, drows + 2, mrows + 1, theme, top_anchor(sec))

    def article(self, wrap):
        """Station teaching: contents column + one native section per anchored part."""
        art = wrap.find('article') or wrap
        toc = wrap.find(class_='toc')
        chunks = [[None, []]]
        for c in art.children:
            if not isinstance(c, Tag): continue
            if c.get('id'): chunks.append([c['id'], [c]])
            else: chunks[-1][1].append(c)
        out = []
        for i, (anchor, els) in enumerate(chunks):
            if not els and not (i == 0 and toc is not None): continue
            g = Grid(); y = 1
            if i == 0 and toc is not None:
                hs = rich(toc); g.put(text_block(hs), 1, 6, 1, est_rows(hs, 5), est_rows(hs, 8, True))
            holder = BeautifulSoup('<div></div>', 'html.parser').div
            for e in els: holder.append(copy.copy(e))
            y = self.flow(g, holder, 8, 24, 1)
            gc, drows, mrows = g.build()
            if gc: out.append(section_json(gc, drows + 2, mrows + 1, 'white', anchor))
        return out

    def marker_section(self, html, theme='white', anchor=None):
        n = str(len(self.markers) + 1)
        self.markers[n] = html
        h = [P % ('', '<a href="#eh-port:nat-%s/%s">Interactive section</a>' % (self.slug, n))]
        g = Grid(); g.put(text_block(h), 1, 25, 0, 1, 1)
        gc, d, m = g.build()
        return section_json(gc, 2, 2, theme, anchor)

def chips_to_cards(soup, heading=False):
    """Demo F's chip tabs (buttons + panels) -> one labelled card per panel (no script needed)."""
    for grp in soup.find_all(attrs={'data-chip-group': True}):
        labels = {c.get('data-chip'): c.get_text(' ', strip=True) for c in grp.find_all(attrs={'data-chip': True})}
        scope = grp.parent
        panels = [p for p in scope.find_all(attrs={'data-chip-panel': True})]
        if not panels: grp.decompose(); continue
        wrap = soup.new_tag('div', attrs={'class': 'eco-cards eco-cards--%d' % min(3, len(panels))})
        for pn in panels:
            art = soup.new_tag('article', attrs={'class': 'eco-card'})
            lab = soup.new_tag('h3' if heading else 'p', attrs={} if heading else {'class': 'eyebrow'})
            lab.string = labels.get(pn.get('data-chip-panel'), '')
            art.append(lab)
            for c in list(pn.children): art.append(c.extract() if hasattr(c, 'extract') else c)
            wrap.append(art); pn.decompose()
        grp.replace_with(wrap)

CATS = {'self': 'Self-understanding', 'compassion': 'Self-compassion', 'relationships': 'Relationships',
        'patterns': 'Patterns & reactions', 'change': 'Life changes'}

def relink(soup):
    """Links into Demo F's live library filters -> Squarespace's own Articles category pages."""
    from urllib.parse import quote_plus
    for a in soup.find_all('a', href=True):
        h = a['href']
        m = re.match(r'^/resource-library\?topic=([a-z]+)', h)
        if m and m.group(1) in CATS:
            a['href'] = '/articles?category=' + quote_plus(CATS[m.group(1)])
        elif h.startswith('/resource-library?'):
            a['href'] = '/resource-library'

def top_anchor(top):
    if top.get('id'): return top['id']
    x = top.find(id=True)
    return x['id'] if x is not None else None

_AMAPS = {}
def anchor_map(slug):
    """element id -> the id of the native section that will carry it."""
    if slug in _AMAPS: return _AMAPS[slug]
    amap = {}
    try:
        src = json.load(open(os.path.join(PAGES, slug + '.json')))
    except Exception:
        _AMAPS[slug] = amap; return amap
    for h in src['frags'].values():
        soup = BeautifulSoup(h, 'html.parser')
        for top in [t for t in soup.children if isinstance(t, Tag)]:
            tid = top_anchor(top)
            if 'article-layout' in cls(top) and not is_interactive(top):
                art = top.find('article') or top
                cur = None
                for c in art.children:
                    if not isinstance(c, Tag): continue
                    if c.get('id'): cur = c['id']
                    for x in [c] + c.find_all(id=True):
                        if x.get('id') and cur: amap[x['id']] = cur
                continue
            if tid:
                for x in [y for y in [top] + top.find_all(id=True) if y.get('id')]: amap[x['id']] = tid
    _AMAPS[slug] = amap
    return amap

def anchor_relink(soup, slug):
    from urllib.parse import urlparse
    for a in soup.find_all('a', href=True):
        h = a['href']
        if h.startswith('#') and len(h) > 1 and not h.startswith(('#eh-', '#course-signup')):
            m = anchor_map(slug)
            if h[1:] in m: a['href'] = '#' + m[h[1:]]
            else: a['href'] = '#'  # becomes a plain link target-less; flagged by QA
        elif h.startswith('/') and '#' in h:
            path, frag = h.split('#', 1)
            tslug = path.strip('/').split('?')[0] or 'home'
            m = anchor_map(tslug)
            a['href'] = path + ('#' + m[frag] if frag in m else '')

def convert(slug):
    _SEED[0], _SEED[1] = slug, 0
    src = json.load(open(os.path.join(PAGES, slug + '.json')))
    cv = Converter(slug)
    sections = []
    for k, h in src['frags'].items():
        soup = BeautifulSoup(h, 'html.parser')
        relink(soup)
        anchor_relink(soup, slug)
        chips_to_cards(soup)
        tops = [t for t in soup.children if isinstance(t, Tag)]
        for sec in tops:
            if sec.name == 'dialog' or (sec.name in ('section', 'div', 'aside') and is_interactive(sec)):
                # keep dialogs with the previous marker so their opener and dialog share one frag
                if sec.name == 'dialog' and cv.markers:
                    last = str(len(cv.markers)); cv.markers[last] += str(sec); continue
                for a in sec.find_all('a', href='#'):
                    a['data-demo-inert'] = ''; a['href'] = '#eh-inert'
                sections.append(cv.marker_section(str(sec), theme_for(sec), top_anchor(sec)))
                cv.report.append('marker: %s.%s' % (sec.name, '.'.join(cls(sec))))
                continue
            s = cv.section(sec)
            if isinstance(s, list): sections.extend(s)
            elif s: sections.append(s)
    plan = {"slug": slug, "sections": sections, "assets": sorted(set(cv.assets)), "report": cv.report}
    json.dump(plan, open(os.path.join(OUT, slug + '.json'), 'w'))
    if cv.markers:
        nat = {"v": src.get('v'), "body": src.get('body'), "frags": cv.markers}
        json.dump(nat, open(os.path.join(PAGES, 'nat-' + slug + '.json'), 'w'))
    return plan

if __name__ == '__main__':
    slugs = sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(PAGES, '*.json'))
                                    if not os.path.basename(f).startswith(('nat-', 'article-')))
    for s in slugs:
        p = convert(s)
        kinds = {}
        for sec in p['sections']:
            for gcx in sec['fluidEngineContext']['gridContents']:
                d = gcx['content']['value']['definitionName'].split('.')[-1]
                kinds[d] = kinds.get(d, 0) + 1
        print('%-34s sections=%2d %s markers=%d %s' % (s, len(p['sections']), kinds,
              sum(1 for r in p['report'] if r.startswith('marker')), '; '.join(r for r in p['report'] if not r.startswith('marker'))[:100]))

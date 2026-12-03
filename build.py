# Shared header (mega menus) and footer for every page. Run: python build.py
# ponytail: plain string templates; swap for a real static-site tool only if the page count grows a lot.
import re, pathlib
from urllib.parse import quote
from icons import CALL, PIN, NAV, IND, PROJ

SERVICES = [
    ("contracting", "Contracting & design-build", "Facilities, equipment and systems, turnkey."),
    ("engineering", "Design & engineering", "Process facilities, 2D and 3D models, prototypes."),
    ("conveyors", "Conveyor installations", "Conveying and material handling built to GMP rules."),
    ("millwrighting", "Millwrighting & rigging", "Set, level and align machines up to 40 tons."),
    ("piping", "Industrial piping", "Steam, glycol, jacketed, stainless and carbon."),
    ("fabrication", "Fabricating & machining", "CNC, waterjet, plasma and welding."),
    ("maintenance", "Plant maintenance", "Preventive programs and 24/7 response."),
    ("relocation", "Plant relocation", "One machine or a whole factory."),
    ("gbgs", "Building & Ground Services", "One vendor for all your sites."),
]
SVC_IMG = {'contracting': 'build-3.webp', 'engineering': 'equip-1.webp', 'conveyors': 'conveyor-7.webp', 'millwrighting': 'conveyor-6.webp', 'piping': 'piping-5.webp', 'fabrication': 'fab-11.webp', 'maintenance': 'maintenance.webp', 'relocation': 'conveyor-2.webp', 'gbgs': 'hvac.webp'}  # same photos as services.html
INDUSTRIES = ["Bakery", "Snack", "Beverage", "Dairy", "Meat", "Poultry", "Fruit", "Packaging", "Textiles"]
# id, region, city, address lines, map query, phone
OFFICES = [
    ("hazle", "Headquarters · Eastern US", "Hazle Township, PA", ["39 Elm Road", "Humboldt Industrial Park", "Hazle Township, PA 18202"], "39 Elm Road, Hazle Township, PA 18202", "570-454-7162"),
    ("bakersfield", "Western US", "Bakersfield, CA", ["4114 Armour Avenue", "Bakersfield, CA 93308"], "4114 Armour Avenue, Bakersfield, CA 93308", "661-322-8934"),
    ("colorado", "Western US", "Henderson, CO", ["3101 East 52nd Ave, Unit D", "Henderson, CO 80216"], "3101 East 52nd Ave, CO 80216", "661-322-8934"),
    ("dallas", "Southern US", "Dallas, TX", ["725 3rd Ave", "Dallas, TX 75226"], "725 3rd Ave, Dallas, TX 75226", "866-454-7162"),
    ("montreal", "Canada", "Montreal, QC", ["1200 McGill College Ave", "Montreal, QC H3B 4G7"], "1200 McGill College Ave, Montreal, QC H3B 4G7", "866-454-7162"),
    ("mexico", "Mexico", "Mexico", ["Plaza Paseo Coba", "7th South Av, St 301"], "Plaza Paseo Coba, Mexico", "866-454-7162"),
]
tel = lambda p: "tel:+1" + p.replace("-", "")
esc = lambda s: s.replace("&", "&amp;")
CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'

def header(cur):
    def mm(key, href, label, body):
        c = ' aria-current="page"' if cur == key else ""
        return (f'      <div class="mm"><a class="mm-t" href="{href}"{c}>{label}</a>'
                f'<button class="mm-b" type="button" aria-expanded="false" aria-label="{label} menu">{CHEV}</button>\n'
                f'        <div class="panel"><div class="wrap pg">{body}</div></div>\n      </div>\n')
    svc = "".join(f'<li><a href="services.html#{i}" data-sw="{i}"><span class="n">{k+1:02d}</span><b>{esc(n)}</b><small>{d}</small></a></li>' for k, (i, n, d) in enumerate(SERVICES))
    pics = "".join(f'<img data-src="img/{SVC_IMG[i]}" alt="" loading="lazy" data-sw="{i}">' for i, n, d in SERVICES)
    svc = (f'<div><p class="plabel mono">Services</p><ul class="plist c3">{svc}</ul></div>'
           f'<a class="pcard sw" data-suf=" · Service" href="tel:+15704547162"><img class="on" data-src="img/fab-11.webp" alt="" loading="lazy">{pics}<span class="mono">24/7 emergency repair</span><b>Line down? Call 570-454-7162</b></a>')
    ind = "".join(f'<li><a href="index.html#industries" data-sw="{n}" data-lab="Industry we serve"><b>{n}</b></a></li>' for n in INDUSTRIES)
    icons = "".join(f'<i data-sw="{n}">{IND[n]}</i>' for n in INDUSTRIES)
    icons += "".join(f'<i data-sw="{k}">{v}</i>' for k, v in PROJ.items())
    ind = (f'<div><p class="plabel mono">Industries we serve</p><ul class="plist c3 tight">{ind}</ul>'
           '<p class="plabel mono" style="margin-top:22px">Selected work</p><ul class="plist c3"><li><a href="index.html#industries" data-sw="p-bread" data-lab="Selected work"><b>High-speed bread baking line</b><small>Inside a running bakery</small></a></li><li><a href="index.html#industries" data-sw="p-water" data-lab="Selected work"><b>Wastewater treatment facility</b><small>For a food processing plant</small></a></li><li><a href="index.html#industries" data-sw="p-pack" data-lab="Selected work"><b>Packaging line integration</b><small>For a foodservice supplier</small></a></li></ul></div>'
           f'<a class="pcard sw" href="index.html#industries"><img class="on" data-src="img/conveyor-8.webp" alt="" loading="lazy"><span class="ipanel">{icons}</span><span class="mono">Food &amp; beverage</span><b>Specialists in food plants</b></a>')
    loc = "".join(f'<li><a href="locations.html#{i}" data-sw="{i}"><span class="n">{r}</span><b>{c}</b><small>{p}</small></a></li>' for i, r, c, a, q, p in OFFICES)
    maps = "".join(f'<img data-src="img/map-{i}.webp" alt="" loading="lazy" data-sw="{i}">' for i, *_ in OFFICES)
    loc = (f'<div><p class="plabel mono">Five regions, six offices</p><ul class="plist c3">{loc}</ul></div>'
           f'<a class="pcard map sw" href="locations.html"><img class="on" data-src="img/map.webp" alt="" loading="lazy">{maps}<i class="cpin">{PIN}</i><small class="osm">© OpenStreetMap</small><span class="mono">USA · Canada · Mexico</span><b>See all locations on the map</b></a>')
    cur_attr = lambda k: ' aria-current="page"' if cur == k else ""
    return ('<header class="top">\n  <div class="wrap">\n'
            '    <a class="brand" href="index.html" aria-label="Gottstein Corporation home"><img src="img/logo.webp" alt="" width="54" height="54" fetchpriority="high"><span>Gottstein<small>Corporation · Est. 1984</small></span></a>\n'
            '    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i><i></i><i></i></button>\n'
            '    <nav class="links" id="nav" aria-label="Main">\n'
            + mm("services", "services.html", "Services", svc)
            + mm("industries", "index.html#industries", "Industries", ind)
            + f'      <a href="about.html"{cur_attr("about")}>About</a>\n'
            + mm("locations", "locations.html", "Locations", loc)
            + '      <a href="https://apply.workable.com/gottstein-corporation/?lng=en" target="_blank" rel="noopener">Careers</a>\n'
            '      <a class="btn y" href="#quote">Request a quote</a>\n    </nav>\n  </div>\n</header>')

TRUST = '''<ul class="trust" aria-label="Memberships and standards">
      <li><img src="img/logo-avetta.svg" alt="Avetta" width="118" height="18"><span>Member</span></li>
      <li><a href="https://www.thomasnet.com/profile/30257569" target="_blank" rel="noopener"><img src="img/badge-thomas.webp" alt="Thomas verified supplier" width="34" height="34"><span>Verified</span></a></li>
      <li><img src="img/logo-osha-white.svg" alt="OSHA" width="80" height="23"><span>Standards</span></li>
      <li><img src="img/badge-isn.webp" alt="ISNetworld member contractor" width="110" height="32"><span>ISNetworld&reg;</span></li>
    </ul>'''

IN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z"/></svg>'
FB_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.85.25-1.45 1.5-1.45h1.55V4.47A20 20 0 0 0 14.3 4.3c-2.25 0-3.8 1.37-3.8 3.9v2.3H8v3h2.5V21z"/></svg>'

def footer():
    svc = "".join(f'<li><a href="services.html#{i}" data-fb="{i}">{esc(n)}</a></li>' for i, n, d in SERVICES[:6])
    fbg = "".join(f'<img data-src="img/{SVC_IMG[i]}" alt="" loading="lazy" data-fb="{i}">' for i, n, d in SERVICES[:6])
    co = {"about": "millwrighting.webp", "locations": "map.webp", "industries": "conveyor-8.webp", "careers": "concrete.webp"}  # each page's lead photo
    fbg += "".join(f'<img data-src="img/{v}" alt="" loading="lazy" data-fb="co-{k}">' for k, v in co.items())
    ct = {"addr": "map-hazle.webp", "tel": "fab-11.webp", "mail": "build-3.webp"}  # HQ map, "Line down? Call" photo, design-build photo
    fbg += "".join(f'<img data-src="img/{v}" alt="" loading="lazy" data-fb="ct-{k}">' for k, v in ct.items())
    return f'''<footer>
  <div class="fbg" aria-hidden="true">{fbg}</div>
  <div class="wrap">
    <div class="grid">
      <div><img class="logo" src="img/logo.webp" alt="Gottstein Corporation" width="84" height="84" loading="lazy"><p>Industrial and commercial contracting since 1984.</p>
        <div class="social"><a href="https://www.linkedin.com/company/gottstein-corporation" target="_blank" rel="noopener" aria-label="Gottstein on LinkedIn">{IN_SVG}</a><a href="https://www.facebook.com/GottsteinCorporation/" target="_blank" rel="noopener" aria-label="Gottstein on Facebook">{FB_SVG}</a></div></div>
      <div><h3>Services</h3><ul>{svc}</ul></div>
      <div><h3>Company</h3><ul><li><a data-fb="co-about" href="about.html">About</a></li><li><a data-fb="co-locations" href="locations.html">Locations</a></li><li><a data-fb="co-industries" href="index.html#industries">Industries</a></li><li><a data-fb="co-careers" href="https://apply.workable.com/gottstein-corporation/?lng=en" target="_blank" rel="noopener">Careers ↗</a></li></ul></div>
      <div><h3>Contact</h3><ul><li><a href="https://www.google.com/maps/dir/?api=1&amp;destination={quote(OFFICES[0][4])}" target="_blank" rel="noopener" data-fb="ct-addr">39 Elm Road, Hazle Township, PA 18202</a></li><li><a href="tel:+15704547162" data-fb="ct-tel">570-454-7162</a></li><li><a href="mailto:info@gottsteincorporation.com" data-fb="ct-mail">info@gottsteincorporation.com</a></li></ul></div>
    </div>
    <div class="ftrust"><h3>Memberships &amp; standards</h3>
    {TRUST}</div>
    <div class="base"><span>© Gottstein Corporation</span><span>Draft redesign by ServiceLine Pro. Not for publication.</span></div>
  </div>
</footer>'''

# exact pin per office (geocoded from the street address)
LL = {"hazle": "40.9244834,-76.0394493", "bakersfield": "35.402718,-119.048542", "colorado": "39.791075,-104.951238",
      "dallas": "32.7801122,-96.7700851", "montreal": "45.5015542,-73.5707884", "mexico": "20.6206915,-87.0802683"}

def where(big=False):
    """Office list + Google map. Hover, focus or tap an office: the map fades to it."""
    items = ""
    for i, r, c, a, q, p in OFFICES:
        d = "https://www.google.com/maps/dir/?api=1&destination=" + quote(q)
        items += (f'<li class="office{" hq on" if i == "hazle" else ""}" id="{i}" data-q="{q}" data-ll="{LL[i]}">'
                  f'<button type="button" class="pick"><i class="pin">{PIN}</i><span class="mono">{r}</span><b>{c}</b><span class="addr">{"<br>".join(a)}</span></button>'
                  f'<div class="acts"><a href="{tel(p)}">{CALL}{p}</a><a class="dir" href="{d}" target="_blank" rel="noopener">{NAV}Directions ↗</a></div></li>\n')
    # ponytail: static OSM map per office (fast on phones); the live Google map (~1 MB of script) loads only on request
    imgs = ""
    for k, (i, r, c, a, q, p) in enumerate(OFFICES):
        ss = f'srcset="img/map-{i}.webp 640w, img/map-{i}-lg.webp 1200w"'
        imgs += (f'<img class="on" {ss} src="img/map-{i}.webp"' if k == 0 else f'<img data-{ss}') + f' sizes="(max-width:960px) 100vw, 900px" alt="Map: {c}" data-id="{i}" loading="lazy">'
    hq = LL[OFFICES[0][0]]  # chooser links start on HQ; site.js swaps them per office
    return (f'<div class="where{" big" if big else ""}">\n'
            f'  <div class="map">{imgs}<i class="mpin">{PIN}</i><small class="osm">© OpenStreetMap</small><div class="mbtns"><button class="openin-b" type="button" aria-expanded="false" aria-controls="openin-{"b" if big else "s"}">{PIN}Open in maps</button><button class="live" type="button">{NAV}Live map</button></div>'
            f'<div class="openin" id="openin-{"b" if big else "s"}" hidden><p class="mono"><span class="verb">Open</span> <b></b> in</p><a data-p="google" href="https://www.google.com/maps/search/?api=1&amp;query={hq}" target="_blank" rel="noopener">Google Maps ↗</a><a data-p="apple" href="https://maps.apple.com/?ll={hq}&amp;q={quote("Gottstein Corporation, " + OFFICES[0][2])}" target="_blank" rel="noopener">Apple Maps ↗</a><a data-p="waze" href="https://waze.com/ul?ll={hq}&amp;navigate=yes" target="_blank" rel="noopener">Waze ↗</a><a data-p="geo" href="geo:{hq}" hidden>Default maps app ↗</a></div></div>\n'
            f'  <ul class="offices">\n{items}  </ul>\n</div>')

if __name__ == "__main__":
    pages = {"index.html": "home", "services.html": "services", "about.html": "about", "locations.html": "locations"}
    for f, cur in pages.items():
        p = pathlib.Path(f); s = p.read_text(encoding="utf8")
        s = re.sub(r"<header class=\"top\">.*?</header>", lambda m: header(cur), s, count=1, flags=re.S)
        s = re.sub(r"<footer>.*?</footer>", lambda m: footer(), s, count=1, flags=re.S)
        s = re.sub(r"<!--where(:big)?-->.*?<!--/where-->", lambda m: f"<!--where{m.group(1) or ''}-->\n{where(bool(m.group(1)))}\n<!--/where-->", s, flags=re.S)
        p.write_text(s, encoding="utf8"); print("built", f)

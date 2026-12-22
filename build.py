#!/usr/bin/env python3
"""Assemble the playable portfolio into a single self-contained index.html.

Usage: python3 build.py [artifact_output_path]
  - writes ./index.html (full document, deployable to Cloudflare Pages as-is)
  - optionally writes the head-less artifact variant to the given path
"""
import sys, json, pathlib, shutil

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
TOYS = ["oliva", "nutremis", "trazo", "quovra", "reachr", "cobro", "pulso"]  # page order = floors, top down
URL = "https://sebastian.quovra.com/"
TITLE = "Sebastián Elustondo, software engineer and tech lead in Buenos Aires"
DESC = ("Software engineer and tech lead in Buenos Aires: Node.js, TypeScript, multi-tenant PostgreSQL, AWS, payments. "
        "Seven products you can use right on the page, including a 3D restaurant game.")
PERSON = {
    "@context": "https://schema.org", "@type": "ProfilePage", "url": URL,
    "mainEntity": {
        "@type": "Person", "name": "Sebastián Elustondo", "url": URL, "image": URL + "img/og.jpg",
        "jobTitle": "Software engineer and tech lead",
        "homeLocation": {"@type": "City", "name": "Buenos Aires, Argentina"},
        "knowsLanguage": ["es", "en"],
        "knowsAbout": ["Node.js", "TypeScript", "PostgreSQL", "Row-level security", "AWS", "Payment integrations", "Three.js", "WebSockets"],
        "sameAs": ["https://github.com/SebastianElustondo", "https://www.linkedin.com/in/sebastian-elustondo"],
    },
}
# the facade is written dark in the markup and lit by spine.js, so nothing moves when the script arrives
CELL = '<div class="cell"><div class="win" aria-hidden="true"></div>%s</div>'
FLOORS = ('<div class="floor">' + "".join(CELL % ('<div class="rail"></div>' if c in (0, 4) else "") for c in range(5)) + "</div>") * 6

def read(p):
    return p.read_text(encoding="utf-8") if p.exists() else ""

def main():
    tpl = read(SRC / "index.html")
    css = [read(SRC / "spine.css")]
    js = [read(SRC / "spine.js")]
    html = []
    missing = []
    for t in TOYS:
        h, c, j = (read(SRC / "toys" / f"{t}.{ext}") for ext in ("html", "css", "js"))
        if not h:
            missing.append(t); continue
        html.append(f"<!-- ===== toy: {t} ===== -->\n{h}")
        css.append(f"/* ===== toy: {t} ===== */\n{c}")
        js.append(f"/* ===== toy: {t} ===== */\n{j}")
    content = (tpl.replace("<!--@css-->", "\n".join(css))
                  .replace("<!--@floors-->", FLOORS)
                  .replace("<!--@sky-->", read(SRC / "sky.js"))
                  .replace("<!--@toys-->", "\n\n".join(html))
                  .replace("<!--@js-->", "\n".join(js)))
    head = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{TITLE}</title>\n<meta name="description" content="{DESC}">\n'
            f'<link rel="canonical" href="{URL}">\n'
            f'<meta property="og:type" content="profile">\n<meta property="og:url" content="{URL}">\n'
            f'<meta property="og:title" content="{TITLE}">\n<meta property="og:description" content="{DESC}">\n'
            f'<meta property="og:image" content="{URL}img/og.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            '<meta property="og:image:alt" content="A building at night with seven lit windows. The top floor is a restaurant full of people.">\n'
            '<meta name="twitter:card" content="summary_large_image">\n<meta name="theme-color" content="#0A0E22">\n'
            f'<script type="application/ld+json">{json.dumps(PERSON, ensure_ascii=False)}</script>\n'
            '<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22>'
            '<rect width=%22100%22 height=%22100%22 rx=%2218%22 fill=%22%230C1820%22/>'
            '<circle cx=%2250%22 cy=%2250%22 r=%2222%22 fill=%22%235B9DF5%22/></svg>">\n</head>\n<body>\n')
    beacon = ('\n<!-- Cloudflare Web Analytics (privacy-first, no cookies) -->\n'
              '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" '
              'data-cf-beacon=\'{"token": "a952157d3c8e41e59cf9e893d5cd07f6"}\'></script>\n')
    (ROOT / "index.html").write_text(head + content + beacon + "\n</body>\n</html>\n", encoding="utf-8")
    if len(sys.argv) > 1:
        pathlib.Path(sys.argv[1]).write_text(content, encoding="utf-8")
    # dist/ = deployable folder: index.html + everything in public/
    dist = ROOT / "dist"
    shutil.rmtree(dist, ignore_errors=True); dist.mkdir()
    shutil.copy(ROOT / "index.html", dist / "index.html")
    pub = ROOT / "public"
    if pub.exists():
        shutil.copytree(pub, dist, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".DS_Store"))
    if not (dist / "oliva" / "index.html").exists():
        sys.exit("public/oliva is missing: run  sh scripts/oliva.sh  first, or the Oliva window won't open")
    size = (ROOT / "index.html").stat().st_size
    print(f"built index.html ({size/1024:.1f} KB); toys: {[t for t in TOYS if t not in missing]}; missing: {missing}; dist: {sorted(x.name for x in dist.iterdir())}")

if __name__ == "__main__":
    main()

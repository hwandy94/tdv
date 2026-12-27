#!/usr/bin/env python3
"""Generate sitemap.xml for TDV (Taiwanese Direct Version) GitHub Pages site."""
import json
import os
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BASE_URL = "https://hwandy94.github.io/tdv/"


def main() -> None:
    base_url = os.environ.get("TDV_SITE_URL", DEFAULT_BASE_URL).strip()
    if not base_url.endswith("/"):
        base_url += "/"

    manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
    today = date.today().isoformat()

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        f"    <loc>{escape(base_url)}</loc>",
        f"    <lastmod>{today}</lastmod>",
        "    <changefreq>weekly</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
    ]

    chapter_count = 0
    for book in manifest["books"]:
        slug = book["slug"]
        for ch in book["chapters"]:
            ch_num = ch["chapter"]
            loc = f"{base_url}?b={slug}&c={ch_num}"
            priority = "0.8" if ch_num == 1 else "0.7"
            lines.extend([
                "  <url>",
                f"    <loc>{escape(loc)}</loc>",
                f"    <lastmod>{today}</lastmod>",
                "    <changefreq>monthly</changefreq>",
                f"    <priority>{priority}</priority>",
                "  </url>",
            ])
            chapter_count += 1

    lines.append("</urlset>")
    out = ROOT / "sitemap.xml"
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Built {out.name}: 1 homepage + {chapter_count} chapter URLs ({out.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()

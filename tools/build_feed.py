#!/usr/bin/env python3
"""從 posts/index.json 重新產生 feed.xml（RSS）與 sitemap.xml。

新增文章後執行：
    python3 tools/build_feed.py
再一起 commit / push 即可。
"""
import json
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://brian0985991686-source.github.io/blog"
SITE_TITLE = "林宥辰的部落格"
SITE_DESC = "林宥辰的個人部落格 — 程式、專案與學習紀錄"


def main() -> None:
    posts = json.loads((ROOT / "posts" / "index.json").read_text(encoding="utf-8"))
    posts.sort(key=lambda p: p["date"], reverse=True)

    items = []
    for p in posts:
        link = f"{BASE}/post.html?slug={p['slug']}"
        pub = format_datetime(
            datetime.fromisoformat(p["date"]).replace(hour=12, tzinfo=timezone.utc)
        )
        cats = "".join(f"<category>{escape(t)}</category>" for t in p.get("tags", []))
        items.append(
            "<item>"
            f"<title>{escape(p['title'])}</title>"
            f"<link>{escape(link)}</link>"
            f"<guid>{escape(link)}</guid>"
            f"<pubDate>{pub}</pubDate>"
            f"<description>{escape(p['summary'])}</description>"
            f"{cats}</item>"
        )

    feed = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<rss version="2.0"><channel>'
        f"<title>{escape(SITE_TITLE)}</title>"
        f"<link>{BASE}/</link>"
        f"<description>{escape(SITE_DESC)}</description>"
        "<language>zh-TW</language>"
        + "".join(items)
        + "</channel></rss>"
    )
    (ROOT / "feed.xml").write_text(feed, encoding="utf-8")

    urls = [f"{BASE}/", f"{BASE}/about.html"] + [
        f"{BASE}/post.html?slug={p['slug']}" for p in posts
    ]
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join(f"<url><loc>{escape(u)}</loc></url>" for u in urls)
        + "</urlset>"
    )
    (ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
    print(f"feed.xml / sitemap.xml 已更新（{len(posts)} 篇文章）")


if __name__ == "__main__":
    main()

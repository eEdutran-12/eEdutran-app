#!/usr/bin/env python3
"""Fail if a Learning Hub article is missing the mandatory blue listing card."""
from pathlib import Path
import re
from urllib.parse import urlsplit, unquote
from collections import Counter

root = Path(__file__).resolve().parents[1]
blog = root / "blog"
def is_corner(path):
    return path.name.endswith(("-corner.html", "-special.html", "-tricks.html"))
articles = {p.resolve() for p in blog.glob("*.html") if p.name != "index.html" and not is_corner(p)}
pages = sorted(root.glob("*.html")) + sorted(p for p in blog.glob("*.html") if is_corner(p))
card_re = re.compile(r'<div\s+class=["\']corner-article["\'][^>]*>(.*?)</div>', re.S)
href_re = re.compile(r'<a\b[^>]*\bhref=["\']([^"\']+)["\']', re.S | re.I)
errors, in_corner, total = [], set(), 0

def local_article(page, href):
    url = urlsplit(href)
    if url.scheme or url.netloc or not url.path:
        return None
    path = ((root / url.path.lstrip("/")) if url.path.startswith("/") else (page.parent / unquote(url.path))).resolve()
    return path if path in articles else None

for page in pages:
    source = page.read_text(encoding="utf-8")
    local_refs = Counter(p for h in href_re.findall(source) if (p := local_article(page, h)))
    card_refs = Counter()
    for match in card_re.finditer(source):
        body = match[1]
        hrefs = href_re.findall(body)
        target = local_article(page, hrefs[0]) if len(hrefs) == 1 else None
        if not target or not all(re.search(pattern, body, re.S) for pattern in (
            r'<strong>\s*Featured article\s*</strong>', r'<h2>\s*.+?</h2>',
            r'<p>\s*.+?</p>', r'>\s*Read the article\s*↗\s*</a>')):
            errors.append(f"{page.relative_to(root)}: incomplete or broken article card")
            continue
        card_refs[target] += 1
        total += 1
        if is_corner(page) and page.parent == blog:
            in_corner.add(target)
            back = re.search(r'<a\s+href=["\']\.\./blog\.html["\']>\s*← Back', source)
            if back and match.start() > back.start():
                errors.append(f"{page.relative_to(root)}: card appears after back link")
    if local_refs != card_refs:
        errors.append(f"{page.relative_to(root)}: article links outside a blue card, or duplicate card links")

for article in sorted(articles - in_corner):
    errors.append(f"{article.relative_to(root)}: no article card in a Learning Hub corner")
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(articles)} article URLs, {total} card listings, every article has a corner card.")

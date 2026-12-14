#!/usr/bin/env python3
"""Validate generated routes, fragments, language metadata, and local assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import os
import sys

ROOT = Path(__file__).resolve().parent.parent / "dist"
SITE = "https://www.connectomelab.com"
# Pages that existed under /ko/ before the language swap keep a legacy redirect.
LEGACY_ROUTES = ("", "research", "publications", "team", "news", "radar", "ideas", "join")
ROUTES = LEGACY_ROUTES + ("join/winter-intern-2026",)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.ids, self.references, self.langs = path, set(), [], {}
        self.language, self.canonical, self.h1s = None, None, 0
        self.theme = None
        self.duplicates = []
        self.corrections = 0
        self.images = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "data-editorial-note" in attrs:
            self.corrections += 1
        if tag == "img":
            self.images.append(attrs.get("src"))
        if tag == "html":
            self.language = attrs.get("lang")
            self.theme = attrs.get("data-theme")
        if tag == "h1":
            self.h1s += 1
        if "id" in attrs:
            if attrs["id"] in self.ids:
                self.duplicates.append(attrs["id"])
            self.ids.add(attrs["id"])
        if tag == "link":
            if attrs.get("rel") == "canonical":
                self.canonical = attrs.get("href")
            if attrs.get("rel") == "alternate":
                self.langs[attrs.get("hreflang")] = attrs.get("href")
        for key in ("href", "src"):
            if attrs.get(key):
                self.references.append(attrs[key])


def target(path):
    candidate = ROOT / unquote(path).lstrip("/")
    return candidate / "index.html" if candidate.is_dir() else candidate


def main():
    failures = []
    pages = {path: Page(path) for path in ROOT.rglob("*.html")}
    for path in pages:
        if b"\x00" in path.read_bytes():
            failures.append(f"{path.relative_to(ROOT)}: generated HTML contains NUL bytes")
    checked = 0
    for lang in ("ko", "en"):
        for route in ROUTES:
            url_path = ("/en/" if lang == "en" else "/") + route
            path = target(url_path)
            if path not in pages:
                failures.append(f"Missing route: {url_path}")
                continue
            page = pages[path]
            checked += 1
            if route in ("radar", "ideas"):
                collection = "trends" if route == "radar" else "ideas"
                records = [json.loads(p.read_text()) for p in (ROOT.parent / "src/content" / collection).glob("*.json")]
                expected = sum(bool(record.get("editorialNote")) for record in records)
                if page.corrections != expected:
                    failures.append(f"{url_path}: rendered {page.corrections} of {expected} correction notes")
                for record in records:
                    if record.get("imageHidden") and record.get("image") in page.images:
                        failures.append(f"{url_path}: an image marked for omission is rendered")
            # Weekly design rotation: every page carries the same look, and a
            # pinned SITE_THEME must be the look that was built.
            expected_theme = os.environ.get("SITE_THEME", "").strip().lower()
            if page.theme not in ("e", "f", "b") or (expected_theme and page.theme != expected_theme):
                failures.append(f"{url_path}: data-theme={page.theme!r}, expected {expected_theme or 'e, f or b'}")
            if page.language != lang or page.h1s != 1:
                failures.append(f"{url_path}: language={page.language}, h1 count={page.h1s}")
            if (page.canonical or "").rstrip("/") != (SITE + url_path).rstrip("/"):
                failures.append(f"{url_path}: incorrect canonical URL")
            for alternate in ("ko", "en", "x-default"):
                if not page.langs.get(alternate):
                    failures.append(f"{url_path}: missing hreflang {alternate}")
            if page.duplicates:
                failures.append(f"{url_path}: duplicate IDs {page.duplicates}")
            for reference in page.references:
                parsed = urlsplit(reference)
                if parsed.scheme and parsed.scheme not in ("https", "http", "mailto", "tel", "data"):
                    failures.append(f"{url_path}: unsafe URL scheme {parsed.scheme}")
                if parsed.netloc and parsed.netloc != "www.connectomelab.com":
                    continue
                if parsed.scheme in ("mailto", "tel", "data"):
                    continue
                if not parsed.path:
                    destination = path
                elif parsed.path.startswith("/"):
                    destination = target(parsed.path)
                else:
                    destination = path.parent / unquote(parsed.path)
                    if destination.is_dir():
                        destination = destination / "index.html"
                if not destination.exists():
                    failures.append(f"{url_path}: missing local target {reference}")
                elif parsed.fragment and destination in pages and unquote(parsed.fragment) not in pages[destination].ids:
                    failures.append(f"{url_path}: missing fragment {reference}")
    themes = {page.theme for page in pages.values() if page.theme}
    if len(themes) > 1:
        failures.append(f"Pages disagree on data-theme: {sorted(themes)}")
    for route in LEGACY_ROUTES:
        legacy = target("/ko/" + route)
        if not legacy.exists() or "http-equiv=" not in legacy.read_text().lower():
            failures.append(f"Missing legacy Korean redirect: /ko/{route}")
    if failures:
        print("\n".join(sorted(set(failures))))
        return 1
    print(f"Built-site contract passed: {checked} bilingual pages, legacy redirects, local links/assets and fragments.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Check internal files and external links referenced by the site."""

import re
import sys
import urllib.error
import urllib.request
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    "index.html",
    "about-me/index.html",
    "prayer/index.html",
    "support/index.html",
    "404.html",
    "home/index.html",
]
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
# The custom domain is not cut over yet, so canonical and share URLs on that
# host are intentionally not fetched.
SKIP_HOSTS = {"scottyatcamp.com", "www.scottyatcamp.com"}

errors = []
internal_ok = 0
external_ok = 0
skipped = 0
seen_external = {}


def fail(message):
    errors.append(message)


def srcset_urls(value):
    urls = []
    for part in value.split(","):
        part = part.strip()
        if part:
            urls.append(part.split()[0])
    return urls


class Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        data = {key: value for key, value in attrs if value is not None}
        if "id" in data:
            self.ids.add(data["id"])
        rel = data.get("rel", "")
        if tag == "link" and any(token in rel.split() for token in ("preconnect", "dns-prefetch")):
            return
        if tag in ("a", "link") and data.get("href"):
            self.refs.append(data["href"])
        if data.get("src"):
            self.refs.append(data["src"])
        for key in ("srcset", "imagesrcset"):
            if data.get(key):
                self.refs.extend(srcset_urls(data[key]))


def resolve_internal(page, url):
    path = unquote(url.split("#", 1)[0].split("?", 1)[0])
    if path == "":
        return None
    target = (page.parent / path).resolve()
    try:
        target.relative_to(ROOT)
    except ValueError:
        fail(f"{page.relative_to(ROOT)} links outside the site: {url}")
        return None
    if target.is_dir():
        index = target / "index.html"
        if index.is_file():
            return index
        fail(f"{page.relative_to(ROOT)} -> {url} (no index.html)")
        return None
    if target.is_file():
        return target
    fail(f"{page.relative_to(ROOT)} -> {url} (missing file)")
    return None


def fetch(url):
    headers = {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }
    # Some hosts (PayPal included) answer HEAD and block scripted GET requests.
    last_error = None
    for method in ("HEAD", "GET"):
        request = urllib.request.Request(url, headers=headers, method=method)
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                if method == "GET":
                    response.read(2048)
                return response.status
        except urllib.error.HTTPError as error:
            last_error = error
            if method == "HEAD" and error.code in (403, 405, 501):
                continue
            raise
    if last_error:
        raise last_error
    raise urllib.error.URLError(f"no response for {url}")


def check_external(url):
    global external_ok, skipped
    host = urlparse(url).hostname or ""
    if host in SKIP_HOSTS:
        skipped += 1
        return
    if url in seen_external:
        return
    last_error = None
    for _ in range(2):
        try:
            status = fetch(url)
            if 200 <= status < 400:
                seen_external[url] = status
                external_ok += 1
                return
            last_error = f"status {status}"
        except urllib.error.HTTPError as error:
            if 200 <= error.code < 400:
                seen_external[url] = error.code
                external_ok += 1
                return
            last_error = f"status {error.code}"
            if error.code < 500 and error.code != 429:
                break
        except Exception as error:  # noqa: BLE001 - report the network failure
            last_error = str(error)
    fail(f"external link failed: {url} ({last_error})")


def css_urls(css_text):
    found = []
    for match in re.finditer(r"url\(([^)]+)\)", css_text):
        value = match.group(1).strip().strip("'\"")
        if value and not value.startswith("data:"):
            found.append(value)
    return found


def main():
    global internal_ok
    css_path = ROOT / "css" / "styles.css"
    css_refs = [(css_path, url) for url in css_urls(css_path.read_text(encoding="utf-8"))]
    for rel in PAGES:
        page = ROOT / rel
        html = page.read_text(encoding="utf-8")
        parser = Collector()
        parser.feed(html)
        for url in parser.refs:
            if url.startswith(("mailto:", "tel:", "javascript:", "data:")):
                continue
            if url.startswith("#"):
                fragment = url[1:]
                if fragment and fragment not in parser.ids:
                    fail(f"{rel} points at missing id {url}")
                else:
                    internal_ok += 1
                continue
            if url.startswith(("http://", "https://")):
                check_external(url)
                continue
            if resolve_internal(page, url) is not None:
                internal_ok += 1
            fragment = url.split("#", 1)[1] if "#" in url else ""
            if fragment and fragment not in parser.ids:
                # Fragment on another page is checked when that file is parsed only if same file.
                target = resolve_internal(page, url)
                if target and target.suffix == ".html":
                    other = target.read_text(encoding="utf-8")
                    if f'id="{fragment}"' not in other and f"id='{fragment}'" not in other:
                        fail(f"{rel} points at missing id {fragment} in {target.relative_to(ROOT)}")

    for owner, url in css_refs:
        if url.startswith(("http://", "https://")):
            check_external(url)
        elif resolve_internal(owner, url) is not None:
            internal_ok += 1

    print(f"Checked {internal_ok} internal references and {external_ok} external links.")
    if skipped:
        print(f"Skipped {skipped} scottyatcamp.com URLs until the custom domain is cut over.")
    if errors:
        print("Link check failed:")
        for message in errors:
            print(f"  - {message}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Confirm the shared header and footer match across pages, plus a few guards."""

import hashlib
import base64
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FULL_PAGES = [
    "index.html",
    "about-me/index.html",
    "prayer/index.html",
    "support/index.html",
    "404.html",
]
SEO_PAGES = {
    "index.html": "https://scottyatcamp.com/",
    "about-me/index.html": "https://scottyatcamp.com/about-me/",
    "prayer/index.html": "https://scottyatcamp.com/prayer/",
    "support/index.html": "https://scottyatcamp.com/support/",
}

errors = []


def fail(message):
    errors.append(message)


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def extract(html, tag, class_name):
    match = re.search(
        rf'<{tag}\b[^>]*class="{class_name}"[^>]*>.*?</{tag}>',
        html,
        flags=re.S,
    )
    if not match:
        return None
    return match.group(0)


def normalize(fragment):
    fragment = re.sub(r"\s+", " ", fragment).strip()
    fragment = fragment.replace(' aria-current="page"', "")

    def repl(match):
        attr, path = match.group(1), match.group(2)
        while path.startswith("../"):
            path = path[3:]
        if path.startswith("./"):
            path = path[2:]
        if path == "":
            path = "/"
        return f'{attr}="{path}"'

    return re.sub(r'(href|src)="([^"]*)"', repl, fragment)


def main():
    pages = {rel: read(rel) for rel in FULL_PAGES}
    base_header = extract(pages["index.html"], "header", "site-header")
    base_footer = extract(pages["index.html"], "footer", "site-footer")
    if not base_header or not base_footer:
        fail("index.html is missing a header or footer")
    else:
        expected_header = normalize(base_header)
        expected_footer = normalize(base_footer)
        for rel, html in pages.items():
            header = extract(html, "header", "site-header")
            footer = extract(html, "footer", "site-footer")
            if not header or not footer:
                fail(f"{rel} is missing a header or footer")
                continue
            if normalize(header) != expected_header:
                fail(f"{rel} header does not match index.html")
            if normalize(footer) != expected_footer:
                fail(f"{rel} footer does not match index.html")
            if html.count("<h1") != 1:
                fail(f"{rel} should have exactly one h1")
            if "©2026" in html or "&copy;2026" in html:
                fail(f"{rel} still says 2026 in the copyright")
            if "data-copyright-year>2027</span>" not in html:
                fail(f"{rel} should keep ©2027 in the HTML")
            if "https://fonts.googleapis.com" not in html or "https://fonts.gstatic.com" not in html:
                fail(f"{rel} CSP should allow Google Fonts")
            if "favicon.ico" not in html or "favicon.svg" not in html or "apple-touch-icon.png" not in html:
                fail(f"{rel} is missing a favicon link")
            if 'rel="preload"' not in html or "banner-cutting-board-greens-1280.webp" not in html:
                fail(f"{rel} should preload the hero image")

    for rel, canonical in SEO_PAGES.items():
        html = pages[rel]
        desc = re.search(r'<meta name="description" content="([^"]*)"', html)
        if not desc:
            fail(f"{rel} is missing a meta description")
        else:
            length = len(desc.group(1))
            if not 140 <= length <= 160:
                fail(f"{rel} meta description is {length} characters; keep it between 140 and 160")
        if f'<link rel="canonical" href="{canonical}">' not in html:
            fail(f"{rel} canonical should be {canonical}")
        for token in ("og:title", "og:description", "og:image", "og:url", "twitter:card", "summary_large_image"):
            if token not in html:
                fail(f"{rel} is missing {token}")
        if 'href="home/' in html or 'href="../home/' in html:
            fail(f"{rel} still links to home/ instead of the site root")

    home = read("home/index.html")
    if 'http-equiv="refresh"' not in home or "url=../" not in home:
        fail("home/index.html should refresh to ../")
    if 'rel="canonical" href="https://scottyatcamp.com/"' not in home:
        fail("home/index.html should canonicalize to the site root")
    if 'href="../"' not in home:
        fail("home/index.html needs a fallback link to ../")
    if "site-header" in home or "The Mission at Hand" in home:
        fail("home/index.html should be a redirect, not a second copy of the home page")

    index = pages["index.html"]
    match = re.search(r'<script type="application/ld\+json">(.*?)</script>', index, flags=re.S)
    if not match:
        fail("index.html is missing Person JSON-LD")
    else:
        digest = base64.b64encode(hashlib.sha256(match.group(1).encode("utf-8")).digest()).decode("ascii")
        if f"'sha256-{digest}'" not in index:
            fail("index.html CSP hash does not match the JSON-LD script")

    support = pages["support/index.html"]
    if 'role="progressbar"' not in support or "aria-valuenow" not in support or "aria-valuetext" not in support:
        fail("support page progress wheel is missing progressbar semantics")
    if 'aria-valuemax="100"' not in support or 'aria-valuetext="0 percent"' not in support:
        fail("support progress should be expressed as a percentage")
    if 'aria-label="Support goal progress: 0 percent"' not in support:
        fail("support progress name should stay percentage-only")
    if re.search(r"\$\s*\d", support) or "$" in support:
        fail("support page must not show a dollar amount")
    if "0%" not in support or "Just getting started" not in support:
        fail("support page should show 0% and the getting-started line")
    for mark in ("25", "50", "75"):
        if f'data-milestone="{mark}"' not in support:
            fail(f"support wheel should mark {mark}%")
    if 'r="117"' not in support:
        fail('support wheel circle should keep r="117"')
    if 'src="../js/site-config.js"' not in support:
        fail("support page should load js/site-config.js")

    if re.search(r"\$\s*\d", index) or "$" in index:
        fail("home page must not show a dollar amount")
    if 'class="countdown-fallback"' not in index or "Camp in session" not in index:
        fail("home page needs a no-JS countdown fallback and the in-session state")
    if "Next summer dates coming soon" not in index:
        fail("home page needs the next-summer countdown fallback")
    if 'src="js/site-config.js"' not in index or 'src="js/season-countdown.js"' not in index:
        fail("home page should load the camp countdown")

    prayer = pages["prayer/index.html"]
    if "Prayer Requests from Me" not in prayer:
        fail("prayer page should keep Scott's prayer heading")
    if "<details" not in prayer or "Past updates" not in prayer:
        fail("prayer page should include a Past updates disclosure")
    if "data-answered-card" not in prayer or 'src="../js/site-config.js"' not in prayer:
        fail("prayer page should load the answered-prayer card from js/site-config.js")
    for sentence in (
        "Pray that every camper who steps foot on this property",
        "official Kitchen Director role",
        "wonderful young woman named Kaitlyn",
        "Student-Staff program",
        "committed member of my local church family",
    ):
        if sentence not in prayer:
            fail("prayer request text changed: " + sentence)

    config = read("js/site-config.js")
    if "raised:" not in config or "goal:" not in config or "lastUpdated:" not in config:
        fail("support numbers should live in js/site-config.js")
    if "answeredCount:" not in config or "answeredHighlights:" not in config:
        fail("answered prayers should live in js/site-config.js")
    if "2027-06-07" not in config or "2027-07-30" not in config:
        fail("js/site-config.js should list the Summer 2027 camp dates")

    tracker = read("js/support-tracker.js")
    if "735.13" not in tracker:
        fail("support tracker circumference should stay in sync with the SVG circle")
    if "$" in tracker:
        fail("support tracker should not format dollar amounts")
    if "SITE_CONFIG" not in tracker:
        fail("support tracker should read js/site-config.js")
    if "prefers-reduced-motion" not in tracker or "prefers-reduced-motion" not in read("js/season-countdown.js"):
        fail("countdown and support wheel should respect prefers-reduced-motion")

    about = pages["about-me/index.html"]
    if 'class="timeline"' not in about:
        fail("about page should include the milestone timeline")
    css = read("css/styles.css")
    if "#2b538f" in css or "735.13" not in css:
        fail("styles.css should use the brand palette and the same ring circumference")
    if 'role="separator"' in "\n".join(pages.values()):
        fail("decorative dividers should be hr elements, not role=separator")

    about = pages["about-me/index.html"]
    if "collage" in about or "reshaping" in about or "Lord thankfully" in about:
        fail("about page still has a listed typo")
    if "college&#x27;s" not in about and "college's" not in about and "college’s" not in about:
        fail("about page should say college's")
    if "worked to reshape" not in about or "Thankfully, the Lord allowed me" not in about:
        fail("about page typo fixes are missing")
    if "home, which helps" not in index or "home; which help" in index:
        fail("home page typo fix is missing")
    if "loading=\"lazy\"" not in about or "about-summer-2023-guitar" not in about:
        fail("the guitar photo should lazy-load")
    if 'class="brand-logo"' not in index or 'width="644"' not in index or 'height="456"' not in index:
        fail("the logo should have width and height")
    if 'width="56"' not in index or 'height="56"' not in index:
        fail("the footer icon should have width and height")
    if "Math.max(2027, new Date().getFullYear())" not in read("js/nav.js"):
        fail("the copyright year snippet should use Math.max(2027, new Date().getFullYear())")

    if errors:
        print("Sync check failed:")
        for message in errors:
            print(f"  - {message}")
        return 1
    print(f"Header and footer match across {len(FULL_PAGES)} pages.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

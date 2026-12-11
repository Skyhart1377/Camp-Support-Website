#!/usr/bin/env python3
"""Spell-check visible page text, with a small camp-and-ministry word list."""

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    "index.html",
    "about-me/index.html",
    "prayer/index.html",
    "support/index.html",
    "404.html",
    "home/index.html",
]
CONTRACTIONS = {
    "i'm", "i'd", "i've", "i'll", "don't", "doesn't", "isn't", "it's", "let's",
    "that's", "there's", "he's", "she's", "they're", "we're", "can't", "won't",
    "wasn't", "weren't", "wouldn't", "couldn't", "shouldn't", "didn't",
    "hasn't", "haven't", "hadn't", "you're", "you'll", "you've", "we've",
    "we'll", "they'll", "who's", "what's", "here's", "aren't", "ain't",
    "y'all", "o'clock",
}


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def load_custom():
    words = set()
    dictionary = Path(__file__).with_name("dictionary.txt")
    for line in dictionary.read_text(encoding="utf-8").splitlines():
        word = line.split("#", 1)[0].strip().lower()
        if word:
            words.add(word)
    return words


def tokens(text):
    text = text.replace("’", "'").replace("‘", "'")
    text = re.sub(r"https?://\S+", " ", text)
    text = re.sub(r"\S+@\S+", " ", text)
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", text)


def known(spell, custom, token):
    word = token.lower()
    if word in custom or word in CONTRACTIONS or word in spell:
        return True
    if word.endswith("'s"):
        stem = word[:-2]
        return stem in custom or stem in spell
    return False


def main():
    try:
        from spellchecker import SpellChecker
    except ImportError:
        print("Install pyspellchecker==0.8.2 to run the spelling check.", file=sys.stderr)
        return 1

    custom = load_custom()
    spell = SpellChecker()
    spell.word_frequency.load_words(custom)
    unknown = []
    for rel in PAGES:
        parser = TextExtractor()
        parser.feed((ROOT / rel).read_text(encoding="utf-8"))
        for token in tokens(" ".join(parser.parts)):
            if not known(spell, custom, token):
                unknown.append((rel, token))
    if unknown:
        print("Spelling check failed:")
        seen = set()
        for rel, token in unknown:
            key = (rel, token.lower())
            if key in seen:
                continue
            seen.add(key)
            print(f"  - {rel}: {token}")
        return 1
    print(f"Spelling check passed for {len(PAGES)} pages.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

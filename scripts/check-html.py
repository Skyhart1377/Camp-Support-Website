#!/usr/bin/env python3
"""Validate the site HTML with the Nu Html Checker."""

import os
import subprocess
import sys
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


def main():
    jar = Path(os.environ.get("VNU_JAR", "/tmp/vnu/vnu.jar"))
    if not jar.is_file():
        print(f"Nu Html Checker jar not found at {jar}.", file=sys.stderr)
        print("Download https://github.com/validator/validator/releases/download/latest/vnu.jar", file=sys.stderr)
        print("and set VNU_JAR to that path.", file=sys.stderr)
        return 1
    cmd = ["java", "-jar", str(jar), "--stderr", "--errors-only", *[str(ROOT / page) for page in PAGES]]
    result = subprocess.run(cmd, cwd=ROOT)
    if result.returncode != 0:
        print("HTML validation failed.")
        return result.returncode
    print(f"HTML validation passed for {len(PAGES)} pages.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

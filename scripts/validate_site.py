"""Check the static site and its local asset references before deployment."""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


class LocalReferences(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.paths: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for key, value in attrs:
            if key in {"src", "poster", "href"} and value:
                if value.startswith(("#", "http:", "https:", "mailto:", "data:")):
                    continue
                if tag == "a" and not value.lower().endswith(
                    (".html", ".htm", ".pdf", ".txt")
                ):
                    continue
                self.paths.append(value.split("?", 1)[0])


def main() -> int:
    required = ["index.html", "styles.css", "script.js", "media-data.js", ".nojekyll"]
    missing_required = [name for name in required if not (SITE / name).is_file()]
    if missing_required:
        print("Missing required site files:", ", ".join(missing_required))
        return 1

    html = (SITE / "index.html").read_text(encoding="utf-8-sig")
    parser = LocalReferences()
    parser.feed(html)
    missing = [path for path in parser.paths if not (SITE / path).is_file()]
    if missing:
        print("Missing local files referenced by index.html:")
        for path in missing:
            print(f"  - {path}")
        return 1

    manifest_text = (SITE / "media-data.js").read_text(encoding="utf-8-sig")
    assignment = re.fullmatch(r"\s*window\.MEDIA_ITEMS\s*=\s*(\[.*\])\s*;?\s*", manifest_text, re.S)
    if not assignment:
        print("media-data.js must assign a JSON array to window.MEDIA_ITEMS.")
        return 1
    try:
        media = json.loads(assignment.group(1))
    except json.JSONDecodeError as error:
        print(f"media-data.js has invalid JSON data: {error}")
        return 1

    names = [item.get("name") for item in media]
    if len(names) != len(set(names)):
        print("media-data.js contains duplicate media names.")
        return 1
    missing_media = [
        path
        for item in media
        for path in (item.get("src"), item.get("poster"))
        if path and not (SITE / path).is_file()
    ]
    if missing_media:
        print("Missing gallery files:")
        for path in missing_media:
            print(f"  - {path}")
        return 1

    print(f"Site check passed: {len(names)} gallery items, all local paths resolve.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

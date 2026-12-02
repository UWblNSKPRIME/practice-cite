"""Check local links, semantic requirements, assets and optionally W3C Nu.

Run: python scripts/check_html.py [--w3c]
--w3c sends the three HTML sources to validator.w3.org.
"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import json
import re
import urllib.request

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "details.html", "about.html")


class Document(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.nodes = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        self.nodes.append((tag, dict(attrs)))

    def find(self, tag):
        return [attrs for name, attrs in self.nodes if name == tag]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--w3c", action="store_true")
    args = parser.parse_args()
    texts = {name: (ROOT / name).read_text(encoding="utf-8") for name in PAGES}
    docs = {name: Document(text) for name, text in texts.items()}
    ids = {name: [a["id"] for _, a in doc.nodes if "id" in a] for name, doc in docs.items()}
    titles = []
    descriptions = []
    headers = []
    footers = []
    for name, doc in docs.items():
        text = texts[name]
        assert len(ids[name]) == len(set(ids[name])), (name, "duplicate IDs")
        assert len(doc.find("h1")) == len(doc.find("main")) == 1, name
        assert not any(tag in ("style", "script") or "style" in a for tag, a in doc.nodes), name
        assert not any(a.get("rel") == "stylesheet" for a in doc.find("link")), name
        navs = doc.find("nav")
        assert all(a.get("aria-label") for a in navs), name
        assert len({a["aria-label"] for a in navs}) == len(navs), name
        current = [a for a in doc.find("a") if a.get("aria-current") == "page"]
        assert len(current) == 1 and current[0]["href"] == name, name
        assert all(a.get("for") in ids[name] for a in doc.find("label")), name
        for tag, attrs in doc.nodes:
            for attribute in ("href", "src", "poster", "action"):
                if attribute not in attrs:
                    continue
                link = urlsplit(attrs[attribute])
                if link.scheme or link.netloc:
                    continue
                assert not link.path.startswith("/"), (name, attrs[attribute])
                target = unquote(link.path) or name
                assert (ROOT / target).is_file(), (name, target)
                if link.fragment and target in docs:
                    assert unquote(link.fragment) in ids[target], (name, target, link.fragment)
            if "srcset" in attrs:
                for candidate in attrs["srcset"].split(","):
                    path, width = candidate.strip().split()
                    with Image.open(ROOT / path) as image:
                        assert image.width == int(width[:-1]), path
        assert all(a.get("alt") and a.get("width") and a.get("height") for a in doc.find("img")), name
        titles.append(re.search(r"<title>(.*?)</title>", text).group(1))
        descriptions.append(next(a["content"] for a in doc.find("meta") if a.get("name") == "description"))
        header = re.search(r"<header.*?</header>", text, re.S).group(0)
        headers.append(header.replace(' aria-current="page"', ""))
        footers.append(re.search(r"<footer.*?</footer>", text, re.S).group(0))
        print(f"PASS {name}: landmarks, headings, navigation, IDs, labels, links and images")
    assert len(set(titles)) == len(set(descriptions)) == 3
    assert len(set(headers)) == len(set(footers)) == 1
    assert len(re.findall(r'<article class="card"', texts["index.html"])) == 6
    assert len(docs["details.html"].find("tr")) >= 4
    assert all(a.get("scope") in ("col", "row") for a in docs["details.html"].find("th"))
    assert len(docs["details.html"].find("picture")) == 1
    assert len(docs["about.html"].find("details")) >= 3
    assert all(a.get("name") == "faq" for a in docs["about.html"].find("details"))
    assert "controls" in docs["about.html"].find("video")[0]
    assert (ROOT / "media/overview.uk.vtt").read_text(encoding="utf-8").startswith("WEBVTT")
    print("PASS shared header/footer; unique metadata; six cards; table; picture; video; FAQ")
    if args.w3c:
        for name, text in texts.items():
            request = urllib.request.Request(
                "https://validator.w3.org/nu/?out=json", data=text.encode("utf-8"),
                headers={"Content-Type": "text/html; charset=utf-8", "User-Agent": "Lab3 HTML validation"},
            )
            with urllib.request.urlopen(request, timeout=45) as response:
                result = json.load(response)
            (ROOT / "validation" / (Path(name).stem + ".json")).write_text(
                json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            print(f"W3C {name}: {json.dumps(result.get('messages'), ensure_ascii=False)}")
            assert not result.get("messages"), f"W3C messages for {name}"


if __name__ == "__main__":
    main()

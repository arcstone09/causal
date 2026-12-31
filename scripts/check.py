#!/usr/bin/env python3
"""Small dependency-free consistency test for the generated GitHub Pages tree."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public").resolve()
assert (root / "index.html").is_file(), "Build the site before running this check"
landing = (root / "index.html").read_text(encoding="utf-8")
match = re.search(r'https?://[^<" >]+/(?:ko|en)/', landing)
assert match, "Expected a redirect to the English or Korean home page"
base = match[0][:-3]
prefix = urlsplit(base)
errors = set()
ids, fragments, listings = {}, [], {}
count = 0


def check_url(file, value, resource=False):
    global count
    if not value or value.startswith(("mailto:", "tel:", "data:")):
        return
    if any(token in unquote(value) for token in ("file://", "/Users/", "ZgotmplZ")):
        errors.add(f"{file}: local path or invalid URL {value}")
        return
    own = file.as_posix()
    if own.endswith("index.html"):
        own = own[:-10]
    u = urlsplit(urljoin(base + own, value))
    if u.netloc != prefix.netloc or not u.path.startswith(prefix.path):
        if (resource and not urlsplit(value).netloc) or (not u.netloc and u.scheme == "file"):
            errors.add(f"{file}: outside the project mount {value}")
        return
    target = Path(unquote(u.path[len(prefix.path):]))
    if (root / target).is_dir():
        target /= "index.html"
    if not (root / target).is_file():
        errors.add(f"{file}: missing {target}")
    elif u.fragment and target.suffix == ".html":
        fragments.append((file, target, unquote(u.fragment)))
    count += 1


class Inspect(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        ids[file] = set()
        listings[file] = 0

    def handle_starttag(self, tag, values):
        a = dict(values)
        if a.get("id"):
            ids[self.file].add(a["id"])
        if tag == "meta" and (a.get("property") or a.get("name")) in ("og:image", "twitter:image"):
            image = a.get("content", "")
            if not urlsplit(image).netloc:
                errors.add(f"{self.file}: sharing image needs an absolute URL")
            check_url(self.file, image, True)
        if "data-genre" in a:
            listings[self.file] += 1
            if a["data-genre"] not in ("review", "research", "study"):
                errors.add(f"{self.file}: unknown genre {a['data-genre']}")
        for attr in ("href", "src", "data-src", "poster"):
            if a.get(attr):
                check_url(self.file, a[attr], tag != "a")


for path in root.rglob("*"):
    if not path.is_file():
        continue
    file = path.relative_to(root)
    if file.suffix == ".html":
        source = path.read_text(encoding="utf-8")
        if "ZgotmplZ" in source or "file:///Users/" in source or "127.0.0.1:" in source:
            errors.add(f"{file}: invalid or private URL")
        if 'class=equation' in source and "tex-chtml-full.js" not in source:
            errors.add(f"{file}: math renderer missing")
        parser = Inspect(file)
        parser.feed(source)
        parser.close()
    if file.suffix == ".css":
        for url in re.findall(r'url\(([^)]+)\)', path.read_text(encoding="utf-8")):
            value = url.strip("'\" ")
            if value.startswith((".", "vendor/", "/")):
                check_url(file, value, True)
    if file.suffix == ".xml":
        tree = ET.parse(path)
        for node in tree.findall(".//item/link") + tree.findall(".//{*}loc"):
            check_url(file, node.text)
    if (file.suffix in (".md", ".toml", ".command") and str(file) != "css/fonts/README.md") or path.is_symlink():
        errors.add(f"{file}: unexpected file in site output")

for file, target, fragment in fragments:
    if target in ids and fragment not in ids[target] and not fragment.startswith(":~:text="):
        errors.add(f"{file}: missing {target}#{fragment}")

for lang in ("ko", "en"):
    home = Path(lang) / "index.html"
    source = Path(lang) / "index.json"
    graph = json.loads((root / source).read_text(encoding="utf-8"))
    nodes, edges = graph["nodes"], graph["links"]
    lookup = {n["id"]: n for n in nodes}
    posts = [n for n in nodes if n["kind"] != "topic"]
    if len(nodes) != len(lookup) or len(posts) != listings[home]:
        errors.add(f"{lang}: article/graph count mismatch or duplicate ID")
    if len({(e['source'], e['target']) for e in edges}) != len(edges):
        errors.add(f"{lang}: duplicate graph link")
    for n in nodes:
        check_url(source, n["url"])
        if not n["url"].startswith(prefix.path + lang + "/"):
            errors.add(f"{source}: language mismatch in {n['url']}")
    for edge in edges:
        if (edge["source"] not in lookup or edge["target"] not in lookup
                or lookup[edge["source"]]["kind"] == "topic" or lookup[edge["target"]]["kind"] != "topic"):
            errors.add(f"{source}: broken link {edge}")
    print(f"{lang}: {len(posts)} articles, {len(nodes)-len(posts)} topics, {len(edges)} links")

if errors:
    sys.exit("\n".join(sorted(errors)))
print(f"Verified {len(ids)} HTML files and {count} references.")

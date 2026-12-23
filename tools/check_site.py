#!/usr/bin/env python3
"""Check a built Jekyll site offline. Run python3 tools/check_site.py _site."""

import argparse
import json
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import date
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


# Both lab translations embed this one standalone, client-localized animation.
TANK = "/group/research/eit-lab/tank/"
LOCALES = {"zh-CN": "", "en": "/en"}
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = ""
        self.ids = set()
        self.refs = []
        self.links = []
        self.meta = {}
        self.switches = []
        self.schemas = []
        self.in_schema = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a" and "name" in a:
            self.ids.add(a["name"])
        if tag == "a" and "data-set-language" in a:
            self.switches.append((a["data-set-language"], a.get("href")))
        if tag == "link":
            self.links.append(a)
        if tag == "meta":
            name = a.get("property") or a.get("name")
            self.meta[name] = a.get("content") or ""
            if name == "og:image":
                a["src"] = self.meta[name]
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_schema = True
            self.schemas.append("")
        for attr in ("href", "src", "poster", "data-qr", "data-source", "data-facets"):
            # The literature page uses a bare data-facets attribute for inline
            # JSON. Only the conference page supplies a URL in that attribute.
            if attr in a and (a[attr] or not attr.startswith("data-")):
                self.refs.append((self.getpos()[0], tag, attr, a[attr] or ""))

    def handle_data(self, data):
        if self.in_schema:
            self.schemas[-1] += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_schema = False

    def links_for(self, **match):
        return [a.get("href") for a in self.links if all(a.get(k) == v for k, v in match.items())]


class Check:
    def __init__(self, root):
        self.root = root
        cname = root / "CNAME"
        self.host = cname.read_text(encoding="utf-8").strip() if cname.is_file() else "dongwang.top"
        self.origin = "https://" + self.host
        # Compare exact path spelling even on a case-insensitive macOS volume.
        self.files = {"/" + p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
        self.pages = {}
        self.public = set()
        self.errors = []
        self.count = Counter()

    def check(self, condition, where, message):
        if not condition:
            self.errors.append(f"{where}  {message}")

    def references(self, path, page):
        for line, tag, attr, value in page.refs:
            where = f"{path}:{line} <{tag} {attr}>"
            try:
                ref = urlsplit(urljoin(self.origin + path, value.strip()))
            except ValueError:
                self.check(False, where, f"网址格式错误 {value}")
                continue
            if ref.scheme not in ("http", "https") or ref.hostname != self.host:
                continue
            key = "链接" if attr == "href" else "资源"
            self.count[key] += 1
            if tag in ("img", "meta") or attr == "poster":
                self.count["图片"] += 1
            target = unquote(ref.path) or "/"
            if target.endswith("/index.html"):
                target = target[:-len("index.html")]
            if target not in self.pages and target + "/" in self.pages:
                target += "/"
            self.check(value.strip() and (target in self.files or target in self.pages),
                       where, f"找不到本地目标 {value!r}")
            if ref.fragment and target in self.pages:
                self.count["锚点"] += 1
                self.check(unquote(ref.fragment) in self.pages[target].ids, where, f"缺少锚点 {value}")

    def metadata(self, path, page):
        en = path.startswith("/en/")
        lang, other = ("en", "zh-CN") if en else ("zh-CN", "en")
        peer = path[3:] if en else "/en" + path
        canonical = self.origin + path
        self.check(page.lang == lang, path, f"页面语言应为 {lang}")
        self.check(page.links_for(rel="canonical") == [canonical], path, "canonical 缺少或不匹配")
        self.check(peer in self.pages and page.switches == [(other, peer)], path, f"语言切换应指向 {peer}")
        for locale, route in ((lang, path), (other, peer)):
            self.check(page.links_for(rel="alternate", hreflang=locale) == [self.origin + route],
                       path, f"hreflang={locale} 应指向 {route}")
        feed = LOCALES[lang] + "/feed.xml"
        self.check(page.links_for(rel="alternate", type="application/rss+xml") == [feed],
                   path, f"RSS 订阅应指向 {feed}")
        if "noindex" not in page.meta.get("robots", "").lower():
            self.public.add(canonical)
        expected = None
        if path in ("/", "/en/"):
            expected = "ProfilePage"
        elif page.meta.get("og:type") == "article":
            expected = "Article"
        if expected:
            self.check(len(page.schemas) == 1, path, f"应有一个 {expected} JSON-LD")
        for raw in page.schemas:
            self.count["JSON-LD"] += 1
            try:
                schema = json.loads(raw)
            except ValueError as exc:
                self.check(False, path, f"JSON-LD 解析失败 {exc}")
                continue
            valid = (isinstance(schema, dict) and schema.get("@context") == "https://schema.org"
                     and schema.get("url") == canonical and schema.get("inLanguage") == lang
                     and schema.get("@type") and (not expected or schema["@type"] == expected))
            self.check(valid, path, "JSON-LD 的类型、网址或语言不匹配")

    def xml(self, path):
        try:
            return ET.parse(self.root / path.lstrip("/")).getroot()
        except (OSError, LookupError, ET.ParseError) as exc:
            self.check(False, path, f"XML 读取失败 {exc}")
            return None

    def feed(self, lang, prefix):
        path = prefix + "/feed.xml"
        root = self.xml(path)
        if root is None:
            return
        channel = root.find("channel")
        if root.tag != "rss" or root.get("version") != "2.0" or channel is None:
            self.check(False, path, "不是有效的 RSS 2.0 频道")
            return
        self_link = channel.find("{http://www.w3.org/2005/Atom}link[@rel='self']")
        self.check(channel.findtext("language") == lang and channel.findtext("link") == self.origin + prefix + "/"
                   and self_link is not None and self_link.get("href") == self.origin + path,
                   path, "RSS 语言、主页或订阅网址不匹配")
        eligible = {url for url in self.public
                    if url.startswith((self.origin + prefix + "/literature/", self.origin + prefix + "/knowledge/"))
                    and self.pages[url[len(self.origin):]].meta.get("og:type") == "article"}
        items = channel.findall("item")
        self.count[path] = len(items)
        self.check(0 < len(items) == min(50, len(eligible)), path, f"RSS 应含 {min(50, len(eligible))} 项")
        seen = set()
        previous = None
        for idx, item in enumerate(items, 1):
            link = item.findtext("link")
            where = f"{path} 第 {idx} 项 {link}"
            self.check(link in eligible, where, "不是当前语言的公开文献或知识库文章")
            self.check(link not in seen and item.findtext("guid") == link, where, "链接重复或 GUID 不匹配")
            seen.add(link)
            self.check((item.findtext("title") or "").strip(), where, "标题为空")
            try:
                stamp = parsedate_to_datetime(item.findtext("pubDate") or "")
                if stamp.tzinfo is None:
                    raise ValueError("missing timezone")
            except (ValueError, TypeError, OverflowError):
                self.check(False, where, "pubDate 无效或缺少时区")
                continue
            self.check(previous is None or stamp <= previous, where, "RSS 日期未按倒序排列")
            previous = stamp

    def sitemap(self):
        path = "/sitemap.xml"
        root = self.xml(path)
        if root is None:
            return
        self.check(root.tag == SITEMAP_NS + "urlset", path, "sitemap 根节点或命名空间错误")
        seen = set()
        for entry in root.findall(SITEMAP_NS + "url"):
            url = entry.findtext(SITEMAP_NS + "loc")
            self.check(url in self.public and url not in seen, path, f"网址重复或不是可索引的页面 {url}")
            seen.add(url)
            modified = entry.findtext(SITEMAP_NS + "lastmod")
            if modified is not None:
                try:
                    date.fromisoformat(modified)
                except ValueError:
                    self.check(False, path, f"lastmod 无效 {url}")
        for missing in sorted(self.public - seen):
            self.check(False, path, f"缺少页面 {missing}")
        self.count["sitemap"] = len(seen)

    def run(self):
        for filename in sorted(self.files):
            if filename.endswith(".html"):
                page = Page()
                try:
                    page.feed((self.root / filename[1:]).read_text(encoding="utf-8"))
                    page.close()
                except (OSError, ValueError) as exc:
                    self.check(False, filename, f"HTML 读取失败 {exc}")
                    continue
                self.pages[filename.removesuffix("index.html")] = page
        for path, page in self.pages.items():
            self.references(path, page)
            if path != TANK:
                self.metadata(path, page)
        for lang, prefix in LOCALES.items():
            self.feed(lang, prefix)
        self.sitemap()
        pairs = sum("/en" + path in self.pages for path in self.pages if not path.startswith("/en/"))
        print(f"HTML {len(self.pages)} 页，双语 {pairs} 对，独立动画 {int(TANK in self.pages)} 页")
        print("，".join(f"{key} {self.count[key]}" for key in
                        ("链接", "资源", "图片", "锚点", "JSON-LD", "/feed.xml", "/en/feed.xml", "sitemap")))
        for error in self.errors:
            print(error, file=sys.stderr)
        print(f"共 {len(self.errors)} 项错误")
        return int(bool(self.errors))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path, help="已构建的静态网站目录")
    directory = parser.parse_args().site
    if not (directory / "index.html").is_file():
        parser.error("请指定包含 index.html 的网站构建目录")
    sys.exit(Check(directory).run())

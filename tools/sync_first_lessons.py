#!/usr/bin/env python3
"""
Đồng bộ bài đầu tiên có học liệu (Slide HTML + Bộ câu hỏi Quiz + Bài tập tương tác + Ảnh WebP offline)
từ staging Trường Nhà (https://staging-truongnha.saokhue.io) sang dự án TruongNha-UI.

Chỉ sử dụng thư viện chuẩn của Python 3 (không cần pip install).

Ví dụ sử dụng:
  # 1. Rà soát hiện trạng local (không cần mạng / không cần đăng nhập)
  python3 tools/sync_first_lessons.py --audit

  # 2. Xem trước những gì có trên staging mà chưa ghi file
  python3 tools/sync_first_lessons.py --dry-run

  # 3. Thử riêng Tiếng Anh 12 (lấy nốt bài giảng 18 slide)
  python3 tools/sync_first_lessons.py --only kntt:12:ta

  # 4. Đồng bộ toàn bộ các môn còn thiếu ở cả 3 bộ sách
  python3 tools/sync_first_lessons.py

  # Hoặc truyền cookie / tài khoản qua biến môi trường hoặc cờ dòng lệnh:
  STAGING_COOKIE="..." python3 tools/sync_first_lessons.py
  python3 tools/sync_first_lessons.py --email "user@example.com"
"""

import argparse
import collections
import concurrent.futures
import datetime
import getpass
import http.cookiejar
import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://staging-truongnha.saokhue.io"
ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "js" / "data.js"
INDEX_JS = ROOT / "assets" / "lessons" / "index.js"
INDEX_HTML = ROOT / "index.html"
DECKS_DIR = ROOT / "assets" / "lessons" / "decks"
QUIZ_DIR = ROOT / "assets" / "lessons" / "quiz"
MEDIA_DIR = ROOT / "assets" / "lessons" / "media"

DATA_MARKER = "window.TRUONGNHA_DATA = "
INDEX_MARKER = "window.TN_LESSONS="
QUIZ_PREFIX = 'window.TN_QUIZ=window.TN_QUIZ||{{}};window.TN_QUIZ["{id}"]='

TYPE_LABELS = {
    "pick": "Chọn đáp án",
    "tf": "Đúng/Sai",
    "cloze": "Điền khuyết",
    "order": "Sắp xếp",
    "match": "Nối cặp",
    "short": "Trả lời ngắn",
    "sort": "Phân loại",
    "open": "Tự luận",
}

DEFAULT_THEMES = ("owl", "space", "cloud", "frog", "bee", "harvest", "camp")
HASH_RE = re.compile(r"^[0-9a-f]{32}$")
API_ANH_RE = re.compile(r"/api/anh/([0-9a-f]{32})(?:\?[^\"'\s<>)]*)?")
INLINE_ANH_RE = re.compile(r"(?<=['\"(])anh:([0-9a-f]{32})\b")
IMG_EXTS = (".webp", ".png", ".jpg", ".gif")

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)


def parse_args():
    p = argparse.ArgumentParser(
        description="Rà soát & đồng bộ bài đầu tiên cho mọi môn/lớp từ staging Trường Nhà."
    )
    p.add_argument("--audit", action="store_true", help="Chỉ rà soát local (không gọi mạng).")
    p.add_argument("--dry-run", action="store_true", help="Kiểm tra trên staging nhưng không ghi file.")
    p.add_argument(
        "--books",
        default="kntt,cam,bdai",
        help="Danh sách bộ sách cần quét, cách nhau bởi dấu phẩy (mặc định: kntt,cam,bdai).",
    )
    p.add_argument(
        "--only",
        default="",
        help="Chỉ xử lý các cặp book:grade:subj cụ thể (ví dụ: kntt:12:ta,kntt:11:ta).",
    )
    p.add_argument("--cookie", default="", help="Chuỗi Cookie từ trình duyệt đã đăng nhập staging.")
    p.add_argument("--email", default="", help="Email đăng nhập tài khoản test trên staging.")
    p.add_argument("--password", default="", help="Mật khẩu (khuyên dùng nhập ẩn qua prompt).")
    p.add_argument("--workers", type=int, default=6, help="Số luồng tải ảnh song song (mặc định: 6).")
    p.add_argument("--include-complete", action="store_true", help="Quét lại cả môn đã có đủ slide & quiz.")
    return p.parse_args()


def load_data_js():
    text = DATA_JS.read_text(encoding="utf-8")
    pos = text.index(DATA_MARKER)
    head = text[: pos + len(DATA_MARKER)]
    body = text[pos + len(DATA_MARKER) :].rstrip()
    if not body.endswith(";"):
        raise ValueError("js/data.js thiếu dấu ';' ở cuối.")
    return head, json.loads(body[:-1])


def save_data_js(head, obj):
    payload = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    tmp = DATA_JS.with_suffix(".js.tmp")
    tmp.write_text(head + payload + ";\n", encoding="utf-8")
    # Re-parse verify before replace
    check = tmp.read_text(encoding="utf-8")
    pos = check.index(DATA_MARKER)
    json.loads(check[pos + len(DATA_MARKER) :].rstrip()[:-1])
    os.replace(tmp, DATA_JS)


def load_index_js():
    text = INDEX_JS.read_text(encoding="utf-8").strip()
    if not text.startswith(INDEX_MARKER) or not text.endswith(";"):
        raise ValueError("assets/lessons/index.js sai định dạng window.TN_LESSONS=...;")
    return json.loads(text[len(INDEX_MARKER) : -1])


def save_index_js(obj):
    payload = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    tmp = INDEX_JS.with_suffix(".js.tmp")
    tmp.write_text(INDEX_MARKER + payload + ";", encoding="utf-8")
    check = tmp.read_text(encoding="utf-8").strip()
    json.loads(check[len(INDEX_MARKER) : -1])
    os.replace(tmp, INDEX_JS)


def get_disk_sets():
    decks = {p.stem for p in DECKS_DIR.glob("*.html")} if DECKS_DIR.exists() else set()
    quizzes = {p.stem for p in QUIZ_DIR.glob("*.js")} if QUIZ_DIR.exists() else set()
    return decks, quizzes


def is_card_valid(card, idx_map, decks, quizzes):
    cid = card.get("id", "")
    if cid not in idx_map:
        return False
    entry = idx_map[cid]
    t = entry.get("t")
    if t == "game":
        return True
    if t == "deck":
        return cid in decks
    if t == "quiz":
        return cid in quizzes
    return cid in decks or cid in quizzes


def audit_local(data, idx_map, books_filter=None, only_filter=None):
    decks, quizzes = get_disk_sets()
    subj_names = {k: v.get("name", k) for k, v in data.get("subjectCatalog", {}).items()}
    full, partial, empty, broken_outside_g2 = [], [], [], []
    broken_g2_count = 0

    for book_id, grades in data.get("catalog", {}).items():
        if books_filter and book_id not in books_filter:
            continue
        for g_str, gdata in sorted(grades.items(), key=lambda x: int(x[0])):
            g = int(g_str)
            for subj in gdata.get("subjects", []):
                key = f"{book_id}:{g}:{subj}"
                if only_filter and key not in only_filter:
                    continue
                chs = gdata.get("curricula", {}).get(subj, [])
                total_les = sum(len(ch.get("lessons", [])) for ch in chs)
                slides_ok = quizzes_ok = inter_ok = 0
                filled_lessons = 0
                broken_here = []
                for ch in chs:
                    for les in ch.get("lessons", []):
                        cards = les.get("cards") or []
                        valid_here = 0
                        for c in cards:
                            if is_card_valid(c, idx_map, decks, quizzes):
                                valid_here += 1
                                kind = c.get("kind")
                                if kind == "slide":
                                    slides_ok += 1
                                elif kind == "quiz":
                                    quizzes_ok += 1
                                elif kind == "interactive":
                                    inter_ok += 1
                            else:
                                if book_id == "kntt" and g == 2:
                                    broken_g2_count += 1
                                else:
                                    broken_here.append(c)
                                    broken_outside_g2.append((book_id, g, subj, les.get("id"), c.get("id"), c.get("kind")))
                        if valid_here > 0:
                            filled_lessons += 1
                info = {
                    "book": book_id,
                    "grade": g,
                    "subj": subj,
                    "name": subj_names.get(subj, subj),
                    "chapters": len(chs),
                    "lessons": total_les,
                    "filled_lessons": filled_lessons,
                    "slides": slides_ok,
                    "quizzes": quizzes_ok,
                    "interactive": inter_ok,
                    "broken": broken_here,
                }
                if filled_lessons == 0:
                    empty.append(info)
                elif slides_ok == 0 or quizzes_ok == 0:
                    partial.append(info)
                else:
                    full.append(info)

    return full, partial, empty, broken_outside_g2, broken_g2_count


def print_audit_report(full, partial, empty, broken_outside_g2, broken_g2_count):
    total = len(full) + len(partial) + len(empty)
    print(f"=== RÀ SOÁT LOCAL: {total} cặp bộ sách · lớp · môn ===")
    print(f"  Đủ cả Slide & Quiz : {len(full)}")
    print(f"  Thiếu một nửa      : {len(partial)}")
    print(f"  Trống hoàn toàn    : {len(empty)}")
    print(f"  Thẻ hỏng ngoài G2  : {len(broken_outside_g2)} (Lớp 2 KNTT giữ nguyên: {broken_g2_count})")

    if partial:
        print("\n--- Thiếu một nửa (thiếu Slide hoặc thiếu Quiz) ---")
        for e in partial:
            miss = []
            if e["slides"] == 0:
                miss.append("Slide")
            if e["quizzes"] == 0:
                miss.append("Quiz")
            print(
                f"  [{e['book']}] Lớp {e['grade']:>2} | {e['subj']:<7} ({e['name']}) "
                f"| đang có: slide={e['slides']}, quiz={e['quizzes']}, inter={e['interactive']} "
                f"| thiếu: {', '.join(miss)}"
            )

    if empty:
        print("\n--- Trống hoàn toàn (0 học liệu hợp lệ) ---")
        for e in empty:
            print(
                f"  [{e['book']}] Lớp {e['grade']:>2} | {e['subj']:<7} ({e['name']}) "
                f"| {e['chapters']} chương, {e['lessons']} bài"
            )

    if broken_outside_g2:
        print("\n--- Thẻ hỏng ngoài Lớp 2 KNTT (sẽ tự gỡ khi đồng bộ) ---")
        for b in broken_outside_g2:
            print(f"  [{b[0]}] Lớp {b[1]:>2} | {b[2]:<7} | les={b[3]} | card={b[4]} ({b[5]})")


class StagingClient:
    def __init__(self, cookie_header=""):
        self.cookie_jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookie_jar)
        )
        self.cookie_header = (cookie_header or "").strip()

    def _build_headers(self, extra=None):
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "*/*",
            "Referer": BASE_URL + "/",
        }
        if self.cookie_header:
            headers["Cookie"] = self.cookie_header
        if extra:
            headers.update(extra)
        return headers

    def request_bytes(self, path_or_url, headers=None, data=None, method=None, timeout=30, retries=2):
        url = path_or_url if path_or_url.startswith("http") else BASE_URL + path_or_url
        req = urllib.request.Request(
            url, data=data, headers=self._build_headers(headers), method=method
        )
        last_err = None
        for attempt in range(retries + 1):
            try:
                with self.opener.open(req, timeout=timeout) as resp:
                    return resp.getcode(), resp.read(), dict(resp.info())
            except urllib.error.HTTPError as e:
                if e.code in (401, 403, 404):
                    raise
                last_err = e
            except Exception as e:
                last_err = e
            if attempt < retries:
                time.sleep(0.8 * (attempt + 1))
        raise last_err

    def get_json(self, path, timeout=30):
        _, raw, _ = self.request_bytes(path, headers={"Accept": "application/json"}, timeout=timeout)
        return json.loads(raw.decode("utf-8"))

    def login_with_password(self, email, password):
        payload = json.dumps({"email": email, "password": password}).encode("utf-8")
        for endpoint in ("/api/login", "/api/auth/login"):
            try:
                code, _, _ = self.request_bytes(
                    endpoint,
                    headers={"Content-Type": "application/json", "Accept": "application/json"},
                    data=payload,
                    method="POST",
                    retries=0,
                )
                if 200 <= code < 300:
                    return endpoint
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    continue
                raise RuntimeError(f"Đăng nhập thất bại tại {endpoint} (HTTP {e.code}).")
        raise RuntimeError("Không tìm thấy endpoint đăng nhập tự động. Vui lòng dùng --cookie.")

    def check_auth(self):
        try:
            self.get_json("/api/resources?grade=12&subject=ta&series=kntt&khbd=1", timeout=20)
            return True, None
        except urllib.error.HTTPError as e:
            return False, f"HTTP {e.code}"
        except Exception as e:
            return False, str(e)


def detect_img_ext(data):
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    if len(data) >= 8 and data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if len(data) >= 3 and data[:3] == b"\xff\xd8\xff":
        return ".jpg"
    if len(data) >= 6 and (data[:6] == b"GIF87a" or data[:6] == b"GIF89a"):
        return ".gif"
    return None


def find_existing_media(img_hash):
    for ext in IMG_EXTS:
        p = MEDIA_DIR / f"{img_hash}{ext}"
        if p.exists() and p.stat().st_size > 0:
            return p.name
    return None


def fetch_media_hash(client, img_hash):
    existing = find_existing_media(img_hash)
    if existing:
        return img_hash, existing, 0, False
    _, raw, _ = client.request_bytes(f"/api/anh/{img_hash}", timeout=30, retries=2)
    ext = detect_img_ext(raw) or ".webp"
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    out = MEDIA_DIR / f"{img_hash}{ext}"
    tmp = out.with_suffix(ext + ".tmp")
    tmp.write_bytes(raw)
    os.replace(tmp, out)
    return img_hash, out.name, len(raw), True


def extract_resource_list(payload):
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for k in ("resources", "items", "data", "list"):
            val = payload.get(k)
            if isinstance(val, list):
                return val
    return []


def truncate_card_title(title, limit=48):
    t = str(title or "").strip()
    if len(t) <= limit:
        return t
    return t[: limit - 1].rstrip() + "…"


def build_quiz_chips(items):
    counts = collections.Counter(it.get("type", "") for it in items)
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    top = [
        {"label": TYPE_LABELS.get(t, t or "Khác"), "count": n}
        for t, n in ranked[:3]
        if n > 0
    ]
    more = max(0, len(ranked) - 3)
    return top, more


def is_supported_resource(res):
    if not isinstance(res, dict):
        return False
    kind = res.get("kind")
    fmt = res.get("format")
    if kind == "slides" and fmt == "html":
        return True
    if kind == "exercises" and fmt in ("native", "html"):
        return True
    return False


def choose_best_resources_for_lesson(resources):
    """Từ danh sách resource của 1 bài học, chọn bộ tốt nhất (1 slide, 1 quiz, tối đa 1 interactive)."""
    valid = [r for r in resources if is_supported_resource(r)]
    if not valid:
        return []

    def rank_key(r):
        status = r.get("status") or ""
        return (
            0 if status == "approved" else 1,
            -(int(r.get("count") or 0)),
            str(r.get("id") or ""),
        )

    slides = sorted([r for r in valid if r.get("kind") == "slides" and r.get("format") == "html"], key=rank_key)
    quizzes = sorted([r for r in valid if r.get("kind") == "exercises" and r.get("format") == "native"], key=rank_key)
    inters = sorted([r for r in valid if r.get("kind") == "exercises" and r.get("format") == "html"], key=rank_key)

    picked = []
    if slides:
        picked.append(slides[0])
    if quizzes:
        picked.append(quizzes[0])
    if inters:
        picked.append(inters[0])
    return picked


def fetch_resources_for_subject(client, book_id, grade, subj):
    series_param = urllib.parse.quote(book_id)
    subj_param = urllib.parse.quote(subj)
    queries = [
        f"/api/resources?grade={grade}&subject={subj_param}&series={series_param}&khbd=1",
        f"/api/resources?grade={grade}&subject={subj_param}&series={series_param}",
    ]
    if book_id in ("cam", "bdai"):
        queries.append(f"/api/resources?grade={grade}&subject={subj_param}&khbd=1")
    for q in queries:
        try:
            payload = client.get_json(q, timeout=30)
            items = extract_resource_list(payload)
            if items:
                return items
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise
            continue
    return []


def rewrite_deck_html(html_text, media_map):
    def repl_api(m):
        h = m.group(1)
        fname = media_map.get(h) or f"{h}.webp"
        return f"../media/{fname}"

    def repl_inline(m):
        h = m.group(1)
        fname = media_map.get(h) or f"{h}.webp"
        return f"../media/{fname}"

    out = API_ANH_RE.sub(repl_api, html_text)
    out = INLINE_ANH_RE.sub(repl_inline, out)
    # Rewrite KaTeX local paths without touching CDN fallback inside document.write
    out = out.replace('"/static/vendor/katex/', '"../vendor/katex/')
    out = out.replace("'/static/vendor/katex/", "'../vendor/katex/")
    out = out.replace('"/vendor/katex/', '"../vendor/katex/')
    out = out.replace("'/vendor/katex/", "'../vendor/katex/")
    return out


def pick_theme(subj, idx_seed=0):
    if subj in ("ta", "eng", "nv", "tv"):
        return "owl"
    if subj in ("toan", "tin", "vl", "ailoi", "aimn", "aith", "aipt", "aitx", "aidh"):
        return "space"
    if subj in ("sh", "kh", "khtn", "dl", "tnxh"):
        return "frog"
    if subj in ("hh", "cn"):
        return "cloud"
    return DEFAULT_THEMES[idx_seed % len(DEFAULT_THEMES)]


def sync_quiz(client, res, idx_map, media_stats, workers):
    rid = res["id"]
    detail = client.get_json(f"/api/resources/{rid}", timeout=30)
    body = detail.get("body") or {}
    items = body.get("items") or []
    if not items:
        return None, None, 0

    title = detail.get("title") or res.get("title") or "Bài tập"
    # Tải ảnh nếu có câu hỏi dùng hash 32 ký tự hex trong `img`
    img_hashes = sorted(
        {str(it.get("img")) for it in items if isinstance(it, dict) and HASH_RE.match(str(it.get("img") or ""))}
    )
    if img_hashes:
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            futs = [ex.submit(fetch_media_hash, client, h) for h in img_hashes]
            for f in concurrent.futures.as_completed(futs):
                _, fname, nbytes, downloaded = f.result()
                if downloaded:
                    media_stats["count"] += 1
                    media_stats["bytes"] += nbytes

    QUIZ_DIR.mkdir(parents=True, exist_ok=True)
    quiz_obj = {"title": title, "items": items}
    out_path = QUIZ_DIR / f"{rid}.js"
    prefix = QUIZ_PREFIX.format(id=rid)
    payload = json.dumps(quiz_obj, ensure_ascii=False, separators=(",", ":"))
    tmp = out_path.with_suffix(".js.tmp")
    tmp.write_text(prefix + payload + ";", encoding="utf-8")
    os.replace(tmp, out_path)

    idx_map[rid] = {"t": "quiz", "title": title, "n": len(items), "k": "exercises"}
    chips, more_count = build_quiz_chips(items)
    q0 = str(items[0].get("q") or "").strip() if items else ""
    card = {
        "id": rid,
        "kind": "quiz",
        "title": title,
        "cardTitle": truncate_card_title(title),
        "count": len(items),
        "meta": f"Bộ câu hỏi · {len(items)} câu",
        "href": f"/?tab=thuvien&r={rid}",
    }
    if q0:
        card["question"] = q0
    if chips:
        card["chips"] = chips
        card["moreCount"] = more_count
    return card, out_path.stat().st_size, 0


def sync_deck(client, res, subj, idx_map, media_stats, workers):
    rid = res["id"]
    detail = client.get_json(f"/api/resources/{rid}", timeout=30)
    title = detail.get("title") or res.get("title") or "Bài giảng"
    ver = detail.get("shownVersion") or detail.get("version") or res.get("version") or 1
    html_path = detail.get("html") or f"/h/{rid}/{ver}"
    sep = "&" if "?" in html_path else "?"
    _, raw_html, _ = client.request_bytes(
        f"{html_path}{sep}host=1",
        headers={"Sec-Fetch-Dest": "iframe", "Accept": "text/html,*/*"},
        timeout=45,
    )
    html_text = raw_html.decode("utf-8", errors="replace")
    if '<div id="stage"' not in html_text:
        raise RuntimeError(f"Deck {rid} không trả về nội dung #stage (có thể bị redirect đăng nhập).")

    hashes = sorted(
        set(API_ANH_RE.findall(html_text)) | set(INLINE_ANH_RE.findall(html_text))
    )
    media_map = {}
    new_imgs = 0
    if hashes:
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            futs = [ex.submit(fetch_media_hash, client, h) for h in hashes]
            for f in concurrent.futures.as_completed(futs):
                h, fname, nbytes, downloaded = f.result()
                media_map[h] = fname
                if downloaded:
                    media_stats["count"] += 1
                    media_stats["bytes"] += nbytes
                    new_imgs += 1

    rewritten = rewrite_deck_html(html_text, media_map)
    DECKS_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DECKS_DIR / f"{rid}.html"
    tmp = out_path.with_suffix(".html.tmp")
    tmp.write_text(rewritten, encoding="utf-8")
    os.replace(tmp, out_path)

    is_slide = res.get("kind") == "slides"
    count = int(detail.get("count") or res.get("count") or 0)
    if not count:
        count = max(1, len(re.findall(r"<section\b", rewritten)))
    k_val = "slides" if is_slide else "exercises"
    idx_map[rid] = {"t": "deck", "title": title, "n": count, "k": k_val}

    if is_slide:
        card = {
            "id": rid,
            "kind": "slide",
            "title": title,
            "cardTitle": truncate_card_title(title),
            "count": count,
            "meta": f"Bài giảng tương tác · {count} slide",
            "href": f"/?tab=thuvien&r={rid}",
            "theme": pick_theme(subj),
        }
    else:
        card = {
            "id": rid,
            "kind": "interactive",
            "title": title,
            "cardTitle": truncate_card_title(title),
            "count": count,
            "meta": f"Bài tập tương tác · {count} câu",
            "href": f"/?tab=thuvien&r={rid}",
        }
    return card, out_path.stat().st_size, new_imgs


def bump_index_html_versions():
    if not INDEX_HTML.exists():
        return
    stamp = datetime.datetime.now().strftime("sync-%Y%m%d%H%M")
    txt = INDEX_HTML.read_text(encoding="utf-8")
    new_txt = re.sub(r'(\./js/data\.js\?v=)[^"\']+', rf"\g<1>{stamp}", txt)
    new_txt = re.sub(r'(\./assets/lessons/index\.js\?v=)[^"\']+', rf"\g<1>{stamp}", new_txt)
    if new_txt != txt:
        tmp = INDEX_HTML.with_suffix(".html.tmp")
        tmp.write_text(new_txt, encoding="utf-8")
        os.replace(tmp, INDEX_HTML)


def main():
    args = parse_args()
    books_filter = {b.strip() for b in args.books.split(",") if b.strip()}
    only_filter = {o.strip() for o in args.only.split(",") if o.strip()} if args.only.strip() else None

    head, data = load_data_js()
    idx_map = load_index_js()
    decks, quizzes = get_disk_sets()

    full, partial, empty, broken_outside_g2, broken_g2_count = audit_local(
        data, idx_map, books_filter=books_filter, only_filter=only_filter
    )
    print_audit_report(full, partial, empty, broken_outside_g2, broken_g2_count)

    if args.audit:
        return 0

    targets = list(partial) + list(empty)
    if args.include_complete:
        targets = list(full) + targets
    # Thêm cả các môn nằm trong full nhưng có thẻ hỏng ngoài G2
    seen_keys = {(t["book"], t["grade"], t["subj"]) for t in targets}
    for b in broken_outside_g2:
        k = (b[0], b[1], b[2])
        if k not in seen_keys:
            targets.append({"book": b[0], "grade": b[1], "subj": b[2], "name": b[2], "slides": 0, "quizzes": 0, "interactive": 0, "broken": [b]})
            seen_keys.add(k)

    # Bảo vệ tuyệt đối Lớp 2 KNTT gốc
    targets = [t for t in targets if not (t["book"] == "kntt" and t["grade"] == 2)]
    if not targets:
        print("\nKhông còn môn nào cần đồng bộ!")
        return 0

    # Thiết lập xác thực
    cookie_val = args.cookie or os.environ.get("STAGING_COOKIE", "").strip()
    client = StagingClient(cookie_header=cookie_val)
    if args.email:
        pw = args.password or getpass.getpass(f"Mật khẩu cho {args.email}: ")
        try:
            ep = client.login_with_password(args.email, pw)
            print(f"\nĐăng nhập thành công qua {ep}.")
        except Exception as e:
            print(f"\nLỖI: {e}", file=sys.stderr)
            return 1
    elif not cookie_val and sys.stdin.isatty():
        print("\nStaging yêu cầu phiên đăng nhập (HTTP 401 nếu gọi ẩn danh).")
        print("Mở DevTools (F12) trên tab staging-truongnha.saokhue.io → Network → chọn 1 request /api/ → Request Headers → copy giá trị `cookie`.")
        cookie_val = getpass.getpass("Dán Cookie staging (nhập ẩn, Enter để bỏ qua): ").strip()
        client.cookie_header = cookie_val

    ok, err = client.check_auth()
    if not ok:
        print(f"\nKHÔNG XÁC THỰC ĐƯỢC STAGING ({err}). Không có file nào bị sửa đổi.", file=sys.stderr)
        print("Cách lấy cookie:", file=sys.stderr)
        print("  1. Đăng nhập https://staging-truongnha.saokhue.io trên trình duyệt.", file=sys.stderr)
        print("  2. Mở DevTools → Network → bấm vào 1 request /api/resources... → copy dòng `cookie` trong Request Headers.", file=sys.stderr)
        print('  3. Chạy lại: STAGING_COOKIE="<cookie>" python3 tools/sync_first_lessons.py', file=sys.stderr)
        return 1

    print(f"\nXác thực staging OK! Bắt đầu {'xem trước (--dry-run)' if args.dry_run else 'đồng bộ'} {len(targets)} cặp môn–lớp...\n")

    stats = {
        "subjects_updated": 0,
        "subjects_empty_on_staging": [],
        "subjects_failed": [],
        "slides": 0,
        "quizzes": 0,
        "interactive": 0,
        "removed_broken": 0,
        "file_bytes": 0,
    }
    media_stats = {"count": 0, "bytes": 0}
    changed = False

    for pos, tgt in enumerate(targets, 1):
        bk, g, subj = tgt["book"], tgt["grade"], tgt["subj"]
        label = f"[{pos}/{len(targets)}] [{bk}] Lớp {g:>2} · {subj} ({tgt['name']})"
        chs = data["catalog"][bk][str(g)]["curricula"].get(subj, [])
        if not chs:
            print(f"{label}: bỏ qua (không có curricula)")
            continue

        # Gỡ thẻ hỏng ngoài Lớp 2 KNTT nếu có (khi chạy thật)
        if not args.dry_run:
            for ch in chs:
                for les in ch.get("lessons", []):
                    cards = les.get("cards") or []
                    if not cards:
                        continue
                    kept = [c for c in cards if is_card_valid(c, idx_map, decks, quizzes)]
                    removed = len(cards) - len(kept)
                    if removed > 0:
                        les["cards"] = kept
                        if not kept:
                            les["empty"] = True
                        stats["removed_broken"] += removed
                        changed = True

        try:
            resources = fetch_resources_for_subject(client, bk, g, subj)
        except Exception as e:
            print(f"{label}: LỖI gọi danh sách ({e})")
            stats["subjects_failed"].append((label, str(e)))
            continue

        by_lesson = collections.defaultdict(list)
        for r in resources:
            lid = r.get("lesson")
            if lid and is_supported_resource(r):
                by_lesson[str(lid)].append(r)

        # Tìm bài mục tiêu:
        # 1. Nếu đã có bài có thẻ hợp lệ (môn thiếu một nửa) -> ưu tiên bổ sung đúng bài đó
        # 2. Nếu không -> lấy bài đầu tiên theo thứ tự mục lục có resource hợp lệ trên staging
        chosen_les = None
        for ch in chs:
            for les in ch.get("lessons", []):
                valid_existing = [c for c in (les.get("cards") or []) if is_card_valid(c, idx_map, decks, quizzes)]
                if valid_existing and by_lesson.get(str(les.get("id"))):
                    chosen_les = les
                    break
            if chosen_les:
                break

        if not chosen_les:
            for ch in chs:
                for les in ch.get("lessons", []):
                    if by_lesson.get(str(les.get("id"))):
                        chosen_les = les
                        break
                if chosen_les:
                    break

        if not chosen_les:
            print(f"{label}: staging chưa có học liệu tương thích (tổng trả về {len(resources)} bản ghi)")
            stats["subjects_empty_on_staging"].append(label)
            continue

        picks = choose_best_resources_for_lesson(by_lesson[str(chosen_les["id"])])
        existing_ids = {c.get("id") for c in (chosen_les.get("cards") or []) if is_card_valid(c, idx_map, decks, quizzes)}
        existing_kinds = {c.get("kind") for c in (chosen_les.get("cards") or []) if is_card_valid(c, idx_map, decks, quizzes)}
        to_add = []
        for r in picks:
            rid = r.get("id")
            if rid in existing_ids:
                continue
            r_kind = "slide" if r.get("kind") == "slides" else ("interactive" if r.get("format") == "html" else "quiz")
            if r_kind in existing_kinds and not args.include_complete:
                continue
            to_add.append((r, r_kind))

        if not to_add:
            print(f"{label}: đã đủ ở bài '{chosen_les.get('title')}'")
            continue

        if args.dry_run:
            desc = ", ".join(f"{rk}:{r['id']}({r.get('count', '?')})" for r, rk in to_add)
            print(f"{label} -> '{chosen_les.get('title')}': sẽ tải [{desc}]")
            continue

        # Đồng bộ thực tế
        added_cards = []
        for r, r_kind in to_add:
            try:
                if r_kind == "quiz":
                    card, fbytes, _ = sync_quiz(client, r, idx_map, media_stats, args.workers)
                    if card:
                        stats["quizzes"] += 1
                        stats["file_bytes"] += fbytes
                        quizzes.add(card["id"])
                        added_cards.append(card)
                else:
                    card, fbytes, nimg = sync_deck(client, r, subj, idx_map, media_stats, args.workers)
                    if card:
                        if r_kind == "slide":
                            stats["slides"] += 1
                        else:
                            stats["interactive"] += 1
                        stats["file_bytes"] += fbytes
                        decks.add(card["id"])
                        added_cards.append(card)
            except Exception as e:
                print(f"  ! Lỗi tải {r_kind} {r.get('id')}: {e}")
                stats["subjects_failed"].append((f"{label} ({r.get('id')})", str(e)))

        if added_cards:
            cur_cards = list(chosen_les.get("cards") or [])
            # Giữ thứ tự đẹp: slide -> quiz -> interactive
            order_rank = {"slide": 0, "quiz": 1, "interactive": 2}
            merged = sorted(cur_cards + added_cards, key=lambda c: order_rank.get(c.get("kind"), 9))
            chosen_les["cards"] = merged
            chosen_les["empty"] = False
            stats["subjects_updated"] += 1
            changed = True
            names = ", ".join(f"{c['kind']}:{c['id']}" for c in added_cards)
            print(f"{label} -> '{chosen_les.get('title')}': ĐÃ LƯU [{names}]")

    if not args.dry_run and changed:
        save_index_js(idx_map)
        save_data_js(head, data)
        bump_index_html_versions()
        print("\nĐã ghi & kiểm tra JSON hợp lệ cho assets/lessons/index.js, js/data.js và cập nhật cache-bust trong index.html.")

    total_mb = (stats["file_bytes"] + media_stats["bytes"]) / (1024 * 1024)
    print("\n=== TỔNG KẾT ===")
    if args.dry_run:
        print("Chế độ --dry-run (chưa sửa file nào).")
        print(f"Môn staging chưa có bài tương thích: {len(stats['subjects_empty_on_staging'])}")
    else:
        print(f"Môn đã cập nhật thành công : {stats['subjects_updated']}")
        print(f"  + Slide HTML mới         : {stats['slides']}")
        print(f"  + Bộ câu hỏi Quiz mới    : {stats['quizzes']}")
        print(f"  + Bài tập tương tác mới  : {stats['interactive']}")
        print(f"  + Ảnh media mới tải      : {media_stats['count']} ({media_stats['bytes'] / (1024 * 1024):.2f} MB)")
        print(f"  - Thẻ hỏng đã gỡ bỏ      : {stats['removed_broken']}")
        print(f"Tổng dung lượng tăng thêm  : {total_mb:.2f} MB")
        print(f"Môn staging chưa có bài    : {len(stats['subjects_empty_on_staging'])}")
        print(f"Mục bị lỗi khi tải         : {len(stats['subjects_failed'])}")

    if stats["subjects_empty_on_staging"]:
        print("\nDanh sách môn hiện trên staging cũng chưa có học liệu tương thích:")
        for s in stats["subjects_empty_on_staging"]:
            print("  -", s)
    if stats["subjects_failed"]:
        print("\nDanh sách mục lỗi:")
        for s, e in stats["subjects_failed"]:
            print(f"  - {s}: {e}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

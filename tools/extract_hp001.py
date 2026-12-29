#!/usr/bin/env python3
"""
Zero-dependency TrueType (TTF) extractor for Vietnamese primary uppercase fonts (e.g., HP001).
Extracts all 29 Vietnamese uppercase letters (A..Y) as normalized SVG fillPath strings
in the TruongNha-UI ô li coordinate system (1 li = 100 units, y=0 line 6, y=500 baseline).

Usage:
  python3 tools/extract_hp001.py /path/to/HP001.ttf --out /tmp/hp001_glyphs.json
  python3 tools/extract_hp001.py /path/to/HP001.ttf --patch js/vn-chu-hoa.js
"""
import argparse
import json
import os
import re
import struct
import sys

VI_UPPER = [
    "A", "Ă", "Â", "B", "C", "D", "Đ", "E", "Ê",
    "G", "H", "I", "K", "L", "M", "N", "O", "Ô",
    "Ơ", "P", "Q", "R", "S", "T", "U", "Ư", "V", "X", "Y"
]


class TrueTypeReader:
    def __init__(self, path):
        with open(path, "rb") as f:
            self.data = f.read()
        nt = struct.unpack(">H", self.data[4:6])[0]
        self.tables = {}
        for i in range(nt):
            off = 12 + i * 16
            tag = self.data[off:off + 4].decode("latin1")
            _, offset, length = struct.unpack(">III", self.data[off + 4:off + 16])
            self.tables[tag] = (offset, length)
        for req in ("head", "maxp", "loca", "glyf", "cmap"):
            if req not in self.tables:
                raise ValueError(f"Missing required TTF table: {req}")
        ho = self.tables["head"][0]
        self.upm = struct.unpack(">H", self.data[ho + 18:ho + 20])[0]
        self.loca_fmt = struct.unpack(">h", self.data[ho + 50:ho + 52])[0]
        mo = self.tables["maxp"][0]
        self.num_glyphs = struct.unpack(">H", self.data[mo + 4:mo + 6])[0]
        lo = self.tables["loca"][0]
        if self.loca_fmt == 0:
            self.offsets = [
                struct.unpack(">H", self.data[lo + 2 * i:lo + 2 * i + 2])[0] * 2
                for i in range(self.num_glyphs + 1)
            ]
        else:
            self.offsets = [
                struct.unpack(">I", self.data[lo + 4 * i:lo + 4 * i + 4])[0]
                for i in range(self.num_glyphs + 1)
            ]
        self.go = self.tables["glyf"][0]
        self.cmap = self._read_cmap()

    def _read_cmap(self):
        co = self.tables["cmap"][0]
        _, nsub = struct.unpack(">HH", self.data[co:co + 4])
        cmap = {}
        for i in range(nsub):
            so = co + 4 + i * 8
            pid, _, sub_off = struct.unpack(">HHI", self.data[so:so + 8])
            t = co + sub_off
            cfmt = struct.unpack(">H", self.data[t:t + 2])[0]
            if cfmt == 4 and pid in (3, 0):
                sc = struct.unpack(">H", self.data[t + 6:t + 8])[0] // 2
                ends = struct.unpack(f">{sc}H", self.data[t + 14:t + 14 + 2 * sc])
                starts = struct.unpack(f">{sc}H", self.data[t + 16 + 2 * sc:t + 16 + 4 * sc])
                deltas = struct.unpack(f">{sc}h", self.data[t + 16 + 4 * sc:t + 16 + 6 * sc])
                rp = t + 16 + 6 * sc
                ros = struct.unpack(f">{sc}H", self.data[rp:rp + 2 * sc])
                for idx in range(sc):
                    s, e, d, ro = starts[idx], ends[idx], deltas[idx], ros[idx]
                    if s == 0xFFFF:
                        continue
                    for cp in range(s, e + 1):
                        if ro == 0:
                            gid = (cp + d) & 0xFFFF
                        else:
                            addr = rp + 2 * idx + ro + 2 * (cp - s)
                            gid = struct.unpack(">H", self.data[addr:addr + 2])[0]
                            if gid:
                                gid = (gid + d) & 0xFFFF
                        cmap[cp] = gid
                if pid == 3:
                    break
        return cmap

    def read_contours(self, gid):
        if gid >= self.num_glyphs or self.offsets[gid] == self.offsets[gid + 1]:
            return []
        pos = self.go + self.offsets[gid]
        nc = struct.unpack(">h", self.data[pos:pos + 2])[0]
        pos += 10
        if nc >= 0:
            if nc == 0:
                return []
            end_pts = struct.unpack(f">{nc}H", self.data[pos:pos + 2 * nc])
            pos += 2 * nc
            instr_len = struct.unpack(">H", self.data[pos:pos + 2])[0]
            pos += 2 + instr_len
            n_pts = end_pts[-1] + 1
            flags = []
            while len(flags) < n_pts:
                fl = self.data[pos]
                pos += 1
                flags.append(fl)
                if fl & 8:
                    rep = self.data[pos]
                    pos += 1
                    flags.extend([fl] * rep)
            xs, x = [], 0
            for fl in flags:
                if fl & 2:
                    dx = self.data[pos]
                    pos += 1
                    x += dx if (fl & 16) else -dx
                elif not (fl & 16):
                    dx = struct.unpack(">h", self.data[pos:pos + 2])[0]
                    pos += 2
                    x += dx
                xs.append(x)
            ys, y = [], 0
            for fl in flags:
                if fl & 4:
                    dy = self.data[pos]
                    pos += 1
                    y += dy if (fl & 32) else -dy
                elif not (fl & 32):
                    dy = struct.unpack(">h", self.data[pos:pos + 2])[0]
                    pos += 2
                    y += dy
                ys.append(y)
            contours, start = [], 0
            for ep in end_pts:
                contours.append([(xs[i], ys[i], bool(flags[i] & 1)) for i in range(start, ep + 1)])
                start = ep + 1
            return contours
        contours = []
        while True:
            cflags, cgid = struct.unpack(">HH", self.data[pos:pos + 4])
            pos += 4
            if cflags & 1:
                dx, dy = struct.unpack(">hh", self.data[pos:pos + 4])
                pos += 4
            else:
                dx, dy = struct.unpack(">bb", self.data[pos:pos + 2])
                pos += 2
            a, b, c, d = 1.0, 0.0, 0.0, 1.0
            if cflags & 8:
                s = struct.unpack(">h", self.data[pos:pos + 2])[0] / 16384.0
                pos += 2
                a = d = s
            elif cflags & 64:
                a, d = [v / 16384.0 for v in struct.unpack(">hh", self.data[pos:pos + 4])]
                pos += 4
            elif cflags & 128:
                a, b, c, d = [v / 16384.0 for v in struct.unpack(">hhhh", self.data[pos:pos + 8])]
                pos += 8
            for cont in self.read_contours(cgid):
                contours.append([(a * x + c * y + dx, b * x + d * y + dy, on) for (x, y, on) in cont])
            if not (cflags & 32):
                break
        return contours


def contours_to_svg_d(contours, scale, ox, oy):
    parts = []
    for cont in contours:
        if not cont:
            continue
        pts = cont[:]
        if pts[0][2]:
            sx, sy = pts[0][0], pts[0][1]
            idx = 1
            end_pt = (sx, sy)
        elif pts[-1][2]:
            sx, sy = pts[-1][0], pts[-1][1]
            idx = 0
            pts = pts[:-1]
            end_pt = (sx, sy)
        else:
            sx = (pts[-1][0] + pts[0][0]) / 2.0
            sy = (pts[-1][1] + pts[0][1]) / 2.0
            idx = 0
            end_pt = (sx, sy)

        def fmt(x, y):
            return f"{ox + x * scale:.1f} {oy - y * scale:.1f}"

        parts.append("M" + fmt(sx, sy))
        loop = pts[idx:] + [(end_pt[0], end_pt[1], True)]
        i = 0
        while i < len(loop):
            x, y, on = loop[i]
            if on:
                parts.append("L" + fmt(x, y))
                i += 1
            elif i + 1 < len(loop) and loop[i + 1][2]:
                nx, ny, _ = loop[i + 1]
                parts.append("Q" + fmt(x, y) + " " + fmt(nx, ny))
                i += 2
            elif i + 1 < len(loop):
                nx, ny, _ = loop[i + 1]
                mx, my = (x + nx) / 2.0, (y + ny) / 2.0
                parts.append("Q" + fmt(x, y) + " " + fmt(mx, my))
                i += 1
            else:
                parts.append("Q" + fmt(x, y) + " " + fmt(end_pt[0], end_pt[1]))
                i += 1
        parts.append("Z")
    return "".join(parts)


def extract_all(ttf_path):
    tt = TrueTypeReader(ttf_path)
    missing = [ch for ch in VI_UPPER if ord(ch) not in tt.cmap]
    if missing:
        raise ValueError(f"Font missing Vietnamese uppercase letters: {missing}")
    e_cs = tt.read_contours(tt.cmap[ord("E")])
    e_ys = [y for c in e_cs for _, y, _ in c]
    e_ymin, e_ymax = min(e_ys), max(e_ys)
    scale = 500.0 / (e_ymax - e_ymin)
    out = {}
    for ch in VI_UPPER:
        cs = tt.read_contours(tt.cmap[ord(ch)])
        xs = [x for c in cs for x, _, _ in c]
        mid_x = (min(xs) + max(xs)) / 2.0
        ox = 250.0 - mid_x * scale
        oy = 500.0 + e_ymin * scale
        out[ch] = contours_to_svg_d(cs, scale, ox, oy)
    return out


def patch_js(js_path, glyphs):
    txt = open(js_path, encoding="utf-8").read()
    updated = 0
    for ch, d in glyphs.items():
        d_json = json.dumps(d)
        # Replace existing fillPath if present
        pat_existing = re.compile(rf'(char:\s*"{re.escape(ch)}"[^\}}]*?fillPath:\s*)"[^"]*"', re.S)
        if pat_existing.search(txt):
            txt = pat_existing.sub(rf'\1{d_json}', txt, count=1)
            updated += 1
        else:
            pat_insert = re.compile(rf'(char:\s*"{re.escape(ch)}"[^\n]*\n)', re.S)
            if pat_insert.search(txt):
                txt = pat_insert.sub(rf'\1      fillPath: {d_json},\n', txt, count=1)
                updated += 1
    txt = re.sub(r'SOURCE:\s*"[^"]*"', 'SOURCE: "HP001 TrueType (extracted via tools/extract_hp001.py)"', txt)
    open(js_path, "w", encoding="utf-8").write(txt)
    return updated


def main():
    ap = argparse.ArgumentParser(description="Extract 29 Vietnamese uppercase glyphs from HP001 TTF.")
    ap.add_argument("ttf", help="Path to HP001*.ttf font file")
    ap.add_argument("--out", help="Write JSON map of char -> SVG fillPath")
    ap.add_argument("--patch", help="Patch js/vn-chu-hoa.js in place with extracted fillPaths")
    args = ap.parse_args()

    glyphs = extract_all(args.ttf)
    print(f"Extracted {len(glyphs)}/29 uppercase glyphs from {os.path.basename(args.ttf)}")
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(glyphs, f, ensure_ascii=False, indent=2)
        print("Saved JSON:", args.out)
    if args.patch:
        n = patch_js(args.patch, glyphs)
        print(f"Patched {n}/29 letters into {args.patch}")


if __name__ == "__main__":
    main()

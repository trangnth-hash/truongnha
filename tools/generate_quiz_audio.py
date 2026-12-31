#!/usr/bin/env python3
"""
Sinh audio MP3 giọng đọc Neural tự nhiên (đúng vai nam/nữ, có khoảng nghỉ hội thoại)
cho toàn bộ 21 câu nghe thuộc 8 bộ câu hỏi Tiếng Anh trong assets/lessons/quiz/,
sau đó gắn trường "audio": "./assets/lessons/audio/<file>.mp3" vào từng câu hỏi.

Yêu cầu: pip install --user edge-tts (chỉ dùng 1 lần khi sinh file audio).
"""

import asyncio
import json
import os
import pathlib
import re
import sys

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUIZ_DIR = ROOT / "assets" / "lessons" / "quiz"
AUDIO_DIR = ROOT / "assets" / "lessons" / "audio"

# Frame MP3 im lặng MPEG-2 Layer 3 (24 kHz, 48 kbps, mono, 144 bytes = 24 ms)
SILENT_FRAME_24K_48K_MONO = b"\xff\xf3\x64\xc4" + b"\x00" * 140

SPEAKER_LINE_RE = re.compile(r"^([A-Z][a-zA-Z0-9 .'-]{0,20}):\s*(.+)$")
INLINE_SPEAKER_RE = re.compile(r"(?:^|\s)([A-Z][a-zA-Z]{1,15}):\s+")

QUIZ_VOICE_MAP = {
    "0fdd37056bb94012": {  # Tiếng Anh 8
        "c4": {"file": "0fdd37056bb94012-c4.mp3", "speakers": {"Rosa": "en-US-JennyNeural", "Huy": "en-US-AndrewNeural"}, "pause_ms": 360},
        "c5": {"file": "0fdd37056bb94012-c5.mp3", "voice": "en-US-AndrewNeural", "rate": "+0%"},
    },
    "525b009c9ef94b6f": {  # Tiếng Anh 3
        "c1": {"file": "525b009c9ef94b6f-c1.mp3", "voice": "en-US-AnaNeural", "rate": "-8%"},
        "c2": {"file": "525b009c9ef94b6f-c2.mp3", "voice": "en-US-AnaNeural", "rate": "-8%"},
        "c6": {"file": "525b009c9ef94b6f-c6.mp3", "voice": "en-US-AnaNeural", "rate": "-8%", "split_dots": True, "pause_ms": 650},
        "c7": {"file": "525b009c9ef94b6f-c7.mp3", "voice": "en-US-AnaNeural", "rate": "-8%", "split_dots": True, "pause_ms": 650},
        "c11": {"file": "525b009c9ef94b6f-c11.mp3", "voice": "en-US-AnaNeural", "rate": "-8%", "split_dots": True, "pause_ms": 650},
    },
    "53f1cf593f934802": {  # Tiếng Anh 4
        "c3": {"file": "53f1cf593f934802-c3.mp3", "voice": "en-US-AnaNeural", "rate": "-6%", "pause_ms": 650},
        "c7": {"file": "53f1cf593f934802-c7.mp3", "voice": "en-US-AnaNeural", "rate": "-6%", "speakers": {"Linh": "en-US-AnaNeural"}},
    },
    "5bc5446bed0a4da5": {  # Tiếng Anh 12 (c4 & c5 dùng chung 1 file bản tin)
        "c4": {"file": "5bc5446bed0a4da5-c4.mp3", "voice": "en-US-BrianNeural", "rate": "-2%"},
        "c5": {"file": "5bc5446bed0a4da5-c4.mp3", "reuse": True},
    },
    "6c0225305c1d4f7c": {  # Tiếng Anh 5
        "c1": {"file": "6c0225305c1d4f7c-c1.mp3", "voice": "en-US-JennyNeural", "rate": "-5%"},
        "c3": {"file": "6c0225305c1d4f7c-c3.mp3", "voice": "en-US-JennyNeural", "rate": "-5%"},
        "c5": {"file": "6c0225305c1d4f7c-c5.mp3", "voice": "en-US-JennyNeural", "rate": "-5%"},
        "c14": {"file": "6c0225305c1d4f7c-c14.mp3", "voice": "en-US-JennyNeural", "rate": "-5%"},
    },
    "a6eba3ddafbf46e9": {  # Tiếng Anh 11
        "c4": {"file": "a6eba3ddafbf46e9-c4.mp3", "voice": "en-US-EmmaNeural", "rate": "-2%"},
        "c5": {"file": "a6eba3ddafbf46e9-c5.mp3", "speakers": {"Lily": "en-US-JennyNeural", "Duc": "en-US-AndrewNeural"}, "pause_ms": 360},
    },
    "b12ad58f7eec4166": {  # Tiếng Anh 10
        "c3": {"file": "b12ad58f7eec4166-c3.mp3", "speakers": {"Thao": "en-US-AriaNeural", "Quan": "en-US-GuyNeural"}, "pause_ms": 360},
        "c4": {"file": "b12ad58f7eec4166-c4.mp3", "speakers": {"Thu": "en-US-JennyNeural", "Phong": "en-US-AndrewNeural"}, "pause_ms": 360},
    },
    "eff4fc2e65f047f4": {  # Tiếng Anh 9 (c3 & c4 dùng chung 1 file)
        "c3": {"file": "eff4fc2e65f047f4-c3.mp3", "voice": "en-US-AriaNeural", "rate": "-2%"},
        "c4": {"file": "eff4fc2e65f047f4-c3.mp3", "reuse": True},
    },
}


def strip_mp3_tags(data: bytes) -> bytes:
    out = data
    # Strip ID3v2 header
    if out.startswith(b"ID3") and len(out) >= 10:
        size = (
            ((out[6] & 0x7F) << 21)
            | ((out[7] & 0x7F) << 14)
            | ((out[8] & 0x7F) << 7)
            | (out[9] & 0x7F)
        )
        out = out[10 + size :]
    # Strip ID3v1 footer
    if len(out) >= 128 and out[-128:-125] == b"TAG":
        out = out[:-128]
    return out


def make_silence_bytes(ms: int) -> bytes:
    frames = max(1, round(ms / 24))
    return SILENT_FRAME_24K_48K_MONO * frames


def build_segments(say, spec):
    """Trả về list các (voice, rate, text) đã bỏ nhãn tên người nói."""
    default_voice = spec.get("voice", "en-US-JennyNeural")
    rate = spec.get("rate", "+0%")
    speakers = spec.get("speakers") or {}

    if isinstance(say, list):
        segs = []
        for raw in say:
            line = str(raw or "").strip()
            if not line:
                continue
            m = SPEAKER_LINE_RE.match(line)
            if m and m.group(1) in speakers:
                segs.append((speakers[m.group(1)], rate, m.group(2).strip()))
            elif m and speakers:
                segs.append((default_voice, rate, m.group(2).strip()))
            else:
                segs.append((default_voice, rate, line))
        return segs

    text = str(say or "").strip()
    if spec.get("split_dots"):
        parts = [p.strip() for p in re.split(r"\.\s*", text) if p.strip()]
        return [(default_voice, rate, p + ".") for p in parts]

    if speakers:
        # Tách hội thoại nối liền dạng "Thao: ... Quan: ..."
        matches = list(INLINE_SPEAKER_RE.finditer(text))
        known = [m for m in matches if m.group(1) in speakers]
        if known:
            segs = []
            for i, m in enumerate(known):
                spk = m.group(1)
                start = m.end()
                end = known[i + 1].start() if i + 1 < len(known) else len(text)
                utter = text[start:end].strip()
                if utter:
                    segs.append((speakers[spk], rate, utter))
            if segs:
                return segs

    return [(default_voice, rate, text)]


async def synth_one(text: str, voice: str, rate: str, retries: int = 2) -> bytes:
    last_err = None
    for attempt in range(retries + 1):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            buf = bytearray()
            async for chunk in comm.stream():
                if chunk.get("type") == "audio":
                    buf.extend(chunk["data"])
            if not buf:
                raise RuntimeError("Không nhận được byte audio nào.")
            return strip_mp3_tags(bytes(buf))
        except Exception as e:
            last_err = e
            if attempt < retries:
                await asyncio.sleep(1.0 * (attempt + 1))
    raise last_err


async def synth_item(out_path: pathlib.Path, segs, pause_ms: int):
    parts = []
    silence = make_silence_bytes(pause_ms) if len(segs) > 1 and pause_ms > 0 else b""
    for idx, (voice, rate, text) in enumerate(segs):
        raw = await synth_one(text, voice, rate)
        parts.append(raw)
        if idx < len(segs) - 1 and silence:
            parts.append(silence)
    combined = b"".join(parts)
    tmp = out_path.with_suffix(".mp3.tmp")
    tmp.write_bytes(combined)
    os.replace(tmp, out_path)
    return len(combined)


def load_quiz_file(qid: str):
    p = QUIZ_DIR / f"{qid}.js"
    txt = p.read_text(encoding="utf-8")
    prefix = f'window.TN_QUIZ=window.TN_QUIZ||{{}};window.TN_QUIZ["{qid}"]='
    if not txt.startswith(prefix) or not txt.rstrip().endswith(";"):
        raise ValueError(f"Quiz {qid}.js sai định dạng chuẩn.")
    return p, prefix, json.loads(txt.rstrip()[len(prefix) : -1])


def save_quiz_file(p: pathlib.Path, prefix: str, obj: dict):
    payload = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    tmp = p.with_suffix(".js.tmp")
    tmp.write_text(prefix + payload + ";", encoding="utf-8")
    # Re-parse check
    check = tmp.read_text(encoding="utf-8").rstrip()
    json.loads(check[len(prefix) : -1])
    os.replace(tmp, p)


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    total_files = 0
    total_bytes = 0
    updated_items = 0

    for qid, items_map in QUIZ_VOICE_MAP.items():
        qp, prefix, qobj = load_quiz_file(qid)
        by_id = {it.get("id"): it for it in qobj.get("items", [])}
        changed = False
        for item_id, spec in items_map.items():
            it = by_id.get(item_id)
            if not it:
                raise KeyError(f"Không tìm thấy {item_id} trong {qid}.js")
            fname = spec["file"]
            out_path = AUDIO_DIR / fname
            if not spec.get("reuse"):
                segs = build_segments(it.get("say"), spec)
                pause_ms = int(spec.get("pause_ms", 0))
                nbytes = await synth_item(out_path, segs, pause_ms)
                total_files += 1
                total_bytes += nbytes
                voices_used = sorted({v for v, _, _ in segs})
                print(f"[OK] {fname} | {len(segs)} lượt | {voices_used} | {nbytes / 1024:.1f} KB")
            audio_rel = f"./assets/lessons/audio/{fname}"
            if it.get("audio") != audio_rel:
                it["audio"] = audio_rel
                changed = True
            updated_items += 1
        if changed:
            save_quiz_file(qp, prefix, qobj)

    print(f"\nHOÀN TẤT: {total_files} file MP3 ({total_bytes / (1024 * 1024):.2f} MB), gắn cho {updated_items} câu hỏi.")


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))

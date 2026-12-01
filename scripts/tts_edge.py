#!/usr/bin/env python3
# -*- coding: utf-8 -*-
""" ================================================================
   موتور گفتار فارسی — صداهای عصبی مایکروسافت اِنج (Edge Neural)
   صداها: fa-IR-DilaraNeural (بانو) و fa-IR-FaridNeural (آقا)
   ورودی:  --text "متن"  --voice fa-dilara  --speed 0.9  --out out.wav
   خروجی: فایل WAV با ۲۴ کیلوهرتز، مونو، با حذف سکوت اضافی
   متن بلند به قطعه‌های جمله‌ای تقسیم و با ffmpeg یکی می‌شود.
   ================================================================ """
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import asyncio

try:
    import edge_tts
except ImportError:
    print(json.dumps({"ok": False, "error":
        "موتور صدا نصب نیست؛ یک‌بار «npm run setup:tts» یا «bun run setup:tts» را اجرا کنید"}))
    sys.exit(3)

VOICES = {
    "fa-dilara": "fa-IR-DilaraNeural",  # بانو — طبیعی و گرم
    "fa-farid": "fa-IR-FaridNeural",    # آقا — طبیعی
}
DEFAULT_VOICE = "fa-IR-DilaraNeural"
MAX_CHUNK = 900


def split_chunks(text: str):
    """تقسیم متن به قطعه‌های جمله‌ای (مطابق منطق مسیر قدیمی)"""
    sentences = re.findall(r"[^.!?؟…\n]+[.!?؟…]*\s*", text) or [text]
    chunks, cur = [], ""
    for s in sentences:
        if len(cur) + len(s) <= MAX_CHUNK:
            cur += s
        else:
            if cur.strip():
                chunks.append(cur.strip())
            cur = s if len(s) <= MAX_CHUNK else ""
            if len(s) > MAX_CHUNK:
                # جمله‌ی خیلی بلند: برش سخت
                for i in range(0, len(s), MAX_CHUNK):
                    part = s[i:i + MAX_CHUNK]
                    if part.strip():
                        chunks.append(part.strip())
    if cur.strip():
        chunks.append(cur.strip())
    return [c for c in chunks if c.strip()] or [text.strip()]


def rate_of(speed: float) -> str:
    """سرعت ۰٫۵..۲ به درصد علامت‌دار edge-tts (مثلاً -۱۰٪ یا +۲۰٪)"""
    pct = int(round((speed - 1.0) * 100))
    pct = max(-50, min(100, pct))
    return f"{'+' if pct >= 0 else '-'}{abs(pct)}%"


async def synth_chunk(text: str, voice: str, rate: str, out_path: str) -> None:
    com = edge_tts.Communicate(text, voice, rate=rate)
    await com.save(out_path)


def ffmpeg_sanitize(concat_list: str, out_path: str) -> None:
    """ادغام قطعه‌ها + تبدیل به WAV مونو ۲۴kHz + حذف سکوت ابتدا/انتها + ۱۵۰ms دم"""
    af = (
        "silenceremove=start_periods=1:start_threshold=-45dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB,"
        "areverse,"
        "apad=pad_dur=0.15"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
         "-i", concat_list, "-af", af, "-ar", "24000", "-ac", "1",
         "-c:a", "pcm_s16le", out_path],
        check=True, capture_output=True, text=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--text", required=True)
    ap.add_argument("--voice", default="fa-dilara")
    ap.add_argument("--speed", type=float, default=0.9)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    voice = VOICES.get(args.voice, DEFAULT_VOICE)
    rate = rate_of(args.speed)
    chunks = split_chunks(args.text)
    out_path = os.path.abspath(args.out)

    try:
        with tempfile.TemporaryDirectory(dir="/tmp") as td:
            parts = []
            for i, chunk in enumerate(chunks):
                mp3 = os.path.join(td, f"part-{i:03d}.mp3")
                last_err = None
                for attempt in range(3):
                    try:
                        asyncio.run(synth_chunk(chunk, voice, rate, mp3))
                        if os.path.getsize(mp3) > 500:
                            last_err = None
                            break
                        last_err = "فایل خالی"
                    except Exception as e:  # noqa: BLE001
                        last_err = str(e)
                if last_err is not None:
                    print(json.dumps({"ok": False, "error": f"قطعه {i + 1}: {last_err}"}))
                    return 2
                parts.append(mp3)

            lst = os.path.join(td, "list.txt")
            with open(lst, "w", encoding="utf-8") as f:
                for p in parts:
                    f.write(f"file '{p}'\n")

            ffmpeg_sanitize(lst, out_path)
            if not os.path.exists(out_path) or os.path.getsize(out_path) < 1000:
                print(json.dumps({"ok": False, "error": "خروجی ffmpeg خالی است"}))
                return 4
            print(json.dumps({"ok": True, "chunks": len(chunks),
                              "voice": voice, "rate": rate,
                              "bytes": os.path.getsize(out_path)}))
            return 0
    except subprocess.CalledProcessError as e:
        print(json.dumps({"ok": False, "error": f"ffmpeg: {e.stderr[-300:]}"}))
        return 5
    except Exception as e:  # noqa: BLE001
        print(json.dumps({"ok": False, "error": str(e)}))
        return 6


if __name__ == "__main__":
    sys.exit(main())

"""Build the public walkthrough from native synthetic screenshots and a storyboard.

Requires Python 3.10+, Pillow and ffmpeg/ffprobe on PATH. No network is used.
On Windows, local System.Speech narration is enabled unless --silent is selected.
Intermediate frames/audio stay in ignored tmp/; only deliverables enter media/.
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / "showcase/media"
SOURCE = ROOT / "docs/qa/evidence/native-ui"
TEMP = ROOT / "tmp/showcase-walkthrough"
SIZE = (1280, 720)
COLORS = {
    "ink": "#16343A", "teal": "#0F7C88", "muted": "#52686D",
    "mint": "#E6F3F3", "canvas": "#F7FAFB", "border": "#DCE7E9",
}


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(args, check=True, capture_output=True, text=True, encoding="utf-8")


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        Path("C:/Windows/Fonts") / ("segoeuib.ttf" if bold else "segoeui.ttf"),
        Path("/usr/share/fonts/truetype/dejavu") / ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"),
        Path("/Library/Fonts") / ("Arial Bold.ttf" if bold else "Arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.is_file():
            return ImageFont.truetype(str(candidate), size)
    raise RuntimeError("Install/provide a local Segoe UI, DejaVu Sans, or Arial font before rendering.")


def wrapped(draw: ImageDraw.ImageDraw, text: str, x: int, y: int, width: int,
            size: int, color: str, bold: bool = False, spacing: int = 10) -> int:
    chosen = font(size, bold)
    lines: list[str] = []
    for paragraph in text.split("\n"):
        current = ""
        for word in paragraph.split():
            trial = f"{current} {word}".strip()
            if current and draw.textlength(trial, font=chosen) > width:
                lines.append(current)
                current = word
            else:
                current = trial
        lines.append(current)
    line_height = size + spacing
    for line in lines:
        draw.text((x, y), line, font=chosen, fill=color)
        y += line_height
    return y


def frame(board: dict, segment: dict, index: int) -> Path:
    canvas = Image.new("RGB", SIZE, COLORS["canvas"])
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((760, 0, 1280, 720), fill=COLORS["mint"])
    draw.ellipse((72, 44, 102, 74), outline=COLORS["teal"], width=5)
    draw.text((114, 42), "FocusLoop", font=font(25, True), fill=COLORS["ink"])
    draw.rounded_rectangle((565, 44, 713, 76), radius=16, fill=COLORS["mint"])
    draw.text((582, 48), "In development", font=font(17), fill=COLORS["teal"])
    wrapped(draw, segment["eyebrow"], 72, 152, 630, 16, COLORS["teal"], True)
    bottom = wrapped(draw, segment["title"], 68, 198, 650, 51, COLORS["ink"], True, 9)
    wrapped(draw, segment["description"], 72, bottom + 26, 585, 23, COLORS["muted"], spacing=10)
    wrapped(draw, board["provenance"], 72, 567, 624, 17, COLORS["teal"], True, 5)
    draw.text((72, 616), f"{board['nativeVersion']}  /  Updated {board['updated']}",
              font=font(16), fill=COLORS["muted"])
    draw.line((72, 662, 713, 662), fill=COLORS["border"], width=2)
    for n in range(len(board["segments"])):
        draw.rounded_rectangle((72+n*80, 685, 138+n*80, 689), radius=2,
                               fill=COLORS["teal"] if n == index else COLORS["border"])
    screenshot = Image.open(SOURCE / segment["screenshot"]).convert("RGB")
    if screenshot.width < 400 or screenshot.height < 1000:
        raise ValueError(f"Screenshot is suspiciously small: {segment['screenshot']}")
    # Contain the entire screenshot. Never crop the yellow synthetic-data banner.
    screenshot = ImageOps.contain(screenshot, (410, 550), Image.Resampling.LANCZOS)
    sx = 1020 - screenshot.width // 2
    sy = 78 + (550 - screenshot.height) // 2
    draw.rounded_rectangle((sx-9, sy-9, sx+screenshot.width+9, sy+screenshot.height+9),
                           radius=18, fill="white", outline=COLORS["border"], width=2)
    canvas.paste(screenshot, (sx, sy))
    wrapped(draw, segment["caption"], 790, 651, 458, 14, COLORS["muted"], spacing=4)
    output = TEMP / f"{index:02d}-{segment['id']}.png"
    canvas.save(output)
    return output


def narrate(segment: dict, voice: str) -> Path:
    text_path = TEMP / f"{segment['id']}.txt"
    wav_path = TEMP / f"{segment['id']}.wav"
    text_path.write_text(segment["narration"], encoding="utf-8-sig")
    # Values are separate process arguments, never interpolated into shell code.
    script = TEMP / "narrate.ps1"
    script.write_text(
        "param([string]$InputText,[string]$OutputAudio,[string]$VoiceName)\n"
        "$ErrorActionPreference = 'Stop'\n"
        "Add-Type -AssemblyName System.Speech\n"
        "$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer\n"
        "try {\n"
        "  $speaker.SelectVoice($VoiceName)\n"
        "  $speaker.Rate = 2\n"
        "  $speaker.SetOutputToWaveFile($OutputAudio)\n"
        "  $speaker.Speak([IO.File]::ReadAllText($InputText))\n"
        "} finally { $speaker.Dispose() }\n", encoding="utf-8")
    run("powershell.exe", "-NoProfile", "-NonInteractive", "-File", str(script),
        "-InputText", str(text_path), "-OutputAudio", str(wav_path), "-VoiceName", voice)
    return wav_path


def duration(path: Path) -> float:
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "default=noprint_wrappers=1:nokey=1", str(path)).stdout.strip())


def timestamp(seconds: float) -> str:
    milliseconds = round(seconds * 1000)
    hours, milliseconds = divmod(milliseconds, 3_600_000)
    minutes, milliseconds = divmod(milliseconds, 60_000)
    secs, milliseconds = divmod(milliseconds, 1000)
    return f"{hours:02}:{minutes:02}:{secs:02}.{milliseconds:03}"


def captions(board: dict, timings: list[dict]) -> None:
    vtt = ["WEBVTT", "", "NOTE Local synthetic speech narration; native test captures.", ""]
    transcript = [f"# {board['title']}", "", board["provenance"], "", board["disclosure"], "",
                  f"Native milestone: `{board['nativeVersion']}`", "",
                  f"Source commit: `{board['sourceCommit']}`", "", f"Showcase updated: {board['updated']}", "",
                  "Narration: local Windows synthetic voice when generated without --silent. "
                  "No music, external voice service, private device records, or paid assets are used.", ""]
    for item, timing in zip(board["segments"], timings):
        sentences = item["narration"].split(". ")
        cue_parts = [part if part.endswith(".") else part+"." for part in sentences]
        total_chars = sum(len(part) for part in cue_parts)
        cursor = timing["start"]
        for part in cue_parts:
            length = timing["duration"] * len(part) / total_chars
            vtt.extend([f"{timestamp(cursor)} --> {timestamp(cursor+length)}",
                        "\n".join(textwrap.wrap(part, 70)), ""])
            cursor += length
        transcript.extend([f"## {timestamp(timing['start'])[:8]} — {item['title'].replace(chr(10), ' ')}",
                           "", item["narration"], "",
                           f"Source: `{item['screenshot']}`. {item['caption']}.", "",
                           f"Requirements: {', '.join(item['requirements'])}.", ""])
    (MEDIA / "walkthrough.vtt").write_text("\n".join(vtt), encoding="utf-8")
    (MEDIA / "transcript.md").write_text("\n".join(transcript), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--silent", action="store_true", help="Build without local synthetic narration")
    parser.add_argument("--frames-only", action="store_true", help="Render slide PNGs and poster only")
    args = parser.parse_args()
    board = json.loads((MEDIA / "storyboard.json").read_text(encoding="utf-8"))
    if not args.frames_only and (not shutil.which("ffmpeg") or not shutil.which("ffprobe")):
        parser.error("ffmpeg and ffprobe are required on PATH")
    TEMP.mkdir(parents=True, exist_ok=True)
    frames = [frame(board, segment, i) for i, segment in enumerate(board["segments"])]
    Image.open(frames[0]).save(MEDIA / "walkthrough-poster.jpg", quality=91, optimize=True)
    if args.frames_only:
        print(f"Rendered {len(frames)} native-capture slides to {TEMP}")
        return
    use_voice = not args.silent
    if use_voice and sys.platform != "win32":
        parser.error("Local System.Speech requires Windows; use --silent on this platform")
    timings, clips = [], []
    cursor = 0.0
    for i, (segment, still) in enumerate(zip(board["segments"], frames)):
        audio = narrate(segment, board["voice"]) if use_voice else None
        clip_duration = max(float(segment["duration"]), math.ceil(duration(audio) + 0.65) if audio else 0)
        timings.append({"id": segment["id"], "start": cursor, "duration": clip_duration,
                        "screenshot": segment["screenshot"]})
        cursor += clip_duration
        clip = TEMP / f"{i:02d}.mp4"
        command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-loop", "1",
                   "-framerate", "24", "-i", str(still)]
        if audio:
            command.extend(["-i", str(audio), "-af", "apad", "-c:a", "aac", "-b:a", "128k",
                            "-ar", "48000", "-ac", "2"])
        command.extend(["-t", str(clip_duration), "-c:v", "libx264", "-preset", "veryfast",
                        "-tune", "stillimage", "-crf", "21", "-pix_fmt", "yuv420p",
                        "-movflags", "+faststart", str(clip)])
        run(*command)
        clips.append(clip)
        print(f"Built {segment['id']}: {clip_duration:.1f}s", flush=True)
    if not 60 <= cursor <= 90:
        raise RuntimeError(f"Walkthrough is {cursor}s; edit narration/durations to remain within 60–90s")
    listing = TEMP / "clips.txt"
    listing.write_text("\n".join(f"file '{clip.name}'" for clip in clips), encoding="utf-8")
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "1",
        "-i", str(listing), "-c", "copy", "-movflags", "+faststart", str(MEDIA / "walkthrough.mp4"))
    captions(board, timings)
    probe = json.loads(run("ffprobe", "-v", "error", "-show_entries",
                          "format=duration,size:stream=codec_name,width,height,pix_fmt", "-of", "json",
                          str(MEDIA / "walkthrough.mp4")).stdout)
    report = {"updated": board["updated"], "sourceCommit": board["sourceCommit"],
              "nativeVersion": board["nativeVersion"], "narration": board["voice"] if use_voice else "none",
              "narrationType": "local synthetic speech" if use_voice else "silent",
              "provenance": board["provenance"], "segments": timings, "probe": probe}
    (MEDIA / "build-info.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    print(json.dumps({"duration": cursor, "media": str(MEDIA), "probe": probe}, indent=2))


if __name__ == "__main__":
    main()

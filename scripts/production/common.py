"""Shared helpers for the GLITCHLAB production scripts (stdlib only, no network side effects).

Layout used by every production <slug>:
  scripts/<slug>/clips.json        sources + clips (single source of truth for footage and credits)
  scripts/<slug>/pipeline.json     stage status (scripts/production/pipeline.py)
  scripts/<slug>/clips.qc.json     automatic checks of the extracted clips (extract.py)
  src/productions/<slug>/timeline.json   the edit (frame-exact)
  src/productions/<slug>/clips.gen.ts    generated clip table for the edit (extract.py)
  public/<slug>/footage/<ID>.mp4   extracted clips (gitignored)
  exports/<slug>/                  credits, sources, QA reports
Shared, cross-production:
  assets/library/index.json        committed: every acquired source, its probe results and scene list
  library/media/                   gitignored: the downloaded source files (GLITCHLAB_LIBRARY overrides)
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LIB_INDEX = ROOT / 'assets/library/index.json'
LIB_MEDIA = Path(os.environ.get('GLITCHLAB_LIBRARY', ROOT / 'library/media'))
STAGES = ['sources', 'gameplay', 'script', 'narration', 'clips', 'edit', 'qa', 'render']


def die(msg: str, code: int = 1):
    print(msg, file=sys.stderr)
    sys.exit(code)


def load(p: Path, default=None):
    p = Path(p)
    if not p.exists():
        if default is None:
            die(f'missing {p.relative_to(ROOT) if p.is_relative_to(ROOT) else p}')
        return default
    return json.loads(p.read_text())


def save(p: Path, data) -> None:
    """Write JSON only when the content changes (keeps git diffs and mtimes quiet)."""
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    txt = json.dumps(data, indent=1, ensure_ascii=False) + '\n'
    if not p.exists() or p.read_text() != txt:
        p.write_text(txt)


def paths(slug: str) -> dict:
    return {
        'clips': ROOT / f'scripts/{slug}/clips.json',
        'pipeline': ROOT / f'scripts/{slug}/pipeline.json',
        'qc': ROOT / f'scripts/{slug}/clips.qc.json',
        'prod': ROOT / f'src/productions/{slug}',
        'timeline': ROOT / f'src/productions/{slug}/timeline.json',
        'gen': ROOT / f'src/productions/{slug}/clips.gen.ts',
        'footage': ROOT / f'public/{slug}/footage',
        'exports': ROOT / f'exports/{slug}',
        'out': ROOT / f'out/{slug}',
    }


def sig(*parts) -> str:
    return hashlib.sha1(json.dumps(parts, sort_keys=True, default=str).encode()).hexdigest()[:10]


def ff(args: list[str], check=True) -> subprocess.CompletedProcess:
    """ffmpeg, never reading stdin (background ffmpeg otherwise blocks on the terminal)."""
    return subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', *args], capture_output=True, text=True, check=check)


def probe(path: Path) -> dict:
    o = subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', str(path)],
                       capture_output=True, text=True, check=True)
    j = json.loads(o.stdout)
    v = next((s for s in j['streams'] if s['codec_type'] == 'video'), None)
    a = next((s for s in j['streams'] if s['codec_type'] == 'audio'), None)
    fps = None
    if v and v.get('avg_frame_rate', '0/0') != '0/0':
        n, d = v['avg_frame_rate'].split('/')
        fps = round(int(n) / int(d), 3)
    return {
        'dur': round(float(j['format'].get('duration', 0)), 3),
        'w': v and v['width'], 'h': v and v['height'], 'fps': fps,
        'vcodec': v and v['codec_name'], 'field_order': v and v.get('field_order'),
        'acodec': a and a['codec_name'], 'ar': a and int(a['sample_rate']),
        'size': Path(path).stat().st_size,
    }


def detect(path: Path, start: float | None = None, dur: float | None = None) -> dict:
    """One decoding pass: black intervals, frozen intervals, silent intervals, loudness (LUFS)."""
    pre = (['-ss', str(start)] if start else []) + (['-t', str(dur)] if dur else [])
    r = ff([*pre, '-i', str(path), '-vf', 'blackdetect=d=0.08:pix_th=0.06,freezedetect=n=0.003:d=2',
            '-af', 'silencedetect=n=-50dB:d=2,ebur128', '-f', 'null', '-'], check=False).stderr
    off = start or 0
    black = [[round(float(a) + off, 3), round(float(b) + off, 3)] for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r)]
    fs = re.findall(r'freeze_start: ([\d.]+)', r)
    fe = re.findall(r'freeze_end: ([\d.]+)', r)
    freeze = [[round(float(a) + off, 3), round(float(b) + off, 3) if i < len(fe) else None] for i, (a, b) in enumerate(zip(fs, fe + [None] * len(fs)))] if fs else []
    ss = re.findall(r'silence_start: ([\d.]+)', r)
    se = re.findall(r'silence_end: ([\d.]+)', r)
    silence = [[round(float(a) + off, 3), round(float(se[i]) + off, 3) if i < len(se) else None] for i, a in enumerate(ss)]
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r)
    return {'black': black, 'freeze': freeze, 'silence': silence, 'lufs': float(m[-1]) if m else None}


def fkey(path: Path) -> str:
    """Stable identity of a media file across sessions and re-downloads: name + byte size."""
    p = Path(path)
    return f'{p.name}|{p.stat().st_size}'


def hms(s: float) -> str:
    s = int(round(s))
    return f'{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}'


def source_path(slug: str, key: str, src: dict) -> Path:
    """Where a clips.json source lives: explicit path, the shared library, or public/<slug>/sources."""
    for cand in ([Path(src['path'])] if src.get('path') else []) + [LIB_MEDIA / src['file'], ROOT / f'public/{slug}/sources' / src['file']]:
        cand = cand if cand.is_absolute() else ROOT / cand
        if cand.exists():
            return cand
    die(f"source {key}: {src['file']} not found in {LIB_MEDIA} (run: python3 -I scripts/production/acquire.py fetch {slug} {key})")

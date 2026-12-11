from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import zipfile
from pathlib import Path

import av
from PIL import Image, ImageDraw, ImageFont, ImageOps


PHOTO_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}
VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".webm", ".avi"}


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def average_hash(image: Image.Image) -> int:
    gray = ImageOps.fit(image.convert("L"), (8, 8), method=Image.Resampling.LANCZOS)
    pixels = list(gray.getdata())
    avg = sum(pixels) / len(pixels)
    return sum((1 << i) for i, value in enumerate(pixels) if value >= avg)


def write_sheet(cards: list[tuple[str, Image.Image]], output: Path, start: int, size: int = 30) -> None:
    subset = cards[start : start + size]
    if not subset:
        return
    cell_w, cell_h, cols = 220, 270, 5
    rows = math.ceil(len(subset) / cols)
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), "#f7f1ed")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    for i, (label, image) in enumerate(subset):
        x, y = (i % cols) * cell_w, (i // cols) * cell_h
        thumb = ImageOps.contain(image.convert("RGB"), (cell_w - 12, cell_h - 48))
        sheet.paste(thumb, (x + (cell_w - thumb.width) // 2, y + 5))
        draw.text((x + 6, y + cell_h - 39), label[:34], fill="#321f1a", font=font)
        draw.text((x + 6, y + cell_h - 23), f"#{start + i + 1}", fill="#8c5a50", font=font)
    sheet.save(output, quality=88)


def inspect_photos(zip_path: Path, output: Path) -> tuple[list[dict], int, int]:
    rows: list[dict] = []
    exact: dict[str, list[str]] = {}
    perceptual: list[tuple[str, int]] = []
    cards: list[tuple[str, Image.Image]] = []
    bad = 0
    with zipfile.ZipFile(zip_path) as archive:
        members = [m for m in archive.infolist() if not m.is_dir() and Path(m.filename).suffix.lower() in PHOTO_EXTS]
        for index, member in enumerate(sorted(members, key=lambda m: m.filename.lower()), start=1):
            raw = archive.read(member)
            file_hash = sha(raw)
            exact.setdefault(file_hash, []).append(member.filename)
            try:
                image = Image.open(__import__("io").BytesIO(raw))
                image.load()
                image = ImageOps.exif_transpose(image)
                width, height = image.size
                phash = average_hash(image)
                perceptual.append((member.filename, phash))
                rows.append({"original_filename": member.filename, "asset_type": "photo", "width": width, "height": height, "duration_seconds": "", "file_size_bytes": member.file_size, "sha256": file_hash, "exact_duplicate_of": "", "near_duplicate_candidates": "", "classification": "needs_visual_review", "featured": False, "optimized_asset_path": "", "poster_path": "", "quality_status": "low_resolution" if min(width, height) < 600 else "usable"})
                cards.append((member.filename, image.copy()))
            except Exception as exc:
                bad += 1
                rows.append({"original_filename": member.filename, "asset_type": "photo", "width": "", "height": "", "duration_seconds": "", "file_size_bytes": member.file_size, "sha256": file_hash, "exact_duplicate_of": "", "near_duplicate_candidates": "", "classification": "invalid", "featured": False, "optimized_asset_path": "", "poster_path": "", "quality_status": f"invalid: {type(exc).__name__}"})
    dupes = [group for group in exact.values() if len(group) > 1]
    for row in rows:
        group = exact[row["sha256"]]
        if len(group) > 1:
            row["exact_duplicate_of"] = " | ".join(group[:-1])
    # Report candidate lookalikes for review rather than removing anything automatically.
    for i, (name, bits) in enumerate(perceptual):
        candidates = [other for other, other_bits in perceptual[i + 1 :] if (bits ^ other_bits).bit_count() <= 4]
        for row in rows:
            if row["original_filename"] == name:
                row["near_duplicate_candidates"] = " | ".join(candidates)
                break
    sheets = output / "photo-contact-sheets"
    sheets.mkdir(parents=True, exist_ok=True)
    for start in range(0, len(cards), 30):
        write_sheet(cards, sheets / f"photos-{start + 1:03d}-{min(start + 30, len(cards)):03d}.jpg", start)
    return rows, len(members), bad


def inspect_videos(folder: Path, output: Path) -> tuple[list[dict], int, int]:
    rows: list[dict] = []
    exact: dict[str, list[str]] = {}
    cards: list[tuple[str, Image.Image]] = []
    files = sorted((p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() in VIDEO_EXTS), key=lambda p: p.name.lower())
    bad = 0
    for index, path in enumerate(files, start=1):
        raw_hash = hashlib.sha256(path.read_bytes()).hexdigest()
        exact.setdefault(raw_hash, []).append(path.name)
        try:
            container = av.open(str(path))
            stream = next(s for s in container.streams if s.type == "video")
            width, height = stream.codec_context.width, stream.codec_context.height
            duration = float(stream.duration * stream.time_base) if stream.duration and stream.time_base else (float(container.duration) / av.time_base if container.duration else 0.0)
            poster = Image.new("RGB", (320, 480), "#eee2dc")
            target = max(0.0, duration * 0.32)
            try:
                container.seek(int(target / float(stream.time_base)), stream=stream, backward=True)
                frame = next(container.decode(stream), None)
                if frame:
                    poster = frame.to_image().convert("RGB")
            except Exception:
                pass
            container.close()
            rows.append({"original_filename": path.name, "source_path": str(path), "asset_type": "video", "width": width, "height": height, "duration_seconds": round(duration, 3), "file_size_bytes": path.stat().st_size, "sha256": raw_hash, "exact_duplicate_of": "", "classification": "needs_visual_review", "featured": False, "optimized_asset_path": "", "poster_path": "", "quality_status": "low_resolution" if min(width, height) < 480 else "usable"})
            cards.append((path.name, poster))
        except Exception as exc:
            bad += 1
            rows.append({"original_filename": path.name, "source_path": str(path), "asset_type": "video", "width": "", "height": "", "duration_seconds": "", "file_size_bytes": path.stat().st_size, "sha256": raw_hash, "exact_duplicate_of": "", "classification": "invalid", "featured": False, "optimized_asset_path": "", "poster_path": "", "quality_status": f"invalid: {type(exc).__name__}"})
    for row in rows:
        group = exact[row["sha256"]]
        if len(group) > 1:
            row["exact_duplicate_of"] = " | ".join(group[:-1])
    sheets = output / "video-contact-sheets"
    sheets.mkdir(parents=True, exist_ok=True)
    write_sheet(cards, sheets / "videos-001-030.jpg", 0, 30)
    return rows, len(files), bad


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--photos-zip", type=Path, required=True)
    parser.add_argument("--videos", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    photos, photo_count, bad_photos = inspect_photos(args.photos_zip, args.output)
    videos, video_count, bad_videos = inspect_videos(args.videos, args.output)
    rows = photos + videos
    fields = list(dict.fromkeys(key for row in rows for key in row))
    with (args.output / "media-inventory.csv").open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    summary = {"photo_count": photo_count, "video_count": video_count, "invalid_photos": bad_photos, "invalid_videos": bad_videos, "exact_duplicate_groups": len([r for r in rows if r.get("exact_duplicate_of")]), "photo_bytes": sum(r["file_size_bytes"] for r in photos), "video_bytes": sum(r["file_size_bytes"] for r in videos), "review_contact_sheets": True}
    (args.output / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()

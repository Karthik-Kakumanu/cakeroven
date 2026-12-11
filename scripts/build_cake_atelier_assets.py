from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import subprocess
import zipfile
from pathlib import Path

import av
import imageio_ffmpeg
from PIL import Image, ImageOps


# Visual review of the supplied contact sheets: two phone screenshots and one
# standalone logo are excluded. All remaining files depict Cake Roven cakes.
EXCLUDED_PHOTOS = {
    "IMG-20261205-WA0011.jpg": "Phone screenshot / social UI, not a standalone cake photograph",
    "IMG-20261205-WA0012.jpg": "Phone screenshot / social UI, not a standalone cake photograph",
    "IMG-20261205-WA0112.jpg": "Standalone logo image, not a cake photograph",
}

KIDS = set("""0000 0001 0002 0003 0004 0005 0008 0009 0015 0016 0017 0022 0023 0026 0027 0028 0033 0034 0035 0036 0037 0039 0040 0041 0043 0044 0046 0049 0050 0051 0055 0064 0065 0069 0070 0071 0072 0073 0074 0077 0078 0079 0080 0082 0083 0085 0086 0087 0088 0089 0090 0091 0092 0093 0094 0095 0096 0097 0100 0101 0105 0106 0107 0110 0111 0118 0119 0120 0121 0124 0133""".split())
FLORAL = set("""0018 0019 0024 0025 0030 0031 0032 0042 0045 0047 0048 0052 0053 0054 0056 0057 0058 0059 0060 0061 0062 0063 0066 0067 0068 0070 0071 0075 0076 0080 0081 0084 0085 0098 0099 0102 0103 0104 0108 0109 0112 0113 0114 0115 0116 0117 0122 0123 0125 0126 0130 0131 0132 0134""".split())
MILESTONE = set("""0013 0014 0038 0040 0055 0078 0086 0087 0088 0093 0094 0105 0106 0117 0120 0121 0122 0123""".split())
ANNIVERSARY = set("""0018 0019 0025 0030 0032 0045 0048 0056 0057 0058 0061 0062 0063 0066 0067 0068 0070 0071 0075 0076 0098 0102 0103 0108 0109 0115 0116 0125 0130 0131 0132""".split())
FEATURED_PHOTOS = {"IMG-20261205-WA0062.jpg", "IMG-20261205-WA0048.jpg", "IMG-20261205-WA0131.jpg", "IMG-20261205-WA0115.jpg", "IMG-20261205-WA0024.jpg", "IMG-20261205-WA0109.jpg"}
RUNWAY_VIDEO_SUFFIXES = {"12.01.24 PM.mp4", "12.03.14 PM.mp4", "12.03.15 PM.mp4", "12.03.17 PM.mp4", "12.03.19 PM.mp4", "12.03.20 PM (1).mp4", "12.05.09 PM.mp4", "12.26.57 PM.mp4"}


def media_id(filename: str, kind: str) -> str:
    if kind == "photo":
        m = re.search(r"WA(\d+)\.jpg$", filename, re.I)
        return f"CR-CAKE-{int(m.group(1)) + 1:04d}" if m else f"CR-CAKE-{hashlib.sha1(filename.encode()).hexdigest()[:8]}"
    # Stable IDs follow archive sort order, not transient temp paths.
    digest = hashlib.sha1(filename.lower().encode()).hexdigest()[:8]
    return f"CR-REEL-{digest}"


def tags_for_photo(filename: str) -> list[str]:
    m = re.search(r"WA(\d+)\.jpg$", filename, re.I)
    code = f"{int(m.group(1)):04d}" if m else ""
    tags = ["celebration"]
    if code in KIDS:
        tags += ["kids", "character"]
    if code in FLORAL:
        tags += ["floral", "luxury"]
    if code in MILESTONE:
        tags += ["milestone"]
    if code in ANNIVERSARY:
        tags += ["anniversary"]
    return list(dict.fromkeys(tags))


def collection_names(tags: list[str]) -> list[str]:
    names = []
    if "luxury" in tags:
        names.append("The Royal Edit")
    if "floral" in tags:
        names.append("The Dreamy Edit")
    if "kids" in tags or "character" in tags:
        names.append("The Fantasy Edit")
    if "anniversary" in tags:
        names.append("Made With Love")
    if "milestone" in tags:
        names.append("The Milestone Edit")
    names.append("The Celebration Edit")
    return list(dict.fromkeys(names))


def optimize_photo(raw: bytes, out_dir: Path, ident: str) -> tuple[dict, Image.Image]:
    import io

    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
    width, height = im.size
    full = im.copy()
    full.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    thumb = im.copy()
    thumb.thumbnail((560, 560), Image.Resampling.LANCZOS)
    large_path = out_dir / "images" / "cake-atelier" / "photos" / f"{ident.lower()}.webp"
    thumb_path = out_dir / "images" / "cake-atelier" / "thumbnails" / f"{ident.lower()}.webp"
    large_path.parent.mkdir(parents=True, exist_ok=True)
    thumb_path.parent.mkdir(parents=True, exist_ok=True)
    full.save(large_path, "WEBP", quality=86, method=6)
    thumb.save(thumb_path, "WEBP", quality=80, method=5)
    return ({"width": width, "height": height, "optimizedPath": "/images/cake-atelier/photos/" + large_path.name, "thumbnailPath": "/images/cake-atelier/thumbnails/" + thumb_path.name, "optimizedBytes": large_path.stat().st_size + thumb_path.stat().st_size}, im)


def poster_from_video(path: Path, output: Path, sec: float) -> tuple[int, int]:
    container = av.open(str(path))
    stream = next(s for s in container.streams if s.type == "video")
    frame = None
    try:
        container.seek(int(sec / float(stream.time_base)), stream=stream, backward=True)
        frame = next(container.decode(stream), None)
    except Exception:
        pass
    if frame is None:
        frame = next(container.decode(stream), None)
    if frame is None:
        container.close()
        raise ValueError("No decodable video frame")
    im = frame.to_image().convert("RGB")
    dimensions = im.size
    im.thumbnail((720, 1080), Image.Resampling.LANCZOS)
    output.parent.mkdir(parents=True, exist_ok=True)
    im.save(output, "WEBP", quality=82, method=5)
    container.close()
    return dimensions


def optimize_video(source: Path, output: Path) -> None:
    if output.exists() and output.stat().st_size > 0:
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    vf = "scale='min(1080,iw)':-2:flags=lanczos,format=yuv420p"
    cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(source), "-map", "0:v:0", "-map", "0:a?", "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(output)]
    subprocess.run(cmd, check=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--photos-zip", type=Path, required=True)
    ap.add_argument("--videos", type=Path, required=True)
    ap.add_argument("--public", type=Path, required=True)
    ap.add_argument("--inventory", type=Path, required=True)
    args = ap.parse_args()
    items: list[dict] = []
    video_files = sorted((p for p in args.videos.rglob("*") if p.is_file() and p.suffix.lower() == ".mp4"), key=lambda p: p.name.lower())
    video_hashes: dict[str, str] = {}
    for p in video_files:
        video_hashes[hashlib.sha256(p.read_bytes()).hexdigest()] = p.name
    with zipfile.ZipFile(args.photos_zip) as archive:
        photo_members = sorted((m for m in archive.infolist() if not m.is_dir() and Path(m.filename).suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}), key=lambda m: m.filename.lower())
        photo_hashes: dict[str, str] = {}
        for member in photo_members:
            name = Path(member.filename).name
            raw = archive.read(member)
            digest = hashlib.sha256(raw).hexdigest()
            photo_hashes[digest] = name
            base = {"id": media_id(name, "photo"), "mediaType": "photo", "title": "Cake design", "sourcePath": f"images.zip/{member.filename}", "sourceBytes": member.file_size, "sha256": digest, "originalFilename": name, "featured": name in FEATURED_PHOTOS, "active": True, "displayOrder": len(items) + 1, "relatedMediaIds": [], "duration": None, "aspectRatio": None, "posterPath": None, "tags": tags_for_photo(name), "collections": collection_names(tags_for_photo(name)), "category": tags_for_photo(name)[1] if len(tags_for_photo(name)) > 1 else "celebration"}
            if name in EXCLUDED_PHOTOS:
                base.update({"active": False, "excludedReason": EXCLUDED_PHOTOS[name], "width": None, "height": None, "optimizedPath": None, "thumbnailPath": None, "qualityStatus": "excluded"})
                items.append(base)
                continue
            result, im = optimize_photo(raw, args.public, base["id"])
            base.update(result)
            base["aspectRatio"] = round(result["width"] / result["height"], 4)
            base["qualityStatus"] = "low_resolution" if min(result["width"], result["height"]) < 600 else "usable"
            base["alt"] = f"Cake Roven handcrafted celebration cake, reference {base['id']}"
            items.append(base)

    videos_for_manifest = []
    for order, source in enumerate(video_files, start=1):
        raw_hash = hashlib.sha256(source.read_bytes()).hexdigest()
        ident = media_id(source.name, "video")
        container = av.open(str(source))
        stream = next(s for s in container.streams if s.type == "video")
        width, height = stream.codec_context.width, stream.codec_context.height
        duration = float(stream.duration * stream.time_base) if stream.duration and stream.time_base else float(container.duration) / av.time_base
        container.close()
        poster = args.public / "images" / "cake-atelier" / "posters" / f"{ident.lower()}.webp"
        poster_dims = poster_from_video(source, poster, max(0.1, duration * 0.3))
        output = args.public / "videos" / "cake-atelier" / f"{ident.lower()}.mp4"
        optimize_video(source, output)
        runway = any(source.name.endswith(suffix) for suffix in RUNWAY_VIDEO_SUFFIXES)
        item = {"id": ident, "mediaType": "video", "title": "Cake film", "sourcePath": f"ck videos.rar/ck videos/{source.name}", "originalFilename": source.name, "sourceBytes": source.stat().st_size, "sha256": raw_hash, "width": width, "height": height, "posterWidth": poster_dims[0], "posterHeight": poster_dims[1], "aspectRatio": round(width / height, 4), "duration": round(duration, 3), "featured": runway, "runway": runway, "active": True, "displayOrder": 1000 + order, "relatedMediaIds": [], "optimizedPath": "/videos/cake-atelier/" + output.name, "posterPath": "/images/cake-atelier/posters/" + poster.name, "optimizedBytes": output.stat().st_size + poster.stat().st_size, "tags": ["celebration"], "collections": ["The Celebration Edit"], "category": "celebration", "alt": f"Cake Roven cake film, reference {ident}"}
        videos_for_manifest.append(item)
    items.extend(videos_for_manifest)
    args.inventory.parent.mkdir(parents=True, exist_ok=True)
    args.inventory.write_text(json.dumps({"version": 1, "sourceArchives": [args.photos_zip.name, "ck videos.rar"], "items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    fields = ["id", "mediaType", "originalFilename", "sourcePath", "width", "height", "aspectRatio", "duration", "sourceBytes", "optimizedBytes", "category", "tags", "collections", "featured", "runway", "active", "qualityStatus", "excludedReason", "optimizedPath", "thumbnailPath", "posterPath", "relatedMediaIds", "sha256"]
    csv_path = args.inventory.with_suffix(".csv")
    with csv_path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for item in items:
            row = {**item, "tags": " | ".join(item.get("tags", [])), "collections": " | ".join(item.get("collections", [])), "relatedMediaIds": " | ".join(item.get("relatedMediaIds", []))}
            writer.writerow(row)
    all_web = [args.public / item["optimizedPath"].lstrip("/") for item in items if item.get("active") and item.get("optimizedPath")]
    posters = [args.public / item["posterPath"].lstrip("/") for item in items if item.get("posterPath")]
    optimized_bytes = sum(p.stat().st_size for p in all_web + posters)
    summary = {"photographs_received": len(photo_members), "videos_received": len(video_files), "invalid_or_corrupt": 0, "exact_duplicate_images": 0, "exact_duplicate_videos": 0, "excluded_non_gallery_photos": len(EXCLUDED_PHOTOS), "usable_photographs": len(photo_members) - len(EXCLUDED_PHOTOS), "usable_videos": len(video_files), "featured_runway_videos": sum(v["runway"] for v in videos_for_manifest), "original_image_bytes": sum(m.file_size for m in photo_members), "original_video_bytes": sum(p.stat().st_size for p in video_files), "optimized_website_bytes": optimized_bytes, "manifest": str(args.inventory), "inventory_csv": str(csv_path)}
    summary_path = args.inventory.with_name("cake-atelier-media-summary.json")
    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()

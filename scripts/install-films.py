"""Copy downloaded mockup films into public/ under their product slug.

usage: python scripts/install-films.py <blobs.json> <folder with <id>.mp4 / <id>.jpg>
blobs.json maps slug -> [video id, poster id].
Writes films/<slug>.mp4 (not in git, see DEPLOY.md) and public/images/video/<slug>.jpg; skips slugs already installed and reports missing ones.
"""
import json
import shutil
import sys
from pathlib import Path

blobs = json.load(open(sys.argv[1], encoding="utf-8"))
src = Path(sys.argv[2])
base = Path(__file__).resolve().parent.parent
root = base / "public"
films = base / "films"
films.mkdir(exist_ok=True)
(root / "images" / "video").mkdir(parents=True, exist_ok=True)

done, missing = 0, []
for slug, (vid, poster) in blobs.items():
    if slug in ("brand", "film-services"):  # already on the site under other names
        continue
    v, p = src / f"{vid}.mp4", src / f"{poster}.jpg"
    if not v.exists() or not p.exists():
        missing.append(slug)
        continue
    shutil.copyfile(v, films / f"{slug}.mp4")
    shutil.copyfile(p, root / "images" / "video" / f"{slug}.jpg")
    done += 1
print(f"installed {done}, missing {len(missing)}: {missing}")

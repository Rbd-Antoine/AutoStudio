"""Site pictures on the editor's premium backgrounds (2026-11-24).

Every picture is a real AutoStudio render of a sample "before" photo (generated examples) from
public/compare (framed on the photo, for before/after splits) or public/renders (whole renders):
  public/features/generation.webp, public/styles/<decor>.jpg (the user guide's background cards),
  public/guides/images/<slug>.webp for the guides showing renders.
The social video picture is a CSS phone mock-up around a real render since 2026-12-13
(src/app/[locale]/(marketing)/_home/Features.tsx), so there is no picture to build for it.
Needs Pillow. Run from the repository root:  python scripts/marketing/site_images.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public"


def img(path: str) -> Image.Image:
    return Image.open(PUB / path).convert("RGB")


def split(car: str, decor: str, size=(1600, 1200)) -> Image.Image:
    a = img(f"compare/{car}/before.webp").resize(size, Image.Resampling.LANCZOS)
    b = img(f"compare/{car}/{decor}.webp").resize(size, Image.Resampling.LANCZOS)
    w = size[0] // 2
    a.paste(b.crop((w, 0, size[0], size[1])), (w, 0))
    arr = np.asarray(a).copy()
    arr[:, w - 1:w + 1] = (242, 169, 59)
    return Image.fromarray(arr)


def whole(car: str, decor: str, size=(1600, 1200)) -> Image.Image:
    im = img(f"renders/{car}/{decor}.webp")
    # 2000 x 1493 to 4:3: a sliver off the bottom.
    return im.crop((0, 0, im.width, round(im.width * 3 / 4))).resize(size, Image.Resampling.LANCZOS)


def save(im: Image.Image, rel: str, quality: int = 84) -> None:
    out = PUB / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.suffix == ".jpg":
        im.save(out, quality=quality, optimize=True)
    else:
        im.save(out, quality=quality, method=6)


def grid(pairs: list[tuple[str, str]]) -> Image.Image:
    W, H, gap = 1600, 1200, 10
    out = Image.new("RGB", (W, H), (12, 13, 15))
    w, h = (W - gap) // 2, (H - gap) // 2
    for i, (car, decor) in enumerate(pairs):
        out.paste(whole(car, decor, (w, h)), ((i % 2) * (w + gap), (i // 2) * (h + gap)))
    return out


def main() -> None:
    save(split("coupe", "showroom-nuit"), "features/generation.webp")
    for decor, (car) in {"showroom-lumiere": "coupe", "studio-noir": "suv", "studio-blanc": "coupe", "showroom-nuit": "coupe"}.items():
        save(whole(car, decor, (800, 600)), f"styles/{decor}.jpg", quality=86)
    guides = {
        "photographier-voiture-pour-vendre": split("coupe", "showroom-nuit"),
        "changer-fond-photo-voiture": split("sportive", "studio-noir"),
        "enlever-arriere-plan-photo-voiture": split("suv", "studio-noir"),
        "logiciel-retouche-photo-voiture": split("berline", "showroom-lumiere"),
        "studio-photo-voiture": whole("coupe", "studio-blanc"),
        "photo-voiture-fond-blanc": whole("berline", "studio-blanc"),
        "eclairage-photo-voiture": whole("suv", "showroom-nuit"),
        "retouche-photo-voiture-ia": whole("sportive", "showroom-nuit"),
        "photo-voiture-fond-noir": whole("sportive", "studio-noir"),
        "photo-voiture-concession": whole("suv", "showroom-lumiere"),
        "photo-annonce-voiture": whole("coupe", "showroom-lumiere"),
        "nombre-photos-annonce-voiture": grid([("coupe", "showroom-nuit"), ("suv", "studio-noir"), ("berline", "showroom-lumiere"), ("sportive", "studio-blanc")]),
    }
    for slug, im in guides.items():
        save(im, f"guides/images/{slug}.webp")
    print("ok")


if __name__ == "__main__":
    main()

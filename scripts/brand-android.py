#!/usr/bin/env python3
"""Apply Repo90 launcher and splash assets to a Capacitor Android project."""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "android" / "app" / "src" / "main" / "res"
SOURCE = ROOT / "public" / "icons" / "icon-512.png"
BG = "#0A0B0D"

if not SOURCE.is_file():
    raise SystemExit(f"Missing Repo90 source icon: {SOURCE}")
if not (ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml").is_file():
    raise SystemExit("Android project is missing. Run 'npx cap add android' first.")

logo = Image.open(SOURCE).convert("RGBA")
# Use a consistent square artwork with generous safe-area padding for launchers.
for density, size in {
    "mdpi": 48, "hdpi": 72, "xhdpi": 96,
    "xxhdpi": 144, "xxxhdpi": 192,
}.items():
    folder = RES / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    canvas = Image.new("RGBA", (size, size), BG)
    mark = ImageOps.contain(logo, (int(size * 0.78), int(size * 0.78)), Image.Resampling.LANCZOS)
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    canvas.convert("RGB").save(folder / "ic_launcher.png", quality=95)
    canvas.convert("RGB").save(folder / "ic_launcher_round.png", quality=95)

# Adaptive launcher icon for Android 8+.
anydpi = RES / "mipmap-anydpi-v26"
anydpi.mkdir(parents=True, exist_ok=True)
(RES / "values").mkdir(parents=True, exist_ok=True)
(RES / "values" / "repo90_colors.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<resources><color name="repo90_icon_background">#0A0B0D</color></resources>\n',
    encoding="utf-8",
)
foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
mark = ImageOps.contain(logo, (330, 330), Image.Resampling.LANCZOS)
foreground.alpha_composite(mark, ((432 - mark.width) // 2, (432 - mark.height) // 2))
fg_dir = RES / "drawable"
fg_dir.mkdir(parents=True, exist_ok=True)
foreground.save(fg_dir / "repo90_launcher_foreground.png")
(RES / "mipmap-anydpi-v26" / "ic_launcher.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '  <background android:drawable="@color/repo90_icon_background"/>\n'
    '  <foreground android:drawable="@drawable/repo90_launcher_foreground"/>\n'
    '</adaptive-icon>\n', encoding="utf-8")
(RES / "mipmap-anydpi-v26" / "ic_launcher_round.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '  <background android:drawable="@color/repo90_icon_background"/>\n'
    '  <foreground android:drawable="@drawable/repo90_launcher_foreground"/>\n'
    '</adaptive-icon>\n', encoding="utf-8")

# Keep a high-resolution branded launch artwork available to the native project.
splash_dir = RES / "drawable-nodpi"
splash_dir.mkdir(parents=True, exist_ok=True)
splash = Image.new("RGB", (1080, 1920), BG)
mark = ImageOps.contain(logo, (560, 560), Image.Resampling.LANCZOS)
splash_rgba = splash.convert("RGBA")
splash_rgba.alpha_composite(mark, ((1080 - mark.width) // 2, (1920 - mark.height) // 2 - 80))
draw = ImageDraw.Draw(splash_rgba)
# Wordmark is intentionally plain to remain crisp on all Android densities.
try:
    from PIL import ImageFont
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 82)
except OSError:
    font = ImageFont.load_default()
label = "REPO90"
box = draw.textbbox((0, 0), label, font=font)
draw.text(((1080 - (box[2] - box[0])) // 2, 1240), label, fill="#C6FF00", font=font)
splash_rgba.convert("RGB").save(splash_dir / "repo90_splash.png", quality=95)
# Capacitor Android launch theme resolves @drawable/splash; replace the default splash resource.
splash_rgba.convert("RGB").save(splash_dir / "splash.png", quality=95)
land_dir = RES / "drawable-land-nodpi"
land_dir.mkdir(parents=True, exist_ok=True)
land = Image.new("RGB", (1920, 1080), BG).convert("RGBA")
land_mark = ImageOps.contain(logo, (500, 500), Image.Resampling.LANCZOS)
land.alpha_composite(land_mark, ((1920-land_mark.width)//2, (1080-land_mark.height)//2-35))
land_draw = ImageDraw.Draw(land)
land_box = land_draw.textbbox((0, 0), label, font=font)
land_draw.text(((1920-(land_box[2]-land_box[0]))//2, 820), label, fill="#C6FF00", font=font)
land.convert("RGB").save(land_dir / "splash.png", quality=95)

print("Repo90 Android branding applied: launcher icons, adaptive icons and launch splash.")

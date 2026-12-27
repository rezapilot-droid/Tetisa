#!/usr/bin/env python3
"""
موتور مونتاژ کلیپ آزمایشگاه شیمی — سمیه سادات قاسم‌تبار
ورودی: scenes.json (مسیرها نسبت به همان فایل)
خروجی: MP4 ‏1920×1080 با حرکت سینماتیک تصویر، زیرنویس فارسی وزیرمتن،
واترمارک ثابت نام معلم روی همهٔ فریم‌ها، کارت تیتر آغازین و پایان‌بندی.

Usage:
  python3 build_clip.py scenes.json -o out.mp4
  python3 build_clip.py --still photo.jpg -o photo-watermarked.jpg [--caption "…"]
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHEM = HERE.parent
sys.path.insert(0, str(Path(tempfile.gettempdir())))

try:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG = shutil.which("ffmpeg") or "ffmpeg"

from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

try:
    import arabic_reshaper
    from bidi.algorithm import get_display
    _CFG = {"delete_harakat": False, "support_ligatures": True}
    _RESHAPER = arabic_reshaper.ArabicReshaper(configuration=_CFG)
    def shape(text):
        return get_display(_RESHAPER.reshape(str(text)))
except Exception:  # pragma: no cover
    def shape(text):
        return str(text)

FONT_DIR = CHEM / "fonts"
def font(size, bold=True):
    name = "Vazirmatn-Bold.ttf" if bold else "Vazirmatn-Regular.ttf"
    p = FONT_DIR / name
    if not p.exists():
        p = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
    return ImageFont.truetype(str(p), size)

TEACHER = "سمیه سادات قاسم‌تبار"
ROLE = "معلم شیمی"

# ---------------------------------------------------------------- helpers
def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print("FFMPEG FAILED:\n", " ".join(map(str, cmd)), "\n", r.stderr[-4000:], file=sys.stderr)
        raise SystemExit(1)
    return r

def probe_duration(path):
    r = subprocess.run([FFMPEG, "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", r.stderr)
    if not m:
        return None
    h, mnt, s = m.groups()
    return int(h) * 3600 + int(mnt) * 60 + float(s)

def text_width(draw, text, fnt):
    return draw.textlength(shape(text), font=fnt)

def wrap(draw, text, fnt, max_w):
    lines, cur = [], ""
    for word in str(text).split():
        trial = (cur + " " + word).strip()
        if text_width(draw, trial, fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur); cur = word
    if cur:
        lines.append(cur)
    return lines[:3]

def pill(draw, box_xyxy, radius=26, fill=(0, 0, 0, 115)):
    draw.rounded_rectangle(box_xyxy, radius=radius, fill=fill)

def make_overlay(w, h, caption, teacher, role, out_png):
    """شامل: واترمارک ثابت (بالا-راست) + نوار زیرنویس پایین."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    scale = w / 1920.0
    # --- watermark pill (top-right, RTL start) ---
    wt = f"{teacher} • {role}"
    wf = font(max(18, int(27 * scale)))
    tw = text_width(d, wt, wf)
    pad_x, pad_y, fh = int(22 * scale), int(9 * scale), int(46 * scale)
    m = int(26 * scale)
    x1, y1 = w - m, m
    x0, y1b = x1 - int(tw + 2 * pad_x), y1 + fh + 2 * pad_y
    pill(d, (x0, y1, x1, y1b))
    d.text(((x0 + x1) / 2, (y1 + y1b) / 2), shape(wt), font=wf, fill=(255, 255, 255, 235),
           anchor="mm")
    # --- caption bar (bottom) ---
    if caption:
        cf = font(max(20, int(42 * scale)))
        bar_w = int(w * 0.90)
        lines = wrap(d, caption, cf, bar_w - int(60 * scale))
        lh = int(58 * scale)
        bar_h = int(len(lines) * lh + 36 * scale)
        bx0 = (w - bar_w) // 2
        by1 = h - int(34 * scale)
        by0 = by1 - bar_h
        pill(d, (bx0, by0, bx0 + bar_w, by1), radius=int(24 * scale))
        y = by0 + int(18 * scale)
        for ln in lines:
            d.text((w / 2, y + lh / 2), shape(ln), font=cf, fill=(255, 255, 255, 255),
                   anchor="mm")
            y += lh
    img.save(out_png)
    return out_png

def cover_crop(im, w, h):
    im = im.convert("RGB")
    tw, th = w / h, im.width / im.height
    if tw > th:
        nh = int(im.width / tw); y = (im.height - nh) // 2
        return im.crop((0, y, im.width, y + nh))
    nw = int(im.height * tw); x = (im.width - nw) // 2
    return im.crop((x, 0, x + nw, im.height)).resize((w, h)) if (tw < th) else im.resize((w, h))

def make_title_card(base_image, w, h, title, subtitle, teacher, role, out_png, outro=False):
    """کارت تیتر/پایان: تصویر صحنه با تیرگی ملایم + نام بزرگ معلم."""
    base = cover_crop(Image.open(base_image), w, h).resize((w, h)).filter(ImageFilter.GaussianBlur(2))
    base = ImageEnhance.Brightness(base).enhance(0.62).convert("RGBA")
    d = ImageDraw.Draw(base)
    scale = w / 1920.0
    if not outro:
        tf = font(max(30, int(84 * scale)), bold=True)
        sf = font(max(18, int(38 * scale)), bold=False)
        cy = h * 0.40
        d.text((w / 2, cy), shape(title), font=tf, fill=(255, 255, 255, 255), anchor="mm")
        if subtitle:
            d.text((w / 2, cy + int(78 * scale)), shape(subtitle), font=sf,
                   fill=(255, 230, 170, 255), anchor="mm")
        # خط جداکننده
        lw = int(340 * scale); ly = cy + int(130 * scale)
        d.rounded_rectangle(((w - lw) / 2, ly, (w + lw) / 2, ly + int(5 * scale)),
                            radius=3, fill=(255, 210, 90, 255))
        nf = font(max(24, int(52 * scale)), bold=True)
        rf = font(max(16, int(34 * scale)), bold=False)
        d.text((w / 2, ly + int(72 * scale)), shape(teacher), font=nf,
               fill=(255, 255, 255, 255), anchor="mm")
        d.text((w / 2, ly + int(72 * scale) + int(56 * scale)), shape(role), font=rf,
               fill=(220, 235, 255, 255), anchor="mm")
    else:
        tf = font(max(28, int(66 * scale)), bold=True)
        rf = font(max(16, int(36 * scale)), bold=False)
        d.text((w / 2, h * 0.42), shape("آفرین دانشمند کوچولو!"), font=tf,
               fill=(255, 255, 255, 255), anchor="mm")
        d.text((w / 2, h * 0.42 + int(96 * scale)), shape(f"{teacher} • {role}"),
               font=rf, fill=(255, 230, 170, 255), anchor="mm")
        d.text((w / 2, h * 0.42 + int(160 * scale)),
               shape("تا آزمایش بعدی، کنجکاو و مهربان بمانید 🌸"),
               font=font(max(16, int(34 * scale)), bold=False),
               fill=(230, 240, 255, 255), anchor="mm")
    base.convert("RGB").save(out_png, quality=92)
    return out_png

def zoom_filter(w, h, frames, fps, effect):
    # برای 4K واسط بزرگ‌تر از ۲ برابر بی‌جهت سنگین است؛ ۱٫۲۵ برابر کافی و سریع‌تر است
    factor = 1.25 if w >= 3000 else 2
    bw, bh = int(w * factor) // 2 * 2, int(h * factor) // 2 * 2
    center_x = "iw/2-(iw/zoom/2)"
    center_y = "ih/2-(ih/zoom/2)"
    span = max(frames - 1, 1)
    if effect == "zoom_out":
        z = "if(eq(on,1),1.45,max(1.45-0.0011*on,1))"
        x, y = center_x, center_y
    elif effect == "zoom_in":
        z = f"min(1+0.45*on/{span},1.45)"; x, y = center_x, center_y
    elif effect == "pan_right":
        z = "1.3"; x = f"(iw-iw/zoom)*on/{span}"; y = center_y
    elif effect == "pan_left":
        z = "1.3"; x = f"(iw-iw/zoom)*(1-on/{span})"; y = center_y
    elif effect == "zoom_pan_right":  # حرکت سینمایی ترکیبی: هم‌زمان زوم و پن به راست
        z = f"min(1.08+0.30*on/{span},1.4)"
        x = f"(iw-iw/zoom)*(0.15+0.7*on/{span})"; y = center_y
    elif effect == "zoom_pan_left":
        z = f"min(1.08+0.30*on/{span},1.4)"
        x = f"(iw-iw/zoom)*(0.85-0.7*on/{span})"; y = center_y
    elif effect == "tilt_up":  # حرکت عمودی آرام از پایین به بالا (مثلاً از لیوان به چهره‌ها)
        z = f"min(1.05+0.22*on/{span},1.32)"
        x = center_x; y = f"(ih-ih/zoom)*(1-on/{span})"
    else:  # static
        z = "1"; x, y = center_x, center_y
    return (f"scale={bw}:{bh}:force_original_aspect_ratio=increase:flags=lanczos,crop={bw}:{bh},"
            f"zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={w}x{h}:fps={fps},setsar=1")

def build_segment(seg_out, image, overlay_png, audio, duration, w, h, fps, effect,
                  fade_sec=0.0, cinematic=False, crf=19, maxrate=None):
    frames = max(1, int(round(duration * fps)))
    vf = zoom_filter(w, h, frames, fps, effect)
    if cinematic:  # درجه‌بندی سینمایی: کنتراست/اشباع ملایم + وضوح (unsharp) برای آپ‌اسکیل 4K
        vf += ",eq=contrast=1.04:saturation=1.07,unsharp=5:5:0.65:5:5:0.0"
    if fade_sec and fade_sec > 0:
        st_out = max(duration - fade_sec, 0)
        vf += f",fade=t=in:st=0:d={fade_sec:.2f},fade=t=out:st={st_out:.2f}:d={fade_sec:.2f}"
    cmd = [FFMPEG, "-y", "-loop", "1", "-i", str(image),
           "-loop", "1", "-i", str(overlay_png)]
    if audio and Path(audio).exists():
        cmd += ["-i", str(audio)]
        af = f"[2:a]apad,atrim=0:{duration:.2f},aresample=48000"
    else:
        cmd += ["-f", "lavfi", "-t", f"{duration:.2f}",
                "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"]
        af = f"[2:a]atrim=0:{duration:.2f},aresample=48000"
    if fade_sec and fade_sec > 0:
        st_out = max(duration - fade_sec, 0)
        af += f",afade=t=in:st=0:d={fade_sec:.2f},afade=t=out:st={st_out:.2f}:d={fade_sec:.2f}"
    af += "[a]"
    fc = (f"[0:v]{vf}[vid];[1:v]scale={w}:{h}[ovl];"
          f"[vid][ovl]overlay=0:0:format=auto,format=yuv420p[v];{af}")
    cmd += ["-filter_complex", fc, "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf)]
    if maxrate:
        cmd += ["-maxrate", f"{maxrate}k", "-bufsize", f"{maxrate * 2}k"]
    cmd += ["-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
            "-t", f"{duration:.2f}", str(seg_out)]
    run(cmd)

# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenes", nargs="?", help="scenes.json")
    ap.add_argument("-o", "--output", default="out.mp4")
    ap.add_argument("--still", help="فقط روی یک عکس ثابت واترمارک بزند")
    ap.add_argument("--caption", default="")
    args = ap.parse_args()

    if args.still:
        im = Image.open(args.still).convert("RGBA")
        w, h = im.size
        with tempfile.TemporaryDirectory() as td:
            ov = make_overlay(w, h, args.caption, TEACHER, ROLE, Path(td) / "ov.png")
            out = Image.alpha_composite(im, Image.open(ov).convert("RGBA"))
        out.convert("RGB").save(args.output, quality=95)
        print("still done:", args.output)
        return

    cfg_path = Path(args.scenes).resolve()
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    base = cfg_path.parent
    w, h = int(cfg.get("width", 1920)), int(cfg.get("height", 1080))
    fps = int(cfg.get("fps", 30))
    teacher = cfg.get("teacher", TEACHER)
    role = cfg.get("teacher_role", ROLE)
    title = cfg.get("title", "")
    subtitle = cfg.get("subtitle", "")
    scenes = cfg["scenes"]
    if not scenes:
        raise SystemExit("scenes خالی است")

    def rel(p):
        return (base / p) if p and not Path(p).is_absolute() else Path(p)

    tmp = Path(tempfile.mkdtemp(prefix="chemclip_"))
    segments = []

    def add_segment(image, duration, effect, caption=None, audio=None, card=False):
        idx = len(segments)
        seg = tmp / f"seg{idx:03d}.mp4"
        if card:
            ov = tmp / f"ov{idx}.png"
            Image.new("RGBA", (w, h), (0, 0, 0, 0)).save(ov)
        else:
            ov = make_overlay(w, h, caption or "", teacher, role, tmp / f"ov{idx}.png")
        build_segment(seg, rel(image) if not Path(image).is_absolute() else image,
                      ov, rel(audio) if audio else None, duration, w, h, fps, effect,
                      fade_sec=float(cfg.get("fade_sec", 0)),
                      cinematic=bool(cfg.get("cinematic", False)),
                      crf=int(cfg.get("crf", 19)),
                      maxrate=cfg.get("maxrate_kbps"))
        segments.append(seg)
        print(f"scene {idx}: {duration:.1f}s  {Path(image).name}")

    # intro title card
    intro_dur = float(cfg.get("intro_duration", 4))
    if title:
        card = make_title_card(rel(scenes[0]["image"]), w, h, title, subtitle,
                               teacher, role, tmp / "intro.png")
        add_segment(card, intro_dur, "zoom_in", audio=cfg.get("intro_audio"), card=True)
    # body
    for sc in scenes:
        audio = sc.get("audio")
        if audio and rel(audio).exists():
            dur = (probe_duration(rel(audio)) or 3) + float(sc.get("pad", 0.45))
        else:
            dur = float(sc.get("duration", 5))
        add_segment(sc["image"], dur, sc.get("effect", "zoom_in"),
                    caption=sc.get("caption", ""), audio=audio)
    # outro card
    if cfg.get("outro", True):
        card = make_title_card(rel(scenes[-1]["image"]), w, h, "", "",
                               teacher, role, tmp / "outro.png", outro=True)
        add_segment(card, float(cfg.get("outro_duration", 4)), "zoom_out",
                    audio=cfg.get("outro_audio"), card=True)

    listfile = tmp / "list.txt"
    listfile.write_text("".join(f"file '{s}'\n" for s in segments), encoding="utf-8")
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    run([FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(listfile),
         "-c", "copy", str(out)])
    # cover = intro card (or first scene watermarked)
    cover = out.with_suffix(".jpg")
    if title:
        shutil.copy(tmp / "intro.png", cover)
    print("DONE:", out, cover)

if __name__ == "__main__":
    main()

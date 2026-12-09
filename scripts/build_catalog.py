#!/usr/bin/env python3
"""ARCHIVED / GUARDED LEGACY SCRIPT — DO NOT RUN.

This legacy script wrote an obsolete pre-v2 schema (`website`, `stars`, `lastVerified`)
and would overwrite the verified v2 `src/data/tools.json` catalog.
Use `npm run catalog` (`node scripts/check-catalog.mjs`) to validate the catalog
and `node scripts/audit-freshness.mjs` to check live URLs and freshness.
"""

from __future__ import annotations

import sys

if __name__ == "__main__":
    sys.stderr.write(
        "ERROR: scripts/build_catalog.py is archived and disabled to protect src/data/tools.json.\n"
        "Run `npm run catalog` (`node scripts/check-catalog.mjs`) or `node scripts/audit-freshness.mjs` instead.\n"
    )
    sys.exit(1)

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "tools.json"
VERIFIED = "2026-11-03"
RUNWAY = "https://docs.dev.runwayml.com/guides/pricing/"
RUNWAY_NOTE = (
    "Runway Dev resale rate fetched 2026-11-03. 1 credit = $0.01. "
    "Not the lab's own checkout unless the model is Runway's."
)
GH = "https://api.github.com"
FPS_TOOLS = "https://24fps.dev/video-tools"
FPS_SKILLS = "https://24fps.dev/skills"
SKILLS_SH = "https://www.skills.sh/"


def c(credits: float) -> float:
    return round(credits * 0.01, 4)


def row(
    slug,
    name,
    vendor,
    typ,
    categories,
    summary,
    website,
    repo=None,
    oss=False,
    license=None,
    stars=None,
    stars_source=None,
    last_release=None,
    last_release_tag=None,
    install=None,
    agents=None,
    max_duration=None,
    resolution=None,
    native_audio=None,
    supports_916=None,
    p720=None,
    p1080=None,
    p4k=None,
    price_per_sec=None,
    price_notes=None,
    price_source=None,
    free_tier=None,
    has_api=None,
    featured=False,
    sources=None,
    product_hunt=None,
    specs_note=None,
):
    return {
        "slug": slug,
        "name": name,
        "vendor": vendor,
        "type": typ,
        "categories": categories,
        "summary": summary,
        "website": website,
        "github": f"https://github.com/{repo}" if repo else None,
        "repo": repo,
        "openSource": oss,
        "license": license,
        "stars": stars,
        "starsSource": stars_source,
        "lastRelease": last_release,
        "lastReleaseTag": last_release_tag,
        "installCommand": install,
        "agents": agents or [],
        "maxDurationSec": max_duration,
        "resolution": resolution,
        "nativeAudio": native_audio,
        "supports916": supports_916,
        "pricePerSec720": p720,
        "pricePerSec1080": p1080,
        "pricePerSec4k": p4k,
        "pricePerSec": price_per_sec,
        "priceNotes": price_notes,
        "priceSource": price_source,
        "freeTier": free_tier,
        "hasApi": has_api,
        "affiliate": False,
        "lastVerified": VERIFIED,
        "featured": featured,
        "sponsored": False,
        "sources": sources or [],
        "productHunt": product_hunt,
        "specsNote": specs_note,
    }


def gh(repo, stars, license, oss, release=None, tag=None):
    return {
        "repo": repo,
        "stars": stars,
        "stars_source": "github-api",
        "license": license,
        "oss": oss,
        "last_release": release,
        "last_release_tag": tag,
        "sources": [f"{GH}/repos/{repo}"],
    }


# GitHub REST or Search API, 2026-11-03.
G = {
    "remotion": gh("remotion-dev/remotion", 70264, None, False, "2026-11-02", "v4.0.540"),
    "hyperframes": gh("heygen-com/hyperframes", 77979, "Apache-2.0", True, "2026-11-03", "v0.9.7"),
    "motion-canvas": gh("motion-canvas/motion-canvas", 19660, "MIT", True, "2024-12-14", "v3.17.2"),
    "revideo": gh("redotvideo/revideo", 4168, "MIT", True),
    "moviepy": gh("Zulko/moviepy", 15086, "MIT", True),
    "manim": gh("ManimCommunity/manim", 42192, "MIT", True, "2026-10-27", "v0.22.1"),
    "manimgl": gh("3b1b/manim", 96059, "MIT", True),
    "manimgx": gh("academa-labs/manimgx", 2491, "MIT", True),
    "fframes": gh("dmtrKovalenko/fframes", 3150, "MIT", True),
    "opencut": gh("OpenCut-app/OpenCut", 97201, "MIT", True, "2026-04-15", "v0.3.0"),
    "whisperx": gh("m-bain/whisperX", 25048, "BSD-2-Clause", True, "2026-05-25", "v3.8.6"),
    "faster-whisper": gh("SYSTRAN/faster-whisper", 26433, "MIT", True, "2025-10-31", "v1.2.1"),
    "chatterbox": gh("resemble-ai/chatterbox", 27522, "MIT", True, "2025-06-13", "v0.1.2"),
    "auto-editor": gh("WyattBlue/auto-editor", 5731, "Unlicense", True),
    "ytdlp": gh("yt-dlp/yt-dlp", 204872, "Unlicense", True, "2026-10-26", "2026.10.26"),
    "framepack": gh("lllyasviel/FramePack", 17340, "Apache-2.0", True, "2025-04-18", "windows"),
    "ltx": gh("Lightricks/LTX-Video", 11288, "Apache-2.0", True),
    "ltx2": gh("Lightricks/LTX-2", 10055, None, False),
    "wan21": gh("Wan-Video/Wan2.1", 17367, "Apache-2.0", True),
    "wan22": gh("Wan-Video/Wan2.2", 18336, "Apache-2.0", True),
    "hunyuan": gh("Tencent/HunyuanVideo", 12715, None, False),
    "cogvideo": gh("THUDM/CogVideo", 13176, "Apache-2.0", True),
    "mochi": gh("genmoai/mochi", 3761, "Apache-2.0", True),
    "animatediff": gh("guoyww/AnimateDiff", 12284, "Apache-2.0", True),
    "sadtalker": gh("OpenTalker/SadTalker", 14174, None, False),
    "musetalk": gh("TMElyralab/MuseTalk", 6861, None, False),
    "wav2lip": gh("Rudrabha/Wav2Lip", 13263, None, False),
    "liveportrait": gh("KwaiVGI/LivePortrait", 19381, None, False),
    "comfy": gh("comfyanonymous/ComfyUI", 144759, "GPL-3.0", True, "2026-10-27", "v0.43.0"),
    "blender-mcp": gh("ahujasid/blender-mcp", 33144, "MIT", True),
    "three": gh("mrdoob/three.js", 117466, "MIT", True),
    "lottie": gh("airbnb/lottie-web", 32338, "MIT", True),
    "p5": gh("processing/p5.js", 24292, "LGPL-2.1", True),
    "gsap": gh("greensock/GSAP", 30096, None, False),
    "gsap-skills": gh("greensock/gsap-skills", 17784, "MIT", True),
    "diffusion-core": gh("diffusionstudio/core", 1252, "MPL-2.0", True),
    "diffusion-editor": gh("diffusionstudio/editor", 3463, "MPL-2.0", True, "2026-10-18", "v0.216.0"),
    "opensora": gh("hpcaitech/Open-Sora", 29902, "Apache-2.0", True),
    "latentsync": gh("bytedance/LatentSync", 6237, "Apache-2.0", True),
    "hallo": gh("fudan-generative-vision/hallo", 8672, "MIT", True),
    "diffusers": gh("huggingface/diffusers", 34855, "Apache-2.0", True),
    "remotion-skills": gh("remotion-dev/skills", 6187, None, False),
    "snapcn": gh("shadcn-labs/snapcn", 558, "MIT", True),
    "openmontage": gh("calesthio/OpenMontage", 75575, "AGPL-3.0", True),
    "trellis": gh("microsoft/TRELLIS", 14185, "MIT", True),
    "hunyuan3d": gh("Tencent-Hunyuan/Hunyuan3D-2", 15311, None, False),
    "svd": gh("Stability-AI/generative-models", 27320, "MIT", True),
    "vace": gh("ali-vilab/VACE", 4046, "Apache-2.0", True),
    "davinci": gh("samuelgursky/davinci-resolve-mcp", 3905, "MIT", True, "2026-11-02", "v4.18.5"),
    "eleven-mcp": gh("elevenlabs/elevenlabs-mcp", 1545, "MIT", True, "2026-08-04", "v0.12.2"),
    "weftcut": gh("WeftCut/WeftCut", 304, "MIT", True, "2026-10-31", "v0.5.6"),
    "remotion-ui": gh("riaz37/remotion-ui", 74, "MIT", True, "2026-08-16", "v0.9.0"),
    "overtone": gh("lonthq/overtone-captions", 54, "MIT", True, "2026-10-29", "v0.1.0"),
    "onimite": gh("defnotmid/onimite", 2, "MIT", True, "2026-11-02", "v0.0.78"),
    "oxframe": gh("oxygenframe/oxframe-sdk", 6, "Apache-2.0", True, "2026-10-27", "v0.24.3"),
    "kinetograph": gh("0xS4N4TG/kinetograph", 445, None, False, "2026-10-28", "v0.2.5"),
    "pele": gh("obsidianmd/pele", 4129, None, False, "2026-10-31", "1.13.0"),
    "dotlottie": gh("lottiefiles/dotlottie-web", 937, "MIT", True, "2026-11-02", "@lottiefiles/dotlottie-react@0.21.1"),
    "skyreels": gh("SkyworkAI/SkyReels-V2", 7754, None, False),
    "vchitect": gh("Vchitect/Vchitect-2.0", 921, "Apache-2.0", True),
    "wan2gp": gh("deepbeepmeep/Wan2GP", 11341, None, False),
    "palmier": gh("palmier-io/palmier-pro", 14676, "GPL-3.0", True),
    "kinocut": gh("KyaniteLabs/kinocut", 238, "Apache-2.0", True),
    "videouse": gh("browser-use/video-use", 30449, "MIT", True),
    "orkas": gh("Orkas-AI/Orkas-VideoStudio", 343, "MIT", True),
    "showtime": gh("FavioVazquez/showtime", 313, "MIT", True),
    "vibeframe": gh("vericontext/vibeframe", 184, "MIT", True),
    "htmlvideo": gh("nexu-io/html-video", 4800, "Apache-2.0", True),
}

# SPDX was NOASSERTION or absent. Do not call these OSI open source.
for key in (
    "remotion",
    "gsap",
    "hunyuan",
    "sadtalker",
    "musetalk",
    "wav2lip",
    "liveportrait",
    "ltx2",
    "kinetograph",
    "pele",
    "skyreels",
    "hunyuan3d",
    "wan2gp",
    "remotion-skills",
):
    G[key]["oss"] = False
    G[key]["license"] = None


def apply_gh(base, key, **extra):
    meta = G[key]
    base.update(
        {
            "repo": meta["repo"],
            "stars": meta["stars"],
            "stars_source": meta["stars_source"],
            "license": meta["license"],
            "oss": meta["oss"],
            "last_release": meta["last_release"],
            "last_release_tag": meta["last_release_tag"],
            "sources": list(meta["sources"]),
        }
    )
    if meta["oss"] and meta["license"]:
        base["free_tier"] = f"Self-host. No license fee under {meta['license']}."
    base.update(extra)
    return base


tools = []


def add(**kwargs):
    tools.append(row(**kwargs))


# --- Hosted video models. Rates from Runway Dev unless noted blank. ---

add(
    slug="kling-2-5-turbo-pro",
    name="Kling 2.5 Turbo Pro",
    vendor="Kuaishou",
    typ="model",
    categories=["models"],
    summary="Kuaishou's Turbo Pro video model, billed per second on Runway Dev. The pricing table does not state the output resolution.",
    website="https://klingai.com",
    has_api=True,
    price_per_sec=c(12),
    price_notes=RUNWAY_NOTE + " Listed as kling2.5_turbo_pro at 12 credits per second.",
    price_source=RUNWAY,
    sources=[RUNWAY, "https://klingai.com"],
)
add(
    slug="kling-3",
    name="Kling 3.0",
    vendor="Kuaishou",
    typ="model",
    categories=["models"],
    summary="Kling 3.0 on Runway Dev, with separate per-second rates when audio is off and on. Resolution is not stated on that table.",
    website="https://klingai.com",
    has_api=True,
    native_audio=True,
    price_per_sec=c(9),
    price_notes=RUNWAY_NOTE
    + " Standard is 9 credits/s without audio and 13 with audio. Pro is 12 without audio and 17 with audio. The stored rate is Standard, audio off.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="kling-3-4k",
    name="Kling 3.0 4K",
    vendor="Kuaishou",
    typ="model",
    categories=["models"],
    summary="Kling 3.0's 4K tier on Runway Dev. The page says the rate does not change when audio is toggled.",
    website="https://klingai.com",
    has_api=True,
    resolution="4K",
    native_audio=True,
    p4k=c(43),
    price_notes=RUNWAY_NOTE + " kling3.0_4k is 43 credits per second.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="kling-o3",
    name="Kling O3",
    vendor="Kuaishou",
    typ="model",
    categories=["models"],
    summary="Kling O3 on Runway Dev. Standard, Pro, and 4K are separate rates, and video-to-video is billed on the input duration.",
    website="https://klingai.com",
    has_api=True,
    p4k=c(43),
    price_per_sec=c(13),
    price_notes=RUNWAY_NOTE
    + " Standard 13 credits/s, Pro 17 credits/s, 4K 43 credits/s. The unspecified rate stored here is Standard. 4K is stored on the 4K field.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="kling-4",
    name="Kling 4.0",
    vendor="Kuaishou",
    typ="model",
    categories=["models"],
    summary="Kling 4.0 on Runway Dev, with audio always on. The standing list rate is 15.7 credits/s at 720p and 23.5 at 1080p. A separate 20% promo through 30 November 2026 UTC is not the standing price.",
    website="https://klingai.com",
    has_api=True,
    resolution="1080p",
    native_audio=True,
    featured=True,
    p720=c(15.7),
    p1080=c(23.5),
    price_notes=RUNWAY_NOTE
    + " Standing list rate for a job with no input video: 15.7 credits/s at 720p and 23.5 at 1080p. "
    "A temporary 20% promo (12.56 and 18.8 credits/s through 30 November 2026 UTC) is not stored as the price.",
    price_source=RUNWAY,
    sources=[RUNWAY, "https://klingai.com"],
)
add(
    slug="wan-3",
    name="Wan 3.0",
    vendor="Alibaba",
    typ="model",
    categories=["models"],
    summary="Alibaba Wan 3.0 as priced on Runway Dev, with separate 480p, 720p, and 1080p rates.",
    website="https://www.alibabacloud.com/help/en/model-studio",
    has_api=True,
    resolution="1080p",
    p720=c(10),
    p1080=c(20),
    price_notes=RUNWAY_NOTE + " 480p is 5 credits/s, 720p is 10, 1080p is 20. 480p is not stored in the 720/1080/4K fields.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="wan-3-prime",
    name="Wan 3 Prime",
    vendor="Alibaba",
    typ="model",
    categories=["models"],
    summary="Wan 3 Prime on Runway Dev. Higher per-second rates than Wan 3.0 at the same labeled resolutions.",
    website="https://www.alibabacloud.com/help/en/model-studio",
    has_api=True,
    resolution="1080p",
    p720=c(14),
    p1080=c(28),
    price_notes=RUNWAY_NOTE + " 480p is 6.8 credits/s, 720p is 14, 1080p is 28.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="seedance-2-5",
    name="Seedance 2.5",
    vendor="ByteDance",
    typ="model",
    categories=["models"],
    summary="ByteDance Seedance 2.5 on Runway Dev. Output seconds are billed by resolution, and input or reference video adds a second charge.",
    website="https://seed.bytedance.com/en/seedance",
    has_api=True,
    resolution="1080p",
    p720=c(30),
    p1080=c(68),
    price_notes=RUNWAY_NOTE
    + " Output-only rates: 480p 20, 720p 30, 1080p 68 credits per second, plus half that rate again for input and reference video (capped) and an 80 credit minimum.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="seedance-2",
    name="Seedance 2.0",
    vendor="ByteDance",
    typ="model",
    categories=["models"],
    summary="Seedance 2.0 on Runway Dev, with published 480p, 720p, 1080p, and 4K per-second rates and a 56 credit minimum.",
    website="https://seed.bytedance.com/en/seedance",
    has_api=True,
    resolution="4K",
    p720=c(30),
    p1080=c(40),
    p4k=c(150),
    price_notes=RUNWAY_NOTE + " 480p is 14 credits/s. 720p 30, 1080p 40, 4K 150. 56 credit minimum.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="seedance-2-fast",
    name="Seedance 2.0 Fast",
    vendor="ByteDance",
    typ="model",
    categories=["models"],
    summary="Faster Seedance 2.0 tier on Runway Dev. The table lists 480p and 720p, not 1080p or 4K.",
    website="https://seed.bytedance.com/en/seedance",
    has_api=True,
    resolution="720p",
    p720=c(24),
    price_notes=RUNWAY_NOTE + " 480p is 11 credits/s, 720p is 24. 44 credit minimum.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="seedance-2-mini",
    name="Seedance 2.0 Mini",
    vendor="ByteDance",
    typ="model",
    categories=["models"],
    summary="Seedance 2.0 Mini on Runway Dev, priced at 480p and 720p with a 28 credit minimum.",
    website="https://seed.bytedance.com/en/seedance",
    has_api=True,
    resolution="720p",
    p720=c(15),
    price_notes=RUNWAY_NOTE + " 480p is 7 credits/s, 720p is 15.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="grok-imagine-video",
    name="Grok Imagine Video 1.5",
    vendor="xAI",
    typ="model",
    categories=["models"],
    summary="xAI's Grok Imagine Video 1.5 on Runway Dev, with 480p, 720p, and 1080p rates plus one credit per image or audio reference.",
    website="https://x.ai",
    has_api=True,
    resolution="1080p",
    p720=c(16),
    p1080=c(29),
    price_notes=RUNWAY_NOTE + " 480p is 10 credits/s. Reference images and audio are +1 credit each and are not in the per-second fields.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="grok-imagine-video-lite",
    name="Grok Imagine Video 1.5 Lite",
    vendor="xAI",
    typ="model",
    categories=["models"],
    summary="The lite Grok Imagine Video tier on Runway Dev. 720p is 3 credits per second before the start-frame credit.",
    website="https://x.ai",
    has_api=True,
    resolution="1080p",
    p720=c(3),
    p1080=c(14),
    price_notes=RUNWAY_NOTE + " 480p is 2 credits/s plus 1 credit for an image-to-video start frame. 720p is 3, 1080p is 14, same start-frame credit.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="hailuo-3",
    name="Hailuo 3",
    vendor="MiniMax",
    typ="model",
    categories=["models"],
    summary="MiniMax Hailuo 3 on Runway Dev. Rates are labeled 768P and 2K, so they are not filed under 720p, 1080p, or 4K.",
    website="https://www.minimax.io",
    has_api=True,
    resolution="2K",
    price_notes=RUNWAY_NOTE
    + " 768P is 10 credits/s and 2K is 15 credits/s, plus 2 credits per reference image or keyframe. Reference video is billed at the output rate, capped at 15 seconds. Left blank in the resolution columns because 768P and 2K are not those labels.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="minimax-h3-max",
    name="MiniMax H3 Max",
    vendor="MiniMax",
    typ="model",
    categories=["models"],
    summary="MiniMax H3 Max on Runway Dev, priced at 480p and 768p. Those labels are not 720p, 1080p, or 4K.",
    website="https://www.minimax.io",
    has_api=True,
    resolution="768p",
    price_notes=RUNWAY_NOTE + " 480p is 5 credits/s and 768p is 8 credits/s.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="happyhorse-1",
    name="HappyHorse 1.0",
    vendor="Alibaba",
    typ="model",
    categories=["models"],
    summary="Alibaba's HappyHorse video model. Runway Dev prices 720p and 1080p. Alibaba's API reference lists duration and aspect ratio, including 9:16.",
    website="https://www.alibabacloud.com/help/en/model-studio/happyhorse-text-to-video-api-reference",
    has_api=True,
    featured=True,
    max_duration=15,
    resolution="1080p",
    native_audio=True,
    supports_916=True,
    p720=c(15),
    p1080=c(30),
    price_notes=RUNWAY_NOTE + " happyhorse_1_0 is 15 credits/s at 720p and 30 at 1080p.",
    price_source=RUNWAY,
    specs_note="Duration 3–15 seconds (default 5) and ratios including 9:16 and 16:9 are from Alibaba Cloud Model Studio's HappyHorse text-to-video reference, updated Oct 2026 and checked 2026-11-03. Native audio is Runway Dev's description of the same model.",
    sources=[
        RUNWAY,
        "https://www.alibabacloud.com/help/en/model-studio/happyhorse-text-to-video-api-reference",
        "https://dev.runway.com/endpoints/text_to_video?modelId=happyhorse_1_0",
    ],
)
add(
    slug="veo-3-1",
    name="Veo 3.1",
    vendor="Google DeepMind",
    typ="model",
    categories=["models"],
    summary="Google Veo 3.1 on Runway Dev, with a higher rate when audio is on. The table does not attach those rates to a resolution.",
    website="https://deepmind.google/models/veo/",
    has_api=True,
    featured=True,
    native_audio=True,
    price_per_sec=c(20),
    price_notes=RUNWAY_NOTE + " 20 credits/s without audio, 40 with audio. The stored rate is without audio.",
    price_source=RUNWAY,
    sources=[RUNWAY, "https://deepmind.google/models/veo/"],
)
add(
    slug="veo-3-1-fast",
    name="Veo 3.1 Fast",
    vendor="Google DeepMind",
    typ="model",
    categories=["models"],
    summary="The fast Veo 3.1 tier on Runway Dev. Audio and no-audio rates are both published, without a resolution label.",
    website="https://deepmind.google/models/veo/",
    has_api=True,
    native_audio=True,
    price_per_sec=c(10),
    price_notes=RUNWAY_NOTE + " 10 credits/s without audio, 15 with audio. The stored rate is without audio.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="gemini-omni-flash",
    name="Gemini Omni Flash",
    vendor="Google",
    typ="model",
    categories=["models"],
    summary="Gemini Omni Flash video on Runway Dev. Text-to-video and image-to-video are 10 credits per second, plus a first-frame credit for image-to-video.",
    website="https://ai.google.dev",
    has_api=True,
    price_per_sec=c(10),
    price_notes=RUNWAY_NOTE
    + " Video-to-video is 11 credits per second of input video, capped at 10 seconds, plus 1 credit per reference image.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="gemini-omni-flash-1-1",
    name="Gemini Omni Flash 1.1",
    vendor="Google",
    typ="model",
    categories=["models"],
    summary="Gemini Omni Flash 1.1 on Runway Dev, with separate 360p, 720p, 1080p, and 4K rates plus reference charges.",
    website="https://ai.google.dev",
    has_api=True,
    resolution="4K",
    p720=c(10),
    p1080=c(15),
    p4k=c(30),
    price_notes=RUNWAY_NOTE
    + " 360p is 3.4 credits/s. Each rate adds 1 credit per reference image and 1 credit per second of input video.",
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="runway-gen-4-5",
    name="Gen-4.5",
    vendor="Runway",
    typ="model",
    categories=["models"],
    summary="Runway's Gen-4.5 video model on the developer API at 12 credits per second. The pricing row does not name a resolution.",
    website="https://runwayml.com",
    has_api=True,
    featured=True,
    price_per_sec=c(12),
    price_notes="Runway's own model. " + RUNWAY_NOTE + " Professional and HDR formats add a per-second surcharge on Gen-4.5 and Aleph 2.0.",
    price_source=RUNWAY,
    sources=[RUNWAY, "https://runwayml.com"],
)
add(
    slug="runway-gen-4-turbo",
    name="Gen-4 Turbo",
    vendor="Runway",
    typ="model",
    categories=["models"],
    summary="Runway Gen-4 Turbo on the developer API at 5 credits per second. Resolution is not on that row.",
    website="https://runwayml.com",
    has_api=True,
    price_per_sec=c(5),
    price_notes="Runway's own model. " + RUNWAY_NOTE,
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="runway-aleph-2",
    name="Aleph 2.0",
    vendor="Runway",
    typ="model",
    categories=["models", "threed"],
    summary="Runway Aleph 2.0, priced at 28 credits per second with a 56 credit minimum. Used for video editing and restyling rather than a fresh text-to-video clip.",
    website="https://runwayml.com",
    has_api=True,
    price_per_sec=c(28),
    price_notes="Runway's own model. " + RUNWAY_NOTE,
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="runway-act-two",
    name="Act-Two",
    vendor="Runway",
    typ="model",
    categories=["models", "avatars"],
    summary="Runway Act-Two performance model at 5 credits per second on the developer price table.",
    website="https://runwayml.com",
    has_api=True,
    price_per_sec=c(5),
    price_notes="Runway's own model. " + RUNWAY_NOTE,
    price_source=RUNWAY,
    sources=[RUNWAY],
)
add(
    slug="sora-2",
    name="Sora 2",
    vendor="OpenAI",
    typ="model",
    categories=["models"],
    summary="OpenAI's Sora 2. The public pricing page checked on 2026-11-03 did not show a video per-second rate, so price and current API status are left blank.",
    website="https://openai.com/sora",
    has_api=None,
    price_notes="Checked https://platform.openai.com/docs/pricing on 2026-11-03. No per-second video price was extracted, so every price field is blank.",
    price_source=None,
    sources=["https://openai.com/sora", "https://platform.openai.com/docs/pricing"],
)
add(
    slug="pika",
    name="Pika",
    vendor="Pika",
    typ="model",
    categories=["models"],
    summary="Pika's video product and effects tools. No per-second price was taken from an official page in this pass.",
    website="https://pika.art",
    has_api=True,
    sources=["https://pika.art"],
)
add(
    slug="luma-ray",
    name="Luma Ray",
    vendor="Luma AI",
    typ="model",
    categories=["models"],
    summary="Luma's Ray video models. The docs page checked on 2026-11-03 pointed at billing but did not expose a per-second dollar rate in the extract.",
    website="https://lumalabs.ai",
    has_api=True,
    price_notes="https://docs.lumalabs.ai/docs/video-generation was fetched 2026-11-03 and did not yield a dollar-per-second figure.",
    sources=["https://lumalabs.ai", "https://docs.lumalabs.ai/docs/video-generation"],
)
add(
    slug="pixverse",
    name="PixVerse",
    vendor="PixVerse",
    typ="model",
    categories=["models"],
    summary="PixVerse text-to-video and effects product. Price fields are blank because an official per-second table was not captured in this pass.",
    website="https://pixverse.ai",
    has_api=True,
    sources=["https://pixverse.ai"],
)
add(
    slug="vidu",
    name="Vidu",
    vendor="Shengshu",
    typ="model",
    categories=["models"],
    summary="Shengshu's Vidu video model. Listed without a price because no official per-second figure was captured on 2026-11-03.",
    website="https://www.vidu.com",
    has_api=True,
    sources=["https://www.vidu.com"],
)

# Open-weight and public research models. No invented API prices.
oss_models = [
    ("hunyuan-video", "HunyuanVideo", "Tencent", "hunyuan", "https://github.com/Tencent/HunyuanVideo", "Tencent's public HunyuanVideo repository. GitHub did not return an SPDX license, so it is not marked open source."),
    ("cogvideox", "CogVideoX", "Zhipu", "cogvideo", "https://github.com/THUDM/CogVideo", "Zhipu's CogVideo family. The GitHub repo is Apache-2.0."),
    ("mochi-1", "Mochi 1", "Genmo", "mochi", "https://www.genmo.ai", "Genmo's Mochi 1 open-weight video model, Apache-2.0 on GitHub."),
    ("ltx-video", "LTX-Video", "Lightricks", "ltx", "https://ltx.io", "Lightricks LTX-Video weights and code. The GitHub license is Apache-2.0."),
    ("ltx-2", "LTX-2", "Lightricks", "ltx2", "https://ltx.io", "Lightricks LTX-2 repository. GitHub returned no SPDX id on 2026-11-03, so open source is left false."),
    ("wan-2-1", "Wan 2.1", "Alibaba", "wan21", "https://github.com/Wan-Video/Wan2.1", "Alibaba Wan 2.1 weights. Apache-2.0. This is the public repo, not the Wan 3.0 API rate."),
    ("wan-2-2", "Wan 2.2", "Alibaba", "wan22", "https://github.com/Wan-Video/Wan2.2", "Alibaba Wan 2.2 weights. Apache-2.0. Distinct from the Wan 3.0 API prices above."),
    ("framepack", "FramePack", "lllyasviel", "framepack", "https://github.com/lllyasviel/FramePack", "FramePack sampling for long local video generations. Apache-2.0. Latest GitHub release tag was 'windows'."),
    ("open-sora", "Open-Sora", "HPC-AI Tech", "opensora", "https://github.com/hpcaitech/Open-Sora", "Open-Sora training and inference code. Apache-2.0."),
    ("animatediff", "AnimateDiff", "guoyww", "animatediff", "https://github.com/guoyww/AnimateDiff", "AnimateDiff motion module for image models. Apache-2.0."),
    ("stable-video-diffusion", "Stable Video Diffusion", "Stability AI", "svd", "https://stability.ai", "Stability's generative-models repo, which ships Stable Video Diffusion. MIT."),
    ("skyreels-v2", "SkyReels V2", "Skywork", "skyreels", "https://github.com/SkyworkAI/SkyReels-V2", "SkyReels V2 public repository. No SPDX license came back from the GitHub API."),
    ("vchitect-2", "Vchitect 2.0", "Vchitect", "vchitect", "https://github.com/Vchitect/Vchitect-2.0", "Vchitect 2.0 public code. Apache-2.0."),
    ("vace", "VACE", "Alibaba", "vace", "https://github.com/ali-vilab/VACE", "Alibaba's VACE all-in-one video creation and editing repo. Apache-2.0."),
    ("wan2gp", "Wan2GP", "deepbeepmeep", "wan2gp", "https://github.com/deepbeepmeep/Wan2GP", "A community runner for Wan-family models on smaller GPUs. No SPDX id from the GitHub API."),
]
for slug, name, vendor, key, website, summary in oss_models:
    meta = {}
    apply_gh(meta, key)
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ="model",
        categories=["models"],
        summary=summary,
        website=website,
        repo=meta["repo"],
        oss=meta["oss"],
        license=meta["license"],
        stars=meta["stars"],
        stars_source=meta["stars_source"],
        last_release=meta["last_release"],
        last_release_tag=meta["last_release_tag"],
        free_tier=meta.get("free_tier"),
        has_api=False,
        sources=meta["sources"],
    )

# Hosts. No prices copied from marketing pages we did not parse.
hosts = [
    ("fal", "fal", "fal", "https://fal.ai", True, "Hosted inference for video, image, and audio models, with a per-model price on each model page. Those model pages did not yield a clean rate table in this pass, so prices are blank."),
    ("replicate", "Replicate", "Replicate", "https://replicate.com", False, "Hosted model API. The pricing page fetched on 2026-11-03 did not expose per-second video rates in the extract, so prices are blank."),
    ("runway-api", "Runway API", "Runway", "https://dev.runway.com", True, "Runway's developer API. Credit price used for the model rows is $0.01 per credit, from the pricing guide."),
    ("wavespeed", "WaveSpeed", "WaveSpeed", "https://wavespeed.ai", False, "Aggregator for video generation models. No per-second rate was copied because the vendor table was not parsed in this pass."),
    ("together", "Together AI", "Together", "https://www.together.ai", False, "Inference host that also serves some media models. Video per-second prices were not verified here."),
    ("fireworks", "Fireworks", "Fireworks", "https://fireworks.ai", False, "Inference platform. No video per-second price was verified for this listing."),
    ("deepinfra", "DeepInfra", "DeepInfra", "https://deepinfra.com", False, "Inference host. Video prices left blank pending a parsed official table."),
    ("huggingface", "Hugging Face Inference", "Hugging Face", "https://huggingface.co", False, "Model hub and hosted inference. The diffusers library is listed separately."),
    ("modal", "Modal", "Modal", "https://modal.com", False, "Serverless GPU platform used to host custom video pipelines. Not a per-second model price."),
    ("segmind", "Segmind", "Segmind", "https://www.segmind.com", False, "Model API host. Prices not copied in this pass."),
    ("modelslab", "ModelsLab", "ModelsLab", "https://modelslab.com", False, "Media model API. Prices not copied in this pass."),
    ("piapi", "PiAPI", "PiAPI", "https://piapi.ai", False, "Aggregator across video and image vendors. Prices not copied in this pass."),
    ("novita", "Novita", "Novita", "https://novita.ai", False, "GPU cloud and model API. Video per-second prices not verified here."),
    ("siliconflow", "SiliconFlow", "SiliconFlow", "https://www.siliconflow.com", False, "Inference platform used for open video models. Prices not verified here."),
    ("alibaba-model-studio", "Model Studio", "Alibaba Cloud", "https://www.alibabacloud.com/product/modelstudio", False, "Alibaba's API for Wan and HappyHorse. Dollar prices on this listing come from Runway's resale table, not from a Model Studio price sheet."),
    ("google-gemini-api", "Gemini API", "Google", "https://ai.google.dev", False, "Google's API for Gemini and Veo. The developer pricing page was fetched, but the Veo dollar rows were not isolated, so this host has no price fields."),
    ("minimax-api", "MiniMax API", "MiniMax", "https://www.minimax.io", False, "MiniMax API for Hailuo video and speech. Per-second video prices on model rows are Runway resale rates."),
    ("kling-api", "Kling API", "Kuaishou", "https://klingai.com", False, "Kuaishou's Kling product and API. Per-second figures on the Kling model rows are Runway Dev rates."),
]
for slug, name, vendor, website, featured, summary in hosts:
    sources = [website]
    price_notes = None
    price_source = None
    if slug == "runway-api":
        sources.append(RUNWAY)
        price_notes = "Credits are $0.01 each in the developer portal. Model rates are on the model rows, not repeated here."
        price_source = RUNWAY
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ="host",
        categories=["hosts"],
        summary=summary,
        website=website,
        has_api=True,
        featured=featured,
        price_notes=price_notes,
        price_source=price_source,
        sources=sources,
    )

# Frameworks
frameworks = [
    ("hyperframes", "HyperFrames", "HeyGen", "hyperframes", "https://hyperframes.heygen.com", "framework", ["frameworks", "skills", "templates"], "HTML video framework built for coding agents, with an official skill pack and a component registry.", "npx skills add heygen-com/hyperframes", ["claude-code", "codex", "cursor"], True, None),
    ("remotion", "Remotion", "Remotion", "remotion", "https://www.remotion.dev", "framework", ["frameworks", "skills", "templates"], "React framework for programmatic video. The GitHub license is not an SPDX id. Company license terms live on remotion.dev and were not priced here.", "npx skills add remotion-dev/skills", ["claude-code", "codex", "cursor"], True, "https://www.producthunt.com/products/remotion"),
    ("motion-canvas", "Motion Canvas", "Motion Canvas", "motion-canvas", "https://motioncanvas.io", "framework", ["frameworks"], "TypeScript motion-graphics library. The latest GitHub release is v3.17.2 from December 2024.", None, ["claude-code", "codex", "cursor"], False, None),
    ("revideo", "Revideo", "Redot", "revideo", "https://github.com/redotvideo/revideo", "framework", ["frameworks"], "Open-source programmatic video framework, MIT, forked from the Motion Canvas line.", None, [], False, None),
    ("manim", "Manim Community", "Manim Community", "manim", "https://www.manim.community", "framework", ["frameworks"], "Community edition of the math animation engine. MIT.", "npx skills add Yusuke710/manim-skill", ["claude-code", "codex", "cursor"], False, None),
    ("manimgl", "ManimGL", "3Blue1Brown", "manimgl", "https://github.com/3b1b/manim", "framework", ["frameworks"], "Grant Sanderson's original Manim, MIT. The community edition is the one under active release tags.", None, [], False, None),
    ("manimgx", "ManimGX", "Academa", "manimgx", "https://github.com/academa-labs/manimgx", "framework", ["frameworks"], "Manim-style Python API on a Rust and GPU core, MIT. 24fps lists it as an agent-oriented renderer.", None, ["claude-code"], False, None),
    ("fframes", "fframes", "dmtrKovalenko", "fframes", "https://github.com/dmtrKovalenko/fframes", "framework", ["frameworks", "skills"], "Rust video framework on a Skia renderer, MIT, with an agent skill.", "npx skills add dmtrKovalenko/fframes", ["claude-code"], False, None),
    ("moviepy", "MoviePy", "Zulko", "moviepy", "https://zulko.github.io/moviepy/", "framework", ["frameworks"], "Python library for cuts, composites, and captions. MIT. A common target when an agent writes an edit script.", None, ["claude-code", "codex", "cursor"], False, None),
    ("html-video", "html-video", "nexu", "htmlvideo", "https://github.com/nexu-io/html-video", "framework", ["frameworks"], "HTML and CSS to MP4 for coding agents. Apache-2.0. 24fps describes it as shipping templates.", None, ["claude-code", "codex", "cursor"], False, None),
    ("oxframe", "oxframe", "oxygenframe", "oxframe", "https://github.com/oxygenframe/oxframe-sdk", "framework", ["frameworks"], "Procedural animation in Rust, Apache-2.0. Early, and the API still moves between versions.", None, ["claude-code"], False, None),
    ("onimite", "onimite", "defnotmid", "onimite", "https://github.com/defnotmid/onimite", "framework", ["frameworks"], "Small Odin and Lua renderer that turns a video script into an MP4. MIT.", None, ["claude-code"], False, None),
    ("gsap", "GSAP", "GreenSock", "gsap", "https://gsap.com", "framework", ["frameworks", "skills"], "Animation library used inside agent-made motion graphics. The core repo has no SPDX id. The official agent skills repo is MIT.", "npx skills add greensock/gsap-skills", ["claude-code", "codex", "cursor"], False, None),
    ("threejs", "Three.js", "mrdoob", "three", "https://threejs.org", "framework", ["frameworks", "threed"], "The usual WebGL runtime when an agent builds a 3D scene in the browser. MIT.", None, ["claude-code", "codex", "cursor"], False, None),
    ("p5js", "p5.js", "Processing Foundation", "p5", "https://p5js.org", "framework", ["frameworks"], "Creative-coding library. 24fps indexes clips made with it. LGPL-2.1.", None, [], False, None),
    ("blender", "Blender", "Blender Foundation", None, "https://www.blender.org", "framework", ["frameworks", "threed"], "Open-source 3D suite. Agents drive it through the community Blender MCP, listed separately. License is GPL; star count is not taken from the Blender repo in this snapshot.", None, ["claude-code"], False, None),
    ("comfyui", "ComfyUI", "comfyanonymous", "comfy", "https://www.comfy.org", "framework", ["frameworks", "editors"], "Node graph for diffusion image and video workflows. GPL-3.0.", None, [], True, None),
    ("diffusers", "Diffusers", "Hugging Face", "diffusers", "https://github.com/huggingface/diffusers", "framework", ["frameworks", "models"], "Hugging Face library that runs many open video pipelines. Apache-2.0.", None, [], False, None),
    ("kinetograph", "Kinetograph", "0xS4N4TG", "kinetograph", "https://github.com/0xS4N4TG/kinetograph", "framework", ["frameworks"], "Video engine that accepts Remotion-style projects. 24fps reports a PolyForm Small Business license, and GitHub returned no SPDX id, so it is not marked open source.", None, ["claude-code"], False, None),
    ("pele", "Pele", "Obsidian", "pele", "https://github.com/obsidianmd/pele", "framework", ["frameworks"], "Mermaid-to-SVG renderer used for diagram scenes. Public repo, no SPDX id from the GitHub API. 24fps describes it as closed source.", None, [], False, None),
]
for slug, name, vendor, key, website, typ, cats, summary, install, agents, featured, ph in frameworks:
    kwargs = dict(
        slug=slug,
        name=name,
        vendor=vendor,
        typ=typ,
        categories=cats,
        summary=summary,
        website=website,
        install=install,
        agents=agents,
        featured=featured,
        has_api=False,
        product_hunt=ph,
    )
    if key:
        meta = {}
        apply_gh(meta, key)
        kwargs.update(
            repo=meta["repo"],
            oss=meta["oss"],
            license=meta["license"],
            stars=meta["stars"],
            stars_source=meta["stars_source"],
            last_release=meta["last_release"],
            last_release_tag=meta["last_release_tag"],
            free_tier=meta.get("free_tier"),
            sources=meta["sources"] + ["https://24fps.dev/tools", FPS_SKILLS],
        )
    else:
        kwargs.update(sources=["https://www.blender.org", "https://24fps.dev/tools"])
    if slug == "gsap":
        kwargs["sources"] = G["gsap"]["sources"] + G["gsap-skills"]["sources"] + [FPS_SKILLS]
    if slug == "remotion":
        kwargs["license"] = "Remotion License"
        kwargs["oss"] = False
        kwargs["free_tier"] = "Free for individuals, non-profits, and for-profits with up to 3 employees. A company license is required otherwise."
        kwargs["sources"] = G["remotion"]["sources"] + G["remotion-skills"]["sources"] + [
            "https://www.remotion.dev/docs/ai/skills",
            "https://www.remotion.dev/docs/license/pricing",
            "https://github.com/remotion-dev/remotion/blob/main/LICENSE.md",
            "https://www.producthunt.com/products/remotion",
        ]
    if slug == "hyperframes":
        kwargs["sources"] = G["hyperframes"]["sources"] + ["https://hyperframes.heygen.com/guides/skills"]
    add(**kwargs)

# Editors, toolkits, MCP
editors = [
    ("palmier", "Palmier Pro", "Palmier", "palmier", "editor", ["editors"], "macOS editor with a local MCP server so an agent can read the timeline. GPL-3.0.", ["claude-code", "codex", "cursor"], None),
    ("diffusion-studio", "Diffusion Studio", "Diffusion Studio", "diffusion-editor", "editor", ["editors", "skills"], "Desktop editor where the timeline is code, with MCP, skills, and a CLI. Engine and editor repos are MPL-2.0.", ["claude-code", "codex", "cursor"], "npx skills add diffusionstudio/skills"),
    ("opencut", "OpenCut", "OpenCut", "opencut", "editor", ["editors"], "Open-source timeline editor, MIT. 24fps says an MCP server and headless batch render are on the roadmap, not shipped, so no agent is marked supported yet.", [], None),
    ("weftcut", "WeftCut", "WeftCut", "weftcut", "editor", ["editors"], "Open-source editor whose timeline can be driven from an MCP client. MIT.", ["claude-code", "codex", "cursor"], None),
    ("video-use", "video-use", "browser-use", "videouse", "skill", ["skills", "editors"], "Agent skill that transcribes, cuts filler, grades, captions, and renders a folder of footage with FFmpeg. MIT.", ["claude-code", "codex"], None),
    ("orkas", "Orkas VideoStudio", "Orkas", "orkas", "framework", ["frameworks", "editors"], "The agent writes a plan file that renders through HyperFrames, FFmpeg, and whisper.cpp. MIT.", ["claude-code", "codex", "cursor"], None),
    ("showtime", "showtime", "Favio Vazquez", "showtime", "editor", ["editors"], "Local studio: a one-sentence brief in, a rendered video out, without API keys. MIT.", ["claude-code", "codex", "cursor"], None),
    ("kinocut", "Kinocut", "Kyanite Labs", "kinocut", "mcp", ["skills"], "Local MCP server for FFmpeg edits, subtitles, audio, and HyperFrames compositions. Apache-2.0.", ["claude-code", "cursor"], None),
    ("vibeframe", "VibeFrame", "vericontext", "vibeframe", "editor", ["editors", "captions"], "Terminal video tool for silence cuts, captions, and storyboards, with a cost cap on your own API keys. MIT.", ["claude-code", "codex", "cursor"], None),
    ("auto-editor", "auto-editor", "WyattBlue", "auto-editor", "editor", ["editors", "captions"], "Command-line cutter that drops silent stretches and can export an editor timeline. Unlicense.", [], None),
    ("whisperx", "WhisperX", "m-bain", "whisperx", "captions", ["captions", "skills"], "Speech-to-text with word timestamps, the usual source for caption timing in agent edits. BSD-2-Clause.", ["claude-code", "codex", "cursor"], None),
    ("faster-whisper", "faster-whisper", "SYSTRAN", "faster-whisper", "captions", ["captions"], "CTranslate2 implementation of Whisper for local transcripts. MIT.", ["claude-code", "codex", "cursor"], None),
    ("chatterbox", "Chatterbox", "Resemble AI", "chatterbox", "voice", ["voice"], "Open-source text-to-speech with voice cloning, MIT, used for voice-over in agent videos.", [], None),
    ("overtone", "Overtone", "lonthq", "overtone", "captions", ["captions", "skills"], "Open caption format: one word stored once, then cut for 16:9 or 9:16. MIT. Ships an agent skill.", ["claude-code", "codex"], None),
    ("yt-dlp", "yt-dlp", "yt-dlp", "ytdlp", "mcp", ["skills"], "Command-line downloader. A separate MCP server exists for metadata and subtitles. The star count is the yt-dlp repo itself. Unlicense. Download only what you have rights to.", ["claude-code"], None),
    ("blender-mcp", "Blender MCP", "ahujasid", "blender-mcp", "mcp", ["skills", "threed"], "Community MCP plugin so an agent can build and animate scenes in Blender. MIT. Not made by the Blender Foundation.", ["claude-code", "codex", "cursor"], None),
    ("davinci-resolve-mcp", "DaVinci Resolve MCP", "samuelgursky", "davinci", "mcp", ["skills", "editors"], "Community MCP server for DaVinci Resolve Studio timelines, markers, and renders. MIT. Not made by Blackmagic.", ["claude-code", "codex"], None),
    ("elevenlabs-mcp", "ElevenLabs MCP", "ElevenLabs", "eleven-mcp", "mcp", ["skills", "voice"], "Official MCP server for voice-over, sound effects, transcription, and voice design. MIT.", ["cursor"], None),
    ("shotstack", "Shotstack", "Shotstack", None, "host", ["hosts", "templates"], "Cloud render API for programmatic edits, with a CLI and an agent skill. The editor product is closed source.", ["claude-code", "codex", "cursor"], None),
    ("openmontage", "OpenMontage", "calesthio", "openmontage", "skill", ["skills", "editors"], "Agent video production system with many pipelines and skill files. AGPL-3.0.", ["claude-code", "codex", "cursor"], "npx skills add calesthio/OpenMontage"),
    ("snapcn", "snapcn", "shadcn-labs", "snapcn", "template", ["templates", "skills"], "Remotion components for product demos, installed as source through the shadcn CLI, with agent skills. MIT.", ["claude-code", "codex", "cursor"], None),
    ("remotion-ui", "RemotionUI", "riaz37", "remotion-ui", "template", ["templates"], "Motion components for Remotion, delivered as source. MIT.", [], None),
    ("dotlottie", "dotLottie", "LottieFiles", "dotlottie", "framework", ["templates", "frameworks"], "dotLottie web player. MIT. 24fps indexes Lottie clips as a motion library.", [], None),
    ("lottie-web", "lottie-web", "Airbnb", "lottie", "framework", ["templates", "frameworks"], "Original Lottie player for the web. MIT.", [], None),
]
for slug, name, vendor, key, typ, cats, summary, agents, install in editors:
    kwargs = dict(
        slug=slug,
        name=name,
        vendor=vendor,
        typ=typ,
        categories=cats,
        summary=summary,
        agents=agents,
        install=install,
        has_api=slug in ("shotstack", "elevenlabs-mcp"),
    )
    if key:
        meta = {}
        apply_gh(meta, key)
        kwargs.update(
            website=f"https://github.com/{meta['repo']}",
            repo=meta["repo"],
            oss=meta["oss"],
            license=meta["license"],
            stars=meta["stars"],
            stars_source=meta["stars_source"],
            last_release=meta["last_release"],
            last_release_tag=meta["last_release_tag"],
            free_tier=meta.get("free_tier"),
            sources=meta["sources"] + [FPS_TOOLS],
        )
    else:
        kwargs.update(
            website="https://shotstack.io",
            oss=False,
            sources=["https://shotstack.io", FPS_TOOLS],
        )
    if slug == "overtone":
        kwargs["supports_916"] = True
        kwargs["specs_note"] = "9:16 is a documented output of the caption format, from the 24fps video-tools listing checked 2026-11-03."
    if slug == "diffusion-studio":
        kwargs["website"] = "https://github.com/diffusionstudio/editor"
        kwargs["sources"] = G["diffusion-editor"]["sources"] + G["diffusion-core"]["sources"] + [FPS_TOOLS, FPS_SKILLS]
    add(**kwargs)

# MCP servers cited on 24fps with star counts we did not re-query.
# Stars are labeled 24fps.dev, not github-api.
fps_mcp = [
    ("after-effects-mcp", "After Effects MCP", "Community", "mcp", ["skills"], 827, "MIT", True, "Community MCP that drives After Effects compositions through its scripting API. Not made by Adobe.", "https://24fps.dev/video-tools"),
    ("premiere-pro-mcp", "Premiere Pro MCP", "Community", "mcp", ["skills", "editors"], 793, "MIT", True, "Community MCP for editing in Premiere Pro. 24fps lists Claude and Codex. Not made by Adobe.", "https://24fps.dev/video-tools"),
    ("touchdesigner-mcp", "TouchDesigner MCP", "Community", "mcp", ["skills", "threed"], 606, "MIT", True, "MCP server for building and changing TouchDesigner networks.", "https://24fps.dev/video-tools"),
    ("manim-mcp", "Manim MCP", "Community", "mcp", ["skills", "frameworks"], 655, "MIT", True, "Runs Manim scenes from an agent and returns the rendered video.", "https://24fps.dev/video-tools"),
    ("obs-mcp", "OBS MCP", "Community", "mcp", ["skills"], 152, "GPL-2.0", True, "Controls OBS scenes, sources, and recording from an agent.", "https://24fps.dev/video-tools"),
    ("earshot", "earshot", "Community", "mcp", ["skills", "voice"], 3358, "MIT", True, "Gives an agent ears: finds moments in a recording, measures loudness, and critiques a soundtrack. CPU only.", "https://24fps.dev/video-tools"),
    ("kokoro-tts-mcp", "Kokoro TTS MCP", "Community", "mcp", ["skills", "voice"], 83, "Apache-2.0", True, "Local text-to-speech with the Kokoro model for voice-over drafts.", "https://24fps.dev/video-tools"),
    ("broll-mcp", "broll-mcp", "Community", "mcp", ["skills", "templates"], 47, "MIT", True, "Finds public-domain b-roll from the Internet Archive and writes a provenance record next to the clip.", "https://24fps.dev/video-tools"),
    ("video-jungle", "Video Jungle MCP", "Video Jungle", "mcp", ["skills"], 295, None, False, "Uploads, searches, and edits video through Video Jungle. Closed source on the 24fps listing.", "https://24fps.dev/video-tools"),
]
for slug, name, vendor, typ, cats, stars, license, oss, summary, website in fps_mcp:
    agents = ["claude-code", "codex"] if slug == "premiere-pro-mcp" else []
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ=typ,
        categories=cats,
        summary=summary + " Star count is from the 24fps video-tools page, which attributes stars to the GitHub API. This snapshot did not re-query that repo.",
        website=website,
        oss=oss,
        license=license,
        stars=stars,
        stars_source="24fps.dev",
        agents=agents,
        has_api=False,
        free_tier=(f"Self-host. No license fee under {license}." if oss and license else None),
        sources=[FPS_TOOLS],
    )

# Skills from the 24fps skills page, 2026-11-03. Stars labeled 24fps.dev.
skills = [
    ("24fps-skills", "24fps skills", "24fps", "misbahsy/24fps-skills", "MIT", None, "Finds a motion graphic, prompt, or editor preset in the 24fps library before the agent writes one."),
    ("huashu-art-motion", "Huashu art motion", "alchaincyf", "alchaincyf/huashu-art-motion", "MIT", 5852, "Animates in a large set of art styles and rejects films where almost nothing moves."),
    ("lottie-motion-skill", "Motion design skill", "LottieFiles", "LottieFiles/motion-design-skill", "MIT", 2635, "Motion principles for agents: timing, easing, and choreography."),
    ("gbro-collage-broll", "GBRO collage b-roll", "pyang5166", "pyang5166/gbro-collage-broll", "MIT", 1583, "Editorial halftone paper-collage b-roll with approval gates before it animates."),
    ("animate-skill", "animate", "cth9191", "cth9191/animate", "MIT", 1234, "Procedural single-file canvas videos for Claude Code, with style and storyboard check-ins."),
    ("claude-motion-design", "claude-motion-design", "howseen", "howseen-ai/claude-motion-design", "MIT", 738, "Motion design in HTML, Playwright, and ffmpeg, without After Effects or a Remotion license."),
    ("claude-remotion-skill", "claude-remotion-skill", "haidrrrry", "haidrrrry/claude-remotion-skill", "MIT", 738, "Skill that walks Claude through Remotion motion graphics, captions, and sound."),
    ("motionmaxxing", "motionmaxxing", "Tejashmakwana", "Tejashmakwana/motionmaxxing", "Apache-2.0", 1170, "A taste pass for agent-made motion graphics."),
    ("framefields", "framefields", "gatewai", "gatewai-dev/framefields", "Apache-2.0", 502, "Code-first video rendered on WebGPU, with compositor skills."),
    ("charlie-motion-skills", "Launch motion skills", "charlie947", "charlie947/motion-graphics-skills", "MIT", 503, "Skills for launch films, charts, and milestone reveals, rendered as code."),
    ("video-shotcraft", "video-shotcraft", "Vincentwei1021", "Vincentwei1021/video-shotcraft", "Apache-2.0", 15394, "Shot-recipe cards and Remotion implementations for product videos."),
    ("onetake", "onetake", "feitangyuan", "feitangyuan/onetake", None, 3561, "Motion films that stay in one continuous camera move instead of cutting between slides."),
    ("claude-code-video-toolkit", "Claude Code video toolkit", "Digital Samba", "digitalsamba/claude-code-video-toolkit", "MIT", 2398, "Video production toolkit skill for Claude Code, including ffmpeg and caption steps."),
    ("lemo-opuscar", "OPUSCAR", "lemomo", "lemomo-ai/lemo-opuscar", "MIT", 10027, "Short films drawn in code across many style prompts, with directing and sound notes."),
    ("awesome-ai-motion", "awesome-ai-motion", "gongnyang", "gongnyang/awesome-ai-motion", "MIT", 295, "A field guide of motion techniques, GSAP snippets, and timed recipes for agents."),
    ("khan-explainer", "khan-explainer", "haiderfarooq3", "haiderfarooq3/khan-explainer", "MIT", 149, "Khan Academy style explainer: a pen draws while a voice explains. Local, no API keys."),
    ("manim-skill", "manim-skill", "Yusuke710", "Yusuke710/manim-skill", "MIT", 188, "SKILL.md for creating Manim animations. Also the install command on the Manim Community row."),
    ("explainer-video-skills", "Explainer video skills", "iart-ai", "iart-ai/explainer-video-skills", "MIT", 66, "Script, storyboard, and render narrated explainers and diagram films."),
    ("apple-motion", "apple-motion", "IskakovDamir", "IskakovDamir/apple-motion", "MIT", 19, "Apple-style kinetic typography recaps in Remotion."),
    ("motion-video-skill", "motion-video-skill", "bestagentkits", "bestagentkits/motion-video-skill", "MIT", 130, "Beat-synced HyperFrames motion graphics with voice-over, captions, and music."),
    ("erduo-broll", "erduo b-roll", "erduo", "erduo1998-cell/erduo-broll-loop-engineering", "MIT", 237, "SRT-driven b-roll that routes each shot to HyperFrames or Remotion."),
    ("pellicule", "Pellicule", "sailscasts", "sailscastshq/pellicule", "MIT", 77, "Deterministic video rendering with Vue."),
    ("motioncraft", "MotionCraft", "ahmdd4vd", "ahmdd4vd/MotionCraft", "MIT", 23, "Remotion motion graphics skill aimed at cleaner agent output."),
    ("claude-video-2", "Claude Video 2", "ItsssssJack", "ItsssssJack/claude-video-2", "MIT", 125, "Motion graphics skill with a gallery of looks for Claude Code."),
    ("kinetic-typography-skills", "Kinetic typography skills", "iart-ai", "iart-ai/kinetic-typography-skills", "MIT", 21, "Beat-synced type for social, titles, and lyric videos."),
    ("deepseek-opus-motion", "DeepSeek motion skill", "8533502-dev", "8533502-dev/deepseek-opus-motion-skill", "MIT", 50, "Skill that points DeepSeek at Remotion motion prompts."),
    ("youtube-motion-boards", "YouTube motion boards", "sirioberati", "sirioberati/YouTube-AI-Motion-Graphics", "MIT", 110, "HTML explainer boards synced to a Whisper transcript and exported with Chrome and FFmpeg."),
    ("claude-video-skills", "Claude Video Skills", "Neelshah1810", "Neelshah1810/Claude-Video-Skills", "MIT", 16, "Launch films, explainers, and data stories as HTML and MP4."),
    ("motion-dev-skill", "Motion.dev skill", "199 Biotechnologies", "199-biotechnologies/motion-dev-animations-skill", "MIT", 215, "Skill for Motion.dev web animation: springs, scroll, and gestures."),
    ("gbro-wait", "Claude motion", "whaleyxbt", "whaleyxbt/claude-motion", "MIT", 744, "Motion design toolkit covering review loops, sound, and web simulations."),
]
for slug, name, vendor, repo, license, stars, summary in skills:
    oss = license in ("MIT", "Apache-2.0", "BSD-2-Clause", "GPL-3.0", "MPL-2.0")
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ="skill",
        categories=["skills"],
        summary=summary,
        website=f"https://github.com/{repo}",
        repo=repo,
        oss=oss,
        license=license,
        stars=stars,
        stars_source="24fps.dev" if stars is not None else None,
        install=f"npx skills add {repo}",
        agents=["claude-code", "codex", "cursor"],
        has_api=False,
        free_tier=(f"Self-host. No license fee under {license}." if oss else None),
        sources=[FPS_SKILLS, SKILLS_SH, f"https://github.com/{repo}"],
    )

# Commercial products. Prices intentionally blank.
commercial = [
    ("heygen", "HeyGen", "HeyGen", "avatar", ["avatars", "editors"], "https://www.heygen.com", "Avatar and agent video platform. HyperFrames, the open-source framework, is a separate listing. API dollar rates were not on the pricing page captured 2026-11-03.", True, "https://www.producthunt.com/products/heygen"),
    ("synthesia", "Synthesia", "Synthesia", "avatar", ["avatars"], "https://www.synthesia.io", "Enterprise avatar video platform. No per-second price was captured.", False, None),
    ("hedra", "Hedra", "Hedra", "avatar", ["avatars"], "https://www.hedra.com", "Character and talking-head generation. Price left blank.", False, None),
    ("d-id", "D-ID", "D-ID", "avatar", ["avatars"], "https://www.d-id.com", "Talking-head and photo-animation API. Price left blank.", False, None),
    ("tavus", "Tavus", "Tavus", "avatar", ["avatars"], "https://www.tavus.io", "Replica and conversational video API. Price left blank.", False, None),
    ("colossyan", "Colossyan", "Colossyan", "avatar", ["avatars"], "https://www.colossyan.com", "Avatar training and workplace video. Price left blank.", False, None),
    ("argil", "Argil", "Argil", "avatar", ["avatars"], "https://www.argil.ai", "Avatar ads from a script. Price left blank.", False, None),
    ("descript", "Descript", "Descript", "editor", ["editors", "captions"], "https://www.descript.com", "Transcript-based editor for cuts, filler words, and studio sound. Price left blank.", False, None),
    ("captions", "Captions", "Captions", "captions", ["captions", "avatars"], "https://captions.ai", "Mobile editor for captions, clips, and talking avatars. Price left blank.", False, None),
    ("opus-clip", "Opus Clip", "Opus Clip", "captions", ["captions"], "https://www.opus.pro", "Turns long videos into short clips. Price left blank.", False, None),
    ("vizard", "Vizard", "Vizard", "captions", ["captions"], "https://vizard.ai", "Clipping and captions for long-form video. Price left blank.", False, None),
    ("submagic", "Submagic", "Submagic", "captions", ["captions"], "https://www.submagic.co", "Animated captions and short-form edits. Price left blank.", False, None),
    ("klap", "Klap", "Klap", "captions", ["captions"], "https://klap.app", "Clip finder for podcasts and YouTube. Price left blank.", False, None),
    ("veed", "VEED", "VEED", "editor", ["editors", "captions"], "https://www.veed.io", "Browser editor with captions, translate, and cleanup tools. Price left blank.", False, None),
    ("kapwing", "Kapwing", "Kapwing", "editor", ["editors", "captions"], "https://www.kapwing.com", "Browser editor for resize, captions, and smart cuts. Price left blank.", False, None),
    ("capcut", "CapCut", "ByteDance", "editor", ["editors", "templates"], "https://www.capcut.com", "Editor and template library used for short-form video. Price left blank.", False, None),
    ("invideo", "invideo", "invideo", "editor", ["editors", "templates"], "https://invideo.io", "Prompt-to-video editor with a stock and template library. Price left blank.", False, None),
    ("fliki", "Fliki", "Fliki", "editor", ["editors", "voice"], "https://fliki.ai", "Script to video with voice-over. Price left blank.", False, None),
    ("pictory", "Pictory", "Pictory", "editor", ["editors", "captions"], "https://pictory.ai", "Blog and zoom-recording to video, with captions. Price left blank.", False, None),
    ("elevenlabs", "ElevenLabs", "ElevenLabs", "voice", ["voice"], "https://elevenlabs.io", "Speech, voice cloning, and sound effects. The API page shows character and minute pricing, which is not a video per-second rate, so those fields are blank.", True, None),
    ("cartesia", "Cartesia", "Cartesia", "voice", ["voice"], "https://cartesia.ai", "Low-latency speech API used for real-time voice. Per-second video price does not apply. Speech price was not copied.", False, None),
    ("suno", "Suno", "Suno", "music", ["voice"], "https://suno.com", "Music generation. Not priced per video second.", False, None),
    ("udio", "Udio", "Udio", "music", ["voice"], "https://www.udio.com", "Music generation. Not priced per video second.", False, None),
    ("stable-audio", "Stable Audio", "Stability AI", "music", ["voice"], "https://stability.ai/stable-audio", "Stability's audio and music model. Video per-second fields left blank.", False, None),
    ("fish-audio", "Fish Audio", "Fish Audio", "voice", ["voice"], "https://fish.audio", "Speech and voice cloning API. Price left blank.", False, None),
    ("playht", "PlayHT", "PlayHT", "voice", ["voice"], "https://play.ht", "Text-to-speech API. Price left blank.", False, None),
    ("meshy", "Meshy", "Meshy", "3d", ["threed"], "https://www.meshy.ai", "Text and image to 3D meshes. Not a per-second video price.", False, None),
    ("tripo", "Tripo", "Tripo", "3d", ["threed"], "https://www.tripo3d.ai", "Image and text to 3D. Price left blank.", False, None),
    ("rodin", "Rodin", "Hyper3D", "3d", ["threed"], "https://hyper3d.ai", "Hyper3D Rodin image-to-3D. Price left blank.", False, None),
    ("trellis", "TRELLIS", "Microsoft", "3d", ["threed"], "https://github.com/microsoft/TRELLIS", "Microsoft's image-to-3D model. MIT on GitHub.", False, None),
    ("hunyuan3d", "Hunyuan3D 2", "Tencent", "3d", ["threed"], "https://github.com/Tencent-Hunyuan/Hunyuan3D-2", "Tencent's public Hunyuan3D 2 repository. No SPDX id from the GitHub API.", False, None),
    ("spline", "Spline", "Spline", "3d", ["threed", "templates"], "https://spline.design", "Browser 3D design tool with interactive embeds. Price left blank.", False, None),
    ("topaz-video", "Topaz Video AI", "Topaz Labs", "vfx", ["threed"], "https://www.topazlabs.com/topaz-video-ai", "Upscale, denoise, and frame interpolation for footage. Price left blank.", False, None),
    ("creatomate", "Creatomate", "Creatomate", "template", ["templates", "hosts"], "https://creatomate.com", "Template-based video render API. Price left blank.", False, None),
    ("json2video", "JSON2Video", "JSON2Video", "template", ["templates", "hosts"], "https://json2video.com", "JSON timeline to MP4 API. Price left blank.", False, None),
    ("plainly", "Plainly", "Plainly", "template", ["templates"], "https://www.plainlyvideos.com", "After Effects project templates rendered through an API. Price left blank.", False, None),
    ("rive", "Rive", "Rive", "template", ["templates", "frameworks"], "https://rive.app", "Interactive state-machine animation, exported into apps and video. Price left blank.", False, None),
    ("jitter", "Jitter", "Jitter", "template", ["templates", "editors"], "https://jitter.video", "Browser motion-design tool for interfaces and social posts. Price left blank.", False, None),
    ("lottiefiles", "LottieFiles", "LottieFiles", "template", ["templates"], "https://lottiefiles.com", "Marketplace and tools for Lottie motion. The motion-design skill is a separate listing.", False, None),
    ("bannerbear", "Bannerbear", "Bannerbear", "template", ["templates"], "https://www.bannerbear.com", "Image and video template API for generated marketing assets. Price left blank.", False, None),
    ("higgsfield", "Higgsfield", "Higgsfield", "editor", ["editors", "models"], "https://higgsfield.ai", "Camera-move and video generation product. An agent skill repo is listed on 24fps. Price left blank.", False, None),
    ("kaiber", "Kaiber", "Kaiber", "model", ["models", "editors"], "https://kaiber.ai", "Stylized video generation. Price left blank.", False, None),
    ("viggle", "Viggle", "Viggle", "avatar", ["avatars"], "https://viggle.ai", "Character animation that transfers motion onto a figure. Price left blank.", False, None),
    ("sync-labs", "Sync Labs", "Sync", "avatar", ["avatars"], "https://sync.so", "Lipsync API. Price left blank.", False, None),
    ("akool", "Akool", "Akool", "avatar", ["avatars", "editors"], "https://akool.com", "Face swap, avatar, and video translation tools. Price left blank.", False, None),
    ("cascadeur", "Cascadeur", "Nekki", "3d", ["threed"], "https://cascadeur.com", "AI-assisted character animation in 3D. Price left blank.", False, None),
]
for slug, name, vendor, typ, cats, website, summary, featured, ph in commercial:
    extra = {}
    if slug == "trellis":
        meta = {}
        apply_gh(meta, "trellis")
        extra = dict(
            repo=meta["repo"],
            oss=meta["oss"],
            license=meta["license"],
            stars=meta["stars"],
            stars_source=meta["stars_source"],
            free_tier=meta.get("free_tier"),
            sources=meta["sources"],
        )
    elif slug == "hunyuan3d":
        meta = {}
        apply_gh(meta, "hunyuan3d")
        extra = dict(
            repo=meta["repo"],
            oss=meta["oss"],
            license=meta["license"],
            stars=meta["stars"],
            stars_source=meta["stars_source"],
            sources=meta["sources"],
        )
    elif slug == "elevenlabs":
        extra = dict(
            price_notes="https://elevenlabs.io/pricing/api was fetched 2026-11-03. It prices speech in credits, characters, and minutes (the page showed roughly $0.04 and $0.08 per minute on plan cards). That is not a video per-second rate, so the 720p, 1080p, and 4K fields are blank.",
            sources=["https://elevenlabs.io", "https://elevenlabs.io/pricing/api"],
        )
    elif slug == "heygen":
        extra = dict(
            sources=["https://www.heygen.com", "https://www.producthunt.com/products/heygen"],
            price_notes="https://www.heygen.com/api-pricing was fetched 2026-11-03 and did not yield a per-second dollar rate.",
        )
    sources = extra.pop("sources", [website])
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ=typ,
        categories=cats,
        summary=summary,
        website=website,
        has_api=typ in ("avatar", "host", "template", "model", "voice", "music"),
        featured=featured,
        product_hunt=ph,
        sources=sources,
        **{k: v for k, v in extra.items() if k != "sources"},
    )

# Talking-head research repos
heads = [
    ("liveportrait", "LivePortrait", "Kuaishou", "liveportrait", "Portrait animation that transfers expression onto a still. Public repo, no SPDX id from the GitHub API."),
    ("sadtalker", "SadTalker", "OpenTalker", "sadtalker", "Audio-driven talking head. Public repo, no SPDX id from the GitHub API."),
    ("musetalk", "MuseTalk", "Tencent Lyra", "musetalk", "Real-time lipsync. Public repo, no SPDX id from the GitHub API."),
    ("wav2lip", "Wav2Lip", "Rudrabha", "wav2lip", "Lip-sync a face video to a new audio track. Public repo, no SPDX license from the GitHub API."),
    ("latentsync", "LatentSync", "ByteDance", "latentsync", "Latent lipsync model. Apache-2.0."),
    ("hallo", "Hallo", "Fudan", "hallo", "Audio-driven portrait animation. MIT."),
]
for slug, name, vendor, key, summary in heads:
    meta = {}
    apply_gh(meta, key)
    add(
        slug=slug,
        name=name,
        vendor=vendor,
        typ="avatar",
        categories=["avatars"],
        summary=summary,
        website=f"https://github.com/{meta['repo']}",
        repo=meta["repo"],
        oss=meta["oss"],
        license=meta["license"],
        stars=meta["stars"],
        stars_source=meta["stars_source"],
        free_tier=meta.get("free_tier"),
        has_api=False,
        sources=meta["sources"],
    )

# 24fps itself, as the motion library and MCP the directory cites.
add(
    slug="24fps",
    name="24fps",
    vendor="24fps",
    typ="template",
    categories=["templates", "skills"],
    summary="Library of AI-made motion graphics with prompts, plus an MCP server and a skill that searches the library before an agent writes a new film.",
    website="https://24fps.dev",
    install="npx skills add misbahsy/24fps-skills",
    agents=["claude-code", "codex", "cursor"],
    has_api=True,
    featured=True,
    supports_916=True,
    specs_note="The llms.txt index checked 2026-11-03 says the library includes 9:16 social clips. The MCP endpoint is https://24fps.dev/mcp.",
    sources=["https://24fps.dev/llms.txt", "https://24fps.dev/agents", FPS_SKILLS],
)


def main():
    slugs = [t["slug"] for t in tools]
    dupes = {s for s in slugs if slugs.count(s) > 1}
    if dupes:
        raise SystemExit(f"duplicate slugs: {dupes}")
    priced = [
        t["slug"]
        for t in tools
        if any(t[k] is not None for k in ("pricePerSec720", "pricePerSec1080", "pricePerSec4k", "pricePerSec"))
    ]
    # Every non-null price must cite the Runway page or explicitly be a note-only host.
    for t in tools:
        has_num = any(t[k] is not None for k in ("pricePerSec720", "pricePerSec1080", "pricePerSec4k", "pricePerSec"))
        if has_num and t["priceSource"] != RUNWAY:
            raise SystemExit(f"{t['slug']} has a price without the Runway source")
        if has_num and not t["priceNotes"]:
            raise SystemExit(f"{t['slug']} price missing notes")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(tools, indent=2) + "\n")
    print(f"wrote {len(tools)} tools to {OUT}")
    print(f"with a verified rate: {len(priced)}")
    from collections import Counter
    c = Counter(cat for t in tools for cat in t["categories"])
    print(dict(c))


if __name__ == "__main__":
    main()

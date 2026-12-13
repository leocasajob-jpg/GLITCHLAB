#!/usr/bin/env bash
# Builds GLITCHLAB_BRAND_KIT/ from the official identity (src/glitchlab/branding/Official.tsx + LogoFinal.tsx).
# Usage: bash scripts/brand/build_kit.sh   (re-run after any approved change; the guidelines PDF is built last)
set -euo pipefail
cd "$(dirname "$0")/../.."
K=GLITCHLAB_BRAND_KIT
Q=scripts/agent/quiet.sh
mkdir -p $K/01_PROFILE $K/02_LOGO_SYMBOL $K/03_LOGO_LOCKUPS $K/04_WATERMARK $K/05_BANNER $K/06_ANIMATION $K/07_GUIDELINES

still() { $Q npx remotion still "$1" "$2" --image-format=png >/dev/null && echo "  $2"; }

echo "audio"
python3 scripts/brand/build_sting_audio.py >/dev/null

echo "stills"
still KitProfile                $K/01_PROFILE/glitchlab-profile-1024.png
still KitSymbolTransparent      $K/02_LOGO_SYMBOL/glitchlab-symbol-transparent-2048.png
still KitSymbolBlack            $K/02_LOGO_SYMBOL/glitchlab-symbol-black-2048.png
still KitLockupHorizontal       $K/03_LOGO_LOCKUPS/glitchlab-horizontal-transparent.png
still KitLockupHorizontalBlack  $K/03_LOGO_LOCKUPS/glitchlab-horizontal-black.png
still KitLockupStacked          $K/03_LOGO_LOCKUPS/glitchlab-stacked-transparent.png
still KitLockupStackedBlack     $K/03_LOGO_LOCKUPS/glitchlab-stacked-black.png
still KitWatermarkColor         $K/04_WATERMARK/glitchlab-watermark-color-512.png
still KitWatermarkWhite         $K/04_WATERMARK/glitchlab-watermark-white-512.png
still KitBanner                 $K/05_BANNER/glitchlab-banner-2560x1440.png
still KitBannerGuides           $K/05_BANNER/glitchlab-banner-safe-zones.png
# YouTube accepts banners up to 6 MB: ship a high-quality JPG alongside the PNG
ffmpeg -v error -y -i $K/05_BANNER/glitchlab-banner-2560x1440.png -q:v 2 $K/05_BANNER/glitchlab-banner-2560x1440.jpg

echo "vector"
node scripts/brand/export_svg.mjs /tmp/glitchlab-svg >/dev/null
for f in glitchlab-symbol glitchlab-symbol-black; do cp /tmp/glitchlab-svg/$f.svg $K/02_LOGO_SYMBOL/; done
for f in glitchlab-horizontal glitchlab-horizontal-black glitchlab-horizontal-white-mono glitchlab-stacked glitchlab-stacked-black; do cp /tmp/glitchlab-svg/$f.svg $K/03_LOGO_LOCKUPS/; done
cp /tmp/glitchlab-svg/glitchlab-symbol-white-mono.svg $K/04_WATERMARK/
rm -rf /tmp/glitchlab-svg

echo "animation"
$Q npx remotion render LogoSting $K/06_ANIMATION/glitchlab-logo-sting-1080p.mp4 >/dev/null && echo "  mp4"
$Q npx remotion render LogoStingAlpha $K/06_ANIMATION/glitchlab-logo-sting-alpha-prores4444.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png >/dev/null && echo "  mov (alpha)"
cp public/glitchlab/brand/sting.wav $K/06_ANIMATION/glitchlab-logo-sting.wav

echo "guidelines"
node scripts/brand/build_guidelines.mjs

#!/usr/bin/env bash
# Build the landing page's pictures from the documentation screenshots.
#
# The screenshots are captured at 3840x2160, far heavier than a landing page
# should ship, and most of a 1920-wide window is empty space once it is drawn
# in half a column. Each picture is therefore a crop of the part worth
# showing, scaled down and saved as WebP. Run this again after re-capturing
# the screenshots; the results are checked in so the site build needs no
# image tools.
#
# Requires cwebp (brew install webp / apt install webp).
set -euo pipefail

cd "$(dirname "$0")/.."
src=screenshots
out=static/img/home
mkdir -p "$out"

# name  source[|fallback]  crop-x crop-y crop-w crop-h (source pixels)  output width
#
# A fallback is used, with a warning, when the first source has not been
# captured yet.
while read -r name sources x y w h width; do
  [ -z "$name" ] && continue
  source=${sources%%|*}
  if [ ! -f "$src/$source.png" ]; then
    fallback=${sources#*|}
    echo "  ! $source.png is missing, using $fallback.png for $name" >&2
    source=$fallback
  fi
  cwebp -quiet -q 82 -crop "$x" "$y" "$w" "$h" -resize "$width" 0 \
    "$src/$source.png" -o "$out/$name.webp"
  echo "  $out/$name.webp"
done <<'LIST'
hero-desktop-dark   appearance/home-dark|navigation/home-dashboard          0 0 3840 2160 1920
hero-desktop-light  appearance/home-light|appearance/home-teal-light        0 0 3840 2160 1920
hero-phone-dark     appearance/home-phone-dark|mobile/home-dashboard        0 0 1170 1992  585
hero-phone-light    appearance/home-phone-light|mobile/home-dashboard       0 0 1170 1992  585
phone-home          mobile/home-dashboard                                   0 0 1170 1992  585
reader         reader/comic-toolbar             0    0 3840 2160 1600
series         libraries/series-detail          0    0 2880 1620 1600
metadata       plugins/metadata-preview       560    0 2880 1900 1600
releases       releases/inbox-new               0    0 2880 1620 1600
search         search/advanced-results-books    0    0 3840 1900 1600
theme-light    appearance/home-teal-light       0    0 2880 1800 1400
theme-dark     appearance/home-ember-dark       0    0 2880 1800 1400
phone-series   mobile/series-list               0    0 1170 1992  585
phone-search   mobile/search-sheet              0    0 1170 1992  585
LIST

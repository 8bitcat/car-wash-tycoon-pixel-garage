#!/usr/bin/env bash
# Alla butiksbilder: 15 språk × iPhone 6,9" och iPad 13", plus köpbilden. Körs i bakgrunden (~40 min).
cd "$(dirname "$0")/.."
for enh in iphone69 ipad; do
  node tools/storebilder.mjs alla $enh || echo "FEL huvud $enh"
done
node tools/storebilder.mjs iap || echo "FEL iap"
python - <<'PY'
from PIL import Image
import glob
for p in glob.glob('app/store/skarmbilder/*/*.png'): Image.open(p).convert('RGB').save(p)   # ingen alfakanal i App Store
PY
echo STOREBILDER KLARA

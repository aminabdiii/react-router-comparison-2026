#!/usr/bin/env bash
# Run from the project root. Temporarily rename the detail routes and restore them.
set -eu
mkdir -p evidence
rr=apps/react-router/src/routes.ts
old='apps/tanstack/src/routes/products.$productId.tsx'
new='apps/tanstack/src/routes/items.$productId.tsx'
if [[ -e "$new" ]]; then
  echo "Route rename target already exists: $new" >&2
  exit 1
fi
backup=$(mktemp -d)
cp "$rr" "$backup/routes.ts"
cp "$old" "$backup/detail.tsx"
restore() {
  cp "$backup/routes.ts" "$rr"
  if [[ -f "$new" ]]; then
    mv "$new" "$backup/renamed-detail.tsx"
  fi
  cp "$backup/detail.tsx" "$old"
  npm run check --workspace react-router-dashboard >/dev/null 2>&1
  npm run build --workspace tanstack-router-dashboard >/dev/null 2>&1
  rm "$backup/routes.ts" "$backup/detail.tsx"
  if [[ -f "$backup/renamed-detail.tsx" ]]; then
    rm "$backup/renamed-detail.tsx"
  fi
  rmdir "$backup"
}
trap restore EXIT
sed -i 's@products/:productId@items/:productId@' "$rr"
mv "$old" "$new"
sed -i 's@/products/\$productId@/items/$productId@' "$new"
if npm run check --workspace react-router-dashboard > evidence/react-router-rename.txt 2>&1; then
  echo "Expected generated href() to reject the renamed route." >&2
  exit 1
fi
npm run build --workspace tanstack-router-dashboard >/dev/null 2>&1
if npm run check --workspace tanstack-router-dashboard > evidence/tanstack-rename.txt 2>&1; then
  echo "Expected typed Link to reject the renamed route." >&2
  exit 1
fi
grep -E 'ProductDetailsLink.tsx.*error TS' evidence/react-router-rename.txt evidence/tanstack-rename.txt

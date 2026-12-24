#!/usr/bin/env bash
# Publishes on GitHub, with its tag, each version that main had and that is newer than the last one published. The
# version is the one of vue-front/package.json, in the first merge that has it.
set -euo pipefail

is_newer() { [ "$1" != "$2" ] && [ "$(printf '%s\n' "$1" "$2" | sort -V | tail -1)" = "$1" ]; }

LAST=$(gh release list --limit 1000 --exclude-drafts --json tagName --jq '.[].tagName' |
  sed -nE 's/^v([0-9]+\.[0-9]+\.[0-9]+)$/\1/p' | sort -V | tail -1)
echo "Last published: ${LAST:-none}"
KNOWN=${LAST:-0.0.0}

while read -r COMMIT; do
  VERSION=$(git show "$COMMIT:vue-front/package.json" 2>/dev/null | jq -r .version) || continue
  is_newer "$VERSION" "$KNOWN" || continue
  KNOWN=$VERSION
  if gh release create "v$VERSION" --target "$COMMIT" --title "v$VERSION" --latest \
    --generate-notes ${LAST:+--notes-start-tag "v$LAST"}; then
    LAST=$VERSION
  else
    # GitHub refuses the older versions whose workflows are not the ones of now. They shouldn't hold the next ones
    echo "::warning::Publish v$VERSION by hand: $GITHUB_SERVER_URL/$GITHUB_REPOSITORY/releases/new?tag=v$VERSION&target=$COMMIT&title=v$VERSION"
  fi
done < <(git log --first-parent --reverse --format=%H)

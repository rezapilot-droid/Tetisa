#!/usr/bin/env bash
# ساخت/به‌روزرسانی دو مخزن مستقل محصول از همین مخزن منبع
# استفاده:
#   scripts/split-repos.sh --test          # فقط مخزن‌های محلی آزمایشی در /tmp
#   scripts/split-repos.sh <remote-mobayee> <remote-solhnameh>
# نمونه:
#   scripts/split-repos.sh git@github.com:USER/Mobayee-Studio.git git@github.com:USER/Solhnameh-Studio.git
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
SPLIT_TAG="arena-split"

split_folder () { # $1=folder
  local folder="$1"
  local sha
  sha="$(git log -1 --format='%H' -- "$folder")"
  git subtree split --prefix="$folder" "$sha"
}

push_repo () { # $1=folder  $2=remote
  local folder="$1" remote="$2" sha
  sha="$(split_folder "$folder")"
  echo "[$folder] subtree tip: $sha"
  if [ -n "${3:-}" ]; then
    git -C "$3" fetch -q "$ROOT" "$sha:refs/heads/main" 2>/dev/null || \
    git -C "$3" fetch -q "$ROOT" "$sha" && git -C "$3" update-ref refs/heads/main "$sha"
    echo "[$folder] → $3 (branch main)"
  else
    git push -f "$remote" "$sha:refs/heads/main"
    echo "[$folder] → $remote (branch main)"
  fi
}

if [ "${1:-}" = "--test" ]; then
  rm -rf /tmp/testrepos && mkdir -p /tmp/testrepos
  git init -q --bare /tmp/testrepos/Mobayee-Studio.git
  git init -q --bare /tmp/testrepos/Solhnameh-Studio.git
  push_repo mobayee x /tmp/testrepos/Mobayee-Studio.git
  push_repo solhnameh x /tmp/testrepos/Solhnameh-Studio.git
  git --git-dir=/tmp/testrepos/Mobayee-Studio.git ls-tree -r --name-only main | head -20
  echo "---"
  git --git-dir=/tmp/testrepos/Solhnameh-Studio.git ls-tree -r --name-only main | head -20
else
  [ $# -eq 2 ] || { echo "usage: $0 <remote-mobayee> <remote-solhnameh> | --test"; exit 2; }
  push_repo mobayee "$1"
  push_repo solhnameh "$2"
fi

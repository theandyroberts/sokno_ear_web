#!/usr/bin/env bash
# Freeze or thaw the Instagram posting cron on the VPS (the */15 line that runs
# scripts/ig-post.mjs). Andy froze it on 2026-12-11 ("freeze all new instagram posts until
# further notice"); his "Go ahead" on the dashboard move `instagram-restart` is what thaws it.
#
#   bash scripts/ig-freeze.sh status          frozen since <date> | posting
#   bash scripts/ig-freeze.sh freeze [note]   comment the line out, dated
#   bash scripts/ig-freeze.sh thaw            put the line back as it was
#   CRONTAB_FILE=<file> …                     act on a file instead of the live crontab (tests)
#
# Thawing the cron is not enough on its own: the week's queue must also be approved
# (node scripts/ig-approve.mjs <slug> --force) and INSTAGRAM_FROZEN set to false in
# scripts/ig-container.mjs, or the next staging will stage without approving again.
set -euo pipefail
cmd=${1:-status}
read_tab()  { if [ -n "${CRONTAB_FILE:-}" ]; then cat "$CRONTAB_FILE"; else crontab -l; fi; }
write_tab() { if [ -n "${CRONTAB_FILE:-}" ]; then cat > "$CRONTAB_FILE"; else crontab -; fi; }
tab=$(read_tab)
frozen_line=$(grep -E '^#FROZEN .*ig-post\.mjs' <<<"$tab" || true)
live_line=$(grep -E '^\*/15 .*ig-post\.mjs' <<<"$tab" || true)
case "$cmd" in
  status)
    if [ -n "$frozen_line" ]; then echo "frozen since $(sed -E 's/^#FROZEN ([0-9-]+).*/\1/' <<<"$frozen_line")";
    elif [ -n "$live_line" ]; then echo "posting";
    else echo "no ig-post line in the crontab" >&2; exit 1; fi ;;
  freeze)
    if [ -n "$frozen_line" ]; then echo "already frozen"; exit 0; fi
    [ -n "$live_line" ] || { echo "no ig-post line to freeze" >&2; exit 1; }
    note=${2:-frozen by ig-freeze.sh}
    sed -E "s|^(\*/15 .*ig-post\.mjs.*)$|#FROZEN $(date +%F) ($note) \1|" <<<"$tab" | write_tab
    echo "frozen $(date +%F)" ;;
  thaw)
    if [ -n "$live_line" ]; then echo "already posting"; exit 0; fi
    [ -n "$frozen_line" ] || { echo "no frozen ig-post line to thaw" >&2; exit 1; }
    sed -E 's|^#FROZEN [^*]*(\*/15 .*ig-post\.mjs.*)$|\1|' <<<"$tab" | write_tab
    echo "posting again" ;;
  *) echo "usage: ig-freeze.sh status|freeze [note]|thaw" >&2; exit 1 ;;
esac

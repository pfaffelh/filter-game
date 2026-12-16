#!/usr/bin/env bash
# On the server (without root, on lean.mathematik.uni-freiburg.de beside the probability game, whose
# nginx serves the sites): the filter game at /fg/, with a bridge of its own (server/bridge.py as the
# user service fg-bridge, port 8093; the probability game's server/nginx.conf passes /fg/lean/ to it).
#   ~/lean/filter-game/            this repository, branch main
#   ~/lean/sites/fg/               the built site
#   ~/lean/fg-allowed.txt, ~/lean/fg-contexts/   the contexts the bridge accepts, and elaborates ahead
#   ~/lean/fg-events.jsonl         what players do (server/stats.py)
# The journal (~/lean/journal, with all of Mathlib from the cache) and the REPL (~/lean/repl) are the
# probability game's; this game must have the same Lean version.
# Usage: ~/lean/filter-game/deploy/fg.sh   (--start the first time; the first time of all, it clones
# the repository into ~/lean/filter-game)
set -euo pipefail
L=$HOME/lean
export PATH=$HOME/bin:$HOME/.elan/bin:$PATH
N=$L/filter-game
[ -d $N ] || git clone -q https://github.com/pfaffelh/filter-game.git $N
# bash reads a script while it runs it: after the update, the rest is done by the new version
if [ -z "${FG_PULLED:-}" ]; then
  git -C $N fetch -q origin && git -C $N checkout -q -B main origin/main
  FG_PULLED=1 exec $N/deploy/fg.sh "$@"
fi
if [ "$(cat $N/lean-toolchain)" != "$(cat $L/repl/lean-toolchain)" ]; then
  echo "the filter game ($(cat $N/lean-toolchain)) and the REPL ($(cat $L/repl/lean-toolchain)) differ in their Lean version" >&2; exit 1
fi
mkdir -p $L/sites
(cd $N && lake build > $L/sites/build-fg.log 2>&1) || { grep -E '^error' $L/sites/build-fg.log | head -20; exit 1; }
rm -rf $N/_out/html-multi && (cd $N && lake exe filtergame > /dev/null)
rm -rf $L/sites/fg.new && cp -r $N/_out/html-multi $L/sites/fg.new && cp -r $N/FilterGame/img $L/sites/fg.new/img
rm -rf $L/sites/fg.old && { [ -d $L/sites/fg ] && mv $L/sites/fg $L/sites/fg.old || true; } && mv $L/sites/fg.new $L/sites/fg && rm -rf $L/sites/fg.old
# (the sitemap of the whole site, with the pages of this game: the probability game's server/sitemap.py)
[ -f $L/probability-game/server/sitemap.py ] && python3 $L/probability-game/server/sitemap.py $L/sites || true
(cd $N && sha256sum Lean/*.lean) > $L/fg-allowed.txt
rm -rf $L/fg-contexts && mkdir -p $L/fg-contexts
for f in $N/Lean/*.lean; do cp "$f" "$L/fg-contexts/$(sha256sum "$f" | cut -c1-16).lean"; done

mkdir -p ~/.config/systemd/user && cp $N/deploy/fg-bridge.service ~/.config/systemd/user/
systemctl --user daemon-reload
stamp=$(cat $L/fg-allowed.txt $N/server/bridge.py $N/deploy/fg-bridge.service $L/repl/.lake/build/bin/repl | sha256sum)-$(git -C $L/journal rev-parse HEAD)
if [ "${1:-}" = --start ]; then
  systemctl --user enable fg-bridge && systemctl --user restart fg-bridge && echo "$stamp" > $L/fg-bridge.stamp
elif [ "$stamp" != "$(cat $L/fg-bridge.stamp 2>/dev/null)" ]; then
  systemctl --user restart fg-bridge && echo "$stamp" > $L/fg-bridge.stamp
else
  echo "bridge unchanged: not restarted"
fi
systemctl --user --no-pager status fg-bridge | grep -E '●|Active' || true

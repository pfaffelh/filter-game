# The Filter Game

Online at https://lean.mathematik.uni-freiburg.de/fg/ (the branch `main`).

Filters are the language in which Mathlib speaks about limits. In this game you learn what a filter
is, build some yourself, and see how proofs about limits and continuity become short with them. It
assumes the basic tactics of Lean, as in the Natural Number Game or the
[Probability Game](https://lean.mathematik.uni-freiburg.de/pg/).

The machinery (a static [Verso](https://github.com/leanprover/verso) site, `FilterGame/game.js` for the
stage, `server/bridge.py` with a pool of [Lean REPLs](https://github.com/leanprover-community/repl))
is copied from the [Probability Game](https://github.com/pfaffelh/probability-game); its README explains
it. The Lean base is Mathlib (`import Mathlib.Topology.Instances.Real.Lemmas` and
`import Mathlib.Order.Filter.AtTopBot.Archimedean`); the rules of the game
are in `Lean/Rules.lean`.

## Worlds

See `PLAN.md`.

## Sources

The exercises follow *Mathematics in Lean* (Jeremy Avigad, Patrick Massot; chapter Topology, section
Filters; Apache 2.0) and *Formalising Mathematics* (Bhavik Mehta, Kevin Buzzard; section Filters;
Apache 2.0), and the exercise sheets 2.6-a (limits with ε and N) and 2.6-b (filters) of Peter
Pfaffelhuber's Lean course at the University of Freiburg, https://pfaffelh.github.io/leancourse/, which
the game replaces: every level from a sheet names its exercise ("Source: Lean course, sheet 2.6-b,
exercise 21"). `PLAN.md` maps the exercises to the levels.

## Working on it

```bash
lake build && lake exe filtergame          # the site in _out/html-multi
KEEPGOING=1 ./check-proofs.sh              # every :::solution in Lean (in ~/Code/lean/journal)
python3 tests/uses.py                       # the inventory of each level, from its solutions
python3 tests/sigs.py                       # the full statements of the inventory
cd tests && BASE=… BACKEND=… node playthrough.mjs
```

On the server: `~/lean/filter-game/deploy/fg.sh` (see there).

## License

Copyright 2026 Peter Pfaffelhuber. Licensed under the Apache License, Version 2.0 (see `LICENSE`).

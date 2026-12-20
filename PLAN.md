# Plan of the filter game

Main goal (the user, 2026-12-14): to see that many proofs become simpler with filters.

| # | World | Content | Sources | Boss |
|---|---|---|---|---|
| 0 | Sets (`Set α`) | ⊆, ∩, univ, preimage, ext | | preimage of an intersection |
| 1 | Filters (`Filter α`) | the three axioms given, consequences | FM S1 | `inter_mem_iff` |
| 2 | Building Filters | principal, cofinite, atTop on ℕ, each axiom a level | MIL 1, 2; FM S1, S3 | intersections in atTop |
| 3 | Order | `le_def`, `principal_mono`, `le_principal_iff`, supremum | FM S2 | supremum is least upper bound |
| 4 | Eventually (ℕ) | `∀ᶠ`, `of_forall`, `mono`, `and`, `filter_upwards`, `eventually_atTop`, `∃ᶠ`; first with max, then without | FM S4, L11, MIL | MIL `hP hQ hR`; FM without max |
| 5 | Map and Limit | `map`, `Tendsto` (L11's five steps), `map_map`, `map_mono` | FM S4, L11, MIL 3 | composition of `Tendsto` |
| 6 | Continuity | continuity as `Tendsto f (𝓝 x) (𝓝 (f x))`; composition, ε-δ first, then with filters | (user) | composition of continuous maps |
| 7 | Limits in ℝ | `𝓝`, ε-N, `tendsto_congr'`, `comap`, products | MIL 4, FM S4, 2.6-a, 2.6-b | MIL 4 (ℝ × ℝ) |
| 8 | Limit Theorems | `tendsto_order`; `-`, `c *`, `1/n`, uniqueness, squeeze | 2.6-a, 2.6-b | bounded times zero |
| 9 | Closure | `ClusterPt`, `NeBot`, `mem_closure_iff_clusterPt` | MIL 5 | MIL 5 |
| + | Cofinite (extra) | cofinite = ⊥ on finite types, = atTop on ℕ, ≠ on ℤ, not principal | FM S3 | not principal |

Done (2026-12-14): worlds 0–7 (Order 8, Eventually 9, Map and Limit 7, Continuity 6, Limits in ℝ 7 levels).
Since 2026-12-20 (the user's plan to replace the sheets 2.6-a and 2.6-b of the Lean course in week 14):
24 levels more, 87 in all: Order 9, Eventually 12 (`∃ᶠ`), Map and Limit 13 (`map` by hand, `mapˢ`;
sequences to infinity), Limits in ℝ 10 (the course's definition with `|·|`, the sum with ε and N), and
the new world 8 Limit Theorems (11). Open: 9 Closure (optional), Cofinite (extra; the level
`cofinite ≤ atTop` of Order would move there).

## The sheets 2.6-a and 2.6-b

Every level from a sheet names it in its text ("Source: Lean course, sheet 2.6-b, exercise 21").

| Sheet | Exercise → world.level |
|---|---|
| 2.6-a | 1→8.3 · 2→8.2 · 3→8.7 · 4→7.8 (ε-N), 7.9 (filters) · 5→8.5 · 6→8.4 · 7→8.11 · 8→8.6 · 9→8.8 · 10→8.9 |
| 2.6-b | 1→1.4 · 2→3.3 (rule `mem_principal`) · 3→(3.3) · 4→world 1 (rule `mem_of_superset`) · 5→1.1 · 6, 7, 9→4.8 · 8→4.9 · 10→4.5 · 11→4.4 · 12→(4.3) · 13→4.6, 4.7 · 14→5.9 · 15→5.10 · 16→5.11 · 17→7.1 · 18→7.9 · 19→8.1 · 20→7.6 · 21→8.10 · 22→2.1–2.4 · 23→2.5–2.7 · 24→2.8–2.10 (only ℕ) · 25→5.1–5.4 · 26→3.4 · 27→3.3 · 28→3.7 · 29→3.6 · 30→3.5 · 31→4.11 · 32→7.2 |

Not levels of their own: 2.6-b 2 and 3 (the rule `mem_principal` of 3.3), 6, 7, 9 (cases of 4.8), 12 (a
case of 4.3), 24 (the proof of 2.8–2.10 on a linear order); 2.6-a 3 with ε and N (8.7 composes
`n ↦ (n : ℝ)` and `x ↦ x⁻¹`; the Archimedean argument would need fractions and casts the game has no
tactics for).

Changes from the plan: the game refuses `by` inside a line, so no `(by omega)`, `(by linarith)`: 4.9
gives `omega` the implication `h1 := hN (2 * N + 1)`; 8.9 (uniqueness) takes `Eventually.and` of the two
bounds at the midpoint (`left_lt_add_div_two`, `add_div_two_lt_right`), `Eventually.exists` and
`linarith`, instead of `filter_upwards` into `False`; 8.6 (`c *`) builds the pair with `have h1 : … := …` (Lean cannot find the
constant of `tendsto_const_nhds` otherwise); the lemma of 4.9 is the game's `evens_notMem_atTop`;
`tendsto_one_div_atTop_nhds_zero_nat` and `tendsto_one_div_add_atTop_nhds_zero_nat` are proved in
`Lean/Rules.lean`, as Mathlib's are in a file the game does not import.

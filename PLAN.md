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
| 7 | Limits in ℝ | `𝓝`, ε-N, `tendsto_congr'`, `comap`, products | MIL 4, FM S4 | MIL 4 (ℝ × ℝ) |
| 8 | Limit Theorems | `tendsto_order`; `-`, `c *`, `1/n`, uniqueness, squeeze | | bounded times zero |
| 9 | Closure | `ClusterPt`, `NeBot`, `mem_closure_iff_clusterPt` | MIL 5 | MIL 5 |
| + | Cofinite (extra) | cofinite = ⊥ on finite types, = atTop on ℕ, ≠ on ℤ, not principal | FM S3 | not principal |

Done (2026-12-14): worlds 0–7 (Order 8, Eventually 9, Map and Limit 7, Continuity 6, Limits in ℝ 7 levels).
Since 2026-12-20:
24 levels more, 87 in all: Order 9, Eventually 12 (`∃ᶠ`), Map and Limit 13 (`map` by hand, `mapˢ`;
sequences to infinity), Limits in ℝ 10 (the definition with `|·|`, the sum with ε and N), and
the new world 8 Limit Theorems (11). Open: 9 Closure (optional), Cofinite (extra; the level
`cofinite ≤ atTop` of Order would move there).
Since 2026-12-26 a boss brings nothing new: a preparation level before the bosses of Building (the
maximum), Continuity (`continuous_id`), Limits in ℝ (`Tendsto.mul`) and two before that of Limit Theorems
(`-(M * |v n|)` tends to 0; bounded times anything): 93 levels (Order 10, 2026-12-27), Building 11, Continuity 7, Limits in ℝ 11,
Limit Theorems 13.

Changes from the plan: the game refuses `by` inside a line, so no `(by omega)`, `(by linarith)`: 4.9
gives `omega` the implication `h1 := hN (2 * N + 1)`; 8.9 (uniqueness) takes `Eventually.and` of the two
bounds at the midpoint (`left_lt_add_div_two`, `add_div_two_lt_right`), `Eventually.exists` and
`linarith`, instead of `filter_upwards` into `False`; 8.6 (`c *`) builds the pair with `have h1 : … := …` (Lean cannot find the
constant of `tendsto_const_nhds` otherwise); the lemma of 4.9 is the game's `evens_notMem_atTop`;
`tendsto_one_div_atTop_nhds_zero_nat` and `tendsto_one_div_add_atTop_nhds_zero_nat` are proved in
`Lean/Rules.lean`, as Mathlib's are in a file the game does not import.

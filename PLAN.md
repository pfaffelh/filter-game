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
| 8 | Closure | `ClusterPt`, `NeBot`, `mem_closure_iff_clusterPt` | MIL 5 | MIL 5 |
| + | Cofinite (extra) | cofinite = ⊥ on finite types, = atTop on ℕ, ≠ on ℤ, not principal | FM S3 | not principal |

Done (2026-12-14): worlds 0–7 (Order 8, Eventually 9, Map and Limit 7, Continuity 6, Limits in ℝ 7 levels). Open: 8 Closure (optional), Cofinite (extra).

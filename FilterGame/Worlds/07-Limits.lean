import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Limits in ℝ" =>

%%%
htmlSplit := .never
number := false
file := "Limits"
%%%

::::hint (anchor := "intro")
:::en
A sequence `u : ℕ → ℝ` converges to `a` when `Tendsto u atTop (𝓝 a)`. The usual proofs of limit
theorems juggle `ε`, `N` and `max`; with filters they are compositions. In Lean:
:::

:::de
Eine Folge `u : ℕ → ℝ` konvergiert gegen `a`, wenn `Tendsto u atTop (𝓝 a)`. Die üblichen Beweise der
Grenzwertsätze jonglieren mit `ε`, `N` und `max`; mit Filtern sind es Verkettungen. In Lean:
:::

```
Metric.tendsto_atTop :
  Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε
```
::::

::::leanonly (proof := "(c : ℝ) : Tendsto (fun n : ℕ => c) atTop (𝓝 c)") (lemma := "tendsto_const_nhds") (new := "Metric.tendsto_atTop, dist_self") (uses := "Metric.tendsto_atTop, dist_self, exact, intro, rw, use")
:::en
*A constant sequence.* `dist_self x : dist x x = 0`.
:::

:::de
*Eine konstante Folge.* `dist_self x : dist x x = 0`.
:::

:::solution
```
rw [Metric.tendsto_atTop]
intro ε hε
use 0
intro n hn
rw [dist_self]
exact hε
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "Metric.tendsto_atTop, le_trans, le_max_left, le_max_right, tendsto_const_nhds, inter_mem_atTopSets, atTopSets_of_superset, mem_atTopSets, exact, intro, obtain, rw, use")
:::en
*Equal from some N on: the usual way.*
:::

:::de
*Gleich ab einem N: wie üblich.*
:::

:::solution
```
rw [Metric.tendsto_atTop] at *
intro ε hε
obtain ⟨N, hN⟩ := h
obtain ⟨M, hM⟩ := hu ε hε
use max N M
intro n hn
rw [← hN n (le_trans (le_max_left N M) hn)]
exact hM n (le_trans (le_max_right N M) hn)
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G : Filter β} {u v : α → β} (h : ∀ᶠ n in F, u n = v n) (hu : Tendsto u F G) : Tendsto v F G") (lemma := "Tendsto.congr'") (new := "") (uses := "tendsto_def, mem_preimage, tendsto_const_nhds, preimage_comp, preimage_id, preimage_inter, exact, filter_upwards, intro, rw")
:::en
*The same with filters,* for all filters.
:::

:::de
*Dasselbe mit Filtern,* für alle Filter.
:::

:::solution
```
rw [tendsto_def] at *
intro S hS
filter_upwards [hu S hS, h] with n hn e
rw [mem_preimage, ← e]
exact hn
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "eventually_atTop, Tendsto.congr', tendsto_const_nhds, tendsto_def, preimage_comp, preimage_id, exact, rw")
:::en
*The second level once more.*
:::

:::de
*Das zweite Level noch einmal.*
:::

:::solution
```
rw [← eventually_atTop] at h
exact Tendsto.congr' h hu
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hφ : StrictMono φ) : Tendsto (u ∘ φ) atTop (𝓝 a)") (new := "StrictMono.tendsto_atTop") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.congr', tendsto_const_nhds, tendsto_def, preimage_comp, apply, exact")
:::en
*Subsequences.* `StrictMono.tendsto_atTop : StrictMono φ → Tendsto φ atTop atTop`.
:::

:::de
*Teilfolgen.* `StrictMono.tendsto_atTop : StrictMono φ → Tendsto φ atTop atTop`.
:::

:::solution
```
exact Tendsto.comp hu (StrictMono.tendsto_atTop hφ)
```
:::
:::solution
```
apply Tendsto.comp hu
exact StrictMono.tendsto_atTop hφ
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n + v n) atTop (𝓝 (a + b))") (lemma := "Tendsto.add") (new := "Tendsto.prodMk_nhds, tendsto_add, have") (uses := "Tendsto.prodMk_nhds, Tendsto.comp, tendsto_add, Tendsto.congr', tendsto_const_nhds, StrictMono.tendsto_atTop, tendsto_def, exact, have")
:::en
*The sum,* without `ε/2`: `(u n, v n)` converges to `(a, b)`, and `+` is continuous.
`have h := …` keeps a statement.
:::

:::de
*Die Summe,* ohne `ε/2`: `(u n, v n)` konvergiert gegen `(a, b)`, und `+` ist stetig.
`have h := …` merkt sich eine Aussage.
:::

:::solution
```
have h1 := Tendsto.prodMk_nhds hu hv
have h2 := Tendsto.comp tendsto_add h1
exact h2
```
:::
:::solution
```
have h := Tendsto.comp tendsto_add (Tendsto.prodMk_nhds hu hv)
exact h
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) (hφ : StrictMono φ) : Tendsto (fun n => u (φ n) * v n) atTop (𝓝 (a * b))") (new := "tendsto_mul") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.prodMk_nhds, tendsto_mul, Tendsto.add, Tendsto.congr', tendsto_add, tendsto_const_nhds, exact, have")
:::en
*Boss: a product with a subsequence.*
:::

:::de
*Boss: ein Produkt mit einer Teilfolge.*
:::

:::solution
```
have h1 := Tendsto.comp hu (StrictMono.tendsto_atTop hφ)
have h2 := Tendsto.prodMk_nhds h1 hv
have h3 := Tendsto.comp tendsto_mul h2
exact h3
```
:::
::::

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

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) : (∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |u n - a| < ε) ↔ Tendsto u atTop (𝓝 a)") (new := "Real.dist_eq, simp") (uses := "Metric.tendsto_atTop, Real.dist_eq, tendsto_const_nhds, dist_self, constructor, exact, intro, rfl, rw, simp")
:::en
*The definition with `ε` and `N`,* with `|u n - a|` in place of `dist (u n) a`. `Real.dist_eq x y : dist x y = |x - y|`. `simp [h]` rewrites with `h` also under `∀` and `∃`, where `rw` cannot.
:::

:::de
*Die Definition mit `ε` und `N`,* mit `|u n - a|` statt `dist (u n) a`. `Real.dist_eq x y : dist x y = |x - y|`. `simp [h]` schreibt mit `h` auch unter `∀` und `∃` um, wo `rw` es nicht kann.
:::

:::solution
```
rw [Metric.tendsto_atTop]
simp [Real.dist_eq]
```
:::
:::solution
```
rw [Metric.tendsto_atTop]
rfl
```
:::
:::solution
```
rw [Metric.tendsto_atTop]
constructor
intro h ε hε
exact h ε hε
intro h ε hε
exact h ε hε
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "Metric.tendsto_atTop, le_trans, le_max_left, le_max_right, tendsto_const_nhds, inter_mem_atTopSets, atTopSets_of_superset, mem_atTopSets, exact, have, intro, obtain, rw, use")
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
:::solution
```
rw [Metric.tendsto_atTop] at *
intro ε hε
obtain ⟨N, hN⟩ := h
obtain ⟨M, hM⟩ := hu ε hε
use max N M
intro n hn
have h1 := hM n (le_trans (le_max_right N M) hn)
rw [hN n (le_trans (le_max_left N M) hn)] at h1
exact h1
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G : Filter β} {u v : α → β} (h : ∀ᶠ n in F, u n = v n) (hu : Tendsto u F G) : Tendsto v F G") (lemma := "Tendsto.congr'") (new := "") (uses := "tendsto_def, mem_preimage, Eventually.mono, Eventually.and, tendsto_const_nhds, preimage_comp, preimage_id, preimage_univ, apply, exact, filter_upwards, intro, rw")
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
:::solution
```
rw [tendsto_def] at *
intro S hS
filter_upwards [hu S hS, h] with n hn e
rw [mem_preimage, e] at hn
exact hn
```
:::
:::solution
```
rw [tendsto_def] at *
intro S hS
apply Eventually.mono (Eventually.and (hu S hS) h)
intro n hn
rw [← hn.2]
exact hn.1
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "eventually_atTop, Tendsto.congr', tendsto_const_nhds, tendsto_def, preimage_comp, preimage_id, apply, exact, rw")
:::en
*Equal from some N on, once more.*
:::

:::de
*Gleich ab einem N, noch einmal.*
:::

:::solution
```
rw [← eventually_atTop] at h
exact Tendsto.congr' h hu
```
:::
:::solution
```
exact Tendsto.congr' (eventually_atTop.mpr h) hu
```
:::
:::solution
```
rw [← eventually_atTop] at h
apply Tendsto.congr' h
exact hu
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => u (n + 1)) atTop (𝓝 a)") (new := "") (uses := "Tendsto.comp, tendsto_add_atTop_nat, Tendsto.congr', tendsto_const_nhds, tendsto_def, preimage_comp, apply, exact")
:::en
*Shifted by one:* `u` after `n ↦ n + 1`.
:::

:::de
*Um eins verschoben:* `u` nach `n ↦ n + 1`.
:::

:::solution
```
exact Tendsto.comp hu (tendsto_add_atTop_nat 1)
```
:::
:::solution
```
exact hu.comp (tendsto_add_atTop_nat 1)
```
:::
:::solution
```
apply Tendsto.comp hu
exact tendsto_add_atTop_nat 1
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hφ : StrictMono φ) : Tendsto (u ∘ φ) atTop (𝓝 a)") (new := "StrictMono.tendsto_atTop") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.congr', tendsto_const_nhds, tendsto_add_atTop_nat, tendsto_def, apply, exact, have")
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
:::solution
```
have h := StrictMono.tendsto_atTop hφ
exact Tendsto.comp hu h
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |u n - a| < ε) (hv : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |v n - b| < ε) : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |u n + v n - (a + b)| < ε") (new := "abs_lt, half_pos, linarith") (uses := "half_pos, le_trans, le_max_left, le_max_right, abs_lt, Tendsto.congr', tendsto_const_nhds, inter_mem_atTopSets, atTopSets_of_superset, constructor, have, intro, linarith, obtain, rw, use")
:::en
*The sum, the usual way:* with `ε / 2` and `max`. `half_pos : 0 < ε → 0 < ε / 2`, `abs_lt : |x| < c ↔ -c < x ∧ x < c`. `linarith` closes a goal `<`, `≤` or `=` that follows from the assumptions by adding them up.
:::

:::de
*Die Summe, wie üblich:* mit `ε / 2` und `max`. `half_pos : 0 < ε → 0 < ε / 2`, `abs_lt : |x| < c ↔ -c < x ∧ x < c`. `linarith` schließt ein Ziel `<`, `≤` oder `=`, das durch Addieren der Annahmen folgt.
:::

:::solution
```
intro ε hε
obtain ⟨N₁, h₁⟩ := hu (ε / 2) (half_pos hε)
obtain ⟨N₂, h₂⟩ := hv (ε / 2) (half_pos hε)
use max N₁ N₂
intro n hn
have a1 := h₁ n (le_trans (le_max_left N₁ N₂) hn)
have a2 := h₂ n (le_trans (le_max_right N₁ N₂) hn)
rw [abs_lt] at a1 a2 ⊢
obtain ⟨a1l, a1r⟩ := a1
obtain ⟨a2l, a2r⟩ := a2
constructor
linarith
linarith
```
:::
:::solution
```
intro ε hε
obtain ⟨N₁, h₁⟩ := hu (ε / 2) (half_pos hε)
obtain ⟨N₂, h₂⟩ := hv (ε / 2) (half_pos hε)
use max N₁ N₂
intro n hn
have a1 := h₁ n (le_trans (le_max_left N₁ N₂) hn)
have a2 := h₂ n (le_trans (le_max_right N₁ N₂) hn)
rw [abs_lt] at a1 a2
rw [abs_lt]
obtain ⟨a1l, a1r⟩ := a1
obtain ⟨a2l, a2r⟩ := a2
constructor
linarith
linarith
```
:::
:::solution
```
intro ε hε
obtain ⟨N₁, h₁⟩ := hu (ε / 2) (half_pos hε)
obtain ⟨N₂, h₂⟩ := hv (ε / 2) (half_pos hε)
use max N₁ N₂
intro n hn
have a1 := h₁ n (le_trans (le_max_left N₁ N₂) hn)
have a2 := h₂ n (le_trans (le_max_right N₁ N₂) hn)
rw [abs_lt] at a1 a2 ⊢
constructor
linarith
linarith
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n + v n) atTop (𝓝 (a + b))") (lemma := "Tendsto.add") (new := "Tendsto.prodMk_nhds, tendsto_add") (uses := "Tendsto.prodMk_nhds, Tendsto.comp, tendsto_add, Tendsto.congr', tendsto_const_nhds, abs_lt, half_pos, exact, have")
:::en
*The sum,* without `ε/2`: `(u n, v n)` converges to `(a, b)`, and `+` is continuous.
:::

:::de
*Die Summe,* ohne `ε/2`: `(u n, v n)` konvergiert gegen `(a, b)`, und `+` ist stetig.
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

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n * v n) atTop (𝓝 (a * b))") (lemma := "Tendsto.mul") (new := "tendsto_mul") (uses := "Tendsto.prodMk_nhds, Tendsto.comp, tendsto_mul, Tendsto.add, Tendsto.congr', tendsto_add, abs_lt, exact, have")
:::en
*The product.* `*` is continuous: `tendsto_mul : Tendsto (fun p => p.1 * p.2) (𝓝 (a, b)) (𝓝 (a * b))`.
:::

:::de
*Das Produkt.* `*` ist stetig: `tendsto_mul : Tendsto (fun p => p.1 * p.2) (𝓝 (a, b)) (𝓝 (a * b))`.
:::

:::solution
```
have h1 := Tendsto.prodMk_nhds hu hv
have h2 := Tendsto.comp tendsto_mul h1
exact h2
```
:::
:::solution
```
have h := Tendsto.comp tendsto_mul (Tendsto.prodMk_nhds hu hv)
exact h
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) (hφ : StrictMono φ) : Tendsto (fun n => u (φ n) * v n) atTop (𝓝 (a * b))") (new := "") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.prodMk_nhds, tendsto_mul, Tendsto.mul, Tendsto.add, tendsto_add, abs_lt, Tendsto.congr', exact, have")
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
:::solution
```
have h1 := Tendsto.comp hu (StrictMono.tendsto_atTop hφ)
exact Tendsto.mul h1 hv
```
:::
:::solution
```
exact Tendsto.mul (Tendsto.comp hu (StrictMono.tendsto_atTop hφ)) hv
```
:::
::::

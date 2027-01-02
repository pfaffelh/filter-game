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
theorems juggle `ε`, `N` and `max`; with filters they are compositions. First you show that the filter statement is the one with `ε` and `N`:
:::

:::de
Eine Folge `u : ℕ → ℝ` konvergiert gegen `a`, wenn `Tendsto u atTop (𝓝 a)`. Die üblichen Beweise der
Grenzwertsätze jonglieren mit `ε`, `N` und `max`; mit Filtern sind es Verkettungen. Zuerst zeigst du, dass die Aussage mit Filtern die mit `ε` und `N` ist:
:::

```
Metric.tendsto_atTop :
  Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε
```
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) : Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε") (lemma := "Metric.tendsto_atTop") (new := "") (uses := "tendsto_def, Metric.ball_mem_nhds, mem_atTop_sets, Metric.mem_nhds_iff, mem_preimage, Metric.mem_ball, mem_cofinite, preimage_comp, preimage_id, preimage_univ, finite_Iio, apply, constructor, exact, have, intro, obtain, rw, use")
:::en
*ε and N, from the filters.* As `continuousAt_iff_eps_delta` in Continuity, now with `atTop` in place of `𝓝 x`.
:::

:::de
*ε und N, aus den Filtern.* Wie `continuousAt_iff_eps_delta` in „Stetigkeit“, jetzt mit `atTop` statt `𝓝 x`.
:::

:::solution
```
constructor
intro h ε hε
rw [tendsto_def] at h
have h1 := h _ (Metric.ball_mem_nhds a hε)
rw [mem_atTop_sets] at h1
obtain ⟨N, hN⟩ := h1
use N
intro n hn
exact hN n hn
intro h
rw [tendsto_def]
intro S hS
rw [Metric.mem_nhds_iff] at hS
rw [mem_atTop_sets]
obtain ⟨ε, hε, hS2⟩ := hS
obtain ⟨N, hN⟩ := h ε hε
use N
intro n hn
apply hS2
exact hN n hn
```
:::
:::solution
```
constructor
intro h ε hε
rw [tendsto_def] at h
have h1 := h _ (Metric.ball_mem_nhds a hε)
rw [mem_atTop_sets] at h1
obtain ⟨N, hN⟩ := h1
use N
intro n hn
have h2 := hN n hn
rw [mem_preimage, Metric.mem_ball] at h2
exact h2
intro h
rw [tendsto_def]
intro S hS
rw [Metric.mem_nhds_iff] at hS
rw [mem_atTop_sets]
obtain ⟨ε, hε, hS2⟩ := hS
obtain ⟨N, hN⟩ := h ε hε
use N
intro n hn
rw [mem_preimage]
apply hS2
rw [Metric.mem_ball]
exact hN n hn
```
:::
::::

::::leanonly (proof := "(c : ℝ) : Tendsto (fun n : ℕ => c) atTop (𝓝 c)") (lemma := "tendsto_const_nhds") (new := "dist_self") (uses := "Metric.tendsto_atTop, dist_self, tendsto_def, Metric.mem_nhds_iff, mem_atTop_sets, mem_preimage, Metric.mem_ball, mem_cofinite, preimage_comp, preimage_id, preimage_univ, finite_Iio, apply, exact, intro, obtain, rw, use")
:::en
*A constant sequence.*
:::

:::de
*Eine konstante Folge.*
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
:::solution
```
rw [tendsto_def]
intro s hs
rw [Metric.mem_nhds_iff] at hs
obtain ⟨ε, hε, h⟩ := hs
rw [mem_atTop_sets]
use 0
intro n hn
rw [mem_preimage]
apply h
rw [Metric.mem_ball, dist_self]
exact hε
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "Metric.tendsto_atTop, le_trans, le_max_left, le_max_right, tendsto_const_nhds, dist_self, Metric.mem_nhds_iff, Metric.mem_ball, exact, have, intro, obtain, rw, use")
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
have h1 := le_trans (le_max_left N M) hn
have h2 := le_trans (le_max_right N M) hn
rw [← hN n h1]
exact hM n h2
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
have h1 := le_trans (le_max_left N M) hn
have h2 := le_trans (le_max_right N M) hn
have h3 := hM n h2
rw [hN n h1] at h3
exact h3
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G : Filter β} {u v : α → β} (h : ∀ᶠ n in F, u n = v n) (hu : Tendsto u F G) : Tendsto v F G") (lemma := "Tendsto.congr'") (new := "") (uses := "tendsto_def, mem_preimage, Eventually.and, Eventually.mono, tendsto_const_nhds, Metric.tendsto_atTop, preimage_comp, preimage_id, apply, exact, filter_upwards, have, intro, rw")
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
have h1 := hu S hS
have h2 := Eventually.and h1 h
apply Eventually.mono h2
intro n hn
rw [← hn.2]
exact hn.1
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a : ℝ) (h : ∃ N, ∀ n ≥ N, u n = v n) (hu : Tendsto u atTop (𝓝 a)) : Tendsto v atTop (𝓝 a)") (new := "") (uses := "eventually_atTop, Tendsto.congr', tendsto_const_nhds, Metric.tendsto_atTop, tendsto_def, preimage_comp, apply, exact, rw")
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

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => u (n + 1)) atTop (𝓝 a)") (new := "") (uses := "Tendsto.comp, tendsto_add_atTop_nat, Tendsto.congr', tendsto_const_nhds, Metric.tendsto_atTop, tendsto_def, apply, exact")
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

::::leanonly (proof := "(φ : ℕ → ℕ) (hφ : StrictMono φ) : Tendsto φ atTop atTop") (lemma := "StrictMono.tendsto_atTop") (new := "StrictMono.le_apply") (uses := "tendsto_atTop_atTop, le_trans, StrictMono.le_apply, Tendsto.congr', tendsto_const_nhds, le_max_left, le_max_right, apply, exact, have, intro, rw, use")
:::en
*Strictly increasing.* With `tendsto_atTop_atTop` from Map and Limit.
:::

:::de
*Streng wachsend.* Mit `tendsto_atTop_atTop` aus „Bild und Grenzwert“.
:::

:::solution
```
rw [tendsto_atTop_atTop]
intro b
use b
intro a ha
apply le_trans ha
exact StrictMono.le_apply hφ
```
:::
:::solution
```
rw [tendsto_atTop_atTop]
intro b
use b
intro a ha
have h : a ≤ φ a := StrictMono.le_apply hφ
exact le_trans ha h
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hφ : StrictMono φ) : Tendsto (u ∘ φ) atTop (𝓝 a)") (new := "") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.congr', StrictMono.le_apply, tendsto_const_nhds, tendsto_atTop_atTop, apply, exact, have")
:::en
*Subsequences.*
:::

:::de
*Teilfolgen.*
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

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |u n - a| < ε) (hv : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |v n - b| < ε) : ∀ ε > 0, ∃ N : ℕ, ∀ n ≥ N, |u n + v n - (a + b)| < ε") (new := "abs_lt, half_pos, linarith") (uses := "half_pos, le_trans, le_max_left, le_max_right, abs_lt, StrictMono.tendsto_atTop, Tendsto.congr', StrictMono.le_apply, tendsto_const_nhds, constructor, have, intro, linarith, obtain, rw, use")
:::en
*The sum, the usual way:* with `ε / 2` and `max`.
:::

:::de
*Die Summe, wie üblich:* mit `ε / 2` und `max`.
:::

:::solution
```
intro ε hε
obtain ⟨N₁, h₁⟩ := hu (ε / 2) (half_pos hε)
obtain ⟨N₂, h₂⟩ := hv (ε / 2) (half_pos hε)
use max N₁ N₂
intro n hn
have m1 := le_trans (le_max_left N₁ N₂) hn
have m2 := le_trans (le_max_right N₁ N₂) hn
have a1 := h₁ n m1
have a2 := h₂ n m2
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
have m1 := le_trans (le_max_left N₁ N₂) hn
have m2 := le_trans (le_max_right N₁ N₂) hn
have a1 := h₁ n m1
have a2 := h₂ n m2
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
have m1 := le_trans (le_max_left N₁ N₂) hn
have m2 := le_trans (le_max_right N₁ N₂) hn
have a1 := h₁ n m1
have a2 := h₂ n m2
rw [abs_lt] at a1 a2 ⊢
constructor
linarith
linarith
```
:::
::::

:::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n + v n) atTop (𝓝 (a + b))") (lemma := "Tendsto.add") (new := "Tendsto.prodMk_nhds, tendsto_add") (uses := "Tendsto.prodMk_nhds, Tendsto.comp, tendsto_add, tendsto_def, StrictMono.tendsto_atTop, Tendsto.congr', abs_lt, half_pos, apply, exact, have, intro, rw")
:::en
*The sum,* without `ε/2`: `(u n, v n)` converges to `(a, b)`, and `+` is continuous.
:::

:::de
*Die Summe,* ohne `ε/2`: `(u n, v n)` konvergiert gegen `(a, b)`, und `+` ist stetig.
:::

::::hint (anchor := "after:apply")
:::en
Lean does not see the `∘` in `fun n => u n + v n` and guesses the inner map. Undo, and build the composition first with `have`.
:::

:::de
Lean sieht das `∘` in `fun n => u n + v n` nicht und rät die innere Abbildung. Nimm die Zeile zurück und baue die Verkettung zuerst mit `have`.
:::
::::

:::solution
```
have h1 := Tendsto.prodMk_nhds hu hv
have h2 := Tendsto.comp tendsto_add h1
exact h2
```
:::
:::solution
```
have h1 := Tendsto.prodMk_nhds hu hv
apply Tendsto.comp tendsto_add h1
```
:::
:::solution
```
rw [tendsto_def]
intro S hS
have h1 := Tendsto.prodMk_nhds hu hv
have h2 := Tendsto.comp tendsto_add h1
rw [tendsto_def] at h2
exact h2 S hS
```
:::
:::::
::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n * v n) atTop (𝓝 (a * b))") (lemma := "Tendsto.mul") (new := "tendsto_mul") (uses := "Tendsto.prodMk_nhds, Tendsto.comp, tendsto_mul, Tendsto.add, StrictMono.tendsto_atTop, tendsto_add, abs_lt, exact, have")
:::en
*The product.*
:::

:::de
*Das Produkt.*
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

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (φ : ℕ → ℕ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) (hφ : StrictMono φ) : Tendsto (fun n => u (φ n) * v n) atTop (𝓝 (a * b))") (new := "") (uses := "Tendsto.comp, StrictMono.tendsto_atTop, Tendsto.prodMk_nhds, tendsto_mul, Tendsto.mul, Tendsto.add, tendsto_add, abs_lt, exact, have")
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
::::

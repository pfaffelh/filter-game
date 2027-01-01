import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Continuity" =>

%%%
htmlSplit := .never
number := false
file := "Continuity"
%%%

::::hint (anchor := "intro")
:::en
`𝓝 x` is the filter of neighbourhoods of `x : ℝ`: the sets that contain an interval around `x`.
Mathlib defines continuity with filters: `f` is continuous at `x` when it maps `𝓝 x` into `𝓝 (f x)`.
First the composition the usual way, with `ε` and `δ`; then with filters; then you show that both say the same. In Lean (`dist y x = |y - x|`):
:::

:::de
`𝓝 x` ist der Filter der Umgebungen von `x : ℝ`: die Mengen, die ein Intervall um `x` enthalten.
Mathlib definiert Stetigkeit mit Filtern: `f` ist stetig in `x`, wenn es `𝓝 x` in `𝓝 (f x)` abbildet.
Zuerst die Verkettung wie üblich, mit `ε` und `δ`; dann mit Filtern; dann zeigst du, dass beides dasselbe sagt. In Lean (`dist y x = |y - x|`):
:::

```
-- rw [ContinuousAt] unfolds it
ContinuousAt f x = Tendsto f (𝓝 x) (𝓝 (f x))
-- in ℝ (given): the neighbourhoods are the sets with a ball
Metric.mem_nhds_iff : s ∈ 𝓝 x ↔ ∃ ε > 0, Metric.ball x ε ⊆ s
Metric.mem_ball     : y ∈ Metric.ball x ε ↔ dist y x < ε
continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x
```
::::

::::leanonly (proof := "(f g : ℝ → ℝ) (x : ℝ) (hf : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε) (hg : ∀ ε > 0, ∃ δ > 0, ∀ z, dist z (f x) < δ → dist (g z) (g (f x)) < ε) : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist ((g ∘ f) y) ((g ∘ f) x) < ε") (new := "") (uses := "apply, exact, have, intro, obtain, use")
:::en
*The usual way: ε and δ.* For `ε` a `δ` for `g` at `f x`; for this `δ` an `η` for `f` at `x`.
:::

:::de
*Wie üblich: ε und δ.* Zu `ε` ein `δ` für `g` in `f x`; zu diesem `δ` ein `η` für `f` in `x`.
:::

:::solution
```
intro ε hε
obtain ⟨δ, hδ, hg2⟩ := hg ε hε
obtain ⟨η, hη, hf2⟩ := hf δ hδ
use η, hη
intro y hy
exact hg2 (f y) (hf2 y hy)
```
:::
:::solution
```
intro ε hε
have h1 := hg ε hε
obtain ⟨δ, hδ, hg2⟩ := h1
have h2 := hf δ hδ
obtain ⟨η, hη, hf2⟩ := h2
use η, hη
intro y hy
exact hg2 (f y) (hf2 y hy)
```
:::
:::solution
```
intro ε hε
obtain ⟨δ, hδ, hg2⟩ := hg ε hε
obtain ⟨η, hη, hf2⟩ := hf δ hδ
use η, hη
intro y hy
apply hg2
apply hf2
exact hy
```
:::
::::

::::leanonly (proof := "(x : ℝ) : ContinuousAt id x") (lemma := "continuousAt_id") (new := "ContinuousAt") (uses := "ContinuousAt, tendsto_def, preimage_id, tendsto_id, preimage_comp, preimage_univ, preimage_inter, mem_preimage, exact, intro, rw")
:::en
*Continuity with filters.* `rw [ContinuousAt]` unfolds the definition.
:::

:::de
*Stetigkeit mit Filtern.* `rw [ContinuousAt]` entfaltet die Definition.
:::

:::solution
```
rw [ContinuousAt, tendsto_def]
intro S hS
exact hS
```
:::
:::solution
```
rw [ContinuousAt, tendsto_def]
intro S hS
rw [preimage_id]
exact hS
```
:::
:::solution
```
rw [ContinuousAt]
exact tendsto_id
```
:::
::::

::::leanonly (proof := "{f g : ℝ → ℝ} {x : ℝ} (hg : ContinuousAt g (f x)) (hf : ContinuousAt f x) : ContinuousAt (g ∘ f) x") (lemma := "ContinuousAt.comp") (new := "") (uses := "ContinuousAt, tendsto_def, preimage_comp, Tendsto.comp, preimage_id, preimage_univ, preimage_inter, mem_preimage, apply, exact, have, intro, rw")
:::en
*The composition, with filters.*
:::

:::de
*Die Verkettung, mit Filtern.*
:::

:::solution
```
rw [ContinuousAt, tendsto_def] at *
intro S hS
have h1 := hg S hS
exact hf (g ⁻¹' S) h1
```
:::
:::solution
```
rw [ContinuousAt, tendsto_def] at *
intro S hS
rw [preimage_comp]
apply hf
exact hg S hS
```
:::
:::solution
```
rw [ContinuousAt] at *
exact Tendsto.comp hg hf
```
:::
::::

::::leanonly (proof := "(x ε : ℝ) (hε : ε > 0) : Metric.ball x ε ∈ 𝓝 x") (lemma := "Metric.ball_mem_nhds") (new := "Metric.mem_nhds_iff, Metric.mem_ball") (uses := "Metric.mem_nhds_iff, Subset.refl, Subset.trans, ContinuousAt.comp, continuousAt_id, Subset.antisymm, subset_univ, exact, rw, use")
:::en
*A ball is a neighbourhood.* In `ℝ` the neighbourhoods of `x` are the sets that contain a ball around `x`.
:::

:::de
*Eine Kugel ist eine Umgebung.* In `ℝ` sind die Umgebungen von `x` die Mengen, die eine Kugel um `x` enthalten.
:::

:::solution
```
rw [Metric.mem_nhds_iff]
use ε
```
:::
:::solution
```
rw [Metric.mem_nhds_iff]
exact ⟨ε, hε, Subset.refl _⟩
```
:::
::::

::::leanonly (proof := "(f : ℝ → ℝ) (x : ℝ) : ContinuousAt f x ↔ ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε") (lemma := "continuousAt_iff_eps_delta") (new := "") (uses := "ContinuousAt, tendsto_def, Metric.ball_mem_nhds, Metric.mem_nhds_iff, Metric.mem_ball, mem_preimage, ContinuousAt.comp, preimage_comp, preimage_id, preimage_univ, apply, constructor, exact, have, intro, obtain, rw, use")
:::en
*ε and δ, from the filters.*
:::

:::de
*ε und δ, aus den Filtern.*
:::

:::solution
```
constructor
intro h ε hε
rw [ContinuousAt, tendsto_def] at h
have h1 := h _ (Metric.ball_mem_nhds (f x) hε)
rw [Metric.mem_nhds_iff] at h1
obtain ⟨δ, hδ, h2⟩ := h1
use δ
constructor
exact hδ
intro y hy
exact h2 hy
intro h
rw [ContinuousAt, tendsto_def]
intro A hA
rw [Metric.mem_nhds_iff] at hA ⊢
obtain ⟨ε, hε, hA2⟩ := hA
obtain ⟨δ, hδ, h2⟩ := h ε hε
use δ
constructor
exact hδ
intro y hy
apply hA2
exact h2 y hy
```
:::
:::solution
```
constructor
intro h ε hε
rw [ContinuousAt, tendsto_def] at h
have h1 := h _ (Metric.ball_mem_nhds (f x) hε)
rw [Metric.mem_nhds_iff] at h1
obtain ⟨δ, hδ, h2⟩ := h1
use δ
constructor
exact hδ
intro y hy
rw [← Metric.mem_ball] at hy
have h3 := h2 hy
rw [mem_preimage, Metric.mem_ball] at h3
exact h3
intro h
rw [ContinuousAt, tendsto_def]
intro A hA
rw [Metric.mem_nhds_iff] at hA ⊢
obtain ⟨ε, hε, hA2⟩ := hA
obtain ⟨δ, hδ, h2⟩ := h ε hε
use δ
constructor
exact hδ
intro y hy
rw [Metric.mem_ball] at hy
rw [mem_preimage]
apply hA2
rw [Metric.mem_ball]
exact h2 y hy
```
:::
::::

::::leanonly (proof := "(f g : ℝ → ℝ) (x : ℝ) (hf : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε) (hg : ∀ ε > 0, ∃ δ > 0, ∀ z, dist z (f x) < δ → dist (g z) (g (f x)) < ε) : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist ((g ∘ f) y) ((g ∘ f) x) < ε") (new := "") (uses := "continuousAt_iff_eps_delta, ContinuousAt.comp, Metric.ball_mem_nhds, Metric.mem_nhds_iff, Metric.mem_ball, ContinuousAt, apply, exact, rw")
:::en
*The first level once more.*
:::

:::de
*Das erste Level noch einmal.*
:::

:::solution
```
rw [← continuousAt_iff_eps_delta] at *
exact ContinuousAt.comp hg hf
```
:::
:::solution
```
rw [← continuousAt_iff_eps_delta] at *
apply ContinuousAt.comp hg
exact hf
```
:::
::::

::::leanonly (proof := "(f g k : ℝ → ℝ) (x : ℝ) (hf : ContinuousAt f x) (hg : ContinuousAt g (f x)) (hk : ContinuousAt k (g (f x))) : ContinuousAt (k ∘ g ∘ f) x") (new := "") (uses := "ContinuousAt.comp, continuousAt_iff_eps_delta, Metric.ball_mem_nhds, Metric.mem_nhds_iff, Metric.mem_ball, apply, exact, have")
:::en
*Three maps.* With `ε` and `δ`: three of them.
:::

:::de
*Drei Abbildungen.* Mit `ε` und `δ`: drei davon.
:::

:::solution
```
have h1 := ContinuousAt.comp hg hf
exact ContinuousAt.comp hk h1
```
:::
:::solution
```
apply ContinuousAt.comp
exact hk
exact ContinuousAt.comp hg hf
```
:::
::::

::::leanonly (proof := ": Continuous (id : ℝ → ℝ)") (lemma := "continuous_id") (new := "continuous_iff_continuousAt") (uses := "continuous_iff_continuousAt, continuousAt_id, ContinuousAt, tendsto_def, continuousAt_iff_eps_delta, Metric.ball_mem_nhds, Metric.mem_nhds_iff, Metric.mem_ball, exact, intro, rw")
:::en
*The identity, continuous everywhere.*
:::

:::de
*Die Identität, überall stetig.*
:::

:::solution
```
rw [continuous_iff_continuousAt]
intro x
exact continuousAt_id
```
:::
:::solution
```
rw [continuous_iff_continuousAt]
intro x
rw [ContinuousAt, tendsto_def]
intro S hS
exact hS
```
:::
::::

::::leanonly (proof := "(f g : ℝ → ℝ) (hf : Continuous f) (hg : Continuous g) : Continuous (g ∘ f)") (lemma := "Continuous.comp") (new := "") (uses := "continuous_iff_continuousAt, ContinuousAt.comp, ContinuousAt, Tendsto.comp, continuous_id, continuousAt_iff_eps_delta, Metric.mem_nhds_iff, Metric.mem_ball, apply, exact, have, intro, rw")
:::en
*Boss: continuous maps compose.*
:::

:::de
*Boss: Verkettung stetiger Abbildungen.*
:::

:::solution
```
rw [continuous_iff_continuousAt] at *
intro x
have h1 := hg (f x)
have h2 := hf x
exact ContinuousAt.comp h1 h2
```
:::
:::solution
```
rw [continuous_iff_continuousAt] at *
intro x
apply ContinuousAt.comp
exact hg (f x)
exact hf x
```
:::
:::solution
```
rw [continuous_iff_continuousAt] at *
intro x
rw [ContinuousAt]
have h1 := hg (f x)
have h2 := hf x
exact Tendsto.comp h1 h2
```
:::
::::

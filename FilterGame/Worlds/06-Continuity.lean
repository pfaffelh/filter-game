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
First the composition the usual way, with `ε` and `δ`; then with filters. In Lean (`dist y x = |y - x|`):
:::

:::de
`𝓝 x` ist der Filter der Umgebungen von `x : ℝ`: die Mengen, die ein Intervall um `x` enthalten.
Mathlib definiert Stetigkeit mit Filtern: `f` ist stetig in `x`, wenn es `𝓝 x` in `𝓝 (f x)` abbildet.
Zuerst die Verkettung wie üblich, mit `ε` und `δ`; dann mit Filtern. In Lean (`dist y x = |y - x|`):
:::

```
-- rw [ContinuousAt] unfolds it
ContinuousAt f x = Tendsto f (𝓝 x) (𝓝 (f x))
continuousAt_iff_eps_delta :
  ContinuousAt f x ↔
    ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε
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

::::leanonly (proof := "(x : ℝ) : ContinuousAt id x") (lemma := "continuousAt_id") (new := "ContinuousAt") (uses := "ContinuousAt, tendsto_id, tendsto_def, exact, intro, rw")
:::en
*Continuity with filters.* `rw [ContinuousAt]` unfolds the definition.
:::

:::de
*Stetigkeit mit Filtern.* `rw [ContinuousAt]` entfaltet die Definition.
:::

:::solution
```
rw [ContinuousAt]
exact tendsto_id
```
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
exact tendsto_id
```
:::
::::

::::leanonly (proof := "{f g : ℝ → ℝ} {x : ℝ} (hg : ContinuousAt g (f x)) (hf : ContinuousAt f x) : ContinuousAt (g ∘ f) x") (lemma := "ContinuousAt.comp") (new := "") (uses := "ContinuousAt, Tendsto.comp, tendsto_def, continuousAt_id, tendsto_id, apply, exact, intro, rw")
:::en
*The composition, with filters.*
:::

:::de
*Die Verkettung, mit Filtern.*
:::

:::solution
```
rw [ContinuousAt] at *
exact Tendsto.comp hg hf
```
:::
:::solution
```
rw [ContinuousAt] at *
apply Tendsto.comp hg
exact hf
```
:::
:::solution
```
rw [ContinuousAt] at *
rw [tendsto_def] at *
intro S hS
exact hf (g ⁻¹' S) (hg S hS)
```
:::
::::

::::leanonly (proof := "(f g : ℝ → ℝ) (x : ℝ) (hf : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε) (hg : ∀ ε > 0, ∃ δ > 0, ∀ z, dist z (f x) < δ → dist (g z) (g (f x)) < ε) : ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist ((g ∘ f) y) ((g ∘ f) x) < ε") (new := "continuousAt_iff_eps_delta") (uses := "continuousAt_iff_eps_delta, ContinuousAt.comp, ContinuousAt, Tendsto.comp, continuousAt_id, tendsto_id, tendsto_def, apply, exact, rw")
:::en
*The first level once more.* `continuousAt_iff_eps_delta` says that `ε`-`δ` is continuity.
:::

:::de
*Das erste Level noch einmal.* `continuousAt_iff_eps_delta` sagt, dass `ε`-`δ` Stetigkeit ist.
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
rw [ContinuousAt] at *
exact Tendsto.comp hg hf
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

::::leanonly (proof := "(f g k : ℝ → ℝ) (x : ℝ) (hf : ContinuousAt f x) (hg : ContinuousAt g (f x)) (hk : ContinuousAt k (g (f x))) : ContinuousAt (k ∘ g ∘ f) x") (new := "") (uses := "ContinuousAt.comp, ContinuousAt, Tendsto.comp, continuousAt_id, continuousAt_iff_eps_delta, tendsto_id, tendsto_def, exact, rw")
:::en
*Three maps.* With `ε` and `δ`: three of them.
:::

:::de
*Drei Abbildungen.* Mit `ε` und `δ`: drei davon.
:::

:::solution
```
exact ContinuousAt.comp hk (ContinuousAt.comp hg hf)
```
:::
:::solution
```
rw [ContinuousAt] at *
exact Tendsto.comp hk (Tendsto.comp hg hf)
```
:::
::::

::::leanonly (proof := ": Continuous (id : ℝ → ℝ)") (lemma := "continuous_id") (new := "continuous_iff_continuousAt") (uses := "continuous_iff_continuousAt, continuousAt_id, ContinuousAt, tendsto_id, ContinuousAt.comp, continuousAt_iff_eps_delta, Tendsto.comp, tendsto_def, exact, intro, rw")
:::en
*The identity, continuous everywhere.* `continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x`.
:::

:::de
*Die Identität, überall stetig.* `continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x`.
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
rw [ContinuousAt]
exact tendsto_id
```
:::
::::

::::leanonly (proof := "(f g : ℝ → ℝ) (hf : Continuous f) (hg : Continuous g) : Continuous (g ∘ f)") (lemma := "Continuous.comp") (new := "") (uses := "continuous_iff_continuousAt, ContinuousAt.comp, ContinuousAt, Tendsto.comp, continuous_id, continuousAt_iff_eps_delta, continuousAt_id, tendsto_id, apply, exact, intro, rw")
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
exact ContinuousAt.comp (hg (f x)) (hf x)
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
exact Tendsto.comp (hg (f x)) (hf x)
```
:::
::::

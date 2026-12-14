import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Map and Limit" =>

%%%
htmlSplit := .never
number := false
file := "Map"
%%%

::::hint (anchor := "intro")
:::en
The image of a filter `F : Filter α` under `f : α → β` is `map f F`: its sets are those whose preimage
is in `F`. `Tendsto f F G` says that `f` maps `F` into `G`. With `F = atTop` and `G` the neighbourhoods
of a point it is the limit of a sequence; with neighbourhoods on both sides it is continuity. One
notion for all limits. In Lean:
:::

:::de
Das Bild eines Filters `F : Filter α` unter `f : α → β` ist `map f F`: seine Mengen sind die, deren
Urbild in `F` liegt. `Tendsto f F G` sagt, dass `f` den Filter `F` in `G` abbildet. Mit `F = atTop`
und `G` den Umgebungen eines Punkts ist das der Grenzwert einer Folge; mit Umgebungen auf beiden Seiten
ist es Stetigkeit. Ein Begriff für alle Grenzwerte. In Lean:
:::

```
mem_map : S ∈ map f F ↔ f ⁻¹' S ∈ F
Tendsto f F G = (map f F ≤ G)          -- rw [Tendsto] unfolds it
```
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : map id F = F") (lemma := "map_id") (new := "mem_map, preimage_id") (uses := "mem_map, preimage_id, preimage_inter, mem_preimage, preimage_mono, ext, rw")
:::en
*The image under id.* Filters with the same sets are equal: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::de
*Das Bild unter id.* Filter mit denselben Mengen sind gleich: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::solution
```
ext S
rw [mem_map, preimage_id]
```
:::
::::

::::leanonly (proof := "{α β : Type} {F G : Filter α} {f : α → β} (h : F ≤ G) : map f F ≤ map f G") (lemma := "map_mono") (new := "") (uses := "le_def, mem_map, map_id, preimage_id, preimage_inter, mem_preimage, exact, intro, rw")
:::en
*Monotone.*
:::

:::de
*Monoton.*
:::

:::solution
```
rw [le_def] at *
intro S hS
rw [mem_map] at *
exact h (f ⁻¹' S) hS
```
:::
::::

::::leanonly (proof := "{α β γ : Type} (F : Filter α) (f : α → β) (g : β → γ) : map g (map f F) = map (g ∘ f) F") (lemma := "map_map") (new := "preimage_comp, rfl") (uses := "mem_map, preimage_comp, preimage_id, preimage_inter, mem_preimage, map_mono, ext, rfl, rw")
:::en
*Twice.* `preimage_comp : (g ∘ f) ⁻¹' S = f ⁻¹' (g ⁻¹' S)`. `rfl` closes a goal whose two sides
say the same by definition.
:::

:::de
*Zweimal.* `preimage_comp : (g ∘ f) ⁻¹' S = f ⁻¹' (g ⁻¹' S)`. `rfl` schließt ein Ziel, dessen beide
Seiten nach Definition dasselbe sagen.
:::

:::solution
```
ext S
rw [mem_map, mem_map, mem_map, preimage_comp]
```
:::
:::solution
```
ext S
rw [mem_map, mem_map, mem_map]
rfl
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G : Filter β} {f : α → β} : Tendsto f F G ↔ ∀ S ∈ G, f ⁻¹' S ∈ F") (lemma := "tendsto_def") (new := "Tendsto") (uses := "Tendsto, le_def, map_map, map_mono, preimage_comp, mem_map, rfl, rw")
:::en
*Tendsto.* `rw [Tendsto]` unfolds `Tendsto f F G = (map f F ≤ G)`.
:::

:::de
*Tendsto.* `rw [Tendsto]` entfaltet `Tendsto f F G = (map f F ≤ G)`.
:::

:::solution
```
rw [Tendsto, le_def]
rfl
```
:::
:::solution
```
rw [Tendsto]
rw [le_def]
rfl
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : Tendsto id F F") (lemma := "tendsto_id") (new := "") (uses := "Tendsto, map_id, tendsto_def, map_map, preimage_comp, map_mono, mem_map, exact, intro, rw")
:::en
*The identity.*
:::

:::de
*Die Identität.*
:::

:::solution
```
rw [Tendsto, map_id]
```
:::
:::solution
```
rw [tendsto_def]
intro S hS
exact hS
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G H : Filter β} {f : α → β} (h : Tendsto f F G) (hG : G ≤ H) : Tendsto f F H") (lemma := "Tendsto.mono_right") (new := "") (uses := "Tendsto, le_trans, tendsto_id, tendsto_def, le_max_left, le_max_right, exact, rw")
:::en
*A larger target.*
:::

:::de
*Ein größeres Ziel.*
:::

:::solution
```
rw [Tendsto] at *
exact le_trans h hG
```
:::
::::

::::leanonly (proof := "{α β γ : Type} {F : Filter α} {G : Filter β} {H : Filter γ} {f : α → β} {g : β → γ} (hg : Tendsto g G H) (hf : Tendsto f F G) : Tendsto (g ∘ f) F H") (lemma := "Tendsto.comp") (new := "") (uses := "Tendsto, map_map, le_trans, map_mono, tendsto_def, le_max_left, le_max_right, Tendsto.mono_right, tendsto_id, exact, intro, rw")
:::en
*Boss: limits compose* (Formalising Mathematics, lecture 11).
:::

:::de
*Boss: Grenzwerte hintereinander* (Formalising Mathematics, Vorlesung 11).
:::

:::solution
```
rw [Tendsto] at *
rw [← map_map]
exact le_trans (map_mono hf) hg
```
:::
:::solution
```
rw [tendsto_def] at *
intro S hS
exact hf (g ⁻¹' S) (hg S hS)
```
:::
::::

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
is in `F`. You build it first by hand, as the filters of *Building Filters*: its sets `mapˢ F f`. `Tendsto f F G` says that `f` maps `F` into `G`. With `F = atTop` and `G` the neighbourhoods
of a point it is the limit of a sequence; with neighbourhoods on both sides it is continuity. One
notion for all limits. In Lean:
:::

:::de
Das Bild eines Filters `F : Filter α` unter `f : α → β` ist `map f F`: seine Mengen sind die, deren
Urbild in `F` liegt. Du baust ihn zuerst von Hand, wie die Filter aus *Filter bauen*: seine Mengen `mapˢ F f`. `Tendsto f F G` sagt, dass `f` den Filter `F` in `G` abbildet. Mit `F = atTop`
und `G` den Umgebungen eines Punkts ist das der Grenzwert einer Folge; mit Umgebungen auf beiden Seiten
ist es Stetigkeit. Ein Begriff für alle Grenzwerte. In Lean:
:::

```
mem_mapSets : S ∈ mapˢ F f ↔ f ⁻¹' S ∈ F
mem_map     : S ∈ map f F ↔ f ⁻¹' S ∈ F
Tendsto f F G = (map f F ≤ G)          -- rw [Tendsto] unfolds it
```
::::

::::leanonly (proof := "{α β : Type} (F : Filter α) (m : α → β) : univ ∈ mapˢ F m") (lemma := "univ_mem_mapSets") (new := "mapSets, mem_mapSets, preimage_univ") (uses := "mem_mapSets, preimage_univ, univ_mem, univ_mem', mem_univ, mem_of_superset, mapSets, inter_mem_iff, inter_mem, preimage_inter, apply, exact, intro, rw")
:::en
*The image filter by hand.* Its sets, `mapˢ F m`: those whose preimage under `m` is in `F`. `mem_mapSets : s ∈ mapˢ F m ↔ m ⁻¹' s ∈ F`, `preimage_univ : m ⁻¹' univ = univ`.
:::

:::de
*Der Bildfilter von Hand.* Seine Mengen, `mapˢ F m`: die, deren Urbild unter `m` in `F` liegt. `mem_mapSets : s ∈ mapˢ F m ↔ m ⁻¹' s ∈ F`, `preimage_univ : m ⁻¹' univ = univ`.
:::

:::solution
```
rw [mem_mapSets, preimage_univ]
exact univ_mem
```
:::
:::solution
```
rw [mem_mapSets]
rw [preimage_univ]
exact univ_mem
```
:::
:::solution
```
rw [mem_mapSets]
apply univ_mem'
intro x
exact mem_univ (m x)
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapˢ F m) (hUV : U ⊆ V) : V ∈ mapˢ F m") (lemma := "mapSets_of_superset") (new := "") (uses := "mem_mapSets, mem_of_superset, preimage_mono, univ_mem, inter_mem, mapSets, preimage_univ, inter_mem_iff, univ_mem', apply, exact, intro, rw")
:::en
*Larger sets.*
:::

:::de
*Größere Mengen.*
:::

:::solution
```
rw [mem_mapSets] at hU ⊢
exact mem_of_superset hU (preimage_mono hUV)
```
:::
:::solution
```
rw [mem_mapSets] at *
apply mem_of_superset hU
exact preimage_mono hUV
```
:::
:::solution
```
rw [mem_mapSets] at *
apply mem_of_superset hU
intro x hx
exact hUV hx
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapˢ F m) (hV : V ∈ mapˢ F m) : U ∩ V ∈ mapˢ F m") (lemma := "inter_mem_mapSets") (new := "") (uses := "mem_mapSets, preimage_inter, inter_mem, inter_mem_iff, mem_of_superset, mapSets, preimage_univ, univ_mem', univ_mem, apply, exact, rw")
:::en
*Intersections.*
:::

:::de
*Schnitte.*
:::

:::solution
```
rw [mem_mapSets] at hU hV ⊢
rw [preimage_inter]
exact inter_mem hU hV
```
:::
:::solution
```
rw [mem_mapSets] at *
rw [preimage_inter]
apply inter_mem
exact hU
exact hV
```
:::
:::solution
```
rw [mem_mapSets, preimage_inter, inter_mem_iff]
exact ⟨hU, hV⟩
```
:::
::::

::::leanonly (proof := "{α β : Type} (F : Filter α) (m : α → β) : Filter β") (new := "") (uses := "univ_mem_mapSets, mapSets_of_superset, inter_mem_mapSets, mapSets, mem_mapSets, preimage_univ, inter_mem_iff, univ_mem', exact")
:::en
*The image filter.* As in *Building Filters*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib calls it `map m F`.
:::

:::de
*Der Bildfilter.* Wie in *Filter bauen*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt ihn `map m F`.
:::

:::solution
```
exact ⟨mapˢ F m, univ_mem_mapSets F m, mapSets_of_superset, inter_mem_mapSets⟩
```
:::
:::solution
```
exact ⟨mapSets F m, univ_mem_mapSets F m, mapSets_of_superset, inter_mem_mapSets⟩
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : map id F = F") (lemma := "map_id") (new := "mem_map, preimage_id") (uses := "mem_map, preimage_id, preimage_univ, inter_mem_mapSets, mapSets_of_superset, preimage_inter, exact, ext, rw")
:::en
*The image under id.* Mathlib's `map f F` is the filter of the last level: `mem_map : S ∈ map f F ↔ f ⁻¹' S ∈ F`. Filters with the same sets are equal: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::de
*Das Bild unter id.* Mathlibs `map f F` ist der Filter des letzten Levels: `mem_map : S ∈ map f F ↔ f ⁻¹' S ∈ F`. Filter mit denselben Mengen sind gleich: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::solution
```
ext S
rw [mem_map, preimage_id]
```
:::
:::solution
```
ext S
exact mem_map
```
:::
::::

::::leanonly (proof := "{α β : Type} {F G : Filter α} {f : α → β} (h : F ≤ G) : map f F ≤ map f G") (lemma := "map_mono") (new := "") (uses := "le_def, mem_map, map_id, inter_mem_mapSets, preimage_id, mapSets_of_superset, apply, exact, intro, rw")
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
:::solution
```
rw [le_def] at *
intro S hS
rw [mem_map] at *
apply h
exact hS
```
:::
:::solution
```
rw [le_def] at *
intro S hS
exact h (f ⁻¹' S) hS
```
:::
::::

::::leanonly (proof := "{α β γ : Type} (F : Filter α) (f : α → β) (g : β → γ) : map g (map f F) = map (g ∘ f) F") (lemma := "map_map") (new := "preimage_comp, rfl") (uses := "mem_map, preimage_comp, preimage_id, map_mono, map_id, preimage_univ, ext, rfl, rw")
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
:::solution
```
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
:::solution
```
rfl
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : Tendsto id F F") (lemma := "tendsto_id") (new := "") (uses := "Tendsto, map_id, tendsto_def, le_def, map_map, preimage_comp, map_mono, mem_map, exact, intro, rw")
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
:::solution
```
rw [Tendsto]
rw [le_def]
intro S hS
exact hS
```
:::
::::

::::leanonly (proof := "(k : ℕ) : Tendsto (fun n : ℕ => n + k) atTop atTop") (lemma := "tendsto_add_atTop_nat") (new := "tendsto_atTop_atTop") (uses := "tendsto_atTop_atTop, tendsto_id, tendsto_def, Tendsto, preimage_comp, intro, omega, rw, use")
:::en
*To infinity.* `tendsto_atTop_atTop : Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a`.
:::

:::de
*Gegen unendlich.* `tendsto_atTop_atTop : Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a`.
:::

:::solution
```
rw [tendsto_atTop_atTop]
intro b
use b
intro a ha
omega
```
:::
::::

::::leanonly (proof := ": Tendsto (fun n : ℕ => 2 * n) atTop atTop") (new := "") (uses := "tendsto_atTop_atTop, tendsto_add_atTop_nat, tendsto_id, Tendsto, tendsto_def, intro, omega, rw, use")
:::en
*Twice as fast.*
:::

:::de
*Doppelt so schnell.*
:::

:::solution
```
rw [tendsto_atTop_atTop]
intro b
use b
intro a ha
omega
```
:::
::::

::::leanonly (proof := "{α β : Type} {F : Filter α} {G H : Filter β} {f : α → β} (h : Tendsto f F G) (hG : G ≤ H) : Tendsto f F H") (lemma := "Tendsto.mono_right") (new := "") (uses := "Tendsto, le_trans, tendsto_def, le_def, tendsto_add_atTop_nat, tendsto_id, inter_mem_atTopSets, le_max_left, apply, exact, intro, rw")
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
:::solution
```
rw [tendsto_def] at h ⊢
rw [le_def] at hG
intro S hS
exact h S (hG S hS)
```
:::
:::solution
```
rw [Tendsto] at *
apply le_trans h
exact hG
```
:::
::::

::::leanonly (proof := "{α β γ : Type} {F : Filter α} {G : Filter β} {H : Filter γ} {f : α → β} {g : β → γ} (hg : Tendsto g G H) (hf : Tendsto f F G) : Tendsto (g ∘ f) F H") (lemma := "Tendsto.comp") (new := "") (uses := "Tendsto, map_map, le_trans, map_mono, tendsto_def, inter_mem_atTopSets, le_max_left, Tendsto.mono_right, tendsto_add_atTop_nat, apply, exact, intro, rw")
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
:::solution
```
rw [Tendsto] at *
rw [← map_map]
apply le_trans (map_mono hf)
exact hg
```
:::
::::

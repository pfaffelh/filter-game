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
-- first by hand: the sets of sets mapˢ F f, made into a filter by you
mem_mapSets : S ∈ mapˢ F f ↔ f ⁻¹' S ∈ F
-- then Mathlib's filter map f F, with the same sets
mem_map     : S ∈ map f F ↔ f ⁻¹' S ∈ F
Tendsto f F G = (map f F ≤ G)
```
::::

::::leanonly (proof := "{α β : Type} (F : Filter α) (m : α → β) : univ ∈ mapˢ F m") (lemma := "univ_mem_mapSets") (new := "mapSets, mem_mapSets, preimage_univ") (uses := "mem_mapSets, preimage_univ, univ_mem, univ_mem', mem_univ, mem_of_superset, mapSets, inter_mem_iff, inter_mem, preimage_inter, apply, exact, intro, rw")
:::en
*The image filter by hand.* Its sets, `mapˢ F m`: those whose preimage under `m` is in `F`.
:::

:::de
*Der Bildfilter von Hand.* Seine Mengen, `mapˢ F m`: die, deren Urbild unter `m` in `F` liegt.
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

::::leanonly (proof := "{α β : Type} (F : Filter α) (m : α → β) : Filter β") (new := "") (uses := "univ_mem_mapSets, mapSets_of_superset, inter_mem_mapSets, mapSets, mem_mapSets, preimage_univ, inter_mem_iff, univ_mem', constructor, exact")
:::en
*Mid-boss: the image filter.* As in *Building Filters*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib calls it `map m F`.
:::

:::de
*Zwischenboss: der Bildfilter.* Wie in *Filter bauen*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt ihn `map m F`.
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
:::solution
```
constructor
exact univ_mem_mapSets F m
exact mapSets_of_superset
exact inter_mem_mapSets
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : map id F = F") (lemma := "map_id") (new := "mem_map, preimage_id") (uses := "mem_map, preimage_id, preimage_univ, preimage_inter, mem_preimage, preimage_mono, exact, ext, rw")
:::en
*The image under id.* Mathlib's `map f F` is the filter of the last level. Filters with the same sets are equal: `ext S`.
:::

:::de
*Das Bild unter id.* Mathlibs `map f F` ist der Filter des letzten Levels. Filter mit denselben Mengen sind gleich: `ext S`.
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

::::leanonly (proof := "{α β : Type} {F G : Filter α} {f : α → β} (h : F ≤ G) : map f F ≤ map f G") (lemma := "map_mono") (new := "") (uses := "le_def, mem_map, map_id, preimage_id, preimage_univ, preimage_inter, apply, exact, intro, rw")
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

::::leanonly (proof := "{α β γ : Type} (F : Filter α) (f : α → β) (g : β → γ) : map g (map f F) = map (g ∘ f) F") (lemma := "map_map") (new := "preimage_comp, rfl") (uses := "mem_map, preimage_comp, preimage_id, preimage_univ, preimage_inter, map_mono, ext, rfl, rw")
:::en
*Twice.*
:::

:::de
*Zweimal.*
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

::::leanonly (proof := "{α β : Type} {F : Filter α} {G : Filter β} {f : α → β} : Tendsto f F G ↔ ∀ S ∈ G, f ⁻¹' S ∈ F") (lemma := "tendsto_def") (new := "") (uses := "map_map, map_mono, preimage_comp, mem_map, constructor, exact, intro, rfl")
:::en
*Tendsto.* `Tendsto f F G` is `map f F ≤ G`.
:::

:::de
*Tendsto.* `Tendsto f F G` ist `map f F ≤ G`.
:::

:::solution
```
rfl
```
:::
:::solution
```
constructor
intro h
exact h
intro h
exact h
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : Tendsto id F F") (lemma := "tendsto_id") (new := "") (uses := "tendsto_def, preimage_id, preimage_comp, map_map, preimage_univ, preimage_inter, exact, intro, rw")
:::en
*The identity.*
:::

:::de
*Die Identität.*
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
rw [tendsto_def]
intro S hS
rw [preimage_id]
exact hS
```
:::
::::

::::leanonly (proof := "(b : ℕ) : {x | b ≤ x} ∈ (atTop : Filter ℕ)") (lemma := "mem_atTop") (new := "") (uses := "mem_atTop_sets, mem_ofPred_eq, mem_cofinite, tendsto_id, tendsto_def, finite_Iio, compl_inter, exact, intro, rw, use")
:::en
*From b on.*
:::

:::de
*Ab b.*
:::

:::solution
```
rw [mem_atTop_sets]
use b
intro a ha
exact ha
```
:::
:::solution
```
rw [mem_atTop_sets]
use b
intro a ha
rw [mem_ofPred_eq]
exact ha
```
:::
::::

::::leanonly (proof := "{f : ℕ → ℕ} : Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a") (lemma := "tendsto_atTop_atTop") (new := "") (uses := "tendsto_def, mem_atTop, mem_atTop_sets, mem_preimage, mem_ofPred_eq, mem_cofinite, finite_Iio, compl_inter, tendsto_id, preimage_comp, apply, constructor, exact, have, intro, obtain, rw, use")
:::en
*To infinity.*
:::

:::de
*Gegen unendlich.*
:::

:::solution
```
constructor
intro h b
rw [tendsto_def] at h
have h1 := h {x | b ≤ x} (mem_atTop b)
rw [mem_atTop_sets] at h1
obtain ⟨i, hi⟩ := h1
use i
intro a ha
exact hi a ha
intro h
rw [tendsto_def]
intro S hS
rw [mem_atTop_sets] at hS ⊢
obtain ⟨b, hb⟩ := hS
obtain ⟨i, hi⟩ := h b
use i
intro a ha
have h2 := hi a ha
exact hb (f a) h2
```
:::
:::solution
```
constructor
intro h b
rw [tendsto_def] at h
have h1 := h {x | b ≤ x} (mem_atTop b)
rw [mem_atTop_sets] at h1
obtain ⟨i, hi⟩ := h1
use i
intro a ha
have h2 := hi a ha
rw [mem_preimage, mem_ofPred_eq] at h2
exact h2
intro h
rw [tendsto_def]
intro S hS
rw [mem_atTop_sets] at hS ⊢
obtain ⟨b, hb⟩ := hS
obtain ⟨i, hi⟩ := h b
use i
intro a ha
rw [mem_preimage]
apply hb
exact hi a ha
```
:::
::::

::::leanonly (proof := "(k : ℕ) : Tendsto (fun n : ℕ => n + k) atTop atTop") (lemma := "tendsto_add_atTop_nat") (new := "") (uses := "tendsto_atTop_atTop, mem_atTop, tendsto_id, tendsto_def, preimage_comp, intro, omega, rw, use")
:::en
*Shifted to infinity.*
:::

:::de
*Verschoben gegen unendlich.*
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

::::leanonly (proof := ": Tendsto (fun n : ℕ => 2 * n) atTop atTop") (new := "") (uses := "tendsto_atTop_atTop, tendsto_add_atTop_nat, mem_atTop, tendsto_id, tendsto_def, intro, omega, rw, use")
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

::::leanonly (proof := "{α β : Type} {F : Filter α} {G H : Filter β} {f : α → β} (h : Tendsto f F G) (hG : G ≤ H) : Tendsto f F H") (lemma := "Tendsto.mono_right") (new := "") (uses := "le_trans, tendsto_def, le_def, tendsto_add_atTop_nat, tendsto_atTop_atTop, le_max_left, le_max_right, apply, exact, have, intro, rw")
:::en
*A larger target.*
:::

:::de
*Ein größeres Ziel.*
:::

:::solution
```
exact le_trans h hG
```
:::
:::solution
```
rw [tendsto_def] at h ⊢
rw [le_def] at hG
intro S hS
have h2 := hG S hS
exact h S h2
```
:::
:::solution
```
rw [tendsto_def] at h ⊢
rw [le_def] at hG
intro S hS
apply h S
exact hG S hS
```
:::
::::

::::leanonly (proof := "{α β γ : Type} {F : Filter α} {G : Filter β} {H : Filter γ} {f : α → β} {g : β → γ} (hg : Tendsto g G H) (hf : Tendsto f F G) : Tendsto (g ∘ f) F H") (lemma := "Tendsto.comp") (new := "") (uses := "tendsto_def, preimage_comp, Tendsto.mono_right, tendsto_add_atTop_nat, preimage_id, preimage_univ, apply, exact, have, intro, rw")
:::en
*Boss: limits compose* (Formalising Mathematics, lecture 11).
:::

:::de
*Boss: Grenzwerte hintereinander* (Formalising Mathematics, Vorlesung 11).
:::

:::solution
```
rw [tendsto_def] at *
intro S hS
have h1 := hg S hS
exact hf (g ⁻¹' S) h1
```
:::
:::solution
```
rw [tendsto_def] at *
intro S hS
rw [preimage_comp]
apply hf
exact hg S hS
```
:::
::::

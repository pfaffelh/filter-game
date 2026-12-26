import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Building Filters" =>

%%%
htmlSplit := .never
number := false
file := "Building"
%%%

::::hint (anchor := "intro")
:::en
Now you build filters yourself: for a set of sets you prove the three properties. Three examples: the
sets that contain a set `X` (Mathlib's principal filter `𝓟 X`), the sets with a finite complement (the
cofinite filter), and the sets of natural numbers that contain everything from some `a` on (Mathlib's
`atTop`: "the large numbers"). The game writes these sets of sets as Mathlib's filters with a `ˢ`
for "the sets of": `𝓟ˢ X`, `cofiniteˢ α`, `atTopˢ`. In Lean:
:::

:::de
Jetzt baust du selbst Filter: Für eine Menge von Mengen beweist du die drei Eigenschaften. Drei
Beispiele: die Mengen, die eine Menge `X` enthalten (Mathlibs Hauptfilter `𝓟 X`), die Mengen mit
endlichem Komplement (der kofinite Filter) und die Mengen natürlicher Zahlen, die ab einem `a` alles
enthalten (Mathlibs `atTop`: „die großen Zahlen“). Das Spiel schreibt diese Mengensysteme wie Mathlibs
Filter mit einem `ˢ` für „die Mengen von“: `𝓟ˢ X`, `cofiniteˢ α`, `atTopˢ`. In Lean:
:::

```
-- written 𝓟ˢ X
def principalSets (X : Set α) : Set (Set α) := {t | X ⊆ t}
-- written cofiniteˢ α
def cofiniteSets (α : Type*) : Set (Set α) := {s | sᶜ.Finite}
-- written atTopˢ
def atTopSets : Set (Set ℕ) := {s | ∃ a, ∀ b, a ≤ b → b ∈ s}
-- what membership means (given):
mem_principalSets : t ∈ 𝓟ˢ X ↔ X ⊆ t
mem_cofiniteSets  : s ∈ cofiniteˢ α ↔ sᶜ.Finite
mem_atTopSets     : s ∈ atTopˢ ↔ ∃ a, ∀ b, a ≤ b → b ∈ s
```
::::

::::leanonly (proof := "{α : Type} (X : Set α) : univ ∈ 𝓟ˢ X") (lemma := "univ_mem_principalSets") (new := "mem_principalSets") (uses := "mem_principalSets, subset_univ, mem_univ, Subset.antisymm, subset_inter, inter_subset_right, inter_subset_left, exact, intro, rw")
:::en
*Principal filter: everything.*
:::

:::de
*Hauptfilter: alles.*
:::

:::solution
```
rw [mem_principalSets]
exact subset_univ X
```
:::
:::solution
```
rw [mem_principalSets]
intro x hx
exact mem_univ x
```
:::
:::solution
```
exact subset_univ X
```
:::
::::

::::leanonly (proof := "{α : Type} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hUV : U ⊆ V) : V ∈ 𝓟ˢ X") (lemma := "principalSets_of_superset") (new := "") (uses := "mem_principalSets, Subset.trans, Subset.refl, Subset.antisymm, subset_univ, subset_inter, inter_subset_right, apply, exact, intro, rw")
:::en
*Principal filter: larger sets.*
:::

:::de
*Hauptfilter: größere Mengen.*
:::

:::solution
```
rw [mem_principalSets] at hU ⊢
exact Subset.trans hU hUV
```
:::
:::solution
```
rw [mem_principalSets] at hU ⊢
intro x hx
exact hUV (hU hx)
```
:::
:::solution
```
rw [mem_principalSets] at hU ⊢
apply Subset.trans hU
exact hUV
```
:::
::::

::::leanonly (proof := "{α : Type} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hV : V ∈ 𝓟ˢ X) : U ∩ V ∈ 𝓟ˢ X") (lemma := "inter_mem_principalSets") (new := "") (uses := "mem_principalSets, subset_inter, mem_inter_iff, Subset.antisymm, subset_univ, inter_subset_right, Subset.trans, apply, exact, intro, rw")
:::en
*Principal filter: intersections.*
:::

:::de
*Hauptfilter: Schnitte.*
:::

:::solution
```
rw [mem_principalSets] at hU hV ⊢
exact subset_inter hU hV
```
:::
:::solution
```
rw [mem_principalSets] at hU hV ⊢
intro x hx
rw [mem_inter_iff]
exact ⟨hU hx, hV hx⟩
```
:::
:::solution
```
rw [mem_principalSets] at hU hV ⊢
apply subset_inter
exact hU
exact hV
```
:::
::::

::::leanonly (proof := "{α : Type} (X : Set α) : Filter α") (new := "principalSets") (uses := "univ_mem_principalSets, principalSets_of_superset, inter_mem_principalSets, principalSets, mem_principalSets, Subset.antisymm, subset_univ, subset_inter, exact")
:::en
*A filter.* A filter is its sets and the three proofs: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`.
Mathlib calls this one `𝓟 X`.
:::

:::de
*Ein Filter.* Ein Filter besteht aus seinen Mengen und den drei Beweisen:
`⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt diesen `𝓟 X`.
:::

:::solution
```
exact ⟨𝓟ˢ X, univ_mem_principalSets X, principalSets_of_superset, inter_mem_principalSets⟩
```
:::

:::solution
```
exact ⟨principalSets X, univ_mem_principalSets X, principalSets_of_superset, inter_mem_principalSets⟩
```
:::
::::

::::leanonly (proof := "{α : Type} : (univ : Set α) ∈ cofiniteˢ α") (lemma := "univ_mem_cofiniteSets") (new := "mem_cofiniteSets, compl_univ, finite_empty") (uses := "mem_cofiniteSets, compl_univ, finite_empty, inter_mem_principalSets, principalSets_of_superset, principalSets, mem_principalSets, exact, rw")
:::en
*Cofinite: everything.* `Sᶜ` is the complement of `S`; `compl_univ : univᶜ = ∅` and `finite_empty : ∅.Finite`.
:::

:::de
*Kofinit: alles.* `Sᶜ` ist das Komplement von `S`; `compl_univ : univᶜ = ∅` und `finite_empty : ∅.Finite`.
:::

:::solution
```
rw [mem_cofiniteSets, compl_univ]
exact finite_empty
```
:::
::::

::::leanonly (proof := "{α : Type} {U V : Set α} (hU : U ∈ cofiniteˢ α) (hUV : U ⊆ V) : V ∈ cofiniteˢ α") (lemma := "cofiniteSets_of_superset") (new := "Finite.subset, compl_subset_compl") (uses := "mem_cofiniteSets, Finite.subset, compl_subset_compl, compl_univ, finite_empty, univ_mem_cofiniteSets, inter_mem_principalSets, apply, exact, rw")
:::en
*Cofinite: larger sets.* `Finite.subset : S.Finite → T ⊆ S → T.Finite`, and `compl_subset_compl : Sᶜ ⊆ Tᶜ ↔ T ⊆ S`.
:::

:::de
*Kofinit: größere Mengen.* `Finite.subset : S.Finite → T ⊆ S → T.Finite`, und `compl_subset_compl : Sᶜ ⊆ Tᶜ ↔ T ⊆ S`.
:::

:::solution
```
rw [mem_cofiniteSets] at hU ⊢
apply Finite.subset hU
rw [compl_subset_compl]
exact hUV
```
:::
:::solution
```
rw [mem_cofiniteSets] at hU ⊢
apply Finite.subset hU
exact compl_subset_compl.mpr hUV
```
:::
:::solution
```
rw [mem_cofiniteSets] at hU ⊢
exact Finite.subset hU (compl_subset_compl.mpr hUV)
```
:::
::::

::::leanonly (proof := "{α : Type} {U V : Set α} (hU : U ∈ cofiniteˢ α) (hV : V ∈ cofiniteˢ α) : U ∩ V ∈ cofiniteˢ α") (lemma := "inter_mem_cofiniteSets") (new := "compl_inter, Finite.union") (uses := "mem_cofiniteSets, compl_inter, Finite.union, Finite.subset, compl_subset_compl, compl_univ, finite_empty, apply, exact, rw")
:::en
*Cofinite: intersections.* `compl_inter : (S ∩ T)ᶜ = Sᶜ ∪ Tᶜ` and `Finite.union : S.Finite → T.Finite → (S ∪ T).Finite`.
:::

:::de
*Kofinit: Schnitte.* `compl_inter : (S ∩ T)ᶜ = Sᶜ ∪ Tᶜ` und `Finite.union : S.Finite → T.Finite → (S ∪ T).Finite`.
:::

:::solution
```
rw [mem_cofiniteSets] at hU hV ⊢
rw [compl_inter]
exact Finite.union hU hV
```
:::
:::solution
```
rw [mem_cofiniteSets] at hU hV ⊢
rw [compl_inter]
apply Finite.union
exact hU
exact hV
```
:::
::::

::::leanonly (proof := ": univ ∈ atTopˢ") (lemma := "univ_mem_atTopSets") (new := "mem_atTopSets, use") (uses := "mem_atTopSets, mem_univ, trivial, inter_mem_cofiniteSets, cofiniteSets_of_superset, compl_inter, Finite.union, exact, intro, rw, use")
:::en
*Large numbers: everything.* To prove `∃ a, …`, name the `a`: `use 0` leaves the rest for `a = 0`.
:::

:::de
*Große Zahlen: alles.* Um `∃ a, …` zu beweisen, nenne das `a`: `use 0` lässt den Rest für `a = 0`.
:::

:::solution
```
rw [mem_atTopSets]
use 0
intro b hb
exact mem_univ b
```
:::
:::solution
```
rw [mem_atTopSets]
use 0
intro b hb
exact trivial
```
:::
:::solution
```
use 0
intro b hb
exact mem_univ b
```
:::
::::

::::leanonly (proof := "{U V : Set ℕ} (hU : U ∈ atTopˢ) (hUV : U ⊆ V) : V ∈ atTopˢ") (lemma := "atTopSets_of_superset") (new := "") (uses := "mem_atTopSets, univ_mem_atTopSets, inter_mem_cofiniteSets, compl_inter, Finite.union, apply, exact, intro, obtain, rw, use")
:::en
*Large numbers: larger sets.*
:::

:::de
*Große Zahlen: größere Mengen.*
:::

:::solution
```
rw [mem_atTopSets] at hU ⊢
obtain ⟨a, ha⟩ := hU
use a
intro b hb
exact hUV (ha b hb)
```
:::
:::solution
```
rw [mem_atTopSets] at hU ⊢
obtain ⟨a, ha⟩ := hU
use a
intro b hb
apply hUV
exact ha b hb
```
:::
::::

::::leanonly (proof := "(m n k : ℕ) (h : max m n ≤ k) : m ≤ k ∧ n ≤ k") (new := "le_max_left, le_max_right, le_trans") (uses := "le_trans, le_max_left, le_max_right, mem_atTopSets, univ_mem_atTopSets, atTopSets_of_superset, compl_inter, apply, constructor, exact")
:::en
*The maximum.* `le_max_left a b : a ≤ max a b`, `le_max_right a b : b ≤ max a b`, and `le_trans : a ≤ b → b ≤ c → a ≤ c`.
:::

:::de
*Das Maximum.* `le_max_left a b : a ≤ max a b`, `le_max_right a b : b ≤ max a b` und `le_trans : a ≤ b → b ≤ c → a ≤ c`.
:::

:::solution
```
constructor
exact le_trans (le_max_left m n) h
exact le_trans (le_max_right m n) h
```
:::
:::solution
```
exact ⟨le_trans (le_max_left m n) h, le_trans (le_max_right m n) h⟩
```
:::
:::solution
```
constructor
apply le_trans (le_max_left m n)
exact h
apply le_trans (le_max_right m n)
exact h
```
:::
::::

::::leanonly (proof := "{U V : Set ℕ} (hU : U ∈ atTopˢ) (hV : V ∈ atTopˢ) : U ∩ V ∈ atTopˢ") (lemma := "inter_mem_atTopSets") (new := "") (uses := "mem_atTopSets, mem_inter_iff, le_trans, le_max_left, le_max_right, atTopSets_of_superset, univ_mem_atTopSets, inter_comm, compl_inter, apply, constructor, exact, intro, obtain, rw, use")
:::en
*Boss: large numbers, intersections.* From `a` on in `U`, from `c` on in `V`: from `max a c` on in both.
:::

:::de
*Boss: große Zahlen, Schnitte.* Ab `a` in `U`, ab `c` in `V`: ab `max a c` in beiden.
:::

:::solution
```
rw [mem_atTopSets] at hU hV ⊢
obtain ⟨a, ha⟩ := hU
obtain ⟨c, hc⟩ := hV
use max a c
intro b hb
rw [mem_inter_iff]
constructor
exact ha b (le_trans (le_max_left a c) hb)
exact hc b (le_trans (le_max_right a c) hb)
```
:::
:::solution
```
rw [mem_atTopSets] at hU hV ⊢
obtain ⟨a, ha⟩ := hU
obtain ⟨c, hc⟩ := hV
use max a c
intro b hb
rw [mem_inter_iff]
exact ⟨ha b (le_trans (le_max_left a c) hb), hc b (le_trans (le_max_right a c) hb)⟩
```
:::
:::solution
```
rw [mem_atTopSets] at hU hV ⊢
obtain ⟨a, ha⟩ := hU
obtain ⟨c, hc⟩ := hV
use max a c
intro b hb
rw [mem_inter_iff]
constructor
apply ha
exact le_trans (le_max_left a c) hb
apply hc
exact le_trans (le_max_right a c) hb
```
:::
::::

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

::::leanonly (proof := "{α : Type} (X : Set α) : univ ∈ 𝓟ˢ X") (lemma := "univ_mem_principalSets") (new := "mem_principalSets, principalSets") (uses := "mem_principalSets, subset_univ, mem_univ, principalSets, Subset.antisymm, subset_inter, inter_subset_right, exact, intro, rw")
:::en
*Principal filter: everything.* `𝓟ˢ X` is a set of sets, not yet a filter: in this level and the next
two you prove the three properties of a filter for it, then you build the filter.
:::

:::de
*Hauptfilter: alles.* `𝓟ˢ X` ist eine Menge von Mengen, noch kein Filter: In diesem Level und den
nächsten beiden beweist du für sie die drei Eigenschaften eines Filters, dann baust du den Filter.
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

::::leanonly (proof := "{α : Type} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hUV : U ⊆ V) : V ∈ 𝓟ˢ X") (lemma := "principalSets_of_superset") (new := "") (uses := "mem_principalSets, Subset.trans, Subset.refl, principalSets, Subset.antisymm, subset_univ, subset_inter, apply, exact, intro, rw")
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

::::leanonly (proof := "{α : Type} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hV : V ∈ 𝓟ˢ X) : U ∩ V ∈ 𝓟ˢ X") (lemma := "inter_mem_principalSets") (new := "") (uses := "mem_principalSets, subset_inter, mem_inter_iff, principalSets, Subset.antisymm, subset_univ, Subset.trans, apply, exact, intro, rw")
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

:::::leanonly (proof := "{α : Type} (X : Set α) : Filter α") (new := "") (uses := "univ_mem_principalSets, principalSets_of_superset, inter_mem_principalSets, principalSets, mem_principalSets, Subset.antisymm, subset_univ, subset_inter, constructor, exact")
:::en
*Mid-boss: a filter.* A filter is its sets and the three proofs: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`.
Mathlib calls this one `𝓟 X`.
:::

:::de
*Zwischenboss: ein Filter.* Ein Filter besteht aus seinen Mengen und den drei Beweisen:
`⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt diesen `𝓟 X`.
:::

::::hint (anchor := "item:constructor")
:::en
`constructor` on a goal `Filter α`: one goal per field, `univ_sets`, `sets_of_superset`, `inter_sets`,
then `sets`, the sets of the filter. In the first three the sets are still open, written `?sets`: your
first `exact` fixes them too, and the goal `sets` is gone.
:::

:::de
`constructor` bei einem Ziel `Filter α`: ein Ziel pro Feld, `univ_sets`, `sets_of_superset`,
`inter_sets`, dann `sets`, die Mengen des Filters. In den ersten drei sind die Mengen noch offen,
geschrieben `?sets`: Dein erstes `exact` legt sie mit fest, und das Ziel `sets` ist weg.
:::
::::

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
:::solution
```
constructor
exact univ_mem_principalSets X
exact principalSets_of_superset
exact inter_mem_principalSets
```
:::
:::::

:::::leanonly (proof := "{α : Type} : (univ : Set α) ∈ cofiniteˢ α") (lemma := "univ_mem_cofiniteSets") (new := "mem_cofiniteSets, compl_univ, finite_empty") (uses := "mem_cofiniteSets, compl_univ, finite_empty, inter_mem_principalSets, principalSets_of_superset, mem_principalSets, principalSets, exact, rw")
:::en
*Cofinite: everything.* `cofiniteˢ α` too is a set of sets, not yet a filter: here comes the first of
its three properties. `Sᶜ` is the complement of `S`.
:::

:::de
*Kofinit: alles.* Auch `cofiniteˢ α` ist eine Menge von Mengen, noch kein Filter: Hier kommt die
erste ihrer drei Eigenschaften. `Sᶜ` ist das Komplement von `S`.
:::

::::hint (anchor := "statement")
:::en
Plan: `cofiniteˢ α` becomes a filter. For that you prove its three properties: `univ` (this level),
larger sets (the next), intersections (the one after). Then, in the second mid-boss, you build
the filter.
:::

:::de
Plan: `cofiniteˢ α` wird ein Filter. Dafür beweist du seine drei Eigenschaften: `univ` (dieses Level),
größere Mengen (das nächste), Schnitte (das übernächste). Dann, im zweiten Zwischenboss, baust du
den Filter.
:::
::::

:::solution
```
rw [mem_cofiniteSets, compl_univ]
exact finite_empty
```
:::
:::::

::::leanonly (proof := "{α : Type} {U V : Set α} (hU : U ∈ cofiniteˢ α) (hUV : U ⊆ V) : V ∈ cofiniteˢ α") (lemma := "cofiniteSets_of_superset") (new := "Finite.subset, compl_subset_compl") (uses := "mem_cofiniteSets, Finite.subset, compl_subset_compl, compl_univ, finite_empty, univ_mem_cofiniteSets, inter_mem_principalSets, apply, exact, rw")
:::en
*Cofinite: larger sets.*
:::

:::de
*Kofinit: größere Mengen.*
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
*Cofinite: intersections.*
:::

:::de
*Kofinit: Schnitte.*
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

::::leanonly (proof := "{α : Type} : Filter α") (new := "") (uses := "univ_mem_cofiniteSets, cofiniteSets_of_superset, inter_mem_cofiniteSets, compl_inter, Finite.union, Finite.subset, compl_subset_compl, constructor, exact")
:::en
*Mid-boss: the cofinite filter.*
:::

:::de
*Zwischenboss: der kofinite Filter.*
:::

:::solution
```
exact ⟨cofiniteˢ α, univ_mem_cofiniteSets, cofiniteSets_of_superset, inter_mem_cofiniteSets⟩
```
:::
:::solution
```
constructor
exact univ_mem_cofiniteSets
exact cofiniteSets_of_superset
exact inter_mem_cofiniteSets
```
:::
::::

:::::leanonly (proof := ": univ ∈ atTopˢ") (lemma := "univ_mem_atTopSets") (new := "mem_atTopSets, use") (uses := "mem_atTopSets, mem_univ, trivial, inter_mem_cofiniteSets, cofiniteSets_of_superset, compl_inter, Finite.union, exact, intro, rw, use")
:::en
*Large numbers: everything.* `atTopˢ` too is a set of sets, not yet a filter: here comes the first of
its three properties. So the rules of a filter, as `univ_mem`, do not hold for it yet.
:::

:::de
*Große Zahlen: alles.* Auch `atTopˢ` ist eine Menge von Mengen, noch kein Filter: Hier kommt die
erste ihrer drei Eigenschaften. Die Regeln eines Filters, wie `univ_mem`, gelten für sie also noch
nicht.
:::

::::hint (anchor := "statement")
:::en
Plan: `atTopˢ` becomes a filter. For that you prove its three properties: `univ` (this level), larger
sets (the next), intersections (with the maximum before it). In the boss you build the filter.
:::

:::de
Plan: `atTopˢ` wird ein Filter. Dafür beweist du seine drei Eigenschaften: `univ` (dieses Level),
größere Mengen (das nächste), Schnitte (davor das Maximum). Im Boss baust du daraus den Filter.
:::
::::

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
:::::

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
*The maximum.*
:::

:::de
*Das Maximum.*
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

::::leanonly (proof := "{U V : Set ℕ} (hU : U ∈ atTopˢ) (hV : V ∈ atTopˢ) : U ∩ V ∈ atTopˢ") (lemma := "inter_mem_atTopSets") (new := "") (uses := "mem_atTopSets, mem_inter_iff, le_trans, le_max_left, le_max_right, atTopSets_of_superset, univ_mem_atTopSets, inter_comm, compl_inter, apply, constructor, exact, have, intro, obtain, rw, use")
:::en
*Large numbers: intersections.* From `a` on in `U`, from `c` on in `V`: from `max a c` on in both.
:::

:::de
*Große Zahlen: Schnitte.* Ab `a` in `U`, ab `c` in `V`: ab `max a c` in beiden.
:::

:::solution
```
rw [mem_atTopSets] at hU hV ⊢
obtain ⟨a, ha⟩ := hU
obtain ⟨c, hc⟩ := hV
use max a c
intro b hb
rw [mem_inter_iff]
have h1 := le_trans (le_max_left a c) hb
have h2 := le_trans (le_max_right a c) hb
constructor
exact ha b h1
exact hc b h2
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
have h1 := le_trans (le_max_left a c) hb
have h2 := le_trans (le_max_right a c) hb
exact ⟨ha b h1, hc b h2⟩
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

::::leanonly (proof := ": Filter ℕ") (new := "") (uses := "univ_mem_atTopSets, atTopSets_of_superset, inter_mem_atTopSets, le_max_left, le_max_right, le_trans, mem_atTopSets, constructor, exact")
:::en
*Boss: the filter of large numbers.*
:::

:::de
*Boss: der Filter der großen Zahlen.*
:::

:::solution
```
exact ⟨atTopˢ, univ_mem_atTopSets, atTopSets_of_superset, inter_mem_atTopSets⟩
```
:::
:::solution
```
constructor
exact univ_mem_atTopSets
exact atTopSets_of_superset
exact inter_mem_atTopSets
```
:::
::::

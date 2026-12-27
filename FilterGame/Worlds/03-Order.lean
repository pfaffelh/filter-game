import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Order" =>

%%%
htmlSplit := .never
number := false
file := "Order"
%%%

::::hint (anchor := "intro")
:::en
Filters are ordered: `F ≤ G` means that every set of `G` is a set of `F`. With the picture of
generalised sets: `F` lies inside `G`. The principal filter of *Building Filters* is Mathlib's `𝓟 S`.
In Lean:
:::

:::de
Filter sind geordnet: `F ≤ G` heißt, dass jede Menge von `G` eine Menge von `F` ist. Im Bild der
verallgemeinerten Teilmengen: `F` liegt in `G`. Der Hauptfilter aus *Filter bauen* ist Mathlibs `𝓟 S`.
In Lean:
:::

```
le_def        : F ≤ G ↔ ∀ S ∈ G, S ∈ F
mem_principal : T ∈ 𝓟 S ↔ S ⊆ T
mem_top       : S ∈ ⊤ ↔ S = univ          -- ⊤ has only univ
mem_bot       : S ∈ ⊥                     -- ⊥ has every set
mem_sup       : S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G
```
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : F ≤ F") (lemma := "le_refl") (new := "le_def") (uses := "le_def, exact, intro, rw")
:::en
*Reflexive.* `le_def : F ≤ G ↔ ∀ S ∈ G, S ∈ F`.
:::

:::de
*Reflexiv.* `le_def : F ≤ G ↔ ∀ S ∈ G, S ∈ F`.
:::

:::solution
```
rw [le_def]
intro S hS
exact hS
```
:::
:::solution
```
intro S hS
exact hS
```
:::
::::

::::leanonly (proof := "{α : Type} {F G H : Filter α} (h1 : F ≤ G) (h2 : G ≤ H) : F ≤ H") (new := "") (uses := "le_def, le_refl, apply, exact, intro, rw")
:::en
*Transitive.*
:::

:::de
*Transitiv.*
:::

:::solution
```
rw [le_def] at *
intro S hS
exact h1 S (h2 S hS)
```
:::
:::solution
```
rw [le_def] at *
intro S hS
apply h1 S
apply h2 S
exact hS
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {S : Set α} : F ≤ 𝓟 S ↔ S ∈ F") (lemma := "le_principal_iff") (new := "mem_principal") (uses := "le_def, mem_principal, Subset.refl, mem_of_superset, Subset.trans, univ_mem, inter_mem, le_refl, inter_mem_iff, univ_mem', Subset.antisymm, apply, constructor, exact, intro, rw")
:::en
*Inside a set.* `mem_principal : T ∈ 𝓟 S ↔ S ⊆ T`.
:::

:::de
*In einer Menge.* `mem_principal : T ∈ 𝓟 S ↔ S ⊆ T`.
:::

:::solution
```
constructor
intro h
rw [le_def] at h
exact h S (mem_principal.mpr (Subset.refl S))
intro h
rw [le_def]
intro T hT
rw [mem_principal] at hT
exact mem_of_superset h hT
```
:::
:::solution
```
constructor
intro h
rw [le_def] at h
apply h S
rw [mem_principal]
intro h
rw [le_def]
intro T hT
rw [mem_principal] at hT
exact mem_of_superset h hT
```
:::
:::solution
```
constructor
intro h
exact h (mem_principal.mpr (Subset.refl S))
intro h T hT
exact mem_of_superset h (mem_principal.mp hT)
```
:::
::::

::::leanonly (proof := "{α : Type} {S T : Set α} : 𝓟 S ≤ 𝓟 T ↔ S ⊆ T") (lemma := "principal_mono") (new := "") (uses := "le_principal_iff, mem_principal, le_refl, le_def, inter_mem_iff, univ_mem', rw")
:::en
*Two principal filters.*
:::

:::de
*Zwei Hauptfilter.*
:::

:::solution
```
rw [le_principal_iff, mem_principal]
```
:::
:::solution
```
rw [le_principal_iff]
rw [mem_principal]
```
:::
::::

::::leanonly (proof := "{a n : ℕ} {s : Set ℕ} (ha : ∀ b ≥ a, b ∈ s) (hn : n ∉ s) : n < a") (new := "by_cases, absurd, lt_of_not_ge") (uses := "absurd, lt_of_not_ge, principal_mono, le_principal_iff, mem_principal, le_def, apply, by_cases, exact, intro")
:::en
*Below the start.* From `a` on everything is in `s`, and `n` is not: so `n` lies below `a`. `by_cases h : a ≤ n` gives two cases; `absurd : P → ¬P → Q`, `lt_of_not_ge : ¬a ≥ b → a < b`.
:::

:::de
*Unter dem Anfang.* Ab `a` liegt alles in `s`, `n` aber nicht: Also liegt `n` unter `a`. `by_cases h : a ≤ n` gibt zwei Fälle; `absurd : P → ¬P → Q`, `lt_of_not_ge : ¬a ≥ b → a < b`.
:::

:::solution
```
by_cases h : a ≤ n
exact absurd (ha n h) hn
exact lt_of_not_ge h
```
:::
:::solution
```
apply lt_of_not_ge
intro h
exact hn (ha n h)
```
:::
:::solution
```
apply lt_of_not_ge
intro h
apply hn
exact ha n h
```
:::
::::

::::leanonly (proof := ": (cofinite : Filter ℕ) ≤ atTop") (new := "mem_cofinite, mem_atTop_sets, finite_Iio, mem_Iio") (uses := "le_def, mem_atTop_sets, mem_cofinite, Finite.subset, finite_Iio, mem_Iio, absurd, lt_of_not_ge, compl_subset_compl, principal_mono, le_principal_iff, compl_inter, Finite.union, apply, by_cases, exact, intro, obtain, rw")
:::en
*Cofinite and atTop.* Two filters of *Building Filters*, now Mathlib's: `mem_cofinite : s ∈ cofinite ↔ sᶜ.Finite`, `mem_atTop_sets : s ∈ atTop ↔ ∃ a, ∀ b ≥ a, b ∈ s`. On `ℕ`, `finite_Iio a : (Iio a).Finite`: below `a` there are finitely many numbers.
:::

:::de
*Kofinit und atTop.* Zwei Filter aus *Filter bauen*, jetzt die von Mathlib: `mem_cofinite : s ∈ cofinite ↔ sᶜ.Finite`, `mem_atTop_sets : s ∈ atTop ↔ ∃ a, ∀ b ≥ a, b ∈ s`. Auf `ℕ` gilt `finite_Iio a : (Iio a).Finite`: Unter `a` liegen endlich viele Zahlen.
:::

:::solution
```
rw [le_def]
intro s hs
rw [mem_atTop_sets] at hs
obtain ⟨a, ha⟩ := hs
rw [mem_cofinite]
apply Finite.subset (finite_Iio a)
intro n hn
rw [mem_Iio]
by_cases h : a ≤ n
exact absurd (ha n h) hn
exact lt_of_not_ge h
```
:::
:::solution
```
rw [le_def]
intro s hs
rw [mem_atTop_sets] at hs
obtain ⟨a, ha⟩ := hs
rw [mem_cofinite]
apply Finite.subset (finite_Iio a)
intro n hn
rw [mem_Iio]
apply lt_of_not_ge
intro h
exact absurd (ha n h) hn
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : F ≤ ⊤") (lemma := "le_top") (new := "mem_top") (uses := "le_def, mem_top, univ_mem, univ_mem', mem_univ, mem_of_superset, principal_mono, le_principal_iff, inter_mem_iff, inter_mem, apply, exact, intro, rw")
:::en
*The largest filter.* `mem_top : S ∈ ⊤ ↔ S = univ`.
:::

:::de
*Der größte Filter.* `mem_top : S ∈ ⊤ ↔ S = univ`.
:::

:::solution
```
rw [le_def]
intro S hS
rw [mem_top] at hS
rw [hS]
exact univ_mem
```
:::
:::solution
```
rw [le_def]
intro S hS
rw [mem_top] at hS
apply univ_mem'
rw [hS]
exact mem_univ
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) : ⊥ ≤ F") (lemma := "bot_le") (new := "mem_bot") (uses := "le_def, mem_bot, trivial, le_top, principal_mono, mem_top, le_principal_iff, exact, intro, rw")
:::en
*The smallest filter.* `mem_bot : S ∈ ⊥`.
:::

:::de
*Der kleinste Filter.* `mem_bot : S ∈ ⊥`.
:::

:::solution
```
rw [le_def]
intro S hS
exact mem_bot
```
:::
:::solution
```
intro S hS
exact mem_bot
```
:::
:::solution
```
rw [le_def]
intro S hS
exact trivial
```
:::
::::

::::leanonly (proof := "{α : Type} (F G : Filter α) : F ≤ F ⊔ G") (lemma := "le_sup_left") (new := "mem_sup") (uses := "le_def, mem_sup, bot_le, le_top, mem_bot, mem_top, exact, intro, obtain, rw")
:::en
*Below the supremum.* `mem_sup : S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G`.
:::

:::de
*Unter dem Supremum.* `mem_sup : S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G`.
:::

:::solution
```
rw [le_def]
intro S hS
rw [mem_sup] at hS
exact hS.1
```
:::
:::solution
```
rw [le_def]
intro S hS
rw [mem_sup] at hS
obtain ⟨h1, h2⟩ := hS
exact h1
```
:::
:::solution
```
rw [le_def]
intro S hS
exact (mem_sup.mp hS).1
```
:::
::::

::::leanonly (proof := "{α : Type} {F G H : Filter α} (hF : F ≤ H) (hG : G ≤ H) : F ⊔ G ≤ H") (lemma := "sup_le") (new := "") (uses := "le_def, mem_sup, le_sup_left, bot_le, mem_bot, mem_top, constructor, exact, intro, rw")
:::en
*Boss: the least upper bound.*
:::

:::de
*Boss: die kleinste obere Schranke.*
:::

:::solution
```
rw [le_def] at *
intro S hS
rw [mem_sup]
exact ⟨hF S hS, hG S hS⟩
```
:::
:::solution
```
rw [le_def] at *
intro S hS
rw [mem_sup]
constructor
exact hF S hS
exact hG S hS
```
:::
:::solution
```
rw [le_def] at *
intro S hS
exact mem_sup.mpr ⟨hF S hS, hG S hS⟩
```
:::
::::

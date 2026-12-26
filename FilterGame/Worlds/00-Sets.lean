import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Sets" =>

%%%
htmlSplit := .never
number := false
file := "Sets"
%%%

::::hint (anchor := "intro")
:::en
A filter is a set of sets. So first the sets themselves: `S : Set α` is a set of elements of a type
`α`, and `x ∈ S` says that `x` lies in `S`. In Lean:
:::

:::de
Ein Filter ist eine Menge von Mengen. Also zuerst die Mengen selbst: `S : Set α` ist eine Menge von
Elementen eines Typs `α`, und `x ∈ S` sagt, dass `x` in `S` liegt. In Lean:
:::

```
S ⊆ T          -- means: ∀ x, x ∈ S → x ∈ T
x ∈ S ∩ T      -- means: x ∈ S ∧ x ∈ T      (mem_inter_iff)
x ∈ univ       -- always true, univ = {x | True}  (mem_univ)
x ∈ f ⁻¹' V    -- means: f x ∈ V            (mem_preimage)
               -- f ⁻¹' V is the preimage of V under f
```
::::

::::leanonly (proof := "{α : Type} (S : Set α) : S ⊆ S") (lemma := "Subset.refl") (new := "intro, exact") (uses := "exact, intro")
:::en
*Subset.* `S ⊆ T` means: every `x` with `x ∈ S` is in `T`.
:::

:::de
*Teilmenge.* `S ⊆ T` heißt: Jedes `x` mit `x ∈ S` liegt in `T`.
:::

:::solution
```
intro x hx
exact hx
```
:::
::::

::::leanonly (proof := "{α : Type} {S T U : Set α} (hST : S ⊆ T) (hTU : T ⊆ U) : S ⊆ U") (lemma := "Subset.trans") (new := "apply") (uses := "Subset.refl, apply, exact, intro")
:::en
*Transitive.* `hST : S ⊆ T` is a function: given `hx : x ∈ S`, `hST hx : x ∈ T`.
:::

:::de
*Transitiv.* `hST : S ⊆ T` ist eine Funktion: Aus `hx : x ∈ S` wird `hST hx : x ∈ T`.
:::

:::solution
```
intro x hx
apply hTU
apply hST
exact hx
```
:::
:::solution
```
intro x hx
exact hTU (hST hx)
```
:::
::::

::::leanonly (proof := "{α : Type} {S T : Set α} : S ∩ T ⊆ S") (lemma := "inter_subset_left") (new := "mem_inter_iff, rw, obtain") (uses := "mem_inter_iff, Subset.trans, Subset.refl, exact, intro, obtain, rw")
:::en
*Intersection.* `mem_inter_iff : x ∈ S ∩ T ↔ x ∈ S ∧ x ∈ T`.
:::

:::de
*Schnitt.* `mem_inter_iff : x ∈ S ∩ T ↔ x ∈ S ∧ x ∈ T`.
:::

:::solution
```
intro x hx
rw [mem_inter_iff] at hx
obtain ⟨h1, h2⟩ := hx
exact h1
```
:::
:::solution
```
intro x hx
rw [mem_inter_iff] at hx
exact hx.1
```
:::
::::

::::leanonly (proof := "{α : Type} {S T : Set α} : S ∩ T ⊆ T") (lemma := "inter_subset_right") (new := "") (uses := "mem_inter_iff, inter_subset_left, Subset.trans, Subset.refl, exact, intro, obtain, rw")
:::en
*The other side.*
:::

:::de
*Die andere Seite.*
:::

:::solution
```
intro x hx
rw [mem_inter_iff] at hx
obtain ⟨h1, h2⟩ := hx
exact h2
```
:::
:::solution
```
intro x hx
rw [mem_inter_iff] at hx
exact hx.2
```
:::
::::

::::leanonly (proof := "{α : Type} {S T U : Set α} (hS : U ⊆ S) (hT : U ⊆ T) : U ⊆ S ∩ T") (lemma := "subset_inter") (new := "constructor") (uses := "mem_inter_iff, inter_subset_right, inter_subset_left, Subset.trans, Subset.refl, constructor, exact, intro, rw")
:::en
*Into the intersection.*
:::

:::de
*In den Schnitt.*
:::

:::solution
```
intro x hx
rw [mem_inter_iff]
constructor
exact hS hx
exact hT hx
```
:::
:::solution
```
intro x hx
rw [mem_inter_iff]
exact ⟨hS hx, hT hx⟩
```
:::
::::

::::leanonly (proof := "{α : Type} (x : α) : x ∈ (univ : Set α)") (lemma := "mem_univ") (new := "univ, mem_ofPred_eq, trivial") (uses := "univ, mem_ofPred_eq, trivial, subset_inter, inter_subset_right, mem_inter_iff, inter_subset_left, exact, rw")
:::en
*Everything.* `univ : Set α` is the set of all elements of `α`. Lean defines it as
`univ = {x | True}`: the `x` for which `True` holds. `rw [univ]` unfolds it, and
`mem_ofPred_eq : (a ∈ {x | p x}) = p a` says what it means to be in such a set.
`trivial : True` proves `True`.
:::

:::de
*Alles.* `univ : Set α` ist die Menge aller Elemente von `α`. Lean definiert sie als
`univ = {x | True}`: die `x`, für die `True` gilt. `rw [univ]` entfaltet sie, und
`mem_ofPred_eq : (a ∈ {x | p x}) = p a` sagt, was es heißt, in so einer Menge zu liegen.
`trivial : True` beweist `True`.
:::

:::solution
```
rw [univ, mem_ofPred_eq]
exact trivial
```
:::
:::solution
```
exact trivial
```
:::
::::

::::leanonly (proof := "{α : Type} (S : Set α) : S ⊆ univ") (lemma := "subset_univ") (new := "") (uses := "mem_univ, trivial, univ, mem_ofPred_eq, subset_inter, inter_subset_right, mem_inter_iff, inter_subset_left, exact, intro, rw")
:::en
*In univ.* Every set lies in `univ`.
:::

:::de
*In univ.* Jede Menge liegt in `univ`.
:::

:::solution
```
intro x hx
exact mem_univ x
```
:::
:::solution
```
intro x hx
exact trivial
```
:::
:::solution
```
intro x hx
rw [univ, mem_ofPred_eq]
exact trivial
```
:::
::::

::::leanonly (proof := "{α : Type} (S T : Set α) : S ∩ T = T ∩ S") (lemma := "inter_comm") (new := "ext, Subset.antisymm") (uses := "mem_inter_iff, Subset.antisymm, subset_inter, inter_subset_right, inter_subset_left, subset_univ, mem_univ, Subset.trans, Subset.refl, apply, constructor, exact, ext, intro, rw")
:::en
*Two sets are equal* when they have the same elements: `ext x` leaves `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Or with `Subset.antisymm : S ⊆ T → T ⊆ S → S = T`, and what you proved already.
:::

:::de
*Zwei Mengen sind gleich*, wenn sie dieselben Elemente haben: `ext x` lässt `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Oder mit `Subset.antisymm : S ⊆ T → T ⊆ S → S = T` und dem, was du schon bewiesen hast.
:::

:::solution
```
ext x
rw [mem_inter_iff, mem_inter_iff]
constructor
intro h
exact ⟨h.2, h.1⟩
intro h
exact ⟨h.2, h.1⟩
```
:::
:::solution
```
apply Subset.antisymm
apply subset_inter
exact inter_subset_right
exact inter_subset_left
apply subset_inter
exact inter_subset_right
exact inter_subset_left
```
:::
:::solution
```
apply Subset.antisymm
intro x hx
exact ⟨hx.2, hx.1⟩
intro x hx
exact ⟨hx.2, hx.1⟩
```
:::
::::

::::leanonly (proof := "{α β : Type} {f : α → β} {V W : Set β} (h : V ⊆ W) : f ⁻¹' V ⊆ f ⁻¹' W") (lemma := "preimage_mono") (new := "mem_preimage") (uses := "mem_preimage, inter_comm, subset_univ, Subset.antisymm, mem_univ, apply, exact, intro, rw")
:::en
*Preimage.* `f ⁻¹' V` is the set of all `x` with `f x ∈ V`: `mem_preimage : x ∈ f ⁻¹' V ↔ f x ∈ V`.
:::

:::de
*Urbild.* `f ⁻¹' V` ist die Menge aller `x` mit `f x ∈ V`: `mem_preimage : x ∈ f ⁻¹' V ↔ f x ∈ V`.
:::

:::solution
```
intro x hx
rw [mem_preimage] at hx ⊢
exact h hx
```
:::
:::solution
```
intro x hx
exact h hx
```
:::
:::solution
```
intro x hx
apply h
exact hx
```
:::
::::

::::leanonly (proof := "{α β : Type} {f : α → β} {V W : Set β} : f ⁻¹' (V ∩ W) = f ⁻¹' V ∩ f ⁻¹' W") (lemma := "preimage_inter") (new := "") (uses := "mem_preimage, mem_inter_iff, Subset.antisymm, subset_inter, preimage_mono, inter_subset_left, inter_subset_right, inter_comm, subset_univ, Subset.trans, Subset.refl, apply, constructor, exact, ext, intro, rw")
:::en
*Boss: the preimage of an intersection.*
:::

:::de
*Boss: das Urbild eines Schnitts.*
:::

:::solution
```
ext x
rw [mem_preimage, mem_inter_iff, mem_inter_iff, mem_preimage, mem_preimage]
```
:::
:::solution
```
apply Subset.antisymm
apply subset_inter
apply preimage_mono
exact inter_subset_left
apply preimage_mono
exact inter_subset_right
intro x hx
exact hx
```
:::
:::solution
```
ext x
constructor
intro h
exact h
intro h
exact h
```
:::
::::

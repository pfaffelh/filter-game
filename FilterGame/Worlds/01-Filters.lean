import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Filters" =>

%%%
htmlSplit := .never
number := false
file := "Filters"
%%%

::::hint (anchor := "intro")
:::en
A filter `F : Filter α` is a set of subsets of `α` with three properties. Think of `F` as a
"generalised subset" of `α`, and of `S ∈ F` as "`F` lies inside `S`" (Kevin Buzzard): `F` can be "all
large natural numbers" or "the points very close to `x`", which are no sets. In Lean:
:::

:::de
Ein Filter `F : Filter α` ist eine Menge von Teilmengen von `α` mit drei Eigenschaften. Denk an `F`
als „verallgemeinerte Teilmenge“ von `α` und an `S ∈ F` als „`F` liegt in `S`“ (Kevin Buzzard): `F`
kann „alle großen natürlichen Zahlen“ sein oder „die Punkte ganz nah bei `x`“, und das sind keine
Mengen. In Lean:
:::

```
structure Filter (α : Type*) where
  sets : Set (Set α)
  univ_sets : univ ∈ sets
  sets_of_superset {S T} : S ∈ sets → S ⊆ T → T ∈ sets
  inter_sets {S T} : S ∈ sets → T ∈ sets → S ∩ T ∈ sets
-- S ∈ F means S ∈ F.sets. The three properties, as rules:
univ_mem        : univ ∈ F
mem_of_superset : S ∈ F → S ⊆ T → T ∈ F
inter_mem       : S ∈ F → T ∈ F → S ∩ T ∈ F
```
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S T : Set α} (hS : S ∈ F) (hT : T ∈ F) : T ∩ S ∈ F") (new := "univ_mem, mem_of_superset, inter_mem") (uses := "inter_mem, inter_comm, mem_of_superset, univ_mem, mem_ofPred_eq, mem_inter_iff, apply, exact, rw")
:::en
*Two sets in the filter.*
:::

:::de
*Zwei Mengen im Filter.*
:::

:::solution
```
exact inter_mem hT hS
```
:::
:::solution
```
apply inter_mem
exact hT
exact hS
```
:::
:::solution
```
rw [inter_comm]
exact inter_mem hS hT
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S T U : Set α} (hS : S ∈ F) (hT : T ∈ F) (hU : U ∈ F) : S ∩ T ∩ U ∈ F") (new := "") (uses := "inter_mem, mem_of_superset, univ_mem, mem_ofPred_eq, inter_comm, mem_inter_iff, apply, exact")
:::en
*Three sets.* For Lean, `S ∩ T ∩ U` is `(S ∩ T) ∩ U`.
:::

:::de
*Drei Mengen.* Für Lean ist `S ∩ T ∩ U` dasselbe wie `(S ∩ T) ∩ U`.
:::

:::solution
```
exact inter_mem (inter_mem hS hT) hU
```
:::
:::solution
```
apply inter_mem
apply inter_mem
exact hS
exact hT
exact hU
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S T : Set α} (h : S ∩ T ∈ F) : S ∈ F") (new := "") (uses := "mem_of_superset, inter_subset_left, univ_mem, inter_mem, inter_subset_right, mem_ofPred_eq, Subset.antisymm, subset_univ, subset_inter, apply, exact, intro")
:::en
*Larger sets.*
:::

:::de
*Größere Mengen.*
:::

:::solution
```
exact mem_of_superset h inter_subset_left
```
:::
:::solution
```
apply mem_of_superset h
exact inter_subset_left
```
:::
:::solution
```
apply mem_of_superset h
intro x hx
exact hx.1
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S : Set α} (h : ∀ x, x ∈ S) : S ∈ F") (lemma := "univ_mem'") (new := "") (uses := "mem_of_superset, univ_mem, inter_mem, mem_ofPred_eq, Subset.antisymm, subset_univ, subset_inter, apply, exact, intro")
:::en
*A set that holds everything.*
:::

:::de
*Eine Menge, die alles enthält.*
:::

:::solution
```
apply mem_of_superset univ_mem
intro x hx
exact h x
```
:::
:::solution
```
apply mem_of_superset univ_mem
intro x hx
apply h
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S T U : Set α} (hS : S ∈ F) (hT : T ∈ F) (h : S ∩ T ⊆ U) : U ∈ F") (new := "") (uses := "mem_of_superset, inter_mem, univ_mem, mem_ofPred_eq, univ_mem', Subset.antisymm, subset_univ, apply, exact, intro")
:::en
*The pattern of all filter proofs:* two sets in `F`, and what holds on both.
:::

:::de
*Das Muster aller Filterbeweise:* zwei Mengen in `F`, und was auf beiden gilt.
:::

:::solution
```
exact mem_of_superset (inter_mem hS hT) h
```
:::
:::solution
```
apply mem_of_superset (inter_mem hS hT)
exact h
```
:::
:::solution
```
apply mem_of_superset (inter_mem hS hT)
intro x hx
exact h hx
```
:::
::::

::::leanonly (proof := "{α : Type} (F : Filter α) {S T : Set α} : S ∩ T ∈ F ↔ S ∈ F ∧ T ∈ F") (lemma := "inter_mem_iff") (new := "") (uses := "mem_of_superset, inter_subset_left, inter_subset_right, inter_mem, univ_mem, univ_mem', Subset.antisymm, subset_univ, mem_ofPred_eq, apply, constructor, exact, intro, obtain")
:::en
*Boss: the intersection is in `F` exactly when both sets are.*
:::

:::de
*Boss: Der Schnitt liegt genau dann in `F`, wenn beide Mengen es tun.*
:::

:::solution
```
constructor
intro h
constructor
exact mem_of_superset h inter_subset_left
exact mem_of_superset h inter_subset_right
intro h
exact inter_mem h.1 h.2
```
:::
:::solution
```
constructor
intro h
exact ⟨mem_of_superset h inter_subset_left, mem_of_superset h inter_subset_right⟩
intro h
obtain ⟨hS, hT⟩ := h
exact inter_mem hS hT
```
:::
:::solution
```
constructor
intro h
constructor
apply mem_of_superset h
exact inter_subset_left
apply mem_of_superset h
exact inter_subset_right
intro h
apply inter_mem
exact h.1
exact h.2
```
:::
::::

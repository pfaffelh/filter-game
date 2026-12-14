import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Eventually" =>

%%%
htmlSplit := .never
number := false
file := "Eventually"
%%%

::::hint (anchor := "intro")
:::en
`∀ᶠ x in F, P x` ("eventually `P`") means `{x | P x} ∈ F`. For `atTop` on `ℕ`, Mathlib's filter of
*Building Filters*: `P n` holds from some `N` on. This world proves one statement twice: first the usual
way, with `max`; at the end with filters, without `max`. In Lean:
:::

:::de
`∀ᶠ x in F, P x` („schließlich `P`“) heißt `{x | P x} ∈ F`. Für `atTop` auf `ℕ`, Mathlibs Filter aus
*Filter bauen*: `P n` gilt ab einem `N`. Diese Welt beweist eine Aussage zweimal: zuerst wie üblich,
mit `max`; am Ende mit Filtern, ohne `max`. In Lean:
:::

```
eventually_iff   : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F
eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n
```
::::

::::leanonly (proof := "(P Q : ℕ → Prop) (hP : ∃ N, ∀ n ≥ N, P n) (hQ : ∃ N, ∀ n ≥ N, Q n) : ∃ N, ∀ n ≥ N, P n ∧ Q n") (new := "") (uses := "le_trans, le_max_left, le_max_right, inter_mem_atTopSets, atTopSets_of_superset, mem_atTopSets, univ_mem_atTopSets, constructor, exact, intro, obtain, use")
:::en
*The usual way.* From `a` on `P`, from `c` on `Q`: from `max a c` on both.
:::

:::de
*Wie üblich.* Ab `a` gilt `P`, ab `c` gilt `Q`: ab `max a c` beides.
:::

:::solution
```
obtain ⟨a, ha⟩ := hP
obtain ⟨c, hc⟩ := hQ
use max a c
intro n hn
constructor
exact ha n (le_trans (le_max_left a c) hn)
exact hc n (le_trans (le_max_right a c) hn)
```
:::
:::solution
```
obtain ⟨a, ha⟩ := hP
obtain ⟨c, hc⟩ := hQ
use max a c
intro n hn
exact ⟨ha n (le_trans (le_max_left a c) hn), hc n (le_trans (le_max_right a c) hn)⟩
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P : α → Prop} (h : ∀ᶠ x in F, P x) : {x | P x} ∈ F") (new := "eventually_iff") (uses := "eventually_iff, le_max_left, le_max_right, le_trans, inter_mem_atTopSets, exact, rw")
:::en
*Eventually.* `eventually_iff : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F`.
:::

:::de
*Schließlich.* `eventually_iff : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F`.
:::

:::solution
```
rw [eventually_iff] at h
exact h
```
:::
:::solution
```
exact h
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P : α → Prop} (h : ∀ x, P x) : ∀ᶠ x in F, P x") (lemma := "Eventually.of_forall") (new := "") (uses := "eventually_iff, univ_mem', mem_ofPred_eq, inter_mem_iff, univ_mem, mem_of_superset, inter_mem, apply, exact, intro, rw")
:::en
*Always, so eventually.*
:::

:::de
*Immer, also schließlich.*
:::

:::solution
```
rw [eventually_iff]
apply univ_mem'
intro x
rw [mem_ofPred_eq]
exact h x
```
:::
:::solution
```
rw [eventually_iff]
apply univ_mem'
exact h
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P Q : α → Prop} (hP : ∀ᶠ x in F, P x) (h : ∀ x, P x → Q x) : ∀ᶠ x in F, Q x") (lemma := "Eventually.mono") (new := "") (uses := "eventually_iff, mem_of_superset, univ_mem, inter_mem, inter_mem_iff, univ_mem', mem_ofPred_eq, Eventually.of_forall, apply, exact, intro, rw")
:::en
*Weaker.*
:::

:::de
*Schwächer.*
:::

:::solution
```
rw [eventually_iff] at *
apply mem_of_superset hP
intro x hx
exact h x hx
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P Q : α → Prop} (hP : ∀ᶠ x in F, P x) (hQ : ∀ᶠ x in F, Q x) : ∀ᶠ x in F, P x ∧ Q x") (lemma := "Eventually.and") (new := "") (uses := "eventually_iff, inter_mem, mem_of_superset, inter_mem_iff, univ_mem', univ_mem, mem_ofPred_eq, apply, exact, rw")
:::en
*Both.* `{x | P x ∧ Q x}` is `{x | P x} ∩ {x | Q x}`.
:::

:::de
*Beides.* `{x | P x ∧ Q x}` ist `{x | P x} ∩ {x | Q x}`.
:::

:::solution
```
rw [eventually_iff] at *
exact inter_mem hP hQ
```
:::
:::solution
```
rw [eventually_iff] at *
apply inter_mem
exact hP
exact hQ
```
:::
::::

::::leanonly (proof := "(P Q R : ℕ → Prop) (hP : ∀ᶠ n in atTop, P n) (hQ : ∀ᶠ n in atTop, Q n) (hR : ∀ᶠ n in atTop, P n ∧ Q n → R n) : ∀ᶠ n in atTop, R n") (new := "") (uses := "Eventually.mono, Eventually.and, eventually_iff, inter_mem_iff, univ_mem', univ_mem, apply, exact, intro")
:::en
*Three statements* (Mathematics in Lean).
:::

:::de
*Drei Aussagen* (Mathematics in Lean).
:::

:::solution
```
apply Eventually.mono (Eventually.and hP (Eventually.and hQ hR))
intro n h
exact h.2.2 ⟨h.1, h.2.1⟩
```
:::
::::

::::leanonly (proof := "(P Q R : ℕ → Prop) (hP : ∀ᶠ n in atTop, P n) (hQ : ∀ᶠ n in atTop, Q n) (hR : ∀ᶠ n in atTop, P n ∧ Q n → R n) : ∀ᶠ n in atTop, R n") (new := "filter_upwards") (uses := "Eventually.and, Eventually.mono, eventually_iff, inter_mem_iff, exact, filter_upwards")
:::en
*A new tactic.* `filter_upwards [hP, hQ, hR] with n hp hq hr` leaves the goal `R n` with
`hp : P n`, `hq : Q n`, `hr : P n ∧ Q n → R n`.
:::

:::de
*Eine neue Taktik.* `filter_upwards [hP, hQ, hR] with n hp hq hr` lässt das Ziel `R n` mit
`hp : P n`, `hq : Q n`, `hr : P n ∧ Q n → R n`.
:::

:::solution
```
filter_upwards [hP, hQ, hR] with n hp hq hr
exact hr ⟨hp, hq⟩
```
:::
::::

::::leanonly (proof := "(P : ℕ → Prop) (h : ∃ N, ∀ n ≥ N, P n) : ∀ᶠ n in atTop, P n") (new := "eventually_atTop") (uses := "eventually_atTop, Eventually.and, Eventually.mono, eventually_iff, inter_mem_iff, exact, rw")
:::en
*From some N on.* `eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n`.
:::

:::de
*Ab einem N.* `eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n`.
:::

:::solution
```
rw [eventually_atTop]
exact h
```
:::
::::

::::leanonly (proof := "(P Q : ℕ → Prop) (hP : ∃ N, ∀ n ≥ N, P n) (hQ : ∃ N, ∀ n ≥ N, Q n) : ∃ N, ∀ n ≥ N, P n ∧ Q n") (new := "") (uses := "eventually_atTop, Eventually.and, Eventually.mono, eventually_iff, inter_mem_iff, exact, filter_upwards, rw")
:::en
*Boss: once more, without max.* The statement of the first level.
:::

:::de
*Boss: noch einmal, ohne max.* Die Aussage des ersten Levels.
:::

:::solution
```
rw [← eventually_atTop] at *
filter_upwards [hP, hQ] with n hp hq
exact ⟨hp, hq⟩
```
:::
::::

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
*Building Filters*: `P n` holds from some `N` on. Its partner `∃ᶠ x in F, P x` ("frequently `P`") means
`¬ ∀ᶠ x in F, ¬ P x`; for `atTop`: `P n` for arbitrarily large `n`. This world proves one statement
twice: first the usual way, with `max`; at the end with filters, without `max`. In Lean:
:::

:::de
`∀ᶠ x in F, P x` („schließlich `P`“) heißt `{x | P x} ∈ F`. Für `atTop` auf `ℕ`, Mathlibs Filter aus
*Filter bauen*: `P n` gilt ab einem `N`. Sein Partner `∃ᶠ x in F, P x` („häufig `P`“) heißt
`¬ ∀ᶠ x in F, ¬ P x`; für `atTop`: `P n` für beliebig große `n`. Diese Welt beweist eine Aussage
zweimal: zuerst wie üblich, mit `max`; am Ende mit Filtern, ohne `max`. In Lean:
:::

```
eventually_iff   : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F
eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n
not_eventually   : (¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x
frequently_atTop : (∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b
```
::::

::::leanonly (proof := "(P Q : ℕ → Prop) (hP : ∃ N, ∀ n ≥ N, P n) (hQ : ∃ N, ∀ n ≥ N, Q n) : ∃ N, ∀ n ≥ N, P n ∧ Q n") (new := "") (uses := "le_trans, le_max_left, le_max_right, apply, constructor, exact, intro, obtain, use, -inter_mem_atTopSets, -atTopSets_of_superset, -mem_atTopSets, -univ_mem_atTopSets")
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
:::solution
```
obtain ⟨a, ha⟩ := hP
obtain ⟨c, hc⟩ := hQ
use max a c
intro n hn
constructor
apply ha
exact le_trans (le_max_left a c) hn
apply hc
exact le_trans (le_max_right a c) hn
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P : α → Prop} (h : ∀ᶠ x in F, P x) : {x | P x} ∈ F") (new := "eventually_iff") (uses := "eventually_iff, le_max_left, le_max_right, le_trans, exact, rw")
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
:::solution
```
exact eventually_iff.mp h
```
:::
::::

::::leanonly (proof := "{α : Type} {F : Filter α} {P : α → Prop} (h : ∀ x, P x) : ∀ᶠ x in F, P x") (lemma := "Eventually.of_forall") (new := "") (uses := "eventually_iff, univ_mem', mem_ofPred_eq, mem_of_superset, univ_mem, inter_mem, inter_mem_iff, le_max_left, le_max_right, le_trans, apply, exact, intro, rw")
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
:::solution
```
rw [eventually_iff]
apply mem_of_superset univ_mem
intro x hx
exact h x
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
:::solution
```
rw [eventually_iff] at *
exact mem_of_superset hP h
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

::::leanonly (proof := "(P Q R : ℕ → Prop) (hP : ∀ᶠ n in atTop, P n) (hQ : ∀ᶠ n in atTop, Q n) (hR : ∀ᶠ n in atTop, P n ∧ Q n → R n) : ∀ᶠ n in atTop, R n") (new := "") (uses := "Eventually.mono, Eventually.and, eventually_iff, inter_mem_iff, univ_mem', univ_mem, apply, exact, intro, obtain")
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
:::solution
```
apply Eventually.mono (Eventually.and (Eventually.and hP hQ) hR)
intro n h
exact h.2 h.1
```
:::
:::solution
```
apply Eventually.mono (Eventually.and (Eventually.and hP hQ) hR)
intro n h
obtain ⟨hpq, hr⟩ := h
exact hr hpq
```
:::
::::

::::leanonly (proof := "(P Q R : ℕ → Prop) (hP : ∀ᶠ n in atTop, P n) (hQ : ∀ᶠ n in atTop, Q n) (hR : ∀ᶠ n in atTop, P n ∧ Q n → R n) : ∀ᶠ n in atTop, R n") (new := "filter_upwards") (uses := "Eventually.and, Eventually.mono, eventually_iff, inter_mem_iff, apply, exact, filter_upwards")
:::en
*A new tactic.*
:::

:::de
*Eine neue Taktik.*
:::

:::solution
```
filter_upwards [hP, hQ, hR] with n hp hq hr
exact hr ⟨hp, hq⟩
```
:::
:::solution
```
filter_upwards [hP, hQ, hR] with n hp hq hr
apply hr
exact ⟨hp, hq⟩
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
:::solution
```
exact eventually_atTop.mpr h
```
:::
::::

::::leanonly (proof := ": {n : ℕ | n % 2 = 0} ∉ (atTop : Filter ℕ)") (lemma := "evens_notMem_atTop") (new := "omega, have") (uses := "mem_atTop_sets, mem_ofPred_eq, eventually_iff, eventually_atTop, mem_cofinite, inter_mem_iff, Eventually.and, Eventually.mono, finite_Iio, have, intro, obtain, omega, rw")
:::en
*Not eventually even.* `s ∉ F` is `¬ (s ∈ F)`: `intro h` takes `h : s ∈ F` and leaves `False`. `omega` closes goals of linear arithmetic on `ℕ` (`+`, `*` by a number, `%`), also from such assumptions.
:::

:::de
*Nicht schließlich gerade.* `s ∉ F` ist `¬ (s ∈ F)`: `intro h` nimmt `h : s ∈ F` und lässt `False`. `omega` schließt Ziele linearer Arithmetik auf `ℕ` (`+`, `*` mit einer Zahl, `%`), auch aus solchen Annahmen.
:::

:::solution
```
intro h
rw [mem_atTop_sets] at h
obtain ⟨N, hN⟩ := h
have h1 := hN (2 * N + 1)
rw [mem_ofPred_eq] at h1
omega
```
:::
:::solution
```
intro h
rw [← eventually_iff, eventually_atTop] at h
obtain ⟨N, hN⟩ := h
have h1 := hN (2 * N + 1)
omega
```
:::
::::

::::leanonly (proof := ": ∃ᶠ n in (atTop : Filter ℕ), ¬ (n % 2 = 0)") (new := "not_eventually") (uses := "not_eventually, evens_notMem_atTop, Eventually.and, eventually_atTop, Eventually.mono, eventually_iff, exact, intro, rw")
:::en
*Frequently odd.* `not_eventually : (¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x`. `∀ᶠ n in atTop, n % 2 = 0` says `{n | n % 2 = 0} ∈ atTop`.
:::

:::de
*Häufig ungerade.* `not_eventually : (¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x`. `∀ᶠ n in atTop, n % 2 = 0` sagt `{n | n % 2 = 0} ∈ atTop`.
:::

:::solution
```
rw [← not_eventually]
exact evens_notMem_atTop
```
:::
:::solution
```
rw [← not_eventually]
intro h
exact evens_notMem_atTop h
```
:::
:::solution
```
exact not_eventually.mp evens_notMem_atTop
```
:::
::::

::::leanonly (proof := ": ∃ᶠ n in (atTop : Filter ℕ), n % 2 = 0") (new := "frequently_atTop") (uses := "frequently_atTop, not_eventually, evens_notMem_atTop, Eventually.and, eventually_atTop, Eventually.mono, constructor, intro, omega, rw, use")
:::en
*Frequently even.* `frequently_atTop : (∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b`.
:::

:::de
*Häufig gerade.* `frequently_atTop : (∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b`.
:::

:::solution
```
rw [frequently_atTop]
intro N
use 2 * N
constructor
omega
omega
```
:::
:::solution
```
rw [frequently_atTop]
intro N
use 2 * N
omega
```
:::
::::

::::leanonly (proof := "(P Q : ℕ → Prop) (hP : ∃ N, ∀ n ≥ N, P n) (hQ : ∃ N, ∀ n ≥ N, Q n) : ∃ N, ∀ n ≥ N, P n ∧ Q n") (new := "") (uses := "eventually_atTop, Eventually.and, evens_notMem_atTop, frequently_atTop, not_eventually, Eventually.mono, constructor, exact, filter_upwards, rw")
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
:::solution
```
rw [← eventually_atTop] at *
exact Eventually.and hP hQ
```
:::
:::solution
```
rw [← eventually_atTop] at *
filter_upwards [hP, hQ] with n hp hq
constructor
exact hp
exact hq
```
:::
::::

import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Limit Theorems" =>

%%%
htmlSplit := .never
number := false
file := "Theorems"
%%%

::::hint (anchor := "intro")
:::en
The limit theorems of analysis, with filters. One new rule, `tendsto_order` below: in `ℝ`, `f` tends
to `a` along `F` exactly when two statements about `∀ᶠ` hold. First, for every `a' < a`, eventually
`a' < f x`. Second, for every `a' > a`, eventually `f x < a'`. With `a' = a - ε` and `a' = a + ε` this is
the `ε`-definition. So bounds, squeezing and uniqueness become questions about `∀ᶠ`.

To use two such statements at once, take `filter_upwards` from the world Eventually: with
`h1 : ∀ᶠ x in F, P x` and `h2 : ∀ᶠ x in F, Q x`, the line `filter_upwards [h1, h2] with x hx1 hx2` turns
the goal `∀ᶠ x in F, R x` into the goal `R x` for a point `x` with `hx1 : P x` and `hx2 : Q x`. It does
what `max N₁ N₂` does in an `ε`-`N` proof.

The rules for `-` and `c *` follow from the continuity of the operation, as `Tendsto.add`. In Lean:
:::

:::de
Die Grenzwertsätze der Analysis, mit Filtern. Eine neue Regel, `tendsto_order` unten: In `ℝ` strebt
`f` entlang `F` genau dann gegen `a`, wenn zwei Aussagen über `∀ᶠ` gelten. Erstens: Für jedes `a' < a` gilt
schließlich `a' < f x`. Zweitens: Für jedes `a' > a` gilt schließlich `f x < a'`. Mit `a' = a - ε` und
`a' = a + ε` ist das die `ε`-Definition. So werden Schranken, Einschließung und Eindeutigkeit zu Fragen
über `∀ᶠ`.

Um zwei solche Aussagen zugleich zu nutzen, nimm `filter_upwards` aus der Welt Schließlich: Mit
`h1 : ∀ᶠ x in F, P x` und `h2 : ∀ᶠ x in F, Q x` macht die Zeile `filter_upwards [h1, h2] with x hx1 hx2`
aus dem Ziel `∀ᶠ x in F, R x` das Ziel `R x` für einen Punkt `x` mit `hx1 : P x` und `hx2 : Q x`. Sie tut,
was in einem `ε`-`N`-Beweis `max N₁ N₂` tut.

Die Regeln für `-` und `c *` folgen aus der Stetigkeit der Operation, wie `Tendsto.add`. In Lean:
:::

```
tendsto_order : Tendsto f F (𝓝 a) ↔
  (∀ a' < a, ∀ᶠ x in F, a' < f x) ∧ (∀ a' > a, ∀ᶠ x in F, f x < a')
```
::::

::::leanonly (proof := "(u : ℕ → ℝ) (hu : Tendsto u atTop (𝓝 0)) (ε : ℝ) (hε : ε > 0) : ∀ᶠ n in atTop, |u n| < ε") (new := "tendsto_order, neg_lt_zero") (uses := "tendsto_order, neg_lt_zero, abs_lt, Eventually.and, Eventually.mono, apply, constructor, exact, filter_upwards, have, intro, obtain, rw")
:::en
*Eventually small.*
:::

:::de
*Schließlich klein.*
:::

:::solution
```
rw [tendsto_order] at hu
obtain ⟨h1, h2⟩ := hu
have h3 := neg_lt_zero.mpr hε
filter_upwards [h1 (-ε) h3, h2 ε hε] with n hn1 hn2
rw [abs_lt]
exact ⟨hn1, hn2⟩
```
:::
:::solution
```
rw [tendsto_order] at hu
obtain ⟨h1, h2⟩ := hu
have h3 := neg_lt_zero.mpr hε
filter_upwards [h1 (-ε) h3, h2 ε hε] with n hn1 hn2
rw [abs_lt]
constructor
exact hn1
exact hn2
```
:::
:::solution
```
rw [tendsto_order] at hu
obtain ⟨h1, h2⟩ := hu
have h3 := neg_lt_zero.mpr hε
have e1 := h1 (-ε) h3
have e2 := h2 ε hε
have e := Eventually.and e1 e2
apply Eventually.mono e
intro n hn
rw [abs_lt]
exact hn
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => -u n) atTop (𝓝 (-a))") (lemma := "Tendsto.neg") (new := "tendsto_neg") (uses := "Tendsto.comp, tendsto_neg, tendsto_order, neg_lt_zero, abs_lt, Eventually.and, apply, exact")
:::en
*Minus.*
:::

:::de
*Minus.*
:::

:::solution
```
exact Tendsto.comp (tendsto_neg a) hu
```
:::
:::solution
```
exact (tendsto_neg a).comp hu
```
:::
:::solution
```
apply Tendsto.comp (tendsto_neg a)
exact hu
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a c : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => u n + c) atTop (𝓝 (a + c))") (lemma := "Tendsto.add_const") (new := "") (uses := "Tendsto.add, tendsto_const_nhds, Tendsto.neg, tendsto_neg, tendsto_order, neg_lt_zero, apply, exact")
:::en
*Plus a constant.*
:::

:::de
*Plus eine Konstante.*
:::

:::solution
```
exact Tendsto.add hu tendsto_const_nhds
```
:::
:::solution
```
exact hu.add tendsto_const_nhds
```
:::
:::solution
```
apply Tendsto.add hu
exact tendsto_const_nhds
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (a b : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hv : Tendsto v atTop (𝓝 b)) : Tendsto (fun n => u n - v n) atTop (𝓝 (a - b))") (lemma := "Tendsto.sub") (new := "sub_eq_add_neg") (uses := "sub_eq_add_neg, Tendsto.add, Tendsto.neg, Tendsto.add_const, tendsto_neg, tendsto_order, neg_lt_zero, apply, exact, simp")
:::en
*The difference.* `simp [sub_eq_add_neg]` rewrites with `sub_eq_add_neg` also under `fun n =>`.
:::

:::de
*Die Differenz.* `simp [sub_eq_add_neg]` schreibt mit `sub_eq_add_neg` auch unter `fun n =>` um.
:::

:::solution
```
simp [sub_eq_add_neg]
exact Tendsto.add hu (Tendsto.neg hv)
```
:::
:::solution
```
simp [sub_eq_add_neg]
exact hu.add hv.neg
```
:::
:::solution
```
simp [sub_eq_add_neg]
apply Tendsto.add hu
exact Tendsto.neg hv
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a c : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => u n - c) atTop (𝓝 (a - c))") (lemma := "Tendsto.sub_const") (new := "") (uses := "Tendsto.sub, tendsto_const_nhds, sub_eq_add_neg, Tendsto.add_const, Tendsto.neg, Tendsto.add, tendsto_neg, tendsto_order, exact, simp")
:::en
*Minus a constant.*
:::

:::de
*Minus eine Konstante.*
:::

:::solution
```
exact Tendsto.sub hu tendsto_const_nhds
```
:::
:::solution
```
exact hu.sub tendsto_const_nhds
```
:::
:::solution
```
simp [sub_eq_add_neg]
exact Tendsto.add_const (-c) hu
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a c : ℝ) (hu : Tendsto u atTop (𝓝 a)) : Tendsto (fun n => c * u n) atTop (𝓝 (c * a))") (lemma := "Tendsto.const_mul") (new := "") (uses := "Tendsto, Tendsto.prodMk_nhds, tendsto_const_nhds, Tendsto.comp, tendsto_mul, Tendsto.mul, Tendsto.sub_const, Tendsto.sub, sub_eq_add_neg, Tendsto.add_const, exact, have")
:::en
*Times a constant,* as the product in *Limits in ℝ*: `(c, u n)` converges to `(c, a)`, and `*` is continuous.
:::

:::de
*Mal eine Konstante,* wie das Produkt in *Grenzwerte in ℝ*: `(c, u n)` konvergiert gegen `(c, a)`, und `*` ist stetig.
:::

:::solution
```
have h1 : Tendsto (fun n => (c, u n)) atTop (𝓝 (c, a)) := Tendsto.prodMk_nhds tendsto_const_nhds hu
have h2 := Tendsto.comp tendsto_mul h1
exact h2
```
:::
:::solution
```
exact Tendsto.mul tendsto_const_nhds hu
```
:::
::::

::::leanonly (proof := ": Tendsto (fun n : ℕ => 1 / (n : ℝ)) atTop (𝓝 0)") (lemma := "tendsto_one_div_atTop_nhds_zero_nat") (new := "tendsto_inv_atTop_zero, tendsto_natCast_atTop_atTop, one_div") (uses := "one_div, Tendsto.comp, tendsto_inv_atTop_zero, tendsto_natCast_atTop_atTop, Tendsto.const_mul, Tendsto.sub_const, sub_eq_add_neg, Tendsto.sub, apply, exact, simp")
:::en
*One over n.* `1 / n = n⁻¹` (`one_div`) is `n ↦ (n : ℝ)`, which tends to infinity, followed by `x ↦ x⁻¹`, which tends to `0` at infinity.
:::

:::de
*Eins durch n.* `1 / n = n⁻¹` (`one_div`) ist `n ↦ (n : ℝ)`, das gegen unendlich geht, gefolgt von `x ↦ x⁻¹`, das im Unendlichen gegen `0` geht.
:::

:::solution
```
simp [one_div]
exact Tendsto.comp tendsto_inv_atTop_zero tendsto_natCast_atTop_atTop
```
:::
:::solution
```
simp [one_div]
exact tendsto_inv_atTop_zero.comp tendsto_natCast_atTop_atTop
```
:::
:::solution
```
simp [one_div]
apply Tendsto.comp tendsto_inv_atTop_zero
exact tendsto_natCast_atTop_atTop
```
:::
::::

::::leanonly (proof := ": Tendsto (fun n : ℕ => 1 / ((n : ℝ) + 1)) atTop (𝓝 0)") (lemma := "tendsto_one_div_add_atTop_nhds_zero_nat") (new := "Function.comp_def, Nat.cast_add, Nat.cast_one") (uses := "Tendsto.comp, tendsto_one_div_atTop_nhds_zero_nat, tendsto_add_atTop_nat, Function.comp_def, Nat.cast_add, Nat.cast_one, Tendsto.const_mul, tendsto_inv_atTop_zero, tendsto_natCast_atTop_atTop, one_div, exact, have, simp")
:::en
*One over n + 1:* the sequence of the last level, shifted by one.
:::

:::de
*Eins durch n + 1:* die Folge des letzten Levels, um eins verschoben.
:::

:::solution
```
have h := Tendsto.comp tendsto_one_div_atTop_nhds_zero_nat (tendsto_add_atTop_nat 1)
simp [Function.comp_def, Nat.cast_add, Nat.cast_one] at h
exact h
```
:::
:::solution
```
have h := tendsto_one_div_atTop_nhds_zero_nat.comp (tendsto_add_atTop_nat 1)
simp [Function.comp_def, Nat.cast_add, Nat.cast_one] at h
exact h
```
:::
::::

::::leanonly (proof := "(u : ℕ → ℝ) (a b : ℝ) (ha : Tendsto u atTop (𝓝 a)) (hb : Tendsto u atTop (𝓝 b)) : a = b") (new := "lt_trichotomy, Eventually.exists, left_lt_add_div_two, add_div_two_lt_right") (uses := "tendsto_order, lt_trichotomy, left_lt_add_div_two, add_div_two_lt_right, Eventually.and, Eventually.exists, tendsto_one_div_add_atTop_nhds_zero_nat, tendsto_one_div_atTop_nhds_zero_nat, Function.comp_def, Nat.cast_add, exact, have, linarith, obtain, rw")
:::en
*Only one limit.* If `a < b`, then `u n` is eventually below and above `(a + b) / 2`, and `Eventually.exists` gives such an `n`.
:::

:::de
*Nur ein Grenzwert.* Ist `a < b`, dann liegt `u n` schließlich unter und über `(a + b) / 2`, und `Eventually.exists` gibt ein solches `n`.
:::

:::solution
```
rw [tendsto_order] at ha hb
obtain ⟨ha1, ha2⟩ := ha
obtain ⟨hb1, hb2⟩ := hb
obtain h | h | h := lt_trichotomy a b
have m1 := left_lt_add_div_two.mpr h
have m2 := add_div_two_lt_right.mpr h
have h1 := ha2 _ m1
have h2 := hb1 _ m2
have e := Eventually.and h1 h2
obtain ⟨n, hn1, hn2⟩ := Eventually.exists e
linarith
exact h
have m1 := left_lt_add_div_two.mpr h
have m2 := add_div_two_lt_right.mpr h
have h1 := hb2 _ m1
have h2 := ha1 _ m2
have e := Eventually.and h1 h2
obtain ⟨n, hn1, hn2⟩ := Eventually.exists e
linarith
```
:::
:::solution
```
rw [tendsto_order] at ha hb
obtain h | h | h := lt_trichotomy a b
have m1 := left_lt_add_div_two.mpr h
have m2 := add_div_two_lt_right.mpr h
have e := Eventually.and (ha.2 _ m1) (hb.1 _ m2)
obtain ⟨n, hn1, hn2⟩ := e.exists
linarith
exact h
have m1 := left_lt_add_div_two.mpr h
have m2 := add_div_two_lt_right.mpr h
have e := Eventually.and (hb.2 _ m1) (ha.1 _ m2)
obtain ⟨n, hn1, hn2⟩ := e.exists
linarith
```
:::
::::

::::leanonly (proof := "(u v w : ℕ → ℝ) (a : ℝ) (hu : Tendsto u atTop (𝓝 a)) (hw : Tendsto w atTop (𝓝 a)) (huv : ∀ᶠ n in atTop, u n ≤ v n) (hvw : ∀ᶠ n in atTop, v n ≤ w n) : Tendsto v atTop (𝓝 a)") (lemma := "tendsto_of_tendsto_of_tendsto_of_le_of_le'") (new := "lt_of_lt_of_le, lt_of_le_of_lt") (uses := "tendsto_order, lt_of_lt_of_le, lt_of_le_of_lt, Eventually.and, Eventually.mono, tendsto_one_div_add_atTop_nhds_zero_nat, tendsto_one_div_atTop_nhds_zero_nat, lt_trichotomy, Eventually.exists, apply, constructor, exact, filter_upwards, have, intro, obtain, rw")
:::en
*Squeezed.*
:::

:::de
*Eingeschlossen.*
:::

:::solution
```
rw [tendsto_order] at hu hw ⊢
constructor
intro c hc
filter_upwards [hu.1 c hc, huv] with n h1 h2
exact lt_of_lt_of_le h1 h2
intro c hc
filter_upwards [hw.2 c hc, hvw] with n h1 h2
exact lt_of_le_of_lt h2 h1
```
:::
:::solution
```
rw [tendsto_order] at hu hw ⊢
constructor
intro c hc
have e := Eventually.and (hu.1 c hc) huv
apply Eventually.mono e
intro n h
exact lt_of_lt_of_le h.1 h.2
intro c hc
have e := Eventually.and (hw.2 c hc) hvw
apply Eventually.mono e
intro n h
exact lt_of_le_of_lt h.2 h.1
```
:::
:::solution
```
rw [tendsto_order] at hu hw ⊢
obtain ⟨hu1, hu2⟩ := hu
obtain ⟨hw1, hw2⟩ := hw
constructor
intro c hc
filter_upwards [hu1 c hc, huv] with n h1 h2
exact lt_of_lt_of_le h1 h2
intro c hc
filter_upwards [hw2 c hc, hvw] with n h1 h2
exact lt_of_le_of_lt h2 h1
```
:::
::::

::::leanonly (proof := "(v : ℕ → ℝ) (M : ℝ) (hv : Tendsto v atTop (𝓝 0)) : Tendsto (fun n => -(M * |v n|)) atTop (𝓝 0)") (new := "Tendsto.abs, abs_zero, mul_zero, neg_zero") (uses := "Tendsto.abs, abs_zero, Tendsto.const_mul, mul_zero, Tendsto.neg, neg_zero, tendsto_of_tendsto_of_tendsto_of_le_of_le', tendsto_one_div_add_atTop_nhds_zero_nat, Tendsto.sub_const, Tendsto.sub, apply, exact, have, rw")
:::en
*Minus M times |v n|.*
:::

:::de
*Minus M mal |v n|.*
:::

:::solution
```
have h1 := Tendsto.abs hv
rw [abs_zero] at h1
have h2 := Tendsto.const_mul M h1
rw [mul_zero] at h2
have h3 := Tendsto.neg h2
rw [neg_zero] at h3
exact h3
```
:::
:::solution
```
have h := (hv.abs.const_mul M).neg
rw [abs_zero, mul_zero, neg_zero] at h
exact h
```
:::
:::solution
```
rw [← neg_zero, ← mul_zero M, ← abs_zero]
apply Tendsto.neg
apply Tendsto.const_mul
exact Tendsto.abs hv
```
:::
::::

::::leanonly (proof := "(x y M : ℝ) (h : |x| ≤ M) : -(M * |y|) ≤ x * y ∧ x * y ≤ M * |y|") (new := "abs_mul, abs_le, abs_nonneg, mul_le_mul_of_nonneg_right") (uses := "mul_le_mul_of_nonneg_right, abs_nonneg, abs_mul, abs_le, abs_lt, abs_zero, tendsto_of_tendsto_of_tendsto_of_le_of_le', tendsto_one_div_add_atTop_nhds_zero_nat, Tendsto.abs, exact, have, rw")
:::en
*Bounded times anything.*
:::

:::de
*Beschränkt mal irgendwas.*
:::

:::solution
```
have k := mul_le_mul_of_nonneg_right h (abs_nonneg y)
rw [← abs_mul] at k
rw [← abs_le]
exact k
```
:::
:::solution
```
rw [← abs_le, abs_mul]
exact mul_le_mul_of_nonneg_right h (abs_nonneg y)
```
:::
:::solution
```
have k := mul_le_mul_of_nonneg_right h (abs_nonneg y)
rw [← abs_mul] at k
exact abs_le.mp k
```
:::
::::

::::leanonly (proof := "(u v : ℕ → ℝ) (M : ℝ) (hM : ∀ n, |u n| ≤ M) (hv : Tendsto v atTop (𝓝 0)) : Tendsto (fun n => u n * v n) atTop (𝓝 0)") (new := "") (uses := "abs_zero, mul_zero, neg_zero, tendsto_of_tendsto_of_tendsto_of_le_of_le', Eventually.of_forall, abs_nonneg, mul_le_mul_of_nonneg_right, abs_mul, abs_le, Tendsto.abs, Tendsto.const_mul, Tendsto.neg, abs_lt, tendsto_one_div_add_atTop_nhds_zero_nat, Tendsto.sub_const, Tendsto.sub, Tendsto.add_const, apply, exact, filter_upwards, have, intro, rw")
:::en
*Boss: bounded times zero.* Squeeze `u n * v n` between `-(M * |v n|)` and `M * |v n|`.
:::

:::de
*Boss: beschränkt mal null.* Schließe `u n * v n` zwischen `-(M * |v n|)` und `M * |v n|` ein.
:::

:::solution
```
have h1 := hv.abs
rw [abs_zero] at h1
have h2 := h1.const_mul M
rw [mul_zero] at h2
have h3 := h2.neg
rw [neg_zero] at h3
apply tendsto_of_tendsto_of_tendsto_of_le_of_le' h3 h2
apply Eventually.of_forall
intro n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.1
apply Eventually.of_forall
intro n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.2
```
:::
:::solution
```
have h1 := Tendsto.abs hv
rw [abs_zero] at h1
have h2 := Tendsto.const_mul M h1
rw [mul_zero] at h2
have h3 := Tendsto.neg h2
rw [neg_zero] at h3
apply tendsto_of_tendsto_of_tendsto_of_le_of_le' h3 h2
apply Eventually.of_forall
intro n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.1
apply Eventually.of_forall
intro n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.2
```
:::
:::solution
```
have h1 := Tendsto.abs hv
rw [abs_zero] at h1
have h2 := Tendsto.const_mul M h1
rw [mul_zero] at h2
have h3 := Tendsto.neg h2
rw [neg_zero] at h3
apply tendsto_of_tendsto_of_tendsto_of_le_of_le' h3 h2
filter_upwards with n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.1
filter_upwards with n
have k1 := abs_nonneg (v n)
have k := mul_le_mul_of_nonneg_right (hM n) k1
rw [← abs_mul, abs_le] at k
exact k.2
```
:::
::::

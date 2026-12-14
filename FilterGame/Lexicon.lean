import VersoManual
import FilterGame.Level

open Verso.Genre Manual
open FilterGame

#doc (Manual) "Lexicon" =>

%%%
htmlSplit := .never
number := false
%%%

:::en
Everything the game offers, in one place: the tactics,
rules and lemmas of the proofs, each with what it does. The same texts are in the tips of the levels
that bring them.
:::

:::de
Alles, was das Spiel anbietet, an einem Ort: die Taktiken, Regeln
und Lemmas der Beweise, jeweils mit dem, was sie tun. Dieselben Texte stehen in den Tipps der Level,
die sie bringen.
:::

:::en
*Basic notions of Lean*, as the game uses them:

- `a : b` — `a` is a term of type `b`: `x : α`, `S : Set α`, `F : Filter α`.
- A statement, `example (S : Set α) : S ⊆ S`: before the last `:` the variables and assumptions,
  after it the claim. `theorem name …` gives it a name, to be used later (your inventory).
- The goal: above `⊢` what you have, below it what is to be shown. A tactic is one step, one per
  line; Lean checks each line and shows the new goal, until none is left.
- Proofs are terms too: `h : S ⊆ T` is a proof of `S ⊆ T` with the name `h`, used like a rule
  (`exact h hx`, `apply h`).
- Applying a function needs no brackets: `f x`, `inter_mem hS hT`. Brackets only group:
  `inter_mem (inter_mem hS hT) hU`.
- Three kinds of brackets: `( )` arguments you give, `{ }` arguments Lean finds itself, `[ ]`
  assumptions Lean looks up, `[LinearOrder α]`.
- `→` for functions, `α → β`, and for *then*, `A → B`: the same arrow; `apply` with a rule `A → B`
  turns the goal `B` into `A`.
- `A ∧ B` (*and*): `constructor` makes two goals, `obtain ⟨h1, h2⟩ := h` takes `h : A ∧ B` apart.
  `A ↔ B` (*exactly when*): `rw` rewrites with it. `∃ a, P a`: `use a` names the `a`.
- Names: `inst✝` is an assumption without a name (from `[ ]`); `Set.inter_comm` is the name
  `inter_comm` in the namespace `Set`.
- A line Lean does not take: the message says why, e.g. *unsolved goals* (something is left to
  show) or *did not find pattern* (`rw` found nothing to rewrite).
:::

:::de
*Grundbegriffe von Lean*, wie das Spiel sie benutzt:

- `a : b` — `a` ist ein Term vom Typ `b`: `x : α`, `S : Set α`, `F : Filter α`.
- Eine Aussage, `example (S : Set α) : S ⊆ S`: vor dem letzten `:` die Variablen und Annahmen,
  danach die Behauptung. `theorem name …` gibt ihr einen Namen, zum späteren Gebrauch (dein
  Inventar).
- Das Ziel: über `⊢` steht, was du hast, darunter, was zu zeigen ist. Eine Taktik ist ein Schritt,
  einer pro Zeile; Lean prüft jede Zeile und zeigt das neue Ziel, bis keins mehr übrig ist.
- Auch Beweise sind Terme: `h : S ⊆ T` ist ein Beweis von `S ⊆ T` mit dem Namen `h`, benutzt wie
  eine Regel (`exact h hx`, `apply h`).
- Anwenden braucht keine Klammern: `f x`, `inter_mem hS hT`. Klammern gruppieren nur:
  `inter_mem (inter_mem hS hT) hU`.
- Drei Arten von Klammern: `( )` Argumente, die du angibst, `{ }` Argumente, die Lean selbst findet,
  `[ ]` Annahmen, die Lean nachschlägt, `[LinearOrder α]`.
- `→` für Funktionen, `α → β`, und für *dann*, `A → B`: derselbe Pfeil; `apply` mit einer Regel
  `A → B` macht aus dem Ziel `B` das Ziel `A`.
- `A ∧ B` (*und*): `constructor` macht zwei Ziele, `obtain ⟨h1, h2⟩ := h` nimmt `h : A ∧ B`
  auseinander. `A ↔ B` (*genau dann, wenn*): `rw` schreibt damit um. `∃ a, P a`: `use a` nennt das `a`.
- Namen: `inst✝` ist eine Annahme ohne Namen (aus `[ ]`); `Set.inter_comm` ist der Name
  `inter_comm` im Namensraum `Set`.
- Eine Zeile, die Lean nicht annimmt: Die Meldung sagt, warum, etwa *unsolved goals* (es bleibt
  etwas zu zeigen) oder *did not find pattern* (`rw` fand nichts zum Umschreiben).
:::

::::lexicon
::::

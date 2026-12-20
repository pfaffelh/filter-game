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

:::en
*All texts of the game*, world by world: the intro of each world, the text of each level and its tips. To search in (Ctrl+F).
:::

:::de
*Alle Texte des Spiels*, Welt für Welt: die Einführung jeder Welt, der Text jedes Levels und seine Tipps. Zum Durchsuchen (Strg+F).
:::

:::en
*World Sets*
:::

:::de
*Welt Mengen*
:::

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

:::en
*Level 1.* *Subset.* `S ⊆ T` means: every `x` with `x ∈ S` is in `T`. So `intro x hx` gives you an `x`
and `hx : x ∈ S`, and the goal becomes `x ∈ T`.
:::

:::de
*Level 1.* *Teilmenge.* `S ⊆ T` heißt: Jedes `x` mit `x ∈ S` liegt in `T`. Also gibt dir `intro x hx` ein
`x` und `hx : x ∈ S`, und das Ziel wird `x ∈ T`.
:::

:::en
*Level 2.* *Transitive.* `hST : S ⊆ T` is a function: given `hx : x ∈ S`, `hST hx : x ∈ T`.
:::

:::de
*Level 2.* *Transitiv.* `hST : S ⊆ T` ist eine Funktion: Aus `hx : x ∈ S` wird `hST hx : x ∈ T`.
:::

:::en
*Level 3.* *Intersection.* `mem_inter_iff : x ∈ S ∩ T ↔ x ∈ S ∧ x ∈ T`.
:::

:::de
*Level 3.* *Schnitt.* `mem_inter_iff : x ∈ S ∩ T ↔ x ∈ S ∧ x ∈ T`.
:::

:::en
*Level 4.* *The other side.*
:::

:::de
*Level 4.* *Die andere Seite.*
:::

:::en
*Level 5.* *Into the intersection.*
:::

:::de
*Level 5.* *In den Schnitt.*
:::

:::en
*Level 6.* *Everything.* `univ : Set α` is the set of all elements of `α`. Lean defines it as
`univ = {x | True}`: the `x` for which `True` holds. `rw [univ]` unfolds it, and
`mem_ofPred_eq : (a ∈ {x | p x}) = p a` says what it means to be in such a set.
`trivial : True` proves `True`.
:::

:::de
*Level 6.* *Alles.* `univ : Set α` ist die Menge aller Elemente von `α`. Lean definiert sie als
`univ = {x | True}`: die `x`, für die `True` gilt. `rw [univ]` entfaltet sie, und
`mem_ofPred_eq : (a ∈ {x | p x}) = p a` sagt, was es heißt, in so einer Menge zu liegen.
`trivial : True` beweist `True`.
:::

:::en
*Level 7.* *In univ.* Every set lies in `univ`: use what you proved, `mem_univ x : x ∈ univ`.
:::

:::de
*Level 7.* *In univ.* Jede Menge liegt in `univ`: Nimm, was du bewiesen hast, `mem_univ x : x ∈ univ`.
:::

:::en
*Level 8.* *Two sets are equal* when they have the same elements: `ext x` leaves `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Or with `Subset.antisymm : S ⊆ T → T ⊆ S → S = T`, and what you proved already.
:::

:::de
*Level 8.* *Zwei Mengen sind gleich*, wenn sie dieselben Elemente haben: `ext x` lässt `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Oder mit `Subset.antisymm : S ⊆ T → T ⊆ S → S = T` und dem, was du schon bewiesen hast.
:::

:::en
*Level 9.* *Preimage.* `f ⁻¹' V` is the set of all `x` with `f x ∈ V`: `mem_preimage : x ∈ f ⁻¹' V ↔ f x ∈ V`.
:::

:::de
*Level 9.* *Urbild.* `f ⁻¹' V` ist die Menge aller `x` mit `f x ∈ V`: `mem_preimage : x ∈ f ⁻¹' V ↔ f x ∈ V`.
:::

:::en
*Level 10.* *Boss: the preimage of an intersection.*
:::

:::de
*Level 10.* *Boss: das Urbild eines Schnitts.*
:::

:::en
*World Filters*
:::

:::de
*Welt Filter*
:::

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

:::en
*Level 1.* *Two sets in the filter.*
:::

:::de
*Level 1.* *Zwei Mengen im Filter.*
:::

:::en
*Level 2.* *Three sets.* For Lean, `S ∩ T ∩ U` is `(S ∩ T) ∩ U`.
:::

:::de
*Level 2.* *Drei Mengen.* Für Lean ist `S ∩ T ∩ U` dasselbe wie `(S ∩ T) ∩ U`.
:::

:::en
*Level 3.* *Larger sets.*
:::

:::de
*Level 3.* *Größere Mengen.*
:::

:::en
*Level 4.* *A set that holds everything.*
:::

:::de
*Level 4.* *Eine Menge, die alles enthält.*
:::

:::en
*Level 5.* *The pattern of all filter proofs:* two sets in `F`, and what holds on both.
:::

:::de
*Level 5.* *Das Muster aller Filterbeweise:* zwei Mengen in `F`, und was auf beiden gilt.
:::

:::en
*Level 6.* *Boss: the intersection is in `F` exactly when both sets are.*
:::

:::de
*Level 6.* *Boss: Der Schnitt liegt genau dann in `F`, wenn beide Mengen es tun.*
:::

:::en
*World Building Filters*
:::

:::de
*Welt Filter bauen*
:::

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

:::en
*Level 1.* *Principal filter: everything.*
:::

:::de
*Level 1.* *Hauptfilter: alles.*
:::

:::en
*Level 2.* *Principal filter: larger sets.*
:::

:::de
*Level 2.* *Hauptfilter: größere Mengen.*
:::

:::en
*Level 3.* *Principal filter: intersections.*
:::

:::de
*Level 3.* *Hauptfilter: Schnitte.*
:::

:::en
*Level 4.* *A filter.* A filter is its sets and the three proofs: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`.
Mathlib calls this one `𝓟 X`.
:::

:::de
*Level 4.* *Ein Filter.* Ein Filter besteht aus seinen Mengen und den drei Beweisen:
`⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt diesen `𝓟 X`.
:::

:::en
*Level 5.* *Cofinite: everything.* `Sᶜ` is the complement of `S`; `compl_univ : univᶜ = ∅` and `finite_empty : ∅.Finite`.
:::

:::de
*Level 5.* *Kofinit: alles.* `Sᶜ` ist das Komplement von `S`; `compl_univ : univᶜ = ∅` und `finite_empty : ∅.Finite`.
:::

:::en
*Level 6.* *Cofinite: larger sets.* `Finite.subset : S.Finite → T ⊆ S → T.Finite`, and `compl_subset_compl : Sᶜ ⊆ Tᶜ ↔ T ⊆ S`.
:::

:::de
*Level 6.* *Kofinit: größere Mengen.* `Finite.subset : S.Finite → T ⊆ S → T.Finite`, und `compl_subset_compl : Sᶜ ⊆ Tᶜ ↔ T ⊆ S`.
:::

:::en
*Level 7.* *Cofinite: intersections.* `compl_inter : (S ∩ T)ᶜ = Sᶜ ∪ Tᶜ` and `Finite.union : S.Finite → T.Finite → (S ∪ T).Finite`.
:::

:::de
*Level 7.* *Kofinit: Schnitte.* `compl_inter : (S ∩ T)ᶜ = Sᶜ ∪ Tᶜ` und `Finite.union : S.Finite → T.Finite → (S ∪ T).Finite`.
:::

:::en
*Level 8.* *Large numbers: everything.* To prove `∃ a, …`, name the `a`: `use 0` leaves the rest for `a = 0`.
:::

:::de
*Level 8.* *Große Zahlen: alles.* Um `∃ a, …` zu beweisen, nenne das `a`: `use 0` lässt den Rest für `a = 0`.
:::

:::en
*Level 9.* *Large numbers: larger sets.*
:::

:::de
*Level 9.* *Große Zahlen: größere Mengen.*
:::

:::en
*Level 10.* *Boss: large numbers, intersections.* From `a` on in `U`, from `c` on in `V`: from `max a c` on in both.
:::

:::de
*Level 10.* *Boss: große Zahlen, Schnitte.* Ab `a` in `U`, ab `c` in `V`: ab `max a c` in beiden.
:::

:::en
*World Order*
:::

:::de
*Welt Ordnung*
:::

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

:::en
*Level 1.* *Reflexive.* `le_def : F ≤ G ↔ ∀ S ∈ G, S ∈ F`.
:::

:::de
*Level 1.* *Reflexiv.* `le_def : F ≤ G ↔ ∀ S ∈ G, S ∈ F`.
:::

:::en
*Level 2.* *Transitive.*
:::

:::de
*Level 2.* *Transitiv.*
:::

:::en
*Level 3.* *Inside a set.* `mem_principal : T ∈ 𝓟 S ↔ S ⊆ T`.
:::

:::de
*Level 3.* *In einer Menge.* `mem_principal : T ∈ 𝓟 S ↔ S ⊆ T`.
:::

:::en
*Level 4.* *Two principal filters.*
:::

:::de
*Level 4.* *Zwei Hauptfilter.*
:::

:::en
*Level 5.* *Cofinite and atTop.* Two filters of *Building Filters*, now Mathlib's: `mem_cofinite : s ∈ cofinite ↔ sᶜ.Finite`, `mem_atTop_sets : s ∈ atTop ↔ ∃ a, ∀ b ≥ a, b ∈ s`. On `ℕ`, `finite_Iio a : (Iio a).Finite`: below `a` there are finitely many numbers.

Source: Lean course, sheet 2.6-b, exercise 30.
:::

:::de
*Level 5.* *Kofinit und atTop.* Zwei Filter aus *Filter bauen*, jetzt die von Mathlib: `mem_cofinite : s ∈ cofinite ↔ sᶜ.Finite`, `mem_atTop_sets : s ∈ atTop ↔ ∃ a, ∀ b ≥ a, b ∈ s`. Auf `ℕ` gilt `finite_Iio a : (Iio a).Finite`: Unter `a` liegen endlich viele Zahlen.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 30.
:::

:::en
*Level 6.* *The largest filter.* `mem_top : S ∈ ⊤ ↔ S = univ`.
:::

:::de
*Level 6.* *Der größte Filter.* `mem_top : S ∈ ⊤ ↔ S = univ`.
:::

:::en
*Level 7.* *The smallest filter.* `mem_bot : S ∈ ⊥`.
:::

:::de
*Level 7.* *Der kleinste Filter.* `mem_bot : S ∈ ⊥`.
:::

:::en
*Level 8.* *Below the supremum.* `mem_sup : S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G`.
:::

:::de
*Level 8.* *Unter dem Supremum.* `mem_sup : S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G`.
:::

:::en
*Level 9.* *Boss: the least upper bound.* `F ⊔ G` lies below every filter above `F` and `G`.
:::

:::de
*Level 9.* *Boss: die kleinste obere Schranke.* `F ⊔ G` liegt unter jedem Filter über `F` und `G`.
:::

:::en
*World Eventually*
:::

:::de
*Welt Schließlich*
:::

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

:::en
*Level 1.* *The usual way.* From `a` on `P`, from `c` on `Q`: from `max a c` on both.
:::

:::de
*Level 1.* *Wie üblich.* Ab `a` gilt `P`, ab `c` gilt `Q`: ab `max a c` beides.
:::

:::en
*Level 2.* *Eventually.* `eventually_iff : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F`.
:::

:::de
*Level 2.* *Schließlich.* `eventually_iff : (∀ᶠ x in F, P x) ↔ {x | P x} ∈ F`.
:::

:::en
*Level 3.* *Always, so eventually.*
:::

:::de
*Level 3.* *Immer, also schließlich.*
:::

:::en
*Level 4.* *Weaker.*
:::

:::de
*Level 4.* *Schwächer.*
:::

:::en
*Level 5.* *Both.* `{x | P x ∧ Q x}` is `{x | P x} ∩ {x | Q x}`.
:::

:::de
*Level 5.* *Beides.* `{x | P x ∧ Q x}` ist `{x | P x} ∩ {x | Q x}`.
:::

:::en
*Level 6.* *Three statements* (Mathematics in Lean).
:::

:::de
*Level 6.* *Drei Aussagen* (Mathematics in Lean).
:::

:::en
*Level 7.* *A new tactic.* `filter_upwards [hP, hQ, hR] with n hp hq hr` leaves the goal `R n` with
`hp : P n`, `hq : Q n`, `hr : P n ∧ Q n → R n`.
:::

:::de
*Level 7.* *Eine neue Taktik.* `filter_upwards [hP, hQ, hR] with n hp hq hr` lässt das Ziel `R n` mit
`hp : P n`, `hq : Q n`, `hr : P n ∧ Q n → R n`.
:::

:::en
*Level 8.* *From some N on.* `eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n`.
:::

:::de
*Level 8.* *Ab einem N.* `eventually_atTop : (∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n`.
:::

:::en
*Level 9.* *Not eventually even.* `s ∉ F` is `¬ (s ∈ F)`: `intro h` takes `h : s ∈ F` and leaves `False`. Then try `2 * N + 1`: `have h1 := hN (2 * N + 1)` keeps what `hN` says about it. `omega` closes goals of linear arithmetic on `ℕ` (`+`, `*` by a number, `%`), also from such assumptions.

Source: Lean course, sheet 2.6-b, exercise 8.
:::

:::de
*Level 9.* *Nicht schließlich gerade.* `s ∉ F` ist `¬ (s ∈ F)`: `intro h` nimmt `h : s ∈ F` und lässt `False`. Dann probiere `2 * N + 1`: `have h1 := hN (2 * N + 1)` merkt sich, was `hN` darüber sagt. `omega` schließt Ziele linearer Arithmetik auf `ℕ` (`+`, `*` mit einer Zahl, `%`), auch aus solchen Annahmen.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 8.
:::

:::en
*Level 10.* *Frequently odd.* `not_eventually : (¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x`. `∀ᶠ n in atTop, n % 2 = 0` says `{n | n % 2 = 0} ∈ atTop`.

Source: Lean course, sheet 2.6-b, between exercise 8 and 31.
:::

:::de
*Level 10.* *Häufig ungerade.* `not_eventually : (¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x`. `∀ᶠ n in atTop, n % 2 = 0` sagt `{n | n % 2 = 0} ∈ atTop`.

Quelle: Lean-Kurs, Blatt 2.6-b, zwischen Aufgabe 8 und 31.
:::

:::en
*Level 11.* *Frequently even.* `frequently_atTop : (∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b`.

Source: Lean course, sheet 2.6-b, exercise 31.
:::

:::de
*Level 11.* *Häufig gerade.* `frequently_atTop : (∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 31.
:::

:::en
*Level 12.* *Boss: once more, without max.* The statement of the first level.
:::

:::de
*Level 12.* *Boss: noch einmal, ohne max.* Die Aussage des ersten Levels.
:::

:::en
*World Map and Limit*
:::

:::de
*Welt Bild und Grenzwert*
:::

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
mem_mapSets : S ∈ mapˢ F f ↔ f ⁻¹' S ∈ F
mem_map     : S ∈ map f F ↔ f ⁻¹' S ∈ F
Tendsto f F G = (map f F ≤ G)          -- rw [Tendsto] unfolds it
```

:::en
*Level 1.* *The image filter by hand.* Its sets, `mapˢ F m`: those whose preimage under `m` is in `F`. `mem_mapSets : s ∈ mapˢ F m ↔ m ⁻¹' s ∈ F`, `preimage_univ : m ⁻¹' univ = univ`.

Source: Lean course, sheet 2.6-b, exercise 25.
:::

:::de
*Level 1.* *Der Bildfilter von Hand.* Seine Mengen, `mapˢ F m`: die, deren Urbild unter `m` in `F` liegt. `mem_mapSets : s ∈ mapˢ F m ↔ m ⁻¹' s ∈ F`, `preimage_univ : m ⁻¹' univ = univ`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 25.
:::

:::en
*Level 2.* *Larger sets.*

Source: Lean course, sheet 2.6-b, exercise 25.
:::

:::de
*Level 2.* *Größere Mengen.*

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 25.
:::

:::en
*Level 3.* *Intersections.*

Source: Lean course, sheet 2.6-b, exercise 25.
:::

:::de
*Level 3.* *Schnitte.*

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 25.
:::

:::en
*Level 4.* *The image filter.* As in *Building Filters*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib calls it `map m F`.

Source: Lean course, sheet 2.6-b, exercise 25.
:::

:::de
*Level 4.* *Der Bildfilter.* Wie in *Filter bauen*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt ihn `map m F`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 25.
:::

:::en
*Level 5.* *The image under id.* Mathlib's `map f F` is the filter of the last level: `mem_map : S ∈ map f F ↔ f ⁻¹' S ∈ F`. Filters with the same sets are equal: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::de
*Level 5.* *Das Bild unter id.* Mathlibs `map f F` ist der Filter des letzten Levels: `mem_map : S ∈ map f F ↔ f ⁻¹' S ∈ F`. Filter mit denselben Mengen sind gleich: `ext S`. `preimage_id : id ⁻¹' S = S`.
:::

:::en
*Level 6.* *Monotone.*
:::

:::de
*Level 6.* *Monoton.*
:::

:::en
*Level 7.* *Twice.* `preimage_comp : (g ∘ f) ⁻¹' S = f ⁻¹' (g ⁻¹' S)`. `rfl` closes a goal whose two sides
say the same by definition.
:::

:::de
*Level 7.* *Zweimal.* `preimage_comp : (g ∘ f) ⁻¹' S = f ⁻¹' (g ⁻¹' S)`. `rfl` schließt ein Ziel, dessen beide
Seiten nach Definition dasselbe sagen.
:::

:::en
*Level 8.* *Tendsto.* `rw [Tendsto]` unfolds `Tendsto f F G = (map f F ≤ G)`.
:::

:::de
*Level 8.* *Tendsto.* `rw [Tendsto]` entfaltet `Tendsto f F G = (map f F ≤ G)`.
:::

:::en
*Level 9.* *The identity.*
:::

:::de
*Level 9.* *Die Identität.*
:::

:::en
*Level 10.* *To infinity.* `tendsto_atTop_atTop : Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a`.

Source: Lean course, sheet 2.6-b, exercise 15 (with `k` in place of `1`).
:::

:::de
*Level 10.* *Gegen unendlich.* `tendsto_atTop_atTop : Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 15 (mit `k` statt `1`).
:::

:::en
*Level 11.* *Twice as fast.*

Source: Lean course, sheet 2.6-b, exercise 16.
:::

:::de
*Level 11.* *Doppelt so schnell.*

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 16.
:::

:::en
*Level 12.* *A larger target.*
:::

:::de
*Level 12.* *Ein größeres Ziel.*
:::

:::en
*Level 13.* *Boss: limits compose* (Formalising Mathematics, lecture 11).
:::

:::de
*Level 13.* *Boss: Grenzwerte hintereinander* (Formalising Mathematics, Vorlesung 11).
:::

:::en
*World Continuity*
:::

:::de
*Welt Stetigkeit*
:::

:::en
`𝓝 x` is the filter of neighbourhoods of `x : ℝ`: the sets that contain an interval around `x`.
Mathlib defines continuity with filters: `f` is continuous at `x` when it maps `𝓝 x` into `𝓝 (f x)`.
First the composition the usual way, with `ε` and `δ`; then with filters. In Lean (`dist y x = |y - x|`):
:::

:::de
`𝓝 x` ist der Filter der Umgebungen von `x : ℝ`: die Mengen, die ein Intervall um `x` enthalten.
Mathlib definiert Stetigkeit mit Filtern: `f` ist stetig in `x`, wenn es `𝓝 x` in `𝓝 (f x)` abbildet.
Zuerst die Verkettung wie üblich, mit `ε` und `δ`; dann mit Filtern. In Lean (`dist y x = |y - x|`):
:::

```
-- rw [ContinuousAt] unfolds it
ContinuousAt f x = Tendsto f (𝓝 x) (𝓝 (f x))
continuousAt_iff_eps_delta :
  ContinuousAt f x ↔
    ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε
continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x
```

:::en
*Level 1.* *The usual way: ε and δ.* For `ε` a `δ` for `g` at `f x`; for this `δ` an `η` for `f` at `x`.
:::

:::de
*Level 1.* *Wie üblich: ε und δ.* Zu `ε` ein `δ` für `g` in `f x`; zu diesem `δ` ein `η` für `f` in `x`.
:::

:::en
*Level 2.* *Continuity with filters.* `rw [ContinuousAt]` unfolds the definition.
:::

:::de
*Level 2.* *Stetigkeit mit Filtern.* `rw [ContinuousAt]` entfaltet die Definition.
:::

:::en
*Level 3.* *The composition, with filters.*
:::

:::de
*Level 3.* *Die Verkettung, mit Filtern.*
:::

:::en
*Level 4.* *The first level once more.* `continuousAt_iff_eps_delta` says that `ε`-`δ` is continuity.
:::

:::de
*Level 4.* *Das erste Level noch einmal.* `continuousAt_iff_eps_delta` sagt, dass `ε`-`δ` Stetigkeit ist.
:::

:::en
*Level 5.* *Three maps.* With `ε` and `δ`: three of them.
:::

:::de
*Level 5.* *Drei Abbildungen.* Mit `ε` und `δ`: drei davon.
:::

:::en
*Level 6.* *Boss: continuous maps compose.* `continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x`.
:::

:::de
*Level 6.* *Boss: Verkettung stetiger Abbildungen.* `continuous_iff_continuousAt : Continuous f ↔ ∀ x, ContinuousAt f x`.
:::

:::en
*World Limits in ℝ*
:::

:::de
*Welt Grenzwerte in ℝ*
:::

:::en
A sequence `u : ℕ → ℝ` converges to `a` when `Tendsto u atTop (𝓝 a)`. The usual proofs of limit
theorems juggle `ε`, `N` and `max`; with filters they are compositions. In Lean:
:::

:::de
Eine Folge `u : ℕ → ℝ` konvergiert gegen `a`, wenn `Tendsto u atTop (𝓝 a)`. Die üblichen Beweise der
Grenzwertsätze jonglieren mit `ε`, `N` und `max`; mit Filtern sind es Verkettungen. In Lean:
:::

```
Metric.tendsto_atTop :
  Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε
```

:::en
*Level 1.* *A constant sequence.* `dist_self x : dist x x = 0`.
:::

:::de
*Level 1.* *Eine konstante Folge.* `dist_self x : dist x x = 0`.
:::

:::en
*Level 2.* *The definition of the course,* with `|u n - a|` in place of `dist (u n) a`. `Real.dist_eq x y : dist x y = |x - y|`. `simp [h]` rewrites with `h` also under `∀` and `∃`, where `rw` cannot.

Source: Lean course, sheet 2.6-b, exercise 32.
:::

:::de
*Level 2.* *Die Definition des Kurses,* mit `|u n - a|` statt `dist (u n) a`. `Real.dist_eq x y : dist x y = |x - y|`. `simp [h]` schreibt mit `h` auch unter `∀` und `∃` um, wo `rw` es nicht kann.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 32.
:::

:::en
*Level 3.* *Equal from some N on: the usual way.*
:::

:::de
*Level 3.* *Gleich ab einem N: wie üblich.*
:::

:::en
*Level 4.* *The same with filters,* for all filters.
:::

:::de
*Level 4.* *Dasselbe mit Filtern,* für alle Filter.
:::

:::en
*Level 5.* *The second level once more.*
:::

:::de
*Level 5.* *Das zweite Level noch einmal.*
:::

:::en
*Level 6.* *Shifted by one:* `u` after `n ↦ n + 1`.

Source: Lean course, sheet 2.6-b, exercise 20.
:::

:::de
*Level 6.* *Um eins verschoben:* `u` nach `n ↦ n + 1`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 20.
:::

:::en
*Level 7.* *Subsequences.* `StrictMono.tendsto_atTop : StrictMono φ → Tendsto φ atTop atTop`.
:::

:::de
*Level 7.* *Teilfolgen.* `StrictMono.tendsto_atTop : StrictMono φ → Tendsto φ atTop atTop`.
:::

:::en
*Level 8.* *The sum, the usual way:* with `ε / 2` and `max`. `half_pos : 0 < ε → 0 < ε / 2`, `abs_lt : |x| < c ↔ -c < x ∧ x < c`. `linarith` closes a goal `<`, `≤` or `=` that follows from the assumptions by adding them up.

Source: Lean course, sheet 2.6-a, exercise 4.
:::

:::de
*Level 8.* *Die Summe, wie üblich:* mit `ε / 2` und `max`. `half_pos : 0 < ε → 0 < ε / 2`, `abs_lt : |x| < c ↔ -c < x ∧ x < c`. `linarith` schließt ein Ziel `<`, `≤` oder `=`, das durch Addieren der Annahmen folgt.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 4.
:::

:::en
*Level 9.* *The sum,* without `ε/2`: `(u n, v n)` converges to `(a, b)`, and `+` is continuous.
:::

:::de
*Level 9.* *Die Summe,* ohne `ε/2`: `(u n, v n)` konvergiert gegen `(a, b)`, und `+` ist stetig.
:::

:::en
*Level 10.* *Boss: a product with a subsequence.*
:::

:::de
*Level 10.* *Boss: ein Produkt mit einer Teilfolge.*
:::

:::en
*World Limit Theorems*
:::

:::de
*Welt Grenzwertsätze*
:::

:::en
The limit theorems of the course, with filters. One new rule: a limit in `ℝ` is two statements about
`∀ᶠ`. So bounds, squeezing and uniqueness become questions about `∀ᶠ`, and `filter_upwards` does what
`max` does in an `ε`-`N` proof. The rules for `-` and `c *` follow from the continuity of the operation,
as `Tendsto.add`. In Lean:
:::

:::de
Die Grenzwertsätze des Kurses, mit Filtern. Eine neue Regel: Ein Grenzwert in `ℝ` sind zwei Aussagen
über `∀ᶠ`. So werden Schranken, Einschließung und Eindeutigkeit zu Fragen über `∀ᶠ`, und
`filter_upwards` tut, was in einem `ε`-`N`-Beweis `max` tut. Die Regeln für `-` und `c *` folgen aus der
Stetigkeit der Operation, wie `Tendsto.add`. In Lean:
:::

```
tendsto_order : Tendsto f F (𝓝 a) ↔
  (∀ a' < a, ∀ᶠ x in F, a' < f x) ∧ (∀ a' > a, ∀ᶠ x in F, f x < a')
```

:::en
*Level 1.* *Eventually small.* `neg_lt_zero : -a < 0 ↔ 0 < a`.

Source: Lean course, sheet 2.6-b, exercise 19.
:::

:::de
*Level 1.* *Schließlich klein.* `neg_lt_zero : -a < 0 ↔ 0 < a`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 19.
:::

:::en
*Level 2.* *Minus.* `-` is continuous: `tendsto_neg a : Tendsto (fun x => -x) (𝓝 a) (𝓝 (-a))`.

Source: Lean course, sheet 2.6-a, exercise 2.
:::

:::de
*Level 2.* *Minus.* `-` ist stetig: `tendsto_neg a : Tendsto (fun x => -x) (𝓝 a) (𝓝 (-a))`.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 2.
:::

:::en
*Level 3.* *Plus a constant.*

Source: Lean course, sheet 2.6-a, exercise 1.
:::

:::de
*Level 3.* *Plus eine Konstante.*

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 1.
:::

:::en
*Level 4.* *The difference.* `sub_eq_add_neg a b : a - b = a + -b`; `simp [sub_eq_add_neg]` rewrites with it also under `fun n =>`.

Source: Lean course, sheet 2.6-a, exercise 6.
:::

:::de
*Level 4.* *Die Differenz.* `sub_eq_add_neg a b : a - b = a + -b`; `simp [sub_eq_add_neg]` schreibt damit auch unter `fun n =>` um.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 6.
:::

:::en
*Level 5.* *Minus a constant.*

Source: Lean course, sheet 2.6-a, exercise 5.
:::

:::de
*Level 5.* *Minus eine Konstante.*

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 5.
:::

:::en
*Level 6.* *Times a constant,* as the product in *Limits in ℝ*: `(c, u n)` converges to `(c, a)`, and `*` is continuous.

Source: Lean course, sheet 2.6-a, exercise 8.
:::

:::de
*Level 6.* *Mal eine Konstante,* wie das Produkt in *Grenzwerte in ℝ*: `(c, u n)` konvergiert gegen `(c, a)`, und `*` ist stetig.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 8.
:::

:::en
*Level 7.* *One over n.* `1 / n = n⁻¹` (`one_div`) is `n ↦ (n : ℝ)`, which tends to infinity, followed by `x ↦ x⁻¹`, which tends to `0` at infinity.

Source: Lean course, sheet 2.6-a, exercise 3.
:::

:::de
*Level 7.* *Eins durch n.* `1 / n = n⁻¹` (`one_div`) ist `n ↦ (n : ℝ)`, das gegen unendlich geht, gefolgt von `x ↦ x⁻¹`, das im Unendlichen gegen `0` geht.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 3.
:::

:::en
*Level 8.* *One over n + 1:* the sequence of the last level, shifted by one. After `Tendsto.comp`, `simp [Function.comp_def, Nat.cast_add, Nat.cast_one] at h` writes `h` as the goal.

Source: Lean course, sheet 2.6-a, exercise 9.
:::

:::de
*Level 8.* *Eins durch n + 1:* die Folge des letzten Levels, um eins verschoben. Nach `Tendsto.comp` schreibt `simp [Function.comp_def, Nat.cast_add, Nat.cast_one] at h` die Annahme `h` wie das Ziel.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 9.
:::

:::en
*Level 9.* *Only one limit.* `lt_trichotomy a b : a < b ∨ a = b ∨ b < a`. If `a < b`, then `u n` is eventually below and above `(a + b) / 2`, and `Eventually.exists` gives such an `n`. `left_lt_add_div_two : a < (a + b) / 2 ↔ a < b`, `add_div_two_lt_right : (a + b) / 2 < b ↔ a < b`.

Source: Lean course, sheet 2.6-a, exercise 10.
:::

:::de
*Level 9.* *Nur ein Grenzwert.* `lt_trichotomy a b : a < b ∨ a = b ∨ b < a`. Ist `a < b`, dann liegt `u n` schließlich unter und über `(a + b) / 2`, und `Eventually.exists` gibt ein solches `n`. `left_lt_add_div_two : a < (a + b) / 2 ↔ a < b`, `add_div_two_lt_right : (a + b) / 2 < b ↔ a < b`.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 10.
:::

:::en
*Level 10.* *Squeezed.* `lt_of_lt_of_le : a < b → b ≤ c → a < c`, `lt_of_le_of_lt : a ≤ b → b < c → a < c`.

Source: Lean course, sheet 2.6-b, exercise 21.
:::

:::de
*Level 10.* *Eingeschlossen.* `lt_of_lt_of_le : a < b → b ≤ c → a < c`, `lt_of_le_of_lt : a ≤ b → b < c → a < c`.

Quelle: Lean-Kurs, Blatt 2.6-b, Aufgabe 21.
:::

:::en
*Level 11.* *Boss: bounded times zero.* Squeeze `u n * v n` between `-(M * |v n|)` and `M * |v n|`.

Source: Lean course, sheet 2.6-a, exercise 7.
:::

:::de
*Level 11.* *Boss: beschränkt mal null.* Schließe `u n * v n` zwischen `-(M * |v n|)` und `M * |v n|` ein.

Quelle: Lean-Kurs, Blatt 2.6-a, Aufgabe 7.
:::

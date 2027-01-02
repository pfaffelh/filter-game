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
*Level 1.* *Subset.* `S ⊆ T` means: every `x` with `x ∈ S` is in `T`.
:::

:::de
*Level 1.* *Teilmenge.* `S ⊆ T` heißt: Jedes `x` mit `x ∈ S` liegt in `T`.
:::

:::en
*Level 2.* *Transitive.* `hST : S ⊆ T` is a function: given `hx : x ∈ S`, `hST hx : x ∈ T`.
:::

:::de
*Level 2.* *Transitiv.* `hST : S ⊆ T` ist eine Funktion: Aus `hx : x ∈ S` wird `hST hx : x ∈ T`.
:::

:::en
*Level 3.* *Intersection.*
:::

:::de
*Level 3.* *Schnitt.*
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
*Level 6.* *Everything.* `univ` is the set of all elements of `α`. Lean defines it as
`univ = {x | True}`: the `x` for which `True` holds.
:::

:::de
*Level 6.* *Alles.* `univ` ist die Menge aller Elemente von `α`. Lean definiert sie als
`univ = {x | True}`: die `x`, für die `True` gilt.
:::

:::en
*Level 7.* *In univ.*
:::

:::de
*Level 7.* *In univ.*
:::

:::en
*Level 8.* *Two sets are equal* when they have the same elements: `ext x` leaves `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Or with `Subset.antisymm` and what you proved already.
:::

:::de
*Level 8.* *Zwei Mengen sind gleich*, wenn sie dieselben Elemente haben: `ext x` lässt `x ∈ S ∩ T ↔ x ∈ T ∩ S`.
Oder mit `Subset.antisymm` und dem, was du schon bewiesen hast.
:::

:::en
*Level 9.* *Preimage.* `f ⁻¹' V` is the set of all `x` with `f x ∈ V`.
:::

:::de
*Level 9.* *Urbild.* `f ⁻¹' V` ist die Menge aller `x` mit `f x ∈ V`.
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
*Level 1.* *Principal filter: everything.* `𝓟ˢ X` is a set of sets, not yet a filter: in this level and the next
two you prove the three properties of a filter for it, then you build the filter.
:::

:::de
*Level 1.* *Hauptfilter: alles.* `𝓟ˢ X` ist eine Menge von Mengen, noch kein Filter: In diesem Level und den
nächsten beiden beweist du für sie die drei Eigenschaften eines Filters, dann baust du den Filter.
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
*Level 4.* *Mid-boss: a filter.* A filter is its sets and the three proofs: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`.
Mathlib calls this one `𝓟 X`.
:::

:::de
*Level 4.* *Zwischenboss: ein Filter.* Ein Filter besteht aus seinen Mengen und den drei Beweisen:
`⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt diesen `𝓟 X`.
:::

:::en
- `constructor` on a goal `Filter α`: one goal per field, `univ_sets`, `sets_of_superset`, `inter_sets`,
  then `sets`, the sets of the filter. In the first three the sets are still open, written `?sets`: your
  first `exact` fixes them too, and the goal `sets` is gone.
:::

:::de
- `constructor` bei einem Ziel `Filter α`: ein Ziel pro Feld, `univ_sets`, `sets_of_superset`,
  `inter_sets`, dann `sets`, die Mengen des Filters. In den ersten drei sind die Mengen noch offen,
  geschrieben `?sets`: Dein erstes `exact` legt sie mit fest, und das Ziel `sets` ist weg.
:::

:::en
*Level 5.* *Cofinite: everything.* `cofiniteˢ α` too is a set of sets, not yet a filter: here comes the first of
its three properties. `Sᶜ` is the complement of `S`.
:::

:::de
*Level 5.* *Kofinit: alles.* Auch `cofiniteˢ α` ist eine Menge von Mengen, noch kein Filter: Hier kommt die
erste ihrer drei Eigenschaften. `Sᶜ` ist das Komplement von `S`.
:::

:::en
- Plan: `cofiniteˢ α` becomes a filter. For that you prove its three properties: `univ` (this level),
  larger sets (the next), intersections (the one after). Then, in the second mid-boss, you build
  the filter.
:::

:::de
- Plan: `cofiniteˢ α` wird ein Filter. Dafür beweist du seine drei Eigenschaften: `univ` (dieses Level),
  größere Mengen (das nächste), Schnitte (das übernächste). Dann, im zweiten Zwischenboss, baust du
  den Filter.
:::

:::en
*Level 6.* *Cofinite: larger sets.*
:::

:::de
*Level 6.* *Kofinit: größere Mengen.*
:::

:::en
*Level 7.* *Cofinite: intersections.*
:::

:::de
*Level 7.* *Kofinit: Schnitte.*
:::

:::en
*Level 8.* *Mid-boss: the cofinite filter.*
:::

:::de
*Level 8.* *Zwischenboss: der kofinite Filter.*
:::

:::en
*Level 9.* *Large numbers: everything.* `atTopˢ` too is a set of sets, not yet a filter: here comes the first of
its three properties. So the rules of a filter, as `univ_mem`, do not hold for it yet.
:::

:::de
*Level 9.* *Große Zahlen: alles.* Auch `atTopˢ` ist eine Menge von Mengen, noch kein Filter: Hier kommt die
erste ihrer drei Eigenschaften. Die Regeln eines Filters, wie `univ_mem`, gelten für sie also noch
nicht.
:::

:::en
- Plan: `atTopˢ` becomes a filter. For that you prove its three properties: `univ` (this level), larger
  sets (the next), intersections (with the maximum before it). In the boss you build the filter.
:::

:::de
- Plan: `atTopˢ` wird ein Filter. Dafür beweist du seine drei Eigenschaften: `univ` (dieses Level),
  größere Mengen (das nächste), Schnitte (davor das Maximum). Im Boss baust du daraus den Filter.
:::

:::en
*Level 10.* *Large numbers: larger sets.*
:::

:::de
*Level 10.* *Große Zahlen: größere Mengen.*
:::

:::en
*Level 11.* *The maximum.*
:::

:::de
*Level 11.* *Das Maximum.*
:::

:::en
*Level 12.* *Large numbers: intersections.* From `a` on in `U`, from `c` on in `V`: from `max a c` on in both.
:::

:::de
*Level 12.* *Große Zahlen: Schnitte.* Ab `a` in `U`, ab `c` in `V`: ab `max a c` in beiden.
:::

:::en
*Level 13.* *Boss: the filter of large numbers.*
:::

:::de
*Level 13.* *Boss: der Filter der großen Zahlen.*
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
*Level 1.* *Reflexive.*
:::

:::de
*Level 1.* *Reflexiv.*
:::

:::en
*Level 2.* *Transitive.*
:::

:::de
*Level 2.* *Transitiv.*
:::

:::en
*Level 3.* *Inside a set.*
:::

:::de
*Level 3.* *In einer Menge.*
:::

:::en
*Level 4.* *Two principal filters.* First choose what holds: tap the gap ▢.
:::

:::de
*Level 4.* *Zwei Hauptfilter.* Wähle zuerst, was gilt: Tippe auf die Lücke ▢.
:::

:::en
*Level 5.* *Below the start.* From `a` on everything is in `s`, and `n` is not: so `n` lies below `a`.
:::

:::de
*Level 5.* *Unter dem Anfang.* Ab `a` liegt alles in `s`, `n` aber nicht: Also liegt `n` unter `a`.
:::

:::en
*Level 6.* *Cofinite and atTop.* Two filters of *Building Filters*, now Mathlib's.
:::

:::de
*Level 6.* *Kofinit und atTop.* Zwei Filter aus *Filter bauen*, jetzt die von Mathlib.
:::

:::en
- Their rules as in *Building Filters*, with Mathlib's names: `mem_cofinite` and `mem_atTop_sets`.
:::

:::de
- Ihre Regeln wie in *Filter bauen*, mit Mathlibs Namen: `mem_cofinite` und `mem_atTop_sets`.
:::

:::en
*Level 7.* *The largest filter.*
:::

:::de
*Level 7.* *Der größte Filter.*
:::

:::en
*Level 8.* *The smallest filter.*
:::

:::de
*Level 8.* *Der kleinste Filter.*
:::

:::en
*Level 9.* *Below the supremum.*
:::

:::de
*Level 9.* *Unter dem Supremum.*
:::

:::en
*Level 10.* *Boss: the least upper bound.*
:::

:::de
*Level 10.* *Boss: die kleinste obere Schranke.*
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
*Level 2.* *Eventually.*
:::

:::de
*Level 2.* *Schließlich.*
:::

:::en
*Level 3.* *Always, so eventually.*
:::

:::de
*Level 3.* *Immer, also schließlich.*
:::

:::en
*Level 4.* *Eventually an implication.*
:::

:::de
*Level 4.* *Schließlich eine Implikation.*
:::

:::en
*Level 5.* *Weaker.*
:::

:::de
*Level 5.* *Schwächer.*
:::

:::en
*Level 6.* *Both.* `{x | P x ∧ Q x}` is `{x | P x} ∩ {x | Q x}`.
:::

:::de
*Level 6.* *Beides.* `{x | P x ∧ Q x}` ist `{x | P x} ∩ {x | Q x}`.
:::

:::en
*Level 7.* *Three statements.*
:::

:::de
*Level 7.* *Drei Aussagen.*
:::

:::en
*Level 8.* *A new tactic.*
:::

:::de
*Level 8.* *Eine neue Taktik.*
:::

:::en
*Level 9.* *From some N on.*
:::

:::de
*Level 9.* *Ab einem N.*
:::

:::en
*Level 10.* *Not eventually even.* `s ∉ F` is `¬ (s ∈ F)`: `intro h` takes `h : s ∈ F` and leaves `False`.
:::

:::de
*Level 10.* *Nicht schließlich gerade.* `s ∉ F` ist `¬ (s ∈ F)`: `intro h` nimmt `h : s ∈ F` und lässt `False`.
:::

:::en
*Level 11.* *Frequently odd.* `∀ᶠ n in atTop, n % 2 = 0` says `{n | n % 2 = 0} ∈ atTop`.
:::

:::de
*Level 11.* *Häufig ungerade.* `∀ᶠ n in atTop, n % 2 = 0` sagt `{n | n % 2 = 0} ∈ atTop`.
:::

:::en
*Level 12.* *Even numbers.*
:::

:::de
*Level 12.* *Gerade Zahlen.*
:::

:::en
*Level 13.* *Boss: once more, without max.*
:::

:::de
*Level 13.* *Boss: noch einmal, ohne max.*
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
-- first by hand: the sets of sets mapˢ F f, made into a filter by you
mem_mapSets : S ∈ mapˢ F f ↔ f ⁻¹' S ∈ F
-- then Mathlib's filter map f F, with the same sets
mem_map     : S ∈ map f F ↔ f ⁻¹' S ∈ F
Tendsto f F G = (map f F ≤ G)
```

:::en
*Level 1.* *The image filter by hand.* Its sets, `mapˢ F m`: those whose preimage under `m` is in `F`.
:::

:::de
*Level 1.* *Der Bildfilter von Hand.* Seine Mengen, `mapˢ F m`: die, deren Urbild unter `m` in `F` liegt.
:::

:::en
*Level 2.* *Larger sets.*
:::

:::de
*Level 2.* *Größere Mengen.*
:::

:::en
*Level 3.* *Intersections.*
:::

:::de
*Level 3.* *Schnitte.*
:::

:::en
*Level 4.* *Mid-boss: the image filter.* As in *Building Filters*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib calls it `map m F`.
:::

:::de
*Level 4.* *Zwischenboss: der Bildfilter.* Wie in *Filter bauen*: `⟨sets, univ_sets, sets_of_superset, inter_sets⟩`. Mathlib nennt ihn `map m F`.
:::

:::en
*Level 5.* *The image under id.* Mathlib's `map f F` is the filter of the last level. Filters with the same sets are equal: `ext S`.
:::

:::de
*Level 5.* *Das Bild unter id.* Mathlibs `map f F` ist der Filter des letzten Levels. Filter mit denselben Mengen sind gleich: `ext S`.
:::

:::en
*Level 6.* *Monotone.*
:::

:::de
*Level 6.* *Monoton.*
:::

:::en
*Level 7.* *Twice.*
:::

:::de
*Level 7.* *Zweimal.*
:::

:::en
*Level 8.* *Tendsto.* `Tendsto f F G` is `map f F ≤ G`.
:::

:::de
*Level 8.* *Tendsto.* `Tendsto f F G` ist `map f F ≤ G`.
:::

:::en
*Level 9.* *The identity.*
:::

:::de
*Level 9.* *Die Identität.*
:::

:::en
*Level 10.* *From b on.*
:::

:::de
*Level 10.* *Ab b.*
:::

:::en
*Level 11.* *To infinity.*
:::

:::de
*Level 11.* *Gegen unendlich.*
:::

:::en
*Level 12.* *Shifted to infinity.*
:::

:::de
*Level 12.* *Verschoben gegen unendlich.*
:::

:::en
*Level 13.* *Twice as fast.*
:::

:::de
*Level 13.* *Doppelt so schnell.*
:::

:::en
*Level 14.* *A larger target.*
:::

:::de
*Level 14.* *Ein größeres Ziel.*
:::

:::en
*Level 15.* *Boss: limits compose.*
:::

:::de
*Level 15.* *Boss: Grenzwerte hintereinander.*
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
First the composition the usual way, with `ε` and `δ`; then with filters; then you show that both say the same. In Lean (`dist y x = |y - x|`):
:::

:::de
`𝓝 x` ist der Filter der Umgebungen von `x : ℝ`: die Mengen, die ein Intervall um `x` enthalten.
Mathlib definiert Stetigkeit mit Filtern: `f` ist stetig in `x`, wenn es `𝓝 x` in `𝓝 (f x)` abbildet.
Zuerst die Verkettung wie üblich, mit `ε` und `δ`; dann mit Filtern; dann zeigst du, dass beides dasselbe sagt. In Lean (`dist y x = |y - x|`):
:::

```
-- rw [ContinuousAt] unfolds it
ContinuousAt f x = Tendsto f (𝓝 x) (𝓝 (f x))
-- in ℝ (given): the neighbourhoods are the sets with a ball
Metric.mem_nhds_iff : s ∈ 𝓝 x ↔ ∃ ε > 0, Metric.ball x ε ⊆ s
Metric.mem_ball     : y ∈ Metric.ball x ε ↔ dist y x < ε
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
*Level 4.* *A ball is a neighbourhood.* In `ℝ` the neighbourhoods of `x` are the sets that contain a ball around `x`.
:::

:::de
*Level 4.* *Eine Kugel ist eine Umgebung.* In `ℝ` sind die Umgebungen von `x` die Mengen, die eine Kugel um `x` enthalten.
:::

:::en
*Level 5.* *ε and δ, from the filters.*
:::

:::de
*Level 5.* *ε und δ, aus den Filtern.*
:::

:::en
*Level 6.* *The first level once more.*
:::

:::de
*Level 6.* *Das erste Level noch einmal.*
:::

:::en
*Level 7.* *Boss: continuous along sequences.*
:::

:::de
*Level 7.* *Boss: stetig entlang Folgen.*
:::

:::en
*World Limits in ℝ*
:::

:::de
*Welt Grenzwerte in ℝ*
:::

:::en
A sequence `u : ℕ → ℝ` converges to `a` when `Tendsto u atTop (𝓝 a)`. The usual proofs of limit
theorems juggle `ε`, `N` and `max`; with filters they are compositions. First you show that the filter statement is the one with `ε` and `N`:
:::

:::de
Eine Folge `u : ℕ → ℝ` konvergiert gegen `a`, wenn `Tendsto u atTop (𝓝 a)`. Die üblichen Beweise der
Grenzwertsätze jonglieren mit `ε`, `N` und `max`; mit Filtern sind es Verkettungen. Zuerst zeigst du, dass die Aussage mit Filtern die mit `ε` und `N` ist:
:::

```
Metric.tendsto_atTop :
  Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε
```

:::en
*Level 1.* *ε and N, from the filters.* As `continuousAt_iff_eps_delta` in Continuity, now with `atTop` in place of `𝓝 x`.
:::

:::de
*Level 1.* *ε und N, aus den Filtern.* Wie `continuousAt_iff_eps_delta` in „Stetigkeit“, jetzt mit `atTop` statt `𝓝 x`.
:::

:::en
*Level 2.* *A constant sequence.*
:::

:::de
*Level 2.* *Eine konstante Folge.*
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
*Level 5.* *Equal from some N on, once more.*
:::

:::de
*Level 5.* *Gleich ab einem N, noch einmal.*
:::

:::en
*Level 6.* *Shifted by one:* `u` after `n ↦ n + 1`.
:::

:::de
*Level 6.* *Um eins verschoben:* `u` nach `n ↦ n + 1`.
:::

:::en
*Level 7.* *Strictly increasing.* With `tendsto_atTop_atTop` from Map and Limit.
:::

:::de
*Level 7.* *Streng wachsend.* Mit `tendsto_atTop_atTop` aus „Bild und Grenzwert“.
:::

:::en
*Level 8.* *Subsequences.*
:::

:::de
*Level 8.* *Teilfolgen.*
:::

:::en
*Level 9.* *The sum, the usual way:* with `ε / 2` and `max`.
:::

:::de
*Level 9.* *Die Summe, wie üblich:* mit `ε / 2` und `max`.
:::

:::en
*Level 10.* *The sum,* without `ε/2`: `(u n, v n)` converges to `(a, b)`, and `+` is continuous.
:::

:::de
*Level 10.* *Die Summe,* ohne `ε/2`: `(u n, v n)` konvergiert gegen `(a, b)`, und `+` ist stetig.
:::

:::en
- Lean does not see the `∘` in `fun n => u n + v n` and guesses the inner map. Undo, and build the composition first with `have`.
:::

:::de
- Lean sieht das `∘` in `fun n => u n + v n` nicht und rät die innere Abbildung. Nimm die Zeile zurück und baue die Verkettung zuerst mit `have`.
:::

:::en
*Level 11.* *The product.*
:::

:::de
*Level 11.* *Das Produkt.*
:::

:::en
*Level 12.* *Boss: a product with a subsequence.*
:::

:::de
*Level 12.* *Boss: ein Produkt mit einer Teilfolge.*
:::

:::en
*World Limit Theorems*
:::

:::de
*Welt Grenzwertsätze*
:::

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

:::en
*Level 1.* *Eventually small.*
:::

:::de
*Level 1.* *Schließlich klein.*
:::

:::en
*Level 2.* *Minus.*
:::

:::de
*Level 2.* *Minus.*
:::

:::en
*Level 3.* *Plus a constant.*
:::

:::de
*Level 3.* *Plus eine Konstante.*
:::

:::en
*Level 4.* *The difference.* `simp [sub_eq_add_neg]` rewrites with `sub_eq_add_neg` also under `fun n =>`.
:::

:::de
*Level 4.* *Die Differenz.* `simp [sub_eq_add_neg]` schreibt mit `sub_eq_add_neg` auch unter `fun n =>` um.
:::

:::en
*Level 5.* *Minus a constant.*
:::

:::de
*Level 5.* *Minus eine Konstante.*
:::

:::en
*Level 6.* *Times a constant,* as the product in *Limits in ℝ*: `(c, u n)` converges to `(c, a)`, and `*` is continuous.
:::

:::de
*Level 6.* *Mal eine Konstante,* wie das Produkt in *Grenzwerte in ℝ*: `(c, u n)` konvergiert gegen `(c, a)`, und `*` ist stetig.
:::

:::en
*Level 7.* *One over n.* `1 / n = n⁻¹` (`one_div`) is `n ↦ (n : ℝ)`, which tends to infinity, followed by `x ↦ x⁻¹`, which tends to `0` at infinity.
:::

:::de
*Level 7.* *Eins durch n.* `1 / n = n⁻¹` (`one_div`) ist `n ↦ (n : ℝ)`, das gegen unendlich geht, gefolgt von `x ↦ x⁻¹`, das im Unendlichen gegen `0` geht.
:::

:::en
*Level 8.* *One over n + 1:* the sequence of the last level, shifted by one.
:::

:::de
*Level 8.* *Eins durch n + 1:* die Folge des letzten Levels, um eins verschoben.
:::

:::en
*Level 9.* *Only one limit.* If `a < b`, then `u n` is eventually below and above `(a + b) / 2`, and `Eventually.exists` gives such an `n`.
:::

:::de
*Level 9.* *Nur ein Grenzwert.* Ist `a < b`, dann liegt `u n` schließlich unter und über `(a + b) / 2`, und `Eventually.exists` gibt ein solches `n`.
:::

:::en
*Level 10.* *Squeezed.*
:::

:::de
*Level 10.* *Eingeschlossen.*
:::

:::en
*Level 11.* *Minus M times |v n|.*
:::

:::de
*Level 11.* *Minus M mal |v n|.*
:::

:::en
*Level 12.* *Bounded times anything.*
:::

:::de
*Level 12.* *Beschränkt mal irgendwas.*
:::

:::en
*Level 13.* *Boss: bounded times zero.* Squeeze `u n * v n` between `-(M * |v n|)` and `M * |v n|`.
:::

:::de
*Level 13.* *Boss: beschränkt mal null.* Schließe `u n * v n` zwischen `-(M * |v n|)` und `M * |v n|` ein.
:::

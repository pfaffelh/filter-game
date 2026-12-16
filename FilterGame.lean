import VersoManual
import FilterGame.Level
import FilterGame.Worlds.«00-Sets»
import FilterGame.Worlds.«01-Filters»
import FilterGame.Worlds.«02-Building»
import FilterGame.Worlds.«03-Order»
import FilterGame.Worlds.«04-Eventually»
import FilterGame.Worlds.«05-Map»
import FilterGame.Worlds.«06-Continuity»
import FilterGame.Worlds.«07-Limits»
import FilterGame.Lexicon

open Verso.Genre Manual
open FilterGame

/-! The game: its worlds and its front page. -/

#doc (Manual) "The Filter Game" =>

%%%
authors := ["Peter Pfaffelhuber"]
%%%

:::en
*Goal.* Filters are the language in which Mathlib speaks about limits: of sequences, of functions, at
a point, at infinity, almost everywhere. Here you learn what a filter is, build some, and see how
proofs about limits and continuity become short with them.
:::

:::de
*Ziel.* Filter sind die Sprache, in der Mathlib über Grenzwerte spricht: von Folgen, von Funktionen,
in einem Punkt, im Unendlichen, fast überall. Hier lernst du, was ein Filter ist, baust selbst
welche und siehst, wie Beweise über Grenzwerte und Stetigkeit mit ihnen kurz werden.
:::

:::en
*How to play.* Each world is a row of short levels. You prove in Lean, line by line, by tapping tactics
and theorems of your inventory or by typing them. Lean checks every line, and what you have proved
goes into your inventory for the levels to come.
:::

:::de
*So spielst du.* Jede Welt ist eine Reihe kurzer Level. Du beweist in Lean, Zeile für Zeile: Du
tippst Taktiken und Sätze aus deinem Inventar an oder schreibst sie. Lean prüft jede Zeile, und was
du bewiesen hast, kommt in dein Inventar für die nächsten Level.
:::

:::en
*Prerequisites.* The basic tactics of Lean (`intro`, `exact`, `apply`, `rw`, `constructor`,
`obtain`), as in the Natural Number Game or the Probability Game.
:::

:::de
*Voraussetzungen.* Die Grundtaktiken von Lean (`intro`, `exact`, `apply`, `rw`, `constructor`,
`obtain`), wie im Natural Number Game oder im Probability Game.
:::

:::en
*Sources.* The exercises follow *Mathematics in Lean* (chapter Topology, section Filters) and
*Formalising Mathematics* by Bhavik Mehta and Kevin Buzzard (section Filters).
:::

:::de
*Quellen.* Die Aufgaben folgen *Mathematics in Lean* (Kapitel Topology, Abschnitt Filters) und
*Formalising Mathematics* von Bhavik Mehta und Kevin Buzzard (Abschnitt Filters).
:::

:::en
*Statistics.* The game tells our server what you do in a level: when
you open and solve it, how long you play it, which lines Lean does not take, when you ask for tips,
and the first language set in your browser.
It sends neither your name nor your IP address, only a random identifier of your browser;
your progress stays in your browser.
:::

:::de
*Statistik.* Das Spiel meldet unserem Server, was du in einem Level tust: wann du es öffnest und
löst, wie lange du spielst, welche Zeilen Lean nicht annimmt, wann du Tipps aufrufst, und die erste
in deinem Browser eingestellte Sprache. Es schickt
weder deinen Namen noch deine IP-Adresse, nur eine zufällige Kennung deines Browsers;
dein Spielstand bleibt in deinem Browser.
:::

{include 1 FilterGame.Worlds.«00-Sets»}

{include 1 FilterGame.Worlds.«01-Filters»}

{include 1 FilterGame.Worlds.«02-Building»}

{include 1 FilterGame.Worlds.«03-Order»}

{include 1 FilterGame.Worlds.«04-Eventually»}

{include 1 FilterGame.Worlds.«05-Map»}

{include 1 FilterGame.Worlds.«06-Continuity»}

{include 1 FilterGame.Worlds.«07-Limits»}

{include 1 FilterGame.Lexicon}

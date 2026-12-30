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
import FilterGame.Worlds.«08-Theorems»
import FilterGame.Lexicon

open Verso.Genre Manual
open FilterGame

/-! The game: its worlds and its front page. -/

#doc (Manual) "The Filter Game" =>

%%%
authors := []
%%%

:::en
*In development. This game is not finished: levels may still change, and new ones will be added.*
:::

:::de
*In Entwicklung. Dieses Spiel ist noch nicht fertig: Level können sich noch ändern, und neue kommen hinzu.*
:::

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
*Prerequisites.* Limits and ε-δ from a first course in analysis. None in Lean: the tactics come one by one
in the first world.
:::

:::de
*Voraussetzungen.* Grenzwerte und ε-δ aus Analysis I. Keine in Lean: Die Taktiken kommen einzeln in der
ersten Welt.
:::

:::en
*Difficulty.* Mathematics ●●● demanding, Lean ●●○ medium.
:::

:::de
*Schwierigkeit.* Mathematik ●●● anspruchsvoll, Lean ●●○ mittel.
:::

::::en
:::expand (title := "Sources")
The exercises follow *Mathematics in Lean* by Jeremy Avigad and Patrick Massot (chapter Topology, section Filters;
`github.com/leanprover-community/mathematics_in_lean`, Apache 2.0) and *Formalising Mathematics* by Bhavik Mehta and
Kevin Buzzard (section Filters; `github.com/b-mehta/formalising-mathematics-notes`, Apache 2.0).
:::
::::

::::de
:::expand (title := "Quellen")
Die Aufgaben folgen *Mathematics in Lean* von Jeremy Avigad und Patrick Massot (Kapitel Topology, Abschnitt Filters;
`github.com/leanprover-community/mathematics_in_lean`, Apache 2.0) und *Formalising Mathematics* von Bhavik Mehta und
Kevin Buzzard (Abschnitt Filters; `github.com/b-mehta/formalising-mathematics-notes`, Apache 2.0).
:::
::::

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

{include 1 FilterGame.Worlds.«08-Theorems»}

{include 1 FilterGame.Lexicon}

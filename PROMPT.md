# The prompt that started the filter game

The filter game was built with Claude Code (Claude Opus), starting on 14 December 2026 from the
prompt below (written in German; English translation first). It came after a skill for building
further games in the style of the Probability Game had been written (12 December 2026).

## English translation

> I'd like you to start building a "Filter game", with the same frontend and backend as before, and
> then also on the server. The basis is MIL:
> https://leanprover-community.github.io/mathematics_in_lean/
> The chapter on filters. Pick out the exercises on exactly that as well. Assume that the player has
> played through the NNG or the PG, so we can start at a higher level. As a further source, also take
> Formalising Mathematics, its chapter on filters: https://b-mehta.github.io/formalising-mathematics-notes/
> Take the exercises from there too, and compare them with the other source.
> First think about which worlds you want to build and report back to me. Then we get going. Create a
> new repo filter-game.

After a proposal of eight worlds, four questions followed: 1. the site path (`/filter/` or `/fg/`)?
2. a public repo `pfaffelh/filter-game`, Apache 2.0 like the Probability Game? 3. keep world 0
(sets)? 4. first worlds 0–2 and deploy, before the worlds on ℝ? The answer was:

> 1. fg. 2. Just as in the probability game. 3. Keep. 4. Yes. Also: I'd like a world "Continuity",
> where continuity is proved with filters, and e.g. that the composition of continuous maps is
> continuous. The main goal of the game must be to see that with filters many proofs become simpler!

## Original (German)

> Ich hätte gerne, dass Du anfängst ein "Filter game" zu bauen, mit dem gleichen Frontend und Backend
> wie gehabt, dann auch auf dem Server. Grundlage ist MIL:
> https://leanprover-community.github.io/mathematics_in_lean/
> Das Filter Kapitel. Such Dir genau dazu auch die Übungen raus. Nimm an, dass der Spieler das NNG
> oder das PG durchgespielt hat, wir können also höher anfangen. Nimm als weitere Quelle außerdem
> Formalizing mathematics, das Filter Kapitel, dazu: https://b-mehta.github.io/formalising-mathematics-notes/
> Hole Dir auch hier die Aufgaben und gleiche sie an der anderen Quelle ab.
> Überlege zuerst welche Welten Du bauen willst und berichte mir. Dann legen wir los. Lege ein neues
> Repo filter-game an.

> 1. fg. 2. genau wie im probability game. 3. Behalten. 4. Ja. Außerdem: Ich fände eine Welt
> "Stetigkeit" gut, wo man Stetigkeit mit Filter beweist, und zB dass die Komposition stetiger
> Abbildungen stetig ist. Hauptziel des Spiels muss sein zu sehen, dass mit Filtern viele Beweise
> einfacher werden!

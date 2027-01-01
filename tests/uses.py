"""Writes `(uses := "…")` into every level that has a `:::solution`: the theorems (rules and lemmas of
the inventory in game.js) that the level shows, and the tactics of its solutions. The game shows only
these theorems in the level (and allows only them), and in a world only the tactics that its levels use
(all levels of the world together, quizzes too) and the ones always kept (rfl, exact, rw, cases, ring,
once earned). See INVENTORY.md.

The theorems shown (since 2026-12-07, the user: the inventory should also hold statements that sound
right, so that the player picks what is needed):
1. those that a solution of the level uses (all its `:::solution` blocks);
2. their natural partners (PAIRS: `Ber_true` with `Ber_false`, …), when earned;
3. up to EXTRA more from the inventory, when earned, in this order:
   a. shown in the level before (in this world) and of a family the solutions use (no big jumps);
   b. proved in the two levels before (in this world): what was just proved sounds right;
   c. of a family the solutions use (FAMILIES: `dirac_…`, `map_…`, the rules of `+`, …), the latest first;
   d. shown in the level before (in this world);
4. by hand: `+name` in `uses` (kept, like `-name`, which takes a theorem or tactic away).
A level whose `uses` was set by hand keeps it: mark it with `(uses := "!…")`.
    python3 tests/uses.py            (all worlds, in the order of FilterGame.lean)"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'FilterGame/game.js').read_text()
tactics = set(re.findall(r"\{ name: '([^']+)', kind: 'tactic'", js)) | set(re.findall(r'\{ name: "([^"]+)", kind: \'tactic\'', js))
theorems = set(n.replace("\\'", "'") for n in re.findall(r"\{ name: '((?:[^'\\]|\\.)+)', kind: '(?:rule|lemma)'", js)) | set(re.findall(r'\{ name: "([^"]+)", kind: \'(?:rule|lemma)\'', js))
EXTRA = 4
# Not shown as extras in a world (the user, 2026-12-11: the theorems on iidSequence are no help in Hypergeometric)
sigs = dict(re.findall(r"\{ name: '([^']+)', kind: '(?:rule|lemma)', sig: '((?:[^'\\]|\\.)*)'", js))
_seq = {t for t, g in sigs.items() if 'iidSequence' in g}
NOT_EXTRA = {}
# The natural partners of a theorem: shown with it (when earned)
PAIRS = [('inter_subset_left', 'inter_subset_right'), ('le_max_left', 'le_max_right'), ('Subset.refl', 'Subset.trans'),
         ('univ_mem', 'mem_of_superset'), ('mem_of_superset', 'inter_mem'), ('compl_univ', 'finite_empty'),
         ('Finite.subset', 'compl_subset_compl'), ('compl_inter', 'Finite.union'),
         ('lt_of_lt_of_le', 'lt_of_le_of_lt'), ('abs_lt', 'abs_le'), ('Tendsto.add_const', 'Tendsto.sub_const'),
         ('Nat.cast_add', 'Nat.cast_one'), ('not_eventually', 'frequently_atTop'), ('mem_cofinite', 'mem_atTop_sets'),
         ('univ_mem_mapSets', 'mapSets_of_superset'), ('mapSets_of_superset', 'inter_mem_mapSets')]
partners = {}
for a, b in PAIRS: partners.setdefault(a, []).append(b); partners.setdefault(b, []).append(a)
# The families: statements about the same thing (the first pattern that matches)
FAMILIES = [('principal', r'principalSets'), ('map', r'mapSets'), ('abs', r'^abs_'), ('tendstoOps', r'^Tendsto\.(neg|sub|add|const_mul|abs)'), ('cofinite', r'cofiniteSets|^compl_|^Finite\.|finite'), ('atTop', r'atTopSets|max|le_trans'),
            ('filter', r'_mem|mem_of'), ('subset', r'[Ss]ubset'), ('preimage', r'preimage'), ('inter', r'inter')]
def family(t):
    for k, p in FAMILIES:
        m = re.search(p, t)
        if m: return k + ':' + m.group(1) if k == 'game' else k
    return None

def names(s): return [x.strip() for x in s.split(',') if x.strip()]
def attr(h, k):
    m = re.search(r'\(%s := "([^"]*)"\)' % k, h)
    return m.group(1) if m else None

# The levels, in the order of the game (FilterGame.lean)
order = re.findall(r'\{include 1 FilterGame\.Worlds\.«([^»]+)»\}', (root / 'FilterGame.lean').read_text())
files = {w: root / f'FilterGame/Worlds/{w}.lean' for w in order}
texts = {w: files[w].read_text().split('\n') for w in order}
levels = []
for w in order:
    lines = texts[w]; i = 0
    while i < len(lines):
        m = re.match(r'^(::::+)(circuit|leanonly|quiz) ', lines[i])
        if m:
            end = next(j for j in range(i + 1, len(lines)) if lines[j] == m.group(1))
            h = lines[i]; kind = m.group(2)
            if kind == 'circuit':
                group = 'bool' if not attr(h, 'coins') else ('chance.' + attr(h, 'route') if attr(h, 'route') else 'chance')
            else:
                group = attr(h, 'group') or ('chance' if kind == 'leanonly' else 'bool')
            body = lines[i + 1:end]; sol = []
            for j, b in enumerate(body):
                if b == ':::solution':
                    k = j + 2
                    while body[k] != '```': sol.append(body[k]); k += 1
            levels.append(dict(world=w, line=i, kind=kind, group=group, new=names(attr(h, 'new') or ''),
                               lemma=names(attr(h, 'lemma') or ''), sol='\n'.join(sol), has_sol=':::solution' in body,
                               proof=attr(h, 'proof') or '', old=names(attr(h, 'uses') or ''), hand=(attr(h, 'uses') or '').startswith('!')))
            i = end
        i += 1

def in_group(lg, mg): return lg == mg or mg.startswith(lg + '.') or (lg == 'bool' and mg.startswith('chance'))

changed = {}
stats = []
prev_shown = {}  # world → what the level before showed
recent_lemmas = {}  # world → the lemmas of the levels before, latest last
# (the sets of sets made by hand, mapˢ F m: once the level that builds their filter is done, no extra of theirs any more;
# mapSets_of_superset stood in Map 5 and 6, the user 2027-01-01)
retired = set()
for n, L in enumerate(levels):
    w = L['world']
    # what was earned before this level (with the place where it came: later is more recent), and what is new here
    earned = {}
    for k, l in enumerate(levels[:n]):
        if in_group(l['group'], L['group']):
            for x in l['new'] + l['lemma']: earned[x] = k
    for x in L['new']: earned[x] = n
    if L['kind'] != 'quiz' and L['has_sol'] and not L['hand']:
        text = L['sol']
        used = []
        for t in re.findall(r"[A-Za-z_][\w.']*", text):
            # (a rule with a dot after it, le_bot_iff.mp h or foo.symm: the rule; it was missed, 2026-12-26)
            while t not in theorems and '.' in t: t = t.rsplit('.', 1)[0]
            if t in theorems and t not in used: used.append(t)
            elif '.' in t and t not in theorems:
                # (Lean's dot: `neg_lt_zero.mpr` is the theorem neg_lt_zero; `hu.add` after a hypothesis is
                # Tendsto.add, and game.js wants it in the level: the earned theorems that end in `.add`)
                ps = t.split('.')
                pre = next(('.'.join(ps[:j]) for j in range(len(ps) - 1, 0, -1) if '.'.join(ps[:j]) in theorems), None)
                for u in ([pre] if pre else [x for x in earned if x in theorems and x.endswith('.' + ps[1])]):
                    if u not in used: used.append(u)
        shown = list(used)
        for t in used:
            for u in partners.get(t, []):
                if u in earned and u not in shown: shown.append(u)
        taken = [x[1:] for x in L['old'] if x.startswith('-') and x != '-']
        hand = [x[1:] for x in L['old'] if x.startswith('+')]
        fams = {family(t) for t in shown} - {None}
        cand = [t for t in earned if t in theorems and t not in shown and t not in taken and t not in hand and t not in NOT_EXTRA.get(w, set()) and not any(r in t for r in retired)]
        before = prev_shown.get(w, set())
        lemmas2 = recent_lemmas.get(w, [])[-2:]
        lemmas2 = [x for l in lemmas2 for x in l]
        def rank(t):
            fam = family(t) in fams
            if t in before and fam: r = 0
            elif t in lemmas2: r = 1
            elif fam: r = 2
            elif t in before: r = 3
            else: return None
            return (r, -earned[t])
        extra = sorted((t for t in cand if rank(t) is not None), key=rank)[:EXTRA]
        if re.search(r':\s*Filter\s+\S+\s*$', L['proof']): retired |= set(re.findall(r'[a-z][A-Za-z]*Sets(?![A-Za-z])', text))
        shown += extra
        tacs = [t for t in sorted(tactics) if (t in text if t == '<;>' else re.search(r"(?<![\w.'])" + re.escape(t) + r"(?![\w.'])", text))]
        out = shown + tacs + ['-' + x for x in taken] + ['+' + x for x in hand]
        prev_shown[w] = set(shown) | set(hand)
        stats.append((w, n, len(used), len(shown) - len(used), extra))
        lines = texts[w]; h = lines[L['line']]
        new = re.sub(r' \(uses := "[^"]*"\)', '', h) + (f' (uses := "{", ".join(out)}")' if out else ' (uses := "-")')
        if new != h: lines[L['line']] = new; changed[w] = changed.get(w, 0) + 1
    if L['lemma']: recent_lemmas.setdefault(w, []).append(L['lemma'])
import sys
if '-v' in sys.argv:
    for w, n, u, e, x in stats: print(f'{w:22} {n:4} uses {u:2} +{e} {", ".join(x)}')
for w, c in changed.items():
    files[w].write_text('\n'.join(texts[w])); print(w, c)

import tips_lexicon; tips_lexicon.main()

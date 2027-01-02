// The probability game. Each `.pg-level` (from the directives of FilterGame/Level.lean) is a board, a
// circuit of gates and Bernoulli trials (`::::circuit`), a board to fill in, or a quiz, and then a
// proof in Lean, checked line by line through the bridge (server/bridge.py); or a proof alone
// (`::::leanonly`). Masses on a board are polynomials in p with exact fractions, the same for every p;
// the picture draws them for an example p. A world page shows one level at a time, with a dot per
// level above it; progress is kept in the browser.
(function () {
  'use strict'

  // (until the stage is built, the page Verso wrote is not shown: else it flashes for a moment, all the
  // texts of the levels one under the other, on each world clicked; the user. At most 3 s, should
  // something fail)
  document.documentElement.classList.add('pg-boot')
  const booted = () => document.documentElement.classList.remove('pg-boot')
  setTimeout(booted, 3000)

  // ---------------------------------------------------------------- language

  // English, unless the player chose German with the switch EN | DE (not the browser's language).
  let LANG = 'en'
  try { LANG = (['fg:lang', 'home:lang', 'pg:lang', 'fg:lang', 'ag:lang', 'nng:lang'].map(k => localStorage.getItem(k)).find(v => v === 'de' || v === 'en') ?? ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en')) } catch {}
  // (the width of the inventory column beside the proof, as the player dragged the line; the user)
  try { const w = localStorage.getItem('fg:sidew'); if (w) document.documentElement.style.setProperty('--pg-sidew', w + 'px') } catch {}
  const DE = {     Moves: 'Züge', Undo: 'Zurück', 'Add a gate': 'Baustein hinzufügen', Gate: 'Baustein', 'Start over': 'Neu anfangen', 'Next level ›': 'Nächstes Level ›',
    Target: 'Ziel', 'In Lean, for every p:': 'In Lean, für jedes p:', 'proved': 'bewiesen',
    
    
    'Level {i} of {n}': 'Level {i} von {n}', 
    
    'always true': 'immer true', 
    
    'the start': 'der Anfang', 'Lean:': 'Lean:',
    
    
    
    
    'the picture for p =': 'das Bild für p =', '(only an example; the masses hold for every p)': '(nur ein Beispiel; die Massen gelten für jedes p)', '(only an example; the masses hold for every q)': '(nur ein Beispiel; die Massen gelten für jedes q)', 'Drag to change the width of the inventory': 'Ziehen ändert die Breite des Inventars',
  }
  // a screen large enough for the stage's two columns (as in game.css)
  const WIDE = window.matchMedia('(min-width: 761px) and (min-height: 501px)')
  const tr = (s, vars = {}) => (LANG === 'de' ? DE[s] ?? s : s).replace(/\{(\w+)\}/g, (_, k) => vars[k])
  const applyLang = () => {
    document.documentElement.classList.toggle('pg-de', LANG === 'de')
    document.documentElement.lang = LANG
  }
  // Headings of the site, which come from Verso.
  const DE_TITLES = {
    'The Filter Game': 'Das Filterspiel',
    'Sets': 'Mengen', 'Filters': 'Filter', 'Building Filters': 'Filter bauen', 'Lexicon': 'Lexikon',
    'Order': 'Ordnung', 'Eventually': 'Schließlich', 'Map and Limit': 'Bild und Grenzwert', 'Continuity': 'Stetigkeit', 'Limits in ℝ': 'Grenzwerte in ℝ', 'Limit Theorems': 'Grenzwertsätze',
  }
  // (whole words only, the longest first: Filters is not to be replaced in Filterspiel or in Building Filters)
  const DE_RE = new RegExp('(?<![\\w])(' + Object.keys(DE_TITLES).sort((x, y) => y.length - x.length).join('|') + ')(?![\\w])', 'g')
  const deTitles = t => t.replace(DE_RE, m => DE_TITLES[m])
  function translatePage() {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement?.closest('.pg-level, .pg-lang')) continue
      if (LANG === 'de') n.nodeValue = deTitles(n.nodeValue)
      // The worlds are numbered anyway (1. …): "1. World 1: One Coin" is shown as "1. One Coin".
      n.nodeValue = n.nodeValue.replace(/(World|Welt) \d+: /g, '')
    }
    if (LANG === 'de') {
      document.title = deTitles(document.title).replace('\u00AD', '')
      document.querySelectorAll('input[placeholder="Search..."]').forEach(i => { i.placeholder = 'Suchen …' })
    }
  }
  // The switch in the header: EN | DE. Changing the language reloads the page; progress is kept.
  // The die top left, the mark of the whole site: back to the start page with all games (the user,
  // 2026-12-16). In the place of Verso's logo; on a phone, where Verso hides that place, after the menu.
  function homeButton() {
    // (and the title of the game: back to its front page, the progress stays, the user)
    const title = document.querySelector('header .header-title')
    if (title) title.title = LANG === 'de' ? 'Zurück zum Anfang dieses Spiels. Dein Spielstand bleibt erhalten.' : 'Back to the start of this game. Your progress is kept.'
    const spot = document.querySelector('header .header-logo-wrapper')
    if (!spot || spot.querySelector('.pg-home')) return
    const a = document.createElement('a')
    a.className = 'pg-home'; a.href = '/'
    a.title = LANG === 'de' ? 'Alle Spiele. Dein Spielstand bleibt erhalten.' : 'All games. Your progress is kept.'
    a.setAttribute('aria-label', a.title)
    a.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="12" fill="#f6f7fa" stroke="#2b3a55" stroke-width="4"/>'
      + '<g fill="#2b3a55"><circle cx="19" cy="19" r="6"/><circle cx="45" cy="19" r="6"/><circle cx="32" cy="32" r="6"/><circle cx="19" cy="45" r="6"/><circle cx="45" cy="45" r="6"/></g></svg>'
    spot.append(a)
  }
  function languageSwitch() {
    const header = document.querySelector('header')
    if (!header || header.querySelector('.pg-langs')) return
    const box = el('div', 'pg-langs')
    for (const l of ['en', 'de']) {
      const b = el('button', 'pg-langbtn' + (LANG === l ? ' pg-current' : ''), l.toUpperCase())
      b.type = 'button'
      b.setAttribute('aria-pressed', l === LANG)
      b.addEventListener('click', () => {
        if (l === LANG) return
        try { for (const k of ['home:lang', 'pg:lang', 'fg:lang', 'ag:lang', 'nng:lang']) localStorage.setItem(k, l) } catch {}
        location.reload()
      })
      box.append(b)
    }
    header.append(box)
  }

  const el = (tag, cls, text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text !== undefined) e.textContent = text
    return e
  }
  // A choice in a bubble taken at press and release, not at click: a click is lost when, between press and
  // release, the page moves (a tip closes, the input loses focus) or is drawn anew. The press keeps the focus
  // in the input; a release more than a few pixels away (a scroll) takes nothing; Enter or Space still works.
  const onTap = (b, f) => {
    let last = 0
    const fire = ev => { last = Date.now(); f(ev) }
    b.addEventListener('mousedown', e => e.preventDefault())
    b.addEventListener('pointerdown', e => {
      if (e.button !== 0 || b.disabled) return
      e.preventDefault()
      const x = e.clientX, y = e.clientY
      const off = () => { document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', off, true) }
      const up = ev => { off(); if (Math.hypot(ev.clientX - x, ev.clientY - y) < 16) fire(ev) }
      document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', off, true)
    })
    // (a click that press and release did not take, as when the browser took the touch for a scroll or
    // the pointer moved a bit: taken all the same; one that they took just now is not taken twice)
    b.addEventListener('click', e => { if (e.detail === 0 || Date.now() - last > 700) fire(e); else e.stopPropagation() })
  }
  const svg = (tag, attrs = {}, text) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
    if (text !== undefined) e.textContent = text
    return e
  }

  // ---------------------------------------------------------------- Lean

  // A backend with Lean (server/bridge.py, with the journal's Journal.Notes.RandDoUnbundled as base): on a server,
  // `/lean` next to the site; on a local page `?backend=http://127.0.0.1:8091` in the address (kept;
  // `?backend=` switches it off). It checks the proofs line by line.
  // (only on a local page: on the public site a link with ?backend= would send a visitor's proofs to
  // another server, or switch Lean off, for good; the probability game's review 2026-12-19)
  let BACKEND = (() => {
    const local = !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
    // (the bridge beside the site: /pg/lean/ for the game at /pg/, else /lean/)
    // (the bridge beside the site, at /fg/lean/)
    const served = local ? null : location.origin + '/fg/lean'
    if (!local) return served
    try {
      const q = new URLSearchParams(location.search).get('backend')
      if (q !== null) localStorage.setItem('fg:backend', q)
      return localStorage.getItem('fg:backend') || null
    } catch { return null }
  })()

  // ---------------------------------------------------------------- exact fractions

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
  class Q {
    constructor(n, d = 1) {
      if (d < 0) { n = -n; d = -d }
      const g = gcd(n, d) || 1
      this.n = n / g; this.d = d / g
    }
    add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d) }
    eq(o) { return this.n === o.n && this.d === o.d }
    get zero() { return this.n === 0 }
    get value() { return this.n / this.d }
    toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}` }
  }
  const neg = q => new Q(-q.n, q.d)

  // A mass: a polynomial in p (and q, for a second Bernoulli trial Ber q) with exact fractions as
  // coefficients, the same for every p and q; two masses are equal for every p and q exactly when
  // their coefficients are. Its terms: 'i,j' for p^i q^j; from an array, the coefficients of 1, p, p², …
  class Poly {
    constructor(c) {
      this.t = new Map()
      if (c instanceof Map) { for (const [k, v] of c) if (!v.zero) this.t.set(k, v) }
      else c.forEach((v, i) => { if (!v.zero) this.t.set(`${i},0,0`, v) })
    }
    get hasQ() { return [...this.t.keys()].some(k => !k.endsWith(',0,0')) }
    // (the coefficients in p, for a mass without q)
    get c() {
      const n = Math.max(-1, ...[...this.t.keys()].map(k => Number(k.split(',')[0])))
      return Array.from({ length: n + 1 }, (_, i) => this.t.get(`${i},0,0`) ?? new Q(0))
    }
    coef(i) { return this.t.get(`${i},0,0`) ?? new Q(0) }
    plain() { return new Poly(this.t) }
    add(o) { const m = new Map(this.t); for (const [k, v] of o.t) m.set(k, (m.get(k) ?? new Q(0)).add(v)); return new Poly(m) }
    neg() { return new Poly(new Map([...this.t].map(([k, v]) => [k, neg(v)]))) }
    sub(o) { return this.add(o.neg()) }
    mul(o) {
      const m = new Map()
      for (const [a, x] of this.t) for (const [b, y] of o.t) {
        const [i, j, h] = a.split(',').map(Number), [k, l, g] = b.split(',').map(Number), key = `${i + k},${j + l},${h + g}`
        m.set(key, (m.get(key) ?? new Q(0)).add(new Q(x.n * y.n, x.d * y.d)))
      }
      return new Poly(m)
    }
    eq(o) { return this.sub(o).zero }
    get zero() { return this.t.size === 0 }
    value(p, q = QV, r = RV) { let s = 0; for (const [k, v] of this.t) { const [i, j, h] = k.split(',').map(Number); s += v.value * p ** i * q ** j * r ** h } return s }
    toString() { return this.text ?? showPoly(this) }
  }
  const SUP = n => (n === 1 ? '' : String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]))
  // a mass in lines, one summand a line (the sign in front of the summand), and their distance
  const massLines = s => {
    const out = []; let d = 0, cur = ''
    for (let i = 0; i < s.length; i++) {
      const ch = s[i]
      if (ch === '(') d++; else if (ch === ')') d--
      // (a summand begins at a sign outside brackets)
      if (d === 0 && ch === ' ' && (s[i + 1] === '+' || s[i + 1] === '−') && s[i + 2] === ' ' && cur.trim()) { out.push(cur.trim()); cur = '' }
      cur += ch
    }
    if (cur.trim()) out.push(cur.trim())
    return out
  }
  const MASS_LH = 14
  const showQ = q => String(q).replace('-', '−')
  // c·p^i·(1 − p)^j, when the mass is of this form (as in the binomial masses); else as a sum
  function showPolyPQ(m) {
    const mono = (k, q) => {
      const [i, j, h] = k.split(',').map(Number), a = new Q(Math.abs(q.n), q.d), vars = `${i ? 'p' + SUP(i) : ''}${j ? 'q' + SUP(j) : ''}${h ? 'r' + SUP(h) : ''}`
      return vars ? `${a.n === a.d ? '' : a.d === 1 ? String(a) : a + '·'}${vars}` : String(a)
    }
    const terms = t => [...t].sort(([a], [b]) => { const [i, j, h] = a.split(',').map(Number), [k, l, g] = b.split(',').map(Number); return (i + j + h) - (k + l + g) || k - i || l - j })
    const sum = t => terms(t).reduce((out, [k, q]) => out ? `${out} ${q.n < 0 ? '−' : '+'} ${mono(k, q)}` : (q.n < 0 ? '−' : '') + mono(k, q), '')
    const r = ONE.sub(m)
    if (m.t.size > 1 && r.t.size === 1) return `1 − ${sum(r.t)}`
    return sum(m.t)
  }
  function showPoly(m) {
    if (m.zero) return '0'
    if (m.hasQ) return showPolyPQ(m)
    if (m.c.length === 1) return showQ(m.c[0])
    let i = 0; while (m.c[i].zero) i++
    let r = new Poly(m.c.slice(i)), j = 0
    // divide by 1 − p while 1 is a root
    while (r.c.length > 1 && r.c.reduce((s, q) => s.add(q), new Q(0)).zero) {
      const d = r.c.length - 1, b = Array(d)
      b[d - 1] = r.c[d]
      for (let k = d - 1; k >= 1; k--) b[k - 1] = r.c[k].add(b[k])
      r = new Poly(b).neg(); j++
    }
    if (j > 0 && r.c.length === 1) {
      const c = r.c[0], cs = c.n === c.d ? '' : c.n === -c.d ? '−' : showQ(c)
      return `${cs}${i ? 'p' + SUP(i) : ''}${j === 1 && !i && !cs ? '1 − p' : `(1 − p)${SUP(j)}`}`
    }
    let out = ''
    m.c.forEach((q, k) => {
      if (q.zero) return
      const a = new Q(Math.abs(q.n), q.d), sign = q.n < 0 ? '−' : '+'
      const body = k === 0 ? String(a) : `${a.n === a.d ? '' : a.d === 1 ? String(a) : a + '·'}p${SUP(k)}`
      out += out ? ` ${sign} ${body}` : (sign === '−' ? '−' : '') + body
    })
    return out
  }
  // `p`, `1-p`, `p^2`, `2p(1-p)`, `(1-p)^2`, `1/2`, `3p^2-2p^3`; shown as written
  function parsePoly(str) {
    const r = parsePoly1(str)
    r.text = str.replace(/\s/g, '').replace(/\^(\d+)/g, (_, n) => SUP(Number(n))).replace(/\*/g, '·')
      .replace(/(?<=[\dpqr)²³⁴⁵⁶⁷⁸⁹])-/g, ' − ').replace(/\+/g, ' + ').replace(/-/g, '−')
    return r
  }
  function parsePoly1(str) {
    const t = str.replace(/\s/g, '').match(/\d+|[pqr+\-*/^()]/g) ?? []
    let i = 0
    const peek = () => t[i], take = () => t[i++]
    const expr = () => {
      let r = term()
      while (peek() === '+' || peek() === '-') r = take() === '+' ? r.add(term()) : r.sub(term())
      return r
    }
    const term = () => {
      let r = factor()
      for (;;) {
        if (peek() === '*') { take(); r = r.mul(factor()) }
        else if (peek() === '/') { take(); const d = factor(); r = r.mul(new Poly([new Q(d.c[0].d, d.c[0].n)])) }
        else if (peek() !== undefined && /^(\d+|p|q|r|\()$/.test(peek())) r = r.mul(factor())
        else return r
      }
    }
    const factor = () => {
      if (peek() === '-') { take(); return factor().neg() }
      let b
      const x = take()
      if (x === 'p') b = new Poly([new Q(0), new Q(1)])
      else if (x === 'q') b = new Poly(new Map([['0,1,0', new Q(1)]]))
      else if (x === 'r') b = new Poly(new Map([['0,0,1', new Q(1)]]))
      else if (x === '(') { b = expr(); take() }
      else b = new Poly([new Q(Number(x))])
      if (peek() === '^') { take(); const n = Number(take()); let r = ONE; for (let k = 0; k < n; k++) r = r.mul(b); b = r }
      return b
    }
    return expr()
  }
  const ONE = new Poly([new Q(1)]), ZERO = new Poly([])
  const complement = m => ONE.sub(m)
  // the example p of the picture
  let P = 0.3
  try { P = Number(localStorage.getItem('fg:p') ?? 0.3) || 0.3 } catch {}
  // (and the example q, for a board with a trial Ber q)
  let QV = 0.6
  // (a third coin Ber r, in Counting: drawn with a fixed r)
  const RV = 0.3
  try { QV = Number(localStorage.getItem('fg:q') ?? 0.6) || 0.6 } catch {}

  // ---------------------------------------------------------------- distributions

  // A distribution: a space and the masses of its points (keys: 'true'/'false', or numbers as text).
  function parseDist(spec) {
    const w = spec.trim().split(/\s+/)
    if (w[0] === 'bernoulli') { const m = parsePoly(w[1]); return { space: 'bool', mass: new Map([['true', m], ['false', complement(m)]]) } }
    if (w[0] === 'pure') return { space: /^-?\d+$/.test(w[1]) ? 'nat' : 'bool', mass: new Map([[w[1], ONE]]) }
    return { space: w[0], mass: new Map(w.slice(1).map(x => { const [k, q] = x.split(':'); return [k, parsePoly(q)] })) }
  }
  const sameDist = (a, b) => {
    if (a.space !== b.space) return false
    const keys = new Set([...a.mass.keys(), ...b.mass.keys()])
    return [...keys].every(k => (a.mass.get(k) ?? ZERO).eq(b.mass.get(k) ?? ZERO))
  }
  // the points shown on the axis: a coin always shows both sides, false left and true right (as 0
  // and 1 on the numbers, so that renaming moves nothing sideways); numbers in their order
  const axis = (space, keys) => space === 'bool' ? ['false', 'true']
    : [...new Set(keys)].sort((x, y) => Number(x) - Number(y))
  const pointName = (space, k) => k
  const spaceName = s => ({ bool: 'Bool', nat: 'ℕ', int: 'ℤ' })[s]



  // ---------------------------------------------------------------- the coin

  // A coin with its two faces, true (gold) and false (silver); after a move such as toNat, a token
  // with a number. `pose` puts it at (x, y), squashed across to sx while it turns over (a turn: sx from
  // 1 to -1, the face changing halfway), with the face v, and scaled.
  const COIN_R = 26
  function coin(v, r = COIN_R) {
    const g = svg('g', { class: 'pg-coin' }), body = svg('g')
    body.append(svg('circle', { class: 'pg-coin-face', r }), svg('circle', { class: 'pg-coin-rim', r: r * 0.8 }),
      svg('text', { class: 'pg-coin-text', 'text-anchor': 'middle', 'dominant-baseline': 'central' }))
    g.append(body); g.dataset.r = r; pose(g, 0, 0, 1, v)
    return g
  }
  function pose(g, x, y, sx = 1, v, scale = 1) {
    g.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
    g.firstChild.setAttribute('transform', `scale(${Math.max(0.03, Math.abs(sx))} 1)`)
    if (v === undefined) return
    // the faces bear T and F, as heads and tails; a token its number
    const t = String(v), face = { true: 'T', false: 'F' }[t] ?? t, text = g.firstChild.lastChild
    g.setAttribute('class', 'pg-coin ' + ({ true: 'pg-coin-true', false: 'pg-coin-false', '?': 'pg-coin-q' }[t] ?? 'pg-coin-num') + ['pg-run-coin', 'pg-start-coin', 'pg-who-0', 'pg-who-1'].filter(c => g.classList.contains(c)).map(c => ' ' + c).join(''))
    text.textContent = face
    text.setAttribute('font-size', Math.round(Number(g.dataset.r) * (face.length === 1 ? 0.95 : face.length === 2 ? 0.7 : 0.5)))
  }
  // an animation: its parts one after the other, each { T: ms, f: t => ⋯ } with t from 0 to 1
  function run(parts, done) {
    const T = matchMedia?.('(prefers-reduced-motion: reduce)').matches ? () => 1 : p => p.T
    let i = 0, t0 = performance.now()
    const frame = now => {
      const t = Math.min(1, (now - t0) / T(parts[i]))
      parts[i].f(t)
      if (t >= 1) { i++; t0 = now; if (i === parts.length) { done(); return } }
      requestAnimationFrame(frame)
    }
    if (parts.length) requestAnimationFrame(frame); else done()
  }

  // The target, small, beside the board: a chart of each distribution (one, or one per row, for b = …).
  function targetChart(charts, title = tr('Target'), cls = '') {
    const t0 = charts[0].dist, ks = axis(t0.space, charts.flatMap(c => [...c.dist.mass.keys()]))
    const gap = Math.max(46, ...charts.flatMap(c => ks.map(k => String(c.dist.mass.get(k) ?? ZERO).length * 7 + 8)))
    const w = Math.max(200, gap * ks.length + 16), x0 = w / 2 - (gap * (ks.length - 1)) / 2, bw = Math.min(40, gap - 10)
    const one = charts.length === 1, bh = one ? 95 : 60, base = j => (one ? 120 : 108 + 118 * j)
    const g = svg('svg', { viewBox: `0 0 ${w} ${base(charts.length - 1) + 30}`, class: 'pg-target-svg' + (cls ? ' ' + cls : ''), width: w })
    g.append(svg('text', { x: 6, y: 16, class: 'pg-target-title' }, title))
    g.append(svg('text', { x: w - 8, y: 16, 'text-anchor': 'end', class: 'pg-space' }, spaceName(t0.space)))
    charts.forEach((c, j) => {
      const b = base(j)
      if (c.label) g.append(svg('text', { x: 6, y: b - bh - 18, class: 'pg-target-point' }, c.label))
      g.append(svg('line', { x1: 6, x2: w - 6, y1: b, y2: b, class: 'pg-axis' }))
      ks.forEach((k, i) => {
        const m = c.dist.mass.get(k) ?? ZERO, x = x0 + i * gap, hh = m.value(P) * bh
        if (hh > 0) g.append(svg('rect', { class: 'pg-target-mass', x: x - bw / 2, y: b - hh, width: bw, height: hh, rx: 3 }))
        g.append(svg('text', { x, y: b - hh - 5, 'text-anchor': 'middle', class: 'pg-target-mass' }, m.toString()))
        g.append(svg('text', { x, y: b + 16, 'text-anchor': 'middle', class: 'pg-target-point' }, pointName(t0.space, k)))
      })
    })
    return g
  }

  // ---------------------------------------------------------------- circuits

  // a Lean argument, in brackets unless it is a word
  const arg = e => (/^\w+$/.test(e) ? e : `(${e})`)

  // A circuit, as the proofs of the IPM: the inputs above (a coin for each), gates that are dragged
  // onto the board from the side (or tapped there), wires from an output (below a block) to an input
  // (above one), and the output below. A wire is made by tapping an output and then an input (or
  // the other way round), or by dragging from one to the other; tapping a wire or a gate offers ✕,
  // and a gate dragged onto the bin is gone. Without coins the target is a truth table (a row for each
  // value of the inputs; tapping a row shows its coins on the board), with coins (`coin p` at each
  // input) it is the distribution of the output: the mass of a row is the product of the masses of
  // its inputs, and the mass at true is the sum over the rows where the output is true.
  const GATES = {
    not: { n: 1, f: ([a]) => !a, lean: ([a]) => `!${arg(a)}`, sym: '¬', label: 'not' },
    and: { n: 2, f: ([a, b]) => a && b, lean: ([a, b]) => `${arg(a)} && ${arg(b)}`, sym: '∧', label: 'and' },
    or: { n: 2, f: ([a, b]) => a || b, lean: ([a, b]) => `${arg(a)} || ${arg(b)}`, sym: '∨', label: 'or' },
    xor: { n: 2, f: ([a, b]) => a !== b, lean: ([a, b]) => `${arg(a)} ^^ ${arg(b)}`, sym: '⊕', label: 'xor' },
    // a gate built of two maps Bool → Bool: `c` chooses the map (the one for true or the one for
    // false), and `v` goes through it: `if c then f v else g v`; the maps are put into its two fields
    // (its inputs: c on top decides which field; v at the right side goes into both)
    bind: { n: 2, inPos: [[0, 0], [51, 42, 'right']], h: 104, slots: 2, sym: 'bind', label: 'bind',
      f: ([c, v], gate) => { const m = gate?.maps?.[c ? 0 : 1]; return m ? MAPS[m].f(v) : null },
      lean: ([c, v], gate) => `bif ${c} then ${gate?.maps?.[0] ? MAPS[gate.maps[0]].lean(v) : '?'} else ${gate?.maps?.[1] ? MAPS[gate.maps[1]].lean(v) : '?'}` },
    // an unknown map f: one field for one of the four maps, the same in every f on the board
    f: { n: 1, h: 84, slots: 1, shared: true, sym: 'f', label: 'f',
      f: ([v], gate) => { const m = gate?.maps?.[0]; return m ? MAPS[m].f(v) : null }, lean: ([v]) => `f ${arg(v)}` },
    // the constant maps (the moves heads and tails of a coin): whatever comes in, the same comes out
    alwaysT: { n: 1, f: () => true, lean: () => 'true', sym: 'T', label: 'always T' },
    alwaysF: { n: 1, f: () => false, lean: () => 'false', sym: 'F', label: 'always F' },
    // counting: a coin becomes a number, numbers are added (wires of numbers are blue)
    toNat: { n: 1, ins: ['bool'], out: 'nat', f: ([a]) => (a ? 1 : 0), lean: ([a]) => `${arg(a)}.toNat`, sym: '#', label: 'toNat' },
    plus: { n: 2, ins: ['nat', 'nat'], out: 'nat', f: ([a, b]) => a + b, lean: ([a, b]) => `${a} + ${b}`, sym: '+', label: 'plus' },
    // (and back from a number to a trial: is the count at least 2? the majority of three, counted)
    atLeast2: { n: 1, ins: ['nat'], f: ([a]) => a >= 2, lean: ([a]) => `decide (2 ≤ ${a})`, sym: '≥2', label: 'at least 2' },
  }
  // the four maps Bool → Bool, for the fields of bind
  const MAPS = {
    id: { f: v => v, lean: v => v, label: 'id' },
    not: { f: v => !v, lean: v => `!${arg(v)}`, label: 'not' },
    true: { f: () => true, lean: () => 'true', label: 'always T' },
    false: { f: () => false, lean: () => 'false', label: 'always F' },
  }
  const MAP_ORDER = ['id', 'not', 'true', 'false']
  // a map Bool → Bool as a small picture in a box at (x, y) of width w, height h: F and T above,
  // F and T below, a line from each value to its image (not: crossed)
  function mapGlyph(m, x, y, w, h) {
    const g = svg('g', { class: 'pg-mapglyph' }), xs = [x + w * 0.3, x + w * 0.7], y1 = y + h * 0.22, y2 = y + h * 0.78
    if (m) for (const v of [false, true]) g.append(svg('line', { x1: xs[+v], y1, x2: xs[+MAPS[m].f(v)], y2 }))
    for (const yy of [y1, y2]) for (const v of [false, true]) g.append(svg('circle', { class: v ? 'pg-mapdot-t' : 'pg-mapdot-f', cx: xs[+v], cy: yy, r: Math.max(2.5, h * 0.09) }))
    return g
  }
  // the kind of what a port carries: a coin (bool) or a number (nat); the output takes either
  const gateH = kind => GATES[kind]?.h ?? GH2
  const gateIn = (kind, i) => (GATES[kind].ins?.[i] === 'nat' ? 'nat' : 'bool')
  const gateOut = kind => GATES[kind].out ?? 'bool'
  Object.assign(DE, {
    'and': 'und', 'or': 'oder', 'xor': 'xor', 'plus': 'plus', 'at least 2': 'ab 2',
    'A number does not fit into an input for a trial.': 'Eine Zahl passt nicht in einen Eingang für einen Bernoulli-Versuch.', 'A trial does not fit into an input for a number (first toNat).': 'Ein Bernoulli-Versuch passt nicht in einen Eingang für eine Zahl (erst toNat).', 'Output': 'Ausgang', 'Gates': 'Bausteine',
    'An input of a gate is still open.': 'Ein Eingang eines Bausteins ist noch offen.',
    '{k} of {n} rows are right.': '{k} von {n} Zeilen stimmen.', 
    
    'That would go round in a circle.': 'Das ginge im Kreis.', 'always T': 'immer T', 'always F': 'immer F',
    'Fill bind: a map into the field true, one into false (drag it in, or tap the field).': 'Füll bind: eine Abbildung ins Feld true, eine ins Feld false (hineinziehen, oder das Feld antippen).',
    'Drop the map into a field of bind (true or false).': 'Leg die Abbildung in ein Feld von bind (true oder false).',
    'First take an f; its field takes the map.': 'Nimm erst ein f; sein Feld nimmt die Abbildung.', 'Choose f: drag a map into f, or tap its field.': 'Wähle f: zieh eine Abbildung in f, oder tippe sein Feld an.',
            'First take a bind; its fields take the maps.': 'Nimm erst ein bind; seine Felder nehmen die Abbildungen.', 'value': 'Wert',
    'The trial {y} can only depend on the trials drawn before it.': 'Der Versuch {y} kann nur von Versuchen abhängen, die vor ihm gezogen werden.',
    'Wire the trial {y}: which trial it is depends on a wire into it, from a trial above or a gate.': 'Verdrahte den Versuch {y}: welcher Versuch es ist, hängt von einem Draht in ihn hinein ab, von einem Versuch oben oder einem Baustein.',
    'hide': 'ausblenden',
    
    'Now tap where it goes: a gate, or Output.': 'Tippe jetzt an, wohin es geht: einen Baustein oder den Ausgang.',
    'Now tap where it comes from: a trial above, or a gate.': 'Tippe jetzt an, woher es kommt: einen Versuch oben oder einen Baustein.',
    
    'Wire {g}: tap a trial above (or a gate), then {g}. Wires run from a dot ● down to a circle ○.': 'Verdrahte {g}: tippe einen Versuch oben (oder einen Baustein) an, dann {g}. Drähte laufen von einem Punkt ● nach unten zu einem Kreis ○.',
    

    'Task: build a circuit whose output has the distribution of the target.': 'Aufgabe: Bau eine Schaltung, deren Ausgang die Verteilung des Ziels hat.',
    'Tap a row to see its trials on the board.': 'Tippe eine Zeile an, um ihre Versuche auf dem Spielfeld zu sehen.', 'Drag the trial into a field, T or F.': 'Zieh den Versuch in ein Feld, T oder F.', 'Fill {y}: drag a trial into the field T and one into F (or tap a field).': 'Füll {y}: zieh einen Versuch ins Feld T und einen ins Feld F (oder tippe ein Feld an).',
    'P(row)': 'P(Zeile)', 'Ber: true with probability': 'Ber: true mit Wahrscheinlichkeit', 'The mass of each output: the sum of P over its rows.': 'Die Masse jedes Ausgangs: die Summe von P über seine Zeilen.',
  })
  // the bin: one for the page, shown while a gate is dragged
  const trashCan = () => document.querySelector('body > .pg-bin') ?? document.body.appendChild(el('div', 'pg-bin', '🗑'))
  const CW = 480, CH = 620, GW = 112, GH2 = 60
  // (a coin that waits: a bind box, its two fields hold the coins for true and for false)
  const CTLW = 160, CTLH = 104
  // the distributions a field of a waiting coin can take, and their picture: a small histogram (false,
  // true, for the p of the picture) and the name
  // (in Discrete there are no coins yet: the first draw is from P, with mass p at true, as on the
  // board of map_bool; no Ber (σ p) among the blocks)
  const MU_PAGE = (() => { try { return /\/Discrete\/?$/.test(location.pathname) } catch { return false } })()
  const DISTS = MU_PAGE ? ['p', '1', '0'] : ['p', '1-p', '1', '0']
  const distName = c => c === 'p' ? (MU_PAGE ? 'P' : 'Ber p') : c === '1-p' ? (MU_PAGE ? 'P.map not' : 'Ber (σ p)') : c === 'q' ? 'Ber q' : c === '1-q' ? 'Ber (σ q)' : c === 'r' ? 'Ber r' : c === '1-r' ? 'Ber (σ r)' : c === '0' ? 'dirac false' : c === '1' ? 'dirac true' : `Ber (${c})`
  function distGlyph(c, x0, y0, w, h) {
    const g = svg('g', { class: 'pg-dglyph' })
    if (c === null || c === undefined) { g.append(svg('text', { class: 'pg-cfield pg-cfield-empty', x: x0 + w / 2, y: y0 + h / 2 + 4, 'text-anchor': 'middle' }, '?')); return g }
    const t = parsePoly(c).value(P), base = y0 + h - 13, hh = h - 18, bw = 9
    g.append(svg('line', { class: 'pg-dbase', x1: x0 + w / 2 - 16, y1: base, x2: x0 + w / 2 + 16, y2: base }))
    ;[[1 - t, -8, 'f'], [t, 8, 't']].forEach(([m, dx, k]) => g.append(svg('rect', { class: 'pg-dbar pg-dbar-' + k, x: x0 + w / 2 + dx - bw / 2, y: base - m * hh, width: bw, height: Math.max(0.5, m * hh) })))
    g.append(svg('text', { class: 'pg-cfield', x: x0 + w / 2, y: y0 + h - 3, 'text-anchor': 'middle' }, distName(c)))
    return g
  }
  // a gate as it lies on the board (box, sign, name, its inputs above, its output below), for the
  // buttons beside the board, the ＋ list and the gate being dragged
  const gateIcon = kind => {
    if (kind.startsWith('dist:')) {
      const c = kind.slice(5), s = svg('svg', { viewBox: '0 0 72 50', class: 'pg-gate-icon pg-map-icon pg-dist-icon' })
      s.append(svg('rect', { class: 'pg-cslot pg-cslot-full', x: 2, y: 2, width: 68, height: 46, rx: 6 }), distGlyph(c, 2, 2, 68, 46))
      return s
    }
    if (kind.startsWith('map:')) {
      const m = kind.slice(4), s = svg('svg', { viewBox: '0 0 64 58', class: 'pg-gate-icon pg-map-icon' })
      s.append(svg('rect', { class: 'pg-cslot pg-cslot-full', x: 7, y: 2, width: 50, height: 34, rx: 6 }), mapGlyph(m, 7, 2, 50, 34))
      s.append(svg('text', { class: 'pg-clabel', x: 32, y: 52, 'text-anchor': 'middle' }, tr(MAPS[m].label)))
      return s
    }
    const G = GATES[kind], H = gateH(kind), s = svg('svg', { viewBox: `${-GW / 2 - 3} ${-H / 2 - 11} ${GW + 6} ${H + 20}`, class: 'pg-gate-icon' + (G.slots ? ' pg-gate-icon-tall' : '') })
    const g = svg('g', { class: 'pg-cblock' })
    g.append(svg('rect', { x: -GW / 2, y: -H / 2, width: GW, height: H, rx: 12 }))
    if (G.slots) g.append(bindInside(null, 0, 0, kind))
    else { const pic = gatePicture(kind); pic.setAttribute('transform', 'translate(-14,-2)'); g.append(pic) }
    for (let i = 0; i < G.n; i++) g.append(svg('circle', { class: 'pg-cport' + (gateIn(kind, i) === 'nat' ? ' pg-cport-nat' : ''), cx: G.inPos?.[i][0] ?? -GW / 2 + GW * (i + 1) / (G.n + 1), cy: -H / 2 + (G.inPos?.[i][1] ?? 0), r: 9 }))
    g.append(svg('circle', { class: 'pg-cport' + (gateOut(kind) === 'nat' ? ' pg-cport-nat' : ''), 'data-kind': 'out', cx: 0, cy: H / 2, r: 7 }))
    s.append(g); return s
  }
  // the inside of bind (centre x, y): its two fields, `true` and `false`, each with its map (or empty)
  function bindInside(maps, x, y, kind = 'bind', on = null) {
    if (kind === 'f') {
      const g = svg('g'), H = GATES.f.h, x0 = x - 24, y0 = y - H / 2 + 14, m = maps?.[0] ?? null
      g.append(svg('rect', { class: 'pg-cslot' + (m ? ' pg-cslot-full' : ''), x: x0, y: y0, width: 48, height: 32, rx: 6, 'data-slot': 0 }))
      g.append(mapGlyph(m, x0, y0, 48, 32))
      g.append(svg('text', { class: 'pg-csym pg-csym-f', x, y: y + H / 2 - 12, 'text-anchor': 'middle' }, 'f'))
      return g
    }
    // read from top to bottom: c (on top) chooses, a blue fork with an arrow down into each field,
    // T and F; v comes in on the right side, at the F field, and again at the T field (the same value:
    // a line below the fields joins the two circles). The field chosen applies its map to v. In the row
    // shown (`on`: the value of c) the field not used and its lines fade.
    const g = svg('g'), H = GATES.bind.h, top = y - H / 2
    const off = i => on !== null && on !== undefined && (on ? 1 : 0) === i
    const cx = i => x + (i ? 23 : -33), vx = i => x + (i ? 51 : -5), yf = top + 26, yv = yf + 16, yl = top + 68
    g.append(svg('path', { class: 'pg-cbr pg-cbr-c', d: `M ${x} ${top} V ${top + 10}` }))
    ;[0, 1].forEach(i => {
      g.append(svg('path', { class: 'pg-cbr pg-cbr-c' + (off(i) ? ' pg-cbr-off' : ''), d: `M ${x} ${top + 10} H ${cx(i)} V ${yf} M ${cx(i) - 4} ${yf - 5} L ${cx(i)} ${yf} L ${cx(i) + 4} ${yf - 5}` }))
      g.append(svg('text', { class: 'pg-cbr-label' + (off(i) ? ' pg-cbr-off' : ''), x: cx(i) + (i ? 10 : -10), y: top + 22, 'text-anchor': 'middle' }, i ? 'F' : 'T'))
      const x0 = cx(i) - 19, m = maps?.[i] ?? null
      g.append(svg('rect', { class: 'pg-cslot' + (m ? ' pg-cslot-full' : '') + (off(i) ? ' pg-cbr-off' : ''), x: x0, y: yf, width: 38, height: 32, rx: 6, 'data-slot': i }))
      g.append(mapGlyph(m, x0, yf, 38, 32))
    })
    // (v: the line below the fields from the input at F to its copy at T)
    g.append(svg('path', { class: 'pg-cbr pg-cbr-v', d: `M ${vx(1)} ${yv + 9} V ${yl} H ${x + 8}` }))
    g.append(svg('path', { class: 'pg-cbr pg-cbr-v' + (off(0) ? ' pg-cbr-off' : ''), d: `M ${x + 8} ${yl} H ${vx(0)} V ${yv + 8}` }))
    g.append(svg('circle', { class: 'pg-cport-ghost' + (off(0) ? ' pg-cbr-off' : ''), cx: vx(0), cy: yv, r: 8 }))
    g.append(svg('text', { class: 'pg-clabel', x, y: y + H / 2 - 8, 'text-anchor': 'middle' }, 'bind'))
    return g
  }
  // the picture of a gate: its sign, its name below
  function gatePicture(kind) {
    const G = GATES[kind], g = svg('g', { class: 'pg-gpic' })
    g.append(svg('text', { class: 'pg-csym', x: 0, y: 4, 'text-anchor': 'middle' }, G.sym))
    g.append(svg('text', { class: 'pg-clabel', x: 0, y: 22, 'text-anchor': 'middle' }, tr(G.label)))
    return g
  }

  // A level in Lean only (`::::leanonly`): no board; the stage shows its proof at once.
  // The abbreviations of Lean's editors, for the input of a proof: the table of Lean's VS Code extension
  // (abbreviations.json of vscode-lean4, Apache 2.0): `\l` for ←, `\and` for ∧, `\1` for ₁, `\<` for ⟨, …
  const ABBREV = Object.assign({ up: '↑' }, {"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","{}":"{$CURSOR}","{}_":"{$CURSOR}_","{{}}":"⦃$CURSOR⦄","[]":"[$CURSOR]","[]_":"[$CURSOR]_","[[]]":"⟦$CURSOR⟧","<>":"⟨$CURSOR⟩","()":"($CURSOR)","()_":"($CURSOR)_","^()":"⁽$CURSOR⁾","_()":"₍$CURSOR₎","([])'":"⟮$CURSOR⟯","(())":"⸨$CURSOR⸩","f<>":"‹$CURSOR›","f<<>>":"«$CURSOR»","h<>":"❰$CURSOR❱","[--]":"⁅$CURSOR⁆","||||":"‖$CURSOR‖","nnnorm":"‖$CURSOR‖₊","norm":"‖$CURSOR‖","floor":"⌊$CURSOR⌋","ceil":"⌈$CURSOR⌉","nfloor":"⌊$CURSOR⌋₊","nceil":"⌈$CURSOR⌉₊","s[]":"⦋$CURSOR⦌","simplex":"⦋$CURSOR⦌","\\":"\\","a":"α","b":"β","c":"χ","d":"↓","e":"ε","g":"γ","i":"∩","m":"μ","n":"\\n","o":"∘","p":"Π","t":"▸","r":"→","u":"↑","v":"∨","x":"×","-":"⁻¹","~":"∼",".":"·","*":"⋆","!":"¬","?":"¿","l":"←","<":"⟨",">":"⟩","O":"Ø","&":"⅋","A":"𝔸","C":"ℂ","D":"Δ","F":"𝔽","G":"Γ","H":"ℍ","I":"⋂","I0":"⋂₀","K":"𝕂","L":"Λ","N":"ℕ","P":"Π","Q":"ℚ","R":"ℝ","S":"Σ","U":"⋃","U0":"⋃₀","Z":"ℤ","#":"♯",":":"∶","|":"∣","rw":"▸","coe":"↑","be":"β","ga":"γ","de":"δ","ep":"ε","ze":"ζ","et":"η","th":"θ","io":"ι","ka":"κ","la":"λ","mu":"μ","nu":"ν","xi":"ξ","pi":"π","rh":"ρ","vsi":"ς","si":"σ","ta":"τ","ph":"φ","ch":"χ","ps":"ψ","om":"ω","`A":"À","'A":"Á","^{A}":"Â","~A":"Ã","\"A":"Ä","-{A}":"Ā","cC":"Ç","`E":"È","'E":"É","^{E}":"Ê","\"E":"Ë","-{E}":"Ē","`I":"Ì","'I":"Í","^{I}":"Î","\"I":"Ï","-{I}":"Ī","~N":"Ñ","`O":"Ò","'O":"Ó","^{O}":"Ô","~O":"Õ","\"O":"Ö","/O":"Ø","-{O}":"Ō","`U":"Ù","'U":"Ú","^{U}":"Û","\"U":"Ü","-{U}":"Ū","'Y":"Ý","`a":"à","'a":"á","^{a}":"â","~a":"ã","\"a":"ä","-{a}":"ā","cc":"ç","`e":"è","'e":"é","^{e}":"ê","\"e":"ë","-{e}":"ē","`i":"ì","'i":"í","^{i}":"î","\"i":"ï","-{i}":"ī","~{n}":"ñ","`o":"ò","'o":"ó","^{o}":"ô","~o":"õ","\"o":"ö","/o":"ø","-{o}":"ō","`u":"ù","'u":"ú","^{u}":"û","\"u":"ü","-{u}":"ū","'y":"ý","\"y":"ÿ","/L":"Ł","note":"♩","not":"¬","notin":"∉","notlt":"≮","nomisma":"𐆎","nin":"∉","nni":"∌","ni":"∋","nattrans":"⟹","nat_trans":"⟹","natural":"♮","nat":"ℕ","naira":"₦","nabla":"∇","napprox":"≉","numero":"№","nLeftarrow":"⇍","nLeftrightarrow":"⇎","nRightarrow":"⇏","nVDash":"⊯","nVdash":"⊮","ncong":"≇","nearrow":"↗","neg":"¬","nequiv":"≢","neq":"≠","nexists":"∄","ne":"≠","ngeqq":"≱","ngeqslant":"≱","ngeq":"≱","ngtr":"≯","nleftarrow":"↚","nleftrightarrow":"↮","nleqq":"≰","nleqslant":"≰","nleq":"≰","nless":"≮","nmid":"∤","nparallel":"∦","npreceq":"⋠","nprec":"⊀","nrightarrow":"↛","nshortmid":"∤","nsimeq":"≄","nsim":"≁","nsubseteqq":"⊈","nsubseteq":"⊈","nsubset":"⊄","nsucceq":"⋡","nsucc":"⊁","nsupseteqq":"⊉","nsupseteq":"⊉","nsupset":"⊅","ntrianglelefteq":"⋬","ntriangleleft":"⋪","ntrianglerighteq":"⋭","ntriangleright":"⋫","nvDash":"⊭","nvdash":"⊬","nwarrow":"↖","eqn":"≠","equiv":"≃","eqcirc":"≖","eqcolon":"≕","eqslantgtr":"⋝","eqslantless":"⋜","entails":"⊢","en":"–","exn":"∄","exists":"∃","ex":"∃","emptyset":"∅","empty":"∅","em":"—","epsilon":"ε","eps":"ε","euro":"€","eta":"η","ell":"ℓ","iso":"≅","in":"∈","inn":"∉","inter":"∩","intercal":"⊺","intersection":"∩","integral":"∫","integral-":"⨍","int":"ℤ","inv":"⁻¹","increment":"∆","inf":"⊓","infi":"⨅","infty":"∞","iff":"↔","imp":"→","imath":"ı","iota":"ι","=n":"≠","==n":"≢","===":"≣","==>":"⟹","==":"≡","=:":"≕","=o":"≗","=>n":"⇏","=>":"⇒","~n":"≁","~~n":"≉","~~~":"≋","~~-":"≊","~~":"≈","~-n":"≄","~-":"≃","~=n":"≇","~=":"≅","homotopy":"∼","hom":"⟶","hori":"ϩ","hookleftarrow":"↩","hookrightarrow":"↪","hryvnia":"₴","heta":"ͱ","heartsuit":"♥","hbar":"ℏ",":t":"⦂",":~":"∻",":=":"≔","::-":"∺","::":"∷","-~":"≂","-|":"⊣","-1":"⁻¹","^-1":"⁻¹","-2":"⁻²","-3":"⁻³","-:":"∹","->n":"↛","->":"→","--x3e":"⟶","---":"─","--=":"═","--_":"━","--.":"╌","-o":"⊸",".=.":"≑",".=":"≐",".+":"∔",".-":"∸","...":"⋯","(=":"≘","(b":"⟅","and=":"≙","and":"∧","an":"∧","angle":"∠","rightangle":"∟","angstrom":"Å","all":"∀","allf":"∀ᶠ","all^f":"∀ᶠ","allm":"∀ᵐ","all^m":"∀ᵐ","alpha":"α","aleph":"ℵ","aleph0":"ℵ₀","asterisk":"⁎","ast":"∗","asymp":"≍","apl":"⌶","approxeq":"≊","approx":"≈","aa":"å","ae":"æ","austral":"₳","amalg":"∐","average":"⨍","-int":"⨍","or=":"≚","ordfeminine":"ª","ordmasculine":"º","or":"∨","oplus":"⊕","od":"ᵒᵈ","orderdual":"ᵒᵈ","addopposite":"ᵃᵒᵖ","aop":"ᵃᵒᵖ","mulopposite":"ᵐᵒᵖ","mop":"ᵐᵒᵖ","opposite":"ᵒᵖ","op":"ᵒᵖ","o+":"⊕","o--":"⊖","o-":"⊝","ox":"⊗","o/":"⊘","o.":"⊙","oo":"⊚","o*":"∘*","o=":"⊜","oe":"œ","octagonal":"🛑","ohm":"Ω","ounce":"℥","omega":"ω","omicron":"ο","ominus":"⊖","odot":"⊙","oint":"∮","oiint":"∯","oslash":"⊘","otimes":"⊗","tensorproduct":"⊗","pitensorproduct":"⨂","tensorpower":"⨂","pd":"∂","*=":"≛","t=":"≜","tint":"∯","transport":"▹","trans":"▹","triangledown":"▿","trianglelefteq":"⊴","triangleleft":"◃","triangleq":"≜","trianglerighteq":"⊵","triangleright":"▹","triangle":"▵","tr":"⬝","tb":"◂","twoheadleftarrow":"↞","twoheadrightarrow":"↠","tw":"◃","tie":"⁀","times":"×","theta":"θ","therefore":"∴","thickapprox":"≈","thicksim":"∼","telephone":"℡","typecolon":"⦂","tenge":"₸","textmusicalnote":"♪","textmu":"µ","textfractionsolidus":"⁄","textbaht":"฿","textdied":"✝","textdiscount":"⁒","textcolonmonetary":"₡","textcircledP":"℗","textwon":"₩","textnaira":"₦","textnumero":"№","textpeso":"₱","textpertenthousand":"‱","textlira":"₤","textlquill":"⁅","textrecipe":"℞","textreferencemark":"※","textrquill":"⁆","textinterrobang":"‽","textestimated":"℮","textopenbullet":"◦","tugrik":"₮","tau":"τ","top":"⊤","to":"→","to0":"→₀","r0":"→₀","to_0":"→₀","r_0":"→₀","finsupp":"→₀","to1":"→₁","r1":"→₁","to_1":"→₁","r_1":"→₁","l1":"→₁","to1s":"→₁ₛ","r1s":"→₁ₛ","to_1s":"→₁ₛ","r_1s":"→₁ₛ","l1simplefunc":"→₁ₛ","toa":"→ₐ","ra":"→ₐ","to_a":"→ₐ","r_a":"→ₐ","alghom":"→ₐ","tob":"→ᵇ","rb":"→ᵇ","to^b":"→ᵇ","r^b":"→ᵇ","boundedcontinuousfunction":"→ᵇ","tol":"→ₗ","rl":"→ₗ","to_l":"→ₗ","r_l":"→ₗ","linearmap":"→ₗ","tosl":"→ₛₗ","rsl":"→ₛₗ","to_sl":"→ₛₗ","r_sl":"→ₛₗ","semilinearmap":"→ₛₗ","tom":"→ₘ","rm":"→ₘ","to_m":"→ₘ","r_m":"→ₘ","aeeqfun":"→ₘ","rp":"→ₚ","to_p":"→ₚ","r_p":"→ₚ","dfinsupp":"→ₚ","tos":"→ₛ","rs":"→ₛ","to_s":"→ₛ","r_s":"→ₛ","simplefunc":"→ₛ","heyting":"⇨","himp":"⇨","hnot":"￢","covers":"⋖","covby":"⋖","wcovby":"⩿","wcovers":"⩿","def=":"≝","defs":"≙","degree":"°","dei":"ϯ","delta":"δ","doteqdot":"≑","doteq":"≐","dotplus":"∔","dotsquare":"⊡","dot":"·","dong":"₫","downarrow":"↓","downdownarrows":"⇊","downleftharpoon":"⇃","downrightharpoon":"⇂","dr-":"↘","dr=":"⇘","drachma":"₯","dr":"↘","dl-":"↙","dl=":"⇙","dl":"↙","d-2":"⇊","d-u-":"⇵","d-|":"↧","d-":"↓","d==":"⟱","d=":"⇓","dd-":"↡","ddagger":"‡","ddag":"‡","ddots":"⋱","dz":"↯","dib":"◆","diw":"◇","di.":"◈","die":"⚀","division":"÷","divideontimes":"⋇","div":"÷","diameter":"⌀","diamondsuit":"♢","diamond":"⋄","digamma":"ϝ","di":"◆","dagger":"†","dag":"†","daleth":"ℸ","dashv":"⊣","dh":"ð","dvd":"∣","m=":"≞","meet":"⊓","member":"∈","mem":"∈","measuredangle":"∡","ma":"↦","mapsto":"↦","male":"♂","maltese":"✠","manat":"₼","mathscr{I}":"ℐ","minus":"−","mill":"₥","micro":"µ","mid":"∣","multiplication":"×","multimap":"⊸","mho":"℧","models":"⊧","mp":"∓","?=":"≟","??":"⁇","?!":"‽","prohibited":"🛇","prod":"∏","propto":"∝","precapprox":"≾","preceq":"≼","precnapprox":"⋨","precnsim":"⋨","precsim":"≾","prec":"≺","preim":"⁻¹'","preimage":"⁻¹'","prime":"′","pr":"↣","powerset":"𝒫","pounds":"£","pound":"£","pab":"▰","paw":"▱","partnership":"㉐","partial":"∂","paragraph":"¶","parallel":"∥","pa":"▰","pm":"±","perp":"⟂","^perp":"ᗮ","permil":"‰","per":"⅌","peso":"₱","peseta":"₧","pilcrow":"¶","pitchfork":"⋔","psi":"ψ","phi":"φ","leqn":"≰","leqq":"≦","leqslant":"≤","leq":"≤","len":"≰","leadsto":"↝","leftarrowtail":"↢","leftarrow":"←","leftharpoondown":"↽","leftharpoonup":"↼","leftleftarrows":"⇇","leftrightarrows":"⇆","leftrightarrow":"↔","leftrightharpoons":"⇋","leftrightsquigarrow":"↭","leftthreetimes":"⋋","lessapprox":"≲","lessdot":"⋖","lesseqgtr":"⋚","lesseqqgtr":"⋚","lessgtr":"≶","lesssim":"≲","le":"≤","lub":"⊔","lr--":"⟷","lr-n":"↮","lr-":"↔","lr=n":"⇎","lr=":"⇔","lr~":"↭","lrcorner":"⌟","lr":"↔","l-2":"⇇","l-r-":"⇆","l--":"⟵","l-n":"↚","l-|":"↤","l->":"↢","l-":"←","l==":"⇚","l=n":"⇍","l=":"⇐","l~":"↜","ll-":"↞","llcorner":"⌞","llbracket":"〚","ll":"≪","lbag":"⟅","lambda":"λ","lamda":"λ","lam":"λ","lari":"₾","langle":"⟨","lira":"₤","lceil":"⌈","ldots":"…","ldq":"“","ldata":"《","lfloor":"⌊","lf":"⧏","<|":"⧏","lhd":"◁","lnapprox":"⋦","lneqq":"≨","lneq":"≨","lnsim":"⋦","lnot":"¬","longleftarrow":"⟵","longleftrightarrow":"⟷","longrightarrow":"⟶","looparrowleft":"↫","looparrowright":"↬","lozenge":"✧","lq":"‘","ltimes":"⋉","lvertneqq":"≨","geqn":"≱","geqq":"≧","geqslant":"≥","geq":"≥","gen":"≱","gets":"←","ge":"≥","glb":"⊓","glqq":"„","glq":"‚","guarani":"₲","gangia":"ϫ","gamma":"γ","ggg":"⋙","gg":"≫","gimel":"ℷ","gnapprox":"⋧","gneqq":"≩","gneq":"≩","gnsim":"⋧","gtrapprox":"≳","gtrdot":"⋗","gtreqless":"⋛","gtreqqless":"⋛","gtrless":"≷","gtrsim":"≳","gvertneqq":"≩","grqq":"“","grq":"‘","<=n":"≰","<=>n":"⇎","<=>":"⇔","<=":"≤","<~nn":"≴","<~n":"⋦","<~":"≲","<:":"⋖",":>":"⋗","<->n":"↮","<->":"↔","<--x3e":"⟷","<--":"⟵","<-n":"↚","<-":"←","<<":"⟪",">=n":"≱",">=":"≥",">n":"≯",">~nn":"≵",">~n":"⋧",">~":"≳",">>":"⟫","root":"√","scissor":"✂","ssubn":"⊄","ssub":"⊂","ssupn":"⊅","ssup":"⊃","ssqub":"⊏","ssqup":"⊐","ss":"⊆","subn":"⊈","subseteqq":"⊆","subseteq":"⊆","subsetneqq":"⊊","subsetneq":"⊊","subset":"⊆","ssubset":"⊂","sub":"⊆","supn":"⊉","supseteqq":"⊇","supseteq":"⊇","supsetneqq":"⊋","supsetneq":"⊋","supset":"⊇","ssupset":"⊃","sUnion":"⋃₀","sInter":"⋂₀","sup":"⊔","supr":"⨆","surd3":"∛","surd4":"∜","surd":"√","succapprox":"≿","succcurlyeq":"≽","succeq":"≽","succnapprox":"⋩","succnsim":"⋩","succsim":"≿","succ":"≻","sum":"∑","specializes":"⤳","~>":"⤳","squbn":"⋢","squb":"⊑","squpn":"⋣","squp":"⊒","square":"□","squigarrowright":"⇝","sqb":"■","sqw":"□","sq.":"▣","sqo":"▢","sqcap":"⊓","sqcup":"⊔","sqrt":"√","sqsubseteq":"⊑","sqsubset":"⊏","sqsupseteq":"⊒","sqsupset":"⊐","sq":"◾","sy":"⁻¹","symmdiff":"∆","st4":"✦","st6":"✶","st8":"✴","st12":"✹","stigma":"ϛ","star":"⋆","straightphi":"φ","st":"⋆","spesmilo":"₷","span":"∙","spadesuit":"♠","sphericalangle":"∢","section":"§","searrow":"↘","setminus":"\\","san":"ϻ","sampi":"ϡ","shortmid":"∣","sho":"ϸ","shima":"ϭ","shei":"ϣ","sharp":"♯","sigma":"σ","simeq":"≃","sim":"∼","sbs":"﹨","smallamalg":"∐","smallsetminus":"∖","smallsmile":"⌣","smile":"⌣","smul":"•","swarrow":"↙","Tr":"◀","Tb":"◀","Tw":"◁","Tau":"Τ","Theta":"Θ","TH":"Þ","union":"∪","undertie":"‿","uncertainty":"⯑","un":"∪","u+":"⊎","u.":"⊍","ud-|":"↨","ud-":"↕","ud=":"⇕","ud":"↕","ul-":"↖","ul=":"⇖","ulcorner":"⌜","ul":"↖","ur-":"↗","ur=":"⇗","urcorner":"⌝","ur":"↗","u-2":"⇈","u-d-":"⇅","u-|":"↥","u-":"↑","u==":"⟰","u=":"⇑","uu-":"↟","upsilon":"υ","uparrow":"↑","updownarrow":"↕","upleftharpoon":"↿","uplus":"⊎","uprightharpoon":"↾","upuparrows":"⇈","And":"⋀","AA":"Å","AE":"Æ","Alpha":"Α","Or":"⋁","O+":"⨁","directsum":"⨁","Ox":"⨂","O.":"⨀","O*":"⍟","OE":"Œ","Omega":"Ω","Omicron":"Ο","Int":"ℤ","Inter":"⋂","bInter":"⋂","Iota":"Ι","Im":"ℑ","Un":"⋃","Union":"⋃","bUnion":"⋃","U+":"⨄","U.":"⨃","Upsilon":"Υ","Uparrow":"⇑","Updownarrow":"⇕","Gl-":"ƛ","Gl":"λ","Gangia":"Ϫ","Gamma":"Γ","Glb":"⨅","Ga":"α","GA":"Α","Gb":"β","GB":"Β","Gg":"γ","GG":"Γ","Gd":"δ","GD":"Δ","Ge":"ε","GE":"Ε","Gz":"ζ","GZ":"Ζ","Gth":"θ","Gt":"τ","GTH":"Θ","GT":"Τ","Gi":"ι","GI":"Ι","Gk":"κ","GK":"Κ","GL":"Λ","Gm":"μ","GM":"Μ","Gn":"ν","GN":"Ν","Gx":"ξ","GX":"Ξ","Gr":"ρ","GR":"Ρ","Gs":"σ","GS":"Σ","Gu":"υ","GU":"Υ","Gf":"φ","GF":"Φ","Gc":"χ","GC":"Χ","Gp":"ψ","GP":"Ψ","Go":"ω","GO":"Ω","Inf":"⨅","Join":"⨆","Lub":"⨆","Lambda":"Λ","Lamda":"Λ","Leftarrow":"⇐","Leftrightarrow":"⇔","Letter":"✉","Lleftarrow":"⇚","Ll":"⋘","Longleftarrow":"⇐","Longleftrightarrow":"⇔","Longrightarrow":"⇒","Meet":"⨅","Sup":"⨆","Sqcap":"⨅","Sqcup":"⨆","Lsh":"↰","|-n":"⊬","|-":"⊢","|=n":"⊭","|=":"⊨","|->":"↦","|=>":"⇰","||-n":"⊮","||-":"⊩","||=n":"⊯","||=":"⊫","|||-":"⊪","||":"‖","fuzzy":"‖","|n":"∤","Com":"ℂ","Chi":"Χ","Cap":"⋒","Cup":"⋓","cul":"⌜","cuL":"⌈","currency":"¤","curlyeqprec":"⋞","curlyeqsucc":"⋟","curlypreceq":"≼","curlyvee":"⋎","curlywedge":"⋏","curvearrowleft":"↶","curvearrowright":"↷","cur":"⌝","cuR":"⌉","cup":"∪","cu":"⌜","cll":"⌞","clL":"⌊","clr":"⌟","clR":"⌋","clubsuit":"♣","cl":"⌞","construction":"🚧","cong":"≅","con":"⬝","compl":"ᶜ","complement":"ᶜ","complementprefix":"∁","Complement":"∁","comp":"∘","com":"ℂ","coloneq":"≔","colon":"₡","copyright":"©","cdots":"⋯","cdot":"·","cib":"●","ciw":"○","ci..":"◌","ci.":"◎","ciO":"◯","circeq":"≗","circlearrowleft":"↺","circlearrowright":"↻","circledR":"®","circledS":"Ⓢ","circledast":"⊛","circledcirc":"⊚","circleddash":"⊝","circ":"∘","ci":"●","centerdot":"·","cent":"¢","cedi":"₵","celsius":"℃","ce":"ȩ","checkmark":"✓","chi":"χ","cruzeiro":"₢","caution":"☡","cap":"∩","qed":"∎","quot":"⧸","bigsolidus":"⧸","/":"⧸","+ ":"⊹","b+":"⊞","b-":"⊟","bx":"⊠","b.":"⊡","bn":"ℕ","bz":"ℤ","bq":"ℚ","brokenbar":"¦","br":"ℝ","bc":"ℂ","bp":"ℙ","bb":"𝔹","bsum":"⅀","b0":"𝟘","b1":"𝟙","b2":"𝟚","b3":"𝟛","b4":"𝟜","b5":"𝟝","b6":"𝟞","b7":"𝟟","b8":"𝟠","b9":"𝟡","sb0":"𝟬","sb1":"𝟭","sb2":"𝟮","sb3":"𝟯","sb4":"𝟰","sb5":"𝟱","sb6":"𝟲","sb7":"𝟳","sb8":"𝟴","sb9":"𝟵","bub":"•","buw":"◦","but":"‣","bumpeq":"≏","bu":"•","biohazard":"☣","bihimp":"⇔","bigcap":"⋂","bigcirc":"◯","bigcoprod":"∐","bigcup":"⋃","bigglb":"⨅","biginf":"⨅","bigjoin":"⨆","biglub":"⨆","bigmeet":"⨅","bigsqcap":"⨅","bigsqcup":"⨆","bigstar":"★","bigsup":"⨆","bigtriangledown":"▽","bigtriangleup":"△","bigvee":"⋁","bigwedge":"⋀","beta":"β","beth":"ℶ","between":"≬","because":"∵","backcong":"≌","backepsilon":"∍","backprime":"‵","backsimeq":"⋍","backsim":"∽","barwedge":"⊼","blacklozenge":"✦","blacksquare":"▪","blacksmiley":"☻","blacktriangledown":"▾","blacktriangleleft":"◂","blacktriangleright":"▸","blacktriangle":"▴","bot":"⊥","^bot":"ᗮ","bowtie":"⋈","boxminus":"⊟","boxmid":"◫","hcomp":"◫","boxplus":"⊞","boxtimes":"⊠","join":"⊔","r-2":"⇉","r-3":"⇶","r-l-":"⇄","r--":"⟶","r-n":"↛","r-|":"↦","r->":"↣","r-o":"⊸","r-":"→","r==":"⇛","r=n":"⇏","r=":"⇒","r~":"↝","rr-":"↠","reb":"▬","rew":"▭","real":"ℝ","registered":"®","re":"▬","rbag":"⟆","rat":"ℚ","radioactive":"☢","rrbracket":"〛","rangle":"⟩","rq":"’","rightarrowtail":"↣","rightarrow":"→","rightharpoondown":"⇁","rightharpoonup":"⇀","rightleftarrows":"⇄","rightleftharpoons":"⇌","rightrightarrows":"⇉","rightthreetimes":"⋌","risingdotseq":"≓","ruble":"₽","rupee":"₨","rho":"ρ","rhd":"▷","rceil":"⌉","rfloor":"⌋","rtimes":"⋊","rdq":"”","rdata":"》","functor":"⥤","fun":"λ","f<<":"«","f>>":"»","f<":"‹","f>":"›","h<":"❰","h>":"❱","finprod":"∏ᶠ","finsum":"∑ᶠ","frac12":"½","frac13":"⅓","frac14":"¼","frac15":"⅕","frac16":"⅙","frac18":"⅛","frac1":"⅟","frac23":"⅔","frac25":"⅖","frac34":"¾","frac35":"⅗","frac38":"⅜","frac45":"⅘","frac56":"⅚","frac58":"⅝","frac78":"⅞","frac":"¼","frown":"⌢","frqq":"»","frq":"›","female":"♀","fei":"ϥ","facsimile":"℻","fallingdotseq":"≒","flat":"♭","flqq":"«","flq":"‹","forall":"∀",")b":"⟆","[[":"⟦","]]":"⟧","{{":"⦃","}}":"⦄","((":"⸨","))":"⸩","([":"⟮","])":"⟯","Xi":"Ξ","Nat":"ℕ","Nu":"Ν","Zeta":"Ζ","Rat":"ℚ","Real":"ℝ","Re":"ℜ","Rho":"Ρ","Rightarrow":"⇒","Rrightarrow":"⇛","Rsh":"↱","Fei":"Ϥ","Frowny":"☹","Hori":"Ϩ","Heta":"Ͱ","Khei":"Ϧ","Koppa":"Ϟ","Kappa":"Κ","^a":"ᵃ","^b":"ᵇ","^c":"ᶜ","^d":"ᵈ","^e":"ᵉ","^f":"ᶠ","^g":"ᵍ","^h":"ʰ","^i":"ⁱ","^j":"ʲ","^k":"ᵏ","^l":"ˡ","^m":"ᵐ","^n":"ⁿ","^o":"ᵒ","^p":"ᵖ","^r":"ʳ","^s":"ˢ","^t":"ᵗ","^u":"ᵘ","^v":"ᵛ","^w":"ʷ","^x":"ˣ","^y":"ʸ","^z":"ᶻ","^A":"ᴬ","^B":"ᴮ","^C":"ꟲ","^D":"ᴰ","^E":"ᴱ","^F":"ꟳ","^G":"ᴳ","^H":"ᴴ","^I":"ᴵ","^J":"ᴶ","^K":"ᴷ","^L":"ᴸ","^M":"ᴹ","^N":"ᴺ","^O":"ᴼ","^P":"ᴾ","^Q":"ꟴ","^R":"ᴿ","^S":"꟱","^T":"ᵀ","^U":"ᵁ","^V":"ⱽ","^W":"ᵂ","^0":"⁰","^1":"¹","^2":"²","^3":"³","^4":"⁴","^5":"⁵","^6":"⁶","^7":"⁷","^8":"⁸","^9":"⁹","^)":"⁾","^(":"⁽","^=":"⁼","^+":"⁺","^o_":"º","^-":"⁻","^a_":"ª","^uhook":"ꭟ","^ubar":"ᶶ","^upsilon":"ᶷ","^ltilde":"ꭞ","^ls":"ꭝ","^lhook":"ᶪ","^lretroflexhook":"ᶩ","^oe":"ꟹ","^heng":"ꭜ","^hhook":"ʱ","^hwithhook":"ʱ","^Hstroke":"ꟸ","^theta":"ᶿ","^turnedv":"ᶺ","^turnedmleg":"ᶭ","^turnedm":"ᵚ","^turnedh":"ᶣ","^turnedalpha":"ᶛ","^turnedae":"ᵆ","^turneda":"ᵄ","^turnedi":"ᵎ","^turnede":"ᵌ","^turnedrhook":"ʵ","^turnedrwithhook":"ʵ","^turnedr":"ʴ","^twithpalatalhook":"ᶵ","^otop":"ᵔ","^ezh":"ᶾ","^esh":"ᶴ","^eth":"ᶞ","^eng":"ᵑ","^zcurl":"ᶽ","^zretroflexhook":"ᶼ","^vhook":"ᶹ","^Ismall":"ᶦ","^Lsmall":"ᶫ","^Nsmall":"ᶰ","^Usmall":"ᶸ","^Istroke":"ᶧ","^Rinverted":"ʶ","^ccurl":"ᶝ","^chi":"ᵡ","^shook":"ᶳ","^gscript":"ᶢ","^schwa":"ᵊ","^usideways":"ᵙ","^phi":"ᶲ","^obarred":"ᶱ","^beta":"ᵝ","^obottom":"ᵕ","^nretroflexhook":"ᶯ","^nlefthook":"ᶮ","^mhook":"ᶬ","^jtail":"ᶨ","^iota":"ᶥ","^istroke":"ᶤ","^ereversedopen":"ᶟ","^stop":"ˤ","^varphi":"ᵠ","^vargamma":"ᵞ","^gamma":"ˠ","^ain":"ᵜ","^alpha":"ᵅ","^oopen":"ᵓ","^eopen":"ᵋ","^Ou":"ᴽ","^Nreversed":"ᴻ","^Ereversed":"ᴲ","^Bbarred":"ᴯ","^Ae":"ᴭ","^SM":"℠","^TEL":"℡","^TM":"™","_a":"ₐ","_c":"𞁞","_e":"ₑ","_h":"ₕ","_i":"ᵢ","_j":"ⱼ","_k":"ₖ","_l":"ₗ","_m":"ₘ","_n":"ₙ","_o":"ₒ","_p":"ₚ","_r":"ᵣ","_s":"ₛ","_t":"ₜ","_u":"ᵤ","_v":"ᵥ","_w":"₝","_x":"ₓ","_y":"₞","_z":"₟","_0":"₀","_1":"₁","_2":"₂","_3":"₃","_4":"₄","_5":"₅","_6":"₆","_7":"₇","_8":"₈","_9":"₉","_)":"₎","_(":"₍","_=":"₌","_+":"₊","_-":"₋","!!":"‼","!?":"⁉","San":"Ϻ","Sampi":"Ϡ","Sho":"Ϸ","Shima":"Ϭ","Shei":"Ϣ","Stigma":"Ϛ","Sigma":"Σ","Subset":"⋐","Supset":"⋑","Smiley":"☺","Psi":"Ψ","Phi":"Φ","Pi":"Π","Pi0":"Π₀","P0":"Π₀","Pi_0":"Π₀","P_0":"Π₀","bfA":"𝐀","bfB":"𝐁","bfC":"𝐂","bfD":"𝐃","bfE":"𝐄","bfF":"𝐅","bfG":"𝐆","bfH":"𝐇","bfI":"𝐈","bfJ":"𝐉","bfK":"𝐊","bfL":"𝐋","bfM":"𝐌","bfN":"𝐍","bfO":"𝐎","bfP":"𝐏","bfQ":"𝐐","bfR":"𝐑","bfS":"𝐒","bfT":"𝐓","bfU":"𝐔","bfV":"𝐕","bfW":"𝐖","bfX":"𝐗","bfY":"𝐘","bfZ":"𝐙","bfa":"𝐚","bfb":"𝐛","bfc":"𝐜","bfd":"𝐝","bfe":"𝐞","bff":"𝐟","bfg":"𝐠","bfh":"𝐡","bfi":"𝐢","bfj":"𝐣","bfk":"𝐤","bfl":"𝐥","bfm":"𝐦","bfn":"𝐧","bfo":"𝐨","bfp":"𝐩","bfq":"𝐪","bfr":"𝐫","bfs":"𝐬","bft":"𝐭","bfu":"𝐮","bfv":"𝐯","bfw":"𝐰","bfx":"𝐱","bfy":"𝐲","bfz":"𝐳","MiA":"𝐴","MiB":"𝐵","MiC":"𝐶","MiD":"𝐷","MiE":"𝐸","MiF":"𝐹","MiG":"𝐺","MiH":"𝐻","MiI":"𝐼","MiJ":"𝐽","MiK":"𝐾","MiL":"𝐿","MiM":"𝑀","MiN":"𝑁","MiO":"𝑂","MiP":"𝑃","MiQ":"𝑄","MiR":"𝑅","MiS":"𝑆","MiT":"𝑇","MiU":"𝑈","MiV":"𝑉","MiW":"𝑊","MiX":"𝑋","MiY":"𝑌","MiZ":"𝑍","Mia":"𝑎","Mib":"𝑏","Mic":"𝑐","Mid":"𝑑","Mie":"𝑒","Mif":"𝑓","Mig":"𝑔","Mii":"𝑖","Mij":"𝑗","Mik":"𝑘","Mil":"𝑙","Mim":"𝑚","Min":"𝑛","Mio":"𝑜","Mip":"𝑝","Miq":"𝑞","Mir":"𝑟","Mis":"𝑠","Mit":"𝑡","Miu":"𝑢","Miv":"𝑣","Miw":"𝑤","Mix":"𝑥","Miy":"𝑦","Miz":"𝑧","MIA":"𝑨","MIB":"𝑩","MIC":"𝑪","MID":"𝑫","MIE":"𝑬","MIF":"𝑭","MIG":"𝑮","MIH":"𝑯","MII":"𝑰","MIJ":"𝑱","MIK":"𝑲","MIL":"𝑳","MIM":"𝑴","MIN":"𝑵","MIO":"𝑶","MIP":"𝑷","MIQ":"𝑸","MIR":"𝑹","MIS":"𝑺","MIT":"𝑻","MIU":"𝑼","MIV":"𝑽","MIW":"𝑾","MIX":"𝑿","MIY":"𝒀","MIZ":"𝒁","MIa":"𝒂","MIb":"𝒃","MIc":"𝒄","MId":"𝒅","MIe":"𝒆","MIf":"𝒇","MIg":"𝒈","MIh":"𝒉","MIi":"𝒊","MIj":"𝒋","MIk":"𝒌","MIl":"𝒍","MIm":"𝒎","MIn":"𝒏","MIo":"𝒐","MIp":"𝒑","MIq":"𝒒","MIr":"𝒓","MIs":"𝒔","MIt":"𝒕","MIu":"𝒖","MIv":"𝒗","MIw":"𝒘","MIx":"𝒙","MIy":"𝒚","MIz":"𝒛","McA":"𝒜","McB":"ℬ","McC":"𝒞","McD":"𝒟","McE":"ℰ","McF":"ℱ","McG":"𝒢","McH":"ℋ","McI":"ℐ","McJ":"𝒥","McK":"𝒦","McL":"ℒ","McM":"ℳ","McN":"𝒩","McO":"𝒪","McP":"𝒫","McQ":"𝒬","McR":"ℛ","McS":"𝒮","McT":"𝒯","McU":"𝒰","McV":"𝒱","McW":"𝒲","McX":"𝒳","McY":"𝒴","McZ":"𝒵","Mca":"𝒶","Mcb":"𝒷","Mcc":"𝒸","Mcd":"𝒹","Mce":"ℯ","Mcf":"𝒻","Mcg":"ℊ","Mch":"𝒽","Mci":"𝒾","Mcj":"𝒿","Mck":"𝓀","Mcl":"𝓁","Mcm":"𝓂","Mcn":"𝓃","Mco":"ℴ","Mcp":"𝓅","Mcq":"𝓆","Mcr":"𝓇","Mcs":"𝓈","Mct":"𝓉","Mcu":"𝓊","Mcv":"𝓋","Mcw":"𝓌","Mcx":"𝓍","Mcy":"𝓎","Mcz":"𝓏","MCA":"𝓐","MCB":"𝓑","MCC":"𝓒","MCD":"𝓓","MCE":"𝓔","MCF":"𝓕","MCG":"𝓖","MCH":"𝓗","MCI":"𝓘","MCJ":"𝓙","MCK":"𝓚","MCL":"𝓛","MCM":"𝓜","MCN":"𝓝","MCO":"𝓞","MCP":"𝓟","MCQ":"𝓠","MCR":"𝓡","MCS":"𝓢","MCT":"𝓣","MCU":"𝓤","MCV":"𝓥","MCW":"𝓦","MCX":"𝓧","MCY":"𝓨","MCZ":"𝓩","MCa":"𝓪","MCb":"𝓫","MCc":"𝓬","MCd":"𝓭","MCe":"𝓮","MCf":"𝓯","MCg":"𝓰","MCh":"𝓱","MCi":"𝓲","MCj":"𝓳","MCk":"𝓴","MCl":"𝓵","MCm":"𝓶","MCn":"𝓷","MCo":"𝓸","MCp":"𝓹","MCq":"𝓺","MCr":"𝓻","MCs":"𝓼","MCt":"𝓽","MCu":"𝓾","MCv":"𝓿","MCw":"𝔀","MCx":"𝔁","MCy":"𝔂","MCz":"𝔃","MfA":"𝔄","MfB":"𝔅","MfC":"ℭ","MfD":"𝔇","MfE":"𝔈","MfF":"𝔉","MfG":"𝔊","MfH":"ℌ","MfI":"ℑ","MfJ":"𝔍","MfK":"𝔎","MfL":"𝔏","MfM":"𝔐","MfN":"𝔑","MfO":"𝔒","MfP":"𝔓","MfQ":"𝔔","MfR":"ℜ","MfS":"𝔖","MfT":"𝔗","MfU":"𝔘","MfV":"𝔙","MfW":"𝔚","MfX":"𝔛","MfY":"𝔜","MfZ":"ℨ","Mfa":"𝔞","Mfb":"𝔟","Mfc":"𝔠","Mfd":"𝔡","Mfe":"𝔢","Mff":"𝔣","Mfg":"𝔤","Mfh":"𝔥","Mfi":"𝔦","Mfj":"𝔧","Mfk":"𝔨","Mfl":"𝔩","Mfm":"𝔪","Mfn":"𝔫","Mfo":"𝔬","Mfp":"𝔭","Mfq":"𝔮","Mfr":"𝔯","Mfs":"𝔰","Mft":"𝔱","Mfu":"𝔲","Mfv":"𝔳","Mfw":"𝔴","Mfx":"𝔵","Mfy":"𝔶","Mfz":"𝔷","yen":"¥","varrho":"ϱ","varkappa":"ϰ","varkai":"ϗ","varnothing":"∅","varpi":"ϖ","varphi":"ϕ","varprime":"′","varpropto":"∝","vartheta":"ϑ","vartriangleleft":"⊲","vartriangleright":"⊳","varbeta":"ϐ","varsigma":"ς","veebar":"⊻","vee":"∨","ve":"ě","vE":"Ě","vdash":"⊢","vdots":"⋮","vd":"ď","vDash":"⊨","vD":"Ď","vc":"č","vC":"Č","koppa":"ϟ","kip":"₭","ki":"į","kI":"Į","kelvin":"K","kappa":"κ","khei":"ϧ","warning":"⚠","won":"₩","wedge":"∧","wp":"℘","wr":"≀","Dei":"Ϯ","Delta":"Δ","Digamma":"Ϝ","Diamond":"◇","Downarrow":"⇓","DH":"Ð","zeta":"ζ","Eta":"Η","Epsilon":"Ε","Beta":"Β","Box":"□","Bumpeq":"≎","bbA":"𝔸","bbB":"𝔹","bbC":"ℂ","bbD":"𝔻","bbE":"𝔼","bbF":"𝔽","bbG":"𝔾","bbH":"ℍ","bbI":"𝕀","bbJ":"𝕁","bbK":"𝕂","bbL":"𝕃","bbM":"𝕄","bbN":"ℕ","bbO":"𝕆","bbP":"ℙ","bbQ":"ℚ","bbR":"ℝ","bbS":"𝕊","bbT":"𝕋","bbU":"𝕌","bbV":"𝕍","bbW":"𝕎","bbX":"𝕏","bbY":"𝕐","bbZ":"ℤ","bba":"𝕒","bbb":"𝕓","bbc":"𝕔","bbd":"𝕕","bbe":"𝕖","bbf":"𝕗","bbg":"𝕘","bbh":"𝕙","bbi":"𝕚","bbj":"𝕛","bbk":"𝕜","bbl":"𝕝","bbm":"𝕞","bbn":"𝕟","bbo":"𝕠","bbp":"𝕡","bbq":"𝕢","bbr":"𝕣","bbs":"𝕤","bbt":"𝕥","bbu":"𝕦","bbv":"𝕧","bbw":"𝕨","bbx":"𝕩","bby":"𝕪","bbz":"𝕫","Rge0":"ℝ≥0","R>=0":"ℝ≥0","nnreal":"ℝ≥0","ennreal":"ℝ≥0∞","enat":"ℕ∞","Zsqrt":"ℤ√","zsqrtd":"ℤ√","liel":"⁅","bracketl":"⁅","lier":"⁆","[-":"⁅","-]":"⁆","lsimplex":"⦋","rsimplex":"⦌","bracketr":"⁆","nhds":"𝓝","nbhds":"𝓝","X":"⨯","vectorproduct":"⨯","crossproduct":"⨯","xs":"×ˢ","coprod":"⨿","sigmaobj":"∐","xf":"×ᶠ","exf":"∃ᶠ","Yot":"Ϳ","goal":"⊢","Vdash":"⊩","Vert":"‖","Vvdash":"⊪","tiny":"⧾","miny":"⧿","heq":"≍","r!":"¡"})
  const ABBREV_PRE = new Set(), ABBREV_LONGER = new Set()
  for (const k in ABBREV) for (let i = 1; i <= k.length; i++) { ABBREV_PRE.add(k.slice(0, i)); if (i < k.length) ABBREV_LONGER.add(k.slice(0, i)) }
  // (as in VS Code: an abbreviation is replaced once the next character no longer continues it, or at once when no longer
  // one starts with it; `final`: the line is sent, an abbreviation at its end counts too. `$CURSOR` in a value: the caret
  // goes there, marked by U+E000 while typing)
  const unabbrev = (text, final) => text.replace(/\\([^\s\\]*)/g, (m, t, at) => {
    const put = v => v.replace('$CURSOR', final ? '' : '\uE000')
    let k = 0
    while (k < t.length && ABBREV_PRE.has(t.slice(0, k + 1))) k++
    if (k < t.length) return ABBREV[t.slice(0, k)] !== undefined ? put(ABBREV[t.slice(0, k)]) + t.slice(k) : m
    if (ABBREV[t] === undefined) return m
    return final || at + m.length < text.length || !ABBREV_LONGER.has(t) ? put(ABBREV[t]) : m
  })

  // What players do, for the statistics of the game (server/stats.py): which level they open, how long
  // they play it, what they solve, which lines Lean does not take, when they ask for tips. No name and
  // no address: a random id made anew with each page and kept nowhere (nothing is stored for it in the
  // browser, so no window asks for consent; the user), sent with each event to the bridge (POST /event),
  // which writes it to a file. Not from a browser driven by a program (the tests).
  const PLAYER = (() => {
    try { localStorage.removeItem('fg:id') } catch {}  // (kept in the browser until 2026-12-05)
    if (navigator.webdriver) return null
    return [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
  })()
  function track(ev, root, more = {}) {
    if (!PLAYER || !BACKEND) return
    const level = [...document.querySelectorAll('.pg-level')].indexOf(root) + 1
    const world = /([^/]+)\/?$/.exec(location.pathname)?.[1] ?? ''
    const body = JSON.stringify({ id: PLAYER, ev, world, level, lang: LANG, ...more })
    // (as text: no question of CORS before it; sent also when the page is closed)
    try { navigator.sendBeacon(BACKEND.replace(/\/$/, '') + '/event', new Blob([body], { type: 'text/plain' })) } catch {}
  }

  // Lean on the server: the answer of the bridge (an error of Lean too), or an exception when it cannot
  // be reached. Lean restarts now and then, e.g. when the game is deployed: for some seconds the answer
  // is no JSON, or none, or the server is busy; then ask again, for about 20 seconds. A request the
  // server refuses for good (too large) is not asked again, and one without an answer ends in time.
  async function leanPost(path, body) {
    let last = ''
    const t0 = Date.now()
    for (let k = 0; k < 10 && Date.now() - t0 < 60000; k++) {
      if (k) await new Promise(res => setTimeout(res, 2000))
      const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 110000)
      try {
        const r = await fetch(BACKEND.replace(/\/$/, '') + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal })
        let j = null
        try { j = JSON.parse(await r.text()) } catch {}
        // (a context the server no longer knows: the page is older than the game on the server)
        if (j?.error?.kind === 'context') j.error.message = tr('The game was updated on the server: please reload the page (↻ Reload on the map).')
        if (j && j.error?.kind !== 'busy') return j
        last = j ? j.error.message : `HTTP ${r.status}`
        if (!j && r.status >= 400 && r.status < 500 && r.status !== 429) break
      } catch (e) {
        if (ac.signal.aborted) { last = tr('no answer in time'); break }
        last = e?.message ?? String(e)
      } finally { clearTimeout(timer) }
    }
    throw new Error(last)
  }
  // The left sides of the sums (op '+') or products (op '*') of a goal, as arguments of add_comm or
  // mul_comm: from each ` + ` to the left, over brackets, up to a sign that binds weaker (for +: also
  // over * and /), an open bracket or the start; with brackets around it where it has a space or ↑.
  function lefts(t, op) {
    // (+ and * go to the left: a + b + c is (a + b) + c, so the left side of the second + is a + b)
    const stops = ['=', '≠', '≤', '<', '≥', '>', '↔', '∧', '∨', '→', '=>', ',', ':', '⊢', ...(op === '*' ? ['+', '-'] : [])]
    const out = []
    for (let k = t.indexOf(` ${op} `); k >= 0; k = t.indexOf(` ${op} `, k + 1)) {
      let j = k, depth = 0
      while (j > 0) {
        const c = t[j - 1]
        if (')]}'.includes(c)) depth++
        else if ('([{'.includes(c)) { if (!depth) break; depth-- }
        else if (!depth && (c === '\n' || c === ',' || stops.some(w => t.slice(0, j).endsWith(` ${w} `)))) break
        j--
      }
      const a = t.slice(j, k).trim()
      // (not a cast ↑n: Lean does not know into which type, and add_comm ↑n finds nothing)
      if (!a || /^[∑∏∀∃λ↑]|^fun\b/.test(a)) continue
      // (in brackets as a whole: the bracket that opens it closes at its end, not (a + b) * (c + d))
      const whole = (() => { if (a[0] !== '(') return false; let d = 0; for (let q = 0; q < a.length; q++) { if (a[q] === '(') d++; if (a[q] === ')' && --d === 0) return q === a.length - 1 } return false })()
      out.push(/\s/.test(a) && !whole ? `(${a})` : a)
    }
    return out
  }
  // Progress is kept under the address of a world and the name of a level (`levelId`), since 2026-12-30; until then
  // under its number, which moved when a level was put in before it (as in the order-algebra game). The name: the first
  // lemma it proves, else its label, else a short hash of its statement.
  const levelId = r => {
    const text = r.dataset.proof || r.dataset.statements || ['target', 'goal', 'table', 'inputs', 'gates', 'board'].map(k => r.dataset[k] ?? '').join('|')
    let h = 5381
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0
    return (r.dataset.lemma ?? '').split(',')[0].trim() || (r.dataset.label ?? '').trim() || '~' + h.toString(36)
  }
  const levelIds = roots => { const seen = {}; return roots.map(r => { const id = levelId(r), n = seen[id] = (seen[id] ?? 0) + 1; return n > 1 ? `${id}~${n}` : id }) }
  // (the move, once per world: what is kept under the number of a level goes to its name)
  const moveKeys = (path, ids) => {
    try {
      const flag = `fg:named:${path}`, head = `fg:${path}:`
      if (localStorage.getItem(flag)) return
      for (const k of Object.keys(localStorage)) {
        const m = k.startsWith(head) && /^(\d+)((?::.*)?)$/.exec(k.slice(head.length))
        if (!m) continue
        if (ids[+m[1]] != null) localStorage.setItem(head + ids[+m[1]] + m[2], localStorage.getItem(k))
        localStorage.removeItem(k)
      }
      localStorage.setItem(flag, '1')
    } catch {}
  }
  const keyOf = root => `fg:${location.pathname}:${root.dataset.id}`
  class LeanOnly {
    constructor(root, index) { this.root = root; this.index = index; this.board = root.querySelector('.pg-board'); this.picture = null; this.key = keyOf(root) }
    get solved() { return true }
    get done() { return !!this.proof?.done }
    get canUndo() { return false }
    status() { return '' }
    render() {}
    undo() {}
    reset() {}
  }

  // A choice (`::::quiz`): which of the statements does the tactic prove? The player taps them and
  // checks; Lean (the bridge) decides each statement. Wrong: only that something is wrong. Right: what
  // Lean says about each statement. (Without Lean: the answer the level gives.)
  class Quiz {
    constructor(root, index, onSolved) {
      this.root = root; this.index = index; this.onSolved = onSolved
      const d = root.dataset
      this.tactic = d.tactic; this.statements = JSON.parse(d.statements || '[]'); this.context = d.context ?? ''
      // (the tactic as Lean gets it: the game's simp with the rules of this level's inventory)
      const names = a => { try { return new Set(JSON.parse(d[a] ?? '[]')) } catch { return new Set() } }
      this.lean = simpToLean(this.tactic, simpRulesOf(names('inventory'), names('new'), d.world))
      // (t₁; t₂: two lines for Lean, which takes one tactic per line)
        .replace(/(?<!<)\s*;\s*(?!>)/g, '\n')
      this.answer = new Set((d.answer || '').split(',').map(s => Number(s.trim()) - 1).filter(i => i >= 0))
      this.board = root.querySelector('.pg-board'); this.picture = null
      this.key = keyOf(root)
      this.picked = new Set(); this.verdicts = null; this.msg = ''; this.busy = false; this.wrong = false
      try { for (const i of JSON.parse(localStorage.getItem(this.key + ':picked') ?? '[]')) this.picked.add(i) } catch {}
      this.render()
    }
    // (a quiz solved before: what Lean says about its statements is asked when the level is shown, not
    // for every quiz of the world when the page loads)
    onShow() {
      if (!this.solved || this.verdicts || this.asking) return
      this.asking = true
      this.ask().then(() => this.render(), () => {}).finally(() => { this.asking = false })
    }
    get solved() { try { return localStorage.getItem(this.key) === '1' } catch { return false } }
    get done() { return this.solved && !!this.verdicts && this.same() }
    get canUndo() { return false }
    get canReset() { return this.picked.size > 0 || !!this.msg }
    status() { return this.msg }
    undo() {}
    reset() { this.picked.clear(); this.msg = ''; this.wrong = false; this.save(); this.render() }
    save() { try { localStorage.setItem(this.key + ':picked', JSON.stringify([...this.picked])) } catch {} }
    same() { return this.statements.every((_, i) => this.picked.has(i) === this.verdicts[i].ok) }
    // Lean on a statement with a proof. Only what Lean says about them is a verdict: a server that is
    // busy, too slow or restarting is no "Lean does not prove this" (an exception; the quiz then says
    // that Lean cannot be reached, and Check asks again).
    async prove(s, proof) {
      for (let k = 0; ; k++) {
        const st = await leanPost('/start', { context: this.context, statement: leanStatement(s) })
        if (st.error?.kind === 'statement') return st
        if (st.error) throw new Error(st.error.message)
        const r = await leanPost('/check', { session: st.session, proof })
        // (the session gone, as Lean was restarted in between: once more)
        if (r.error?.kind === 'session' && k < 2) continue
        if (r.error) throw new Error(r.error.message)
        return r
      }
    }
    // what Lean says about each statement: proved by the tactic, or the first error
    async ask() {
      if (this.verdicts) return
      if (!BACKEND) { this.verdicts = this.statements.map((_, i) => ({ ok: this.answer.has(i), text: '' })); return }
      this.verdicts = await Promise.all(this.statements.map(async s => {
        const r = await this.prove(s, this.lean)
        if (r.error) return { ok: false, text: r.error.message }
        const bad = r.steps.flatMap(x => x.diags.filter(g => g.severity === 1).map(g => g.message.text))
        if (!bad.length && r.completed) return { ok: true, text: '' }
        // (t₁ <;> t₂ that fails: the goals t₂ does not close, with t₁ <;> try (t₂))
        const k = this.lean.lastIndexOf('<;>'), kt = this.tactic.lastIndexOf('<;>')
        if (k >= 0) {
          const r2 = await this.prove(s, `${this.lean.slice(0, k)}<;> try (${this.lean.slice(k + 3).trim()})`)
          const gs = r2.error ? [] : r2.steps[r2.steps.length - 1].goals.map(g => g.goal.text.split('\n').filter(l => !/^case /.test(l)).join('\n'))
          if (gs.length) return { ok: false, text: tr('{t} does not close:', { t: this.tactic.slice(kt + 3).trim() }) + '\n' + gs.join('\n\n') }
        }
        return { ok: false, text: bad[0] ?? tr('Goals remain.') }
      }))
    }
    async check() {
      this.busy = true; this.msg = tr('Lean is thinking …'); this.render()
      try { await this.ask() } catch (e) { this.verdicts = null; this.busy = false; this.msg = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }); this.render(); return }
      this.busy = false
      if (this.same()) {
        this.msg = tr('Right: this is what Lean says.')
        try { localStorage.setItem(this.key, '1') } catch {}
        this.render(); this.onSolved?.()
      } else { this.msg = tr('Not quite: at least one choice is wrong.'); this.wrong = true; this.render(); track('wrong', this.root) }
    }
    render() {
      const box = el('div', 'pg-quiz-box'), list = el('div', 'pg-quiz-list')
      const shown = this.done
      this.statements.forEach((s, i) => {
        const b = el('button', 'pg-quiz-item' + (this.picked.has(i) ? ' pg-quiz-on' : ''))
        b.type = 'button'; b.disabled = this.busy || shown; b.setAttribute('aria-pressed', String(this.picked.has(i)))
        const km = /[)\]] : /.exec(s), k = km ? km.index : -1, binders = k < 0 ? '' : s.slice(0, k + 1), stmt = (k < 0 ? s : s.slice(k + 4)).replace(/^:\s*/, '')
        b.title = binders
        b.append(el('span', 'pg-quiz-mark', this.picked.has(i) ? '☑' : '☐'), el('code', 'pg-quiz-stmt', stmt))
        b.addEventListener('click', () => { if (this.picked.has(i)) this.picked.delete(i); else this.picked.add(i); this.msg = ''; this.wrong = false; this.save(); this.render() })
        const row = el('div', 'pg-quiz-row'); row.append(b)
        if (shown) {
          const v = this.verdicts[i]
          const say = el('div', 'pg-quiz-say' + (v.ok ? ' pg-quiz-ok' : ''), v.ok ? tr('✓ Lean: proved by {t}', { t: this.tactic }) : tr('✗ Lean: not proved'))
          // (a known message of Lean as a sentence of the game, else the first lines of Lean's own)
          if (v.text) { const a = advice(v.text); say.append(a ? el('div', 'pg-quiz-err', a) : el('pre', 'pg-quiz-err', leanText(v.text).split('\n').slice(0, 6).join('\n'))) }
          row.append(say)
        }
        list.append(row)
      })
      // (the names in the tactic, `exact mass_total _`: on hover what they say, as in the inventory; on a
      // phone a tap or a long press shows it below the question)
      const code = el('code', '')
      for (const part of this.tactic.split(/([A-Za-z_][\w.']*)/)) {
        const item = part && INVENTORY.find(i => i.name === part)
        if (!item) { code.append(part); continue }
        const full = (LEAN_SIGS[item.name] && !/>>=|<\$>|Monad m/.test(LEAN_SIGS[item.name]) && LEAN_SIGS[item.name]) || item.sig || item.name
        const text = (LANG === 'de' ? item.de : item.en) ?? ''
        const s = el('span', 'pg-quiz-name' + (this.peek === item.name ? ' pg-on' : ''), part)
        s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverShow(s, full, text) })
        s.addEventListener('pointerleave', hoverHide)
        s.addEventListener('contextmenu', e => e.preventDefault())
        s.addEventListener('click', e => { if (e.pointerType === 'mouse') return; this.peek = this.peek === item.name ? null : item.name; this.render() })
        let timer = null
        const stop = () => { clearTimeout(timer); timer = null }
        s.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; stop(); timer = setTimeout(() => { timer = null; this.peek = item.name; this.render() }, 450) })
        for (const ev of ['pointerup', 'pointercancel']) s.addEventListener(ev, stop)
        this.peekOf ??= {}; this.peekOf[item.name] = [full, text]
        code.append(s)
      }
      const q = el('div', 'pg-quiz-q'); q.append(tr('Tap every statement that '), code, tr(' proves.'))
      if (this.peek && this.peekOf?.[this.peek]) {
        const pk = el('div', 'pg-chip-peek pg-quiz-peek')
        pk.append(el('code', 'pg-inv-sig', this.peekOf[this.peek][0]), el('div', '', this.peekOf[this.peek][1]))
        const x = el('button', 'pg-chip-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('Close')); x.addEventListener('click', () => { this.peek = null; this.render() })
        pk.append(x); q.append(pk)
      }
      const go = el('button', 'pg-quiz-check', tr('Check')); go.type = 'button'; go.disabled = this.busy || shown
      go.addEventListener('click', () => this.check())
      box.append(q, list, go)
      // (once answered: why, `::::hint (anchor := "solved")` in the level)
      if (shown) for (const h of this.root.querySelectorAll(':scope > .pg-text > .pg-hint[data-at="solved"]')) {
        const why = el('div', 'pg-quiz-why'); why.append(...[...h.children].map(c => c.cloneNode(true))); box.append(why)
      }
      // (a wrong choice: a red warning right at the button, until the choice changes)
      if (this.wrong && !shown) box.append(el('div', 'pg-quiz-warn', '✗ ' + tr('Not quite: at least one choice is wrong.')))
      this.board.replaceChildren(box)
      this.onRendered?.()
    }
  }
  Object.assign(DE, { 'Goals remain.': 'Es bleiben Ziele.', '{t} does not close:': '{t} schließt nicht:', 'Right: this is what Lean says.': 'Richtig: Das sagt Lean.',
    'Not quite: at least one choice is wrong.': 'Noch nicht: Mindestens eine Wahl stimmt nicht.',
    '✓ Lean: proved by {t}': '✓ Lean: bewiesen mit {t}', '✗ Lean: not proved': '✗ Lean: nicht bewiesen',
    'Tap every statement that ': 'Tippe jede Aussage an, die ', ' proves.': ' beweist.', Check: 'Prüfen' })

  // A board where the player fills in masses (`::::leanonly (board := "maps")` or `"bind"`), drawn as a
  // circuit: `coin p` at the top, wires to four fixed blocks, and under each block an output with its
  // distribution. Only the mass at `true` is filled in, the one at `false` follows. After a map
  // (`maps`), the mass at true is one of p, 1 − p, 1, 0; after a coin chosen by the first draw
  // (`bind`, `T: coin a | F: coin b`), it is `p · a + (1 − p) · b`, the two ways to true, and the
  // player fills in a and b. A tap on a field offers p, 1 − p, 1 and 0, as a theorem offers rw, apply, …
  const FILL_VALUES = ['p', '1-p', '1', '0']
  const fillText = v => ({ '1-p': '1 − p', 'p^2': 'p²', '2p-p^2': '2p − p²', 'p-p^2': 'p − p²' }[v] ?? v)
  const FILL_BOARDS = {
    // (in Discrete, before the trials: the distribution is any P, its masses P true and P false)
    maps: { kind: 'map', trial: 'p', mu: true, cols: [{ map: 'id', answer: ['p'] }, { map: 'not', answer: ['1-p'] }, { map: 'true', answer: ['1'] }, { map: 'false', answer: ['0'] }] },
    // (the coin thrown second: at T when the first draw is true, at F else; each output is connected
    // with its result, the mass at true of the second trial, from the cards below)
    bind: { kind: 'bind', trial: 'p', cards: ['2p-p^2', '1-p', 'p', 'p^2'],
      cols: [[['1', '0'], 'p'], [['p', '0'], 'p^2'], [['1', 'p'], '2p-p^2'], [['1-p', '1-p'], '1-p']].map(([k, a]) => ({ kern: k, answer: [a] })) },
  }
  Object.assign(DE, { 'Tap a field of an output to fill in its mass at true.': 'Tippe ein Feld eines Ausgangs an, um seine Masse bei true einzutragen.',
    'Task: fill in the mass at true after each map.': 'Aufgabe: Trag nach jeder Abbildung die Masse bei true ein.',
    'Task: fill in the mass at true after each second trial.': 'Aufgabe: Trag nach jedem zweiten Versuch die Masse bei true ein.',
    'Task: connect each experiment with the probability that its second trial shows true.': 'Aufgabe: Verbinde jedes Experiment mit der Wahrscheinlichkeit, dass sein zweiter Versuch true zeigt.',
    'Connect each output with its result: tap the output, then the result.': 'Verbinde jeden Ausgang mit seinem Ergebnis: Tippe den Ausgang an, dann das Ergebnis.',
    'Now tap its result below.': 'Jetzt sein Ergebnis unten antippen.', 'Now tap the output it belongs to.': 'Jetzt den Ausgang antippen, zu dem es gehört.',
    'Output {k}: {c}': 'Ausgang {k}: {c}', 'Result {t}': 'Ergebnis {t}',
    'Right: every mass is where the map sends it.': 'Richtig: Jede Masse ist dort, wohin die Abbildung sie schickt.',
    'Right: two ways to true, each weighted with the first draw.': 'Richtig: Zwei Wege zu true, jeder gewichtet mit dem ersten Zug.',
    'Not quite: at least one mass is wrong.': 'Noch nicht: Mindestens eine Masse stimmt nicht.' })
  class Fill {
    constructor(root, index, onSolved) {
      this.root = root; this.index = index; this.onSolved = onSolved
      this.spec = FILL_BOARDS[root.dataset.board] ?? FILL_BOARDS.maps
      this.board = root.querySelector('.pg-board'); this.picture = null
      this.key = keyOf(root)
      // (the values chosen: per output, one per field)
      this.picks = this.empty()
      try { const p = JSON.parse(localStorage.getItem(this.key + ':fill') ?? 'null'); if (Array.isArray(p) && p.length === this.picks.length && p.every((c, k) => Array.isArray(c) && c.length === this.picks[k].length && c.every(v => v === null || (this.spec.cards ?? FILL_VALUES).includes(v)))) this.picks = p } catch {}
      // (solved before, but nothing to show, as after a change of the board: its solution)
      if (this.solved && !this.picks.some(c => c.some(Boolean))) this.picks = this.spec.cols.map(c => [...c.answer])
      this.wrong = false; this.open = null; this.sel = null
      this.render()
    }
    // (bind: an output and a card connected; a card goes with one output only)
    tapOut(k) {
      if (this.sel?.card !== undefined) return this.connect(k, this.spec.cards[this.sel.card])
      this.sel = this.sel?.out === k ? null : { out: k }; this.render()
    }
    tapCard(i) {
      if (this.sel?.out !== undefined) return this.connect(this.sel.out, this.spec.cards[i])
      this.sel = this.sel?.card === i ? null : { card: i }; this.render()
    }
    connect(k, v) {
      this.sel = null
      this.picks.forEach((c, k2) => { if (k2 !== k && c[0] === v) c[0] = null })
      this.put(k, 0, v)
    }
    empty() { return this.spec.cols.map(c => c.answer.map(() => null)) }
    // a value as shown: p, 1 − p, 1, 0, or for a board on any P its masses P true, P false
    txt(v) { return this.spec.mu ? ({ p: 'P true', '1-p': 'P false', '1 − p': 'P false' }[v] ?? v) : fillText(v) }
    get solved() { try { return localStorage.getItem(this.key) === '1' } catch { return false } }
    // (what is on the board now: as for a circuit, it can be played again after it was solved)
    get right() { return this.spec.cols.every((col, k) => col.answer.every((a, j) => this.picks[k][j] === a)) }
    get done() { return this.right }
    get canUndo() { return false }
    get canReset() { return this.picks.some(c => c.some(Boolean)) }
    status() {
      if (this.right) return this.rightText()
      if (this.wrong) return tr('Not quite: at least one mass is wrong.')
      if (this.spec.kind !== 'bind') return tr('Tap a field of an output to fill in its mass at true.')
      return tr(this.sel?.out !== undefined ? 'Now tap its result below.' : this.sel?.card !== undefined ? 'Now tap the output it belongs to.' : 'Connect each output with its result: tap the output, then the result.')
    }
    rightText() { return this.spec.kind === 'bind' ? tr('Right: two ways to true, each weighted with the first draw.') : tr('Right: every mass is where the map sends it.') }
    undo() {}
    reset() { this.picks = this.empty(); this.wrong = false; this.open = null; this.sel = null; this.save(); this.render() }
    save() { try { localStorage.setItem(this.key + ':fill', JSON.stringify(this.picks)) } catch {} }
    // the mass at true of output k (null while a field is empty): the value, or p · a + (1 − p) · b
    mass(k) {
      const v = this.picks[k]
      if (v.some(x => x === null)) return null
      return parsePoly1(v[0])
    }
    put(c, i, v) {
      this.picks[c][i] = v; this.open = null; this.wrong = false; this.save()
      if (this.picks.every(p => p.every(Boolean))) {
        if (this.right) {
          try { localStorage.setItem(this.key, '1') } catch {}
          this.render(); this.onRendered?.(); this.onSolved?.(); return
        }
        this.wrong = true
        track('wrong', this.root)
      }
      this.render()
    }
    // a field to fill in: dashed while empty; a tap opens the choice
    field(k, j, x, y, w, h) {
      const v = this.picks[k][j], f = svg('g', { class: 'pg-fill-field' + (this.open?.[0] === k && this.open?.[1] === j ? ' pg-fill-open' : ''), 'data-col': k, 'data-i': j, 'data-answer': this.spec.cols[k].answer[j], 'data-value': v ?? '' })
      f.append(svg('rect', { class: 'pg-cslot' + (v ? ' pg-cslot-full' : ''), x, y, width: w, height: h, rx: 6 }))
      f.append(svg('text', { class: v ? 'pg-tmass pg-fill-v' + (this.spec.mu ? ' pg-fill-mu' : '') + (this.right ? ' pg-tmass-ok' : '') : 'pg-cfield pg-cfield-empty', x: x + w / 2, y: y + h / 2 + 5, 'text-anchor': 'middle' }, v ? this.txt(v) : '?'))
      const tap = () => { this.open = this.open?.[0] === k && this.open?.[1] === j ? null : [k, j]; this.render() }
      f.addEventListener('click', ev => { ev.stopPropagation(); tap() })
      keyed(f, `fill:${k}:${j}`, tr('Field {t}: {c}', { t: `${k + 1}.${j + 1}`, c: v ? this.txt(v) : '?' }), tap)
      return f
    }
    // the second coin: T and F, each with its coin, as the coin of a later stage in a circuit
    kernBlock(kern, x, y, w, h) {
      const g = svg('g', { class: 'pg-cinput pg-cwait pg-fill-kern' }), top = y - h / 2
      const cx = i => x + (i ? w / 4 : -w / 4), yf = top + 24, fw = w / 2 - 8, fh = h - 30
      g.append(svg('rect', { class: 'pg-cbody', x: x - w / 2, y: top, width: w, height: h, rx: 10 }))
      g.append(svg('path', { class: 'pg-cbr pg-cbr-c', d: `M ${x} ${top} V ${top + 9}` }))
      ;[0, 1].forEach(i => {
        g.append(svg('path', { class: 'pg-cbr pg-cbr-c', d: `M ${x} ${top + 9} H ${cx(i)} V ${yf} M ${cx(i) - 4} ${yf - 5} L ${cx(i)} ${yf} L ${cx(i) + 4} ${yf - 5}` }))
        g.append(svg('text', { class: 'pg-cbr-label', x: cx(i) + (i ? 9 : -9), y: top + 20, 'text-anchor': 'middle' }, i ? 'F' : 'T'))
        // (the coin with its bars; below its name as on the blocks of the circuits, small (in Discrete: P,
        // P.map not, dirac true, dirac false); elsewhere its mass at true)
        const d = distGlyph(kern[i], cx(i) - fw / 2, yf, fw, fh); d.querySelector('text')?.remove()
        g.append(svg('rect', { class: 'pg-cslot pg-cslot-full', x: cx(i) - fw / 2, y: yf, width: fw, height: fh, rx: 6 }), d)
        g.append(svg('text', { class: 'pg-cfield' + (MU_PAGE ? ' pg-cfield-name' : ''), x: cx(i), y: yf + fh - 3, 'text-anchor': 'middle' }, MU_PAGE ? distName(kern[i]) : fillText(kern[i])))
      })
      g.append(svg('circle', { class: 'pg-cport', cx: x, cy: top, r: 9 }), svg('circle', { class: 'pg-cport', cx: x, cy: top + h, r: 7 }))
      return g
    }
    render() {
      const bind = this.spec.kind === 'bind', n = this.spec.cols.length, W = CW, xs = this.spec.cols.map((_, k) => W * (2 * k + 1) / (2 * n))
      const gy = 196, gw = bind ? 116 : 100, gh = bind ? 88 : 76, oy = 292, ow = 114, rh = 24, hist = 64
      const oh = bind ? 170 : 132, cy = oy + oh + 46, ch = 36, chw = 96, H = bind ? cy + ch + 16 : oy + oh + 18
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'pg-svg pg-csvg pg-fill-svg' + (this.right ? ' pg-done' : '') })
      s.append(svg('rect', { class: 'pg-cbg', x: 0, y: 0, width: W, height: H }))
      // the coin on top: its block with the two bars, as an input of a circuit
      const top = { x: W / 2, y: 48 }, out0 = { x: top.x, y: top.y + 30 }
      // the wires: from the coin to each block, from each block to its output
      xs.forEach(x => {
        s.append(svg('path', { class: 'pg-cwire', d: wirePath(out0, { x, y: gy - gh / 2 }) }))
        s.append(svg('path', { class: 'pg-cwire', d: wirePath({ x, y: gy + gh / 2 }, { x, y: oy }) }))
      })
      const coinG = svg('g', { class: 'pg-cinput' })
      const glyph = distGlyph(this.spec.trial, top.x - 34, top.y - 23, 68, 46)
      // (any P: its bars, drawn for an example, and its name)
      if (this.spec.mu) { glyph.querySelector('text')?.remove(); glyph.append(svg('text', { class: 'pg-cfield', x: top.x, y: top.y + 20, 'text-anchor': 'middle' }, 'P')) }
      coinG.append(svg('rect', { class: 'pg-cslot pg-cslot-full pg-cinput-block', x: top.x - 34, y: top.y - 23, width: 68, height: 46, rx: 6 }), glyph)
      coinG.append(svg('line', { class: 'pg-cinput-stem', x1: top.x, y1: top.y + 23, x2: top.x, y2: out0.y }))
      coinG.append(svg('circle', { class: 'pg-cport', cx: out0.x, cy: out0.y, r: 7 }))
      s.append(coinG)
      this.spec.cols.forEach((col, k) => {
        const x = xs[k]
        if (bind) s.append(this.kernBlock(col.kern, x, gy, gw, gh))
        else {
          // the map: a block with its picture, as in the fields of bind, and its name
          const g = svg('g', { class: 'pg-cblock pg-cblock-fixed pg-fill-map' })
          g.append(svg('rect', { x: x - gw / 2, y: gy - gh / 2, width: gw, height: gh, rx: 12 }))
          g.append(svg('rect', { class: 'pg-cslot pg-cslot-full', x: x - 25, y: gy - gh / 2 + 8, width: 50, height: 34, rx: 6 }), mapGlyph(col.map, x - 25, gy - gh / 2 + 8, 50, 34))
          g.append(svg('text', { class: 'pg-clabel', x, y: gy + gh / 2 - 10, 'text-anchor': 'middle' }, tr(MAPS[col.map].label)))
          g.append(svg('circle', { class: 'pg-cport', cx: x, cy: gy - gh / 2, r: 9 }), svg('circle', { class: 'pg-cport', cx: x, cy: gy + gh / 2, r: 7 }))
          s.append(g)
        }
        // its output: the histogram of the masses (for the p of the picture), the masses, the fields
        const og = svg('g', { class: 'pg-coutput' }), x0 = x - ow / 2, cw = (ow - 8) / 2, cx = j => x0 + 4 + cw / 2 + j * cw
        og.append(svg('rect', { class: 'pg-cbox', x: x0, y: oy, width: ow, height: oh, rx: 14 }))
        const base = oy + 8 + hist, hh = hist - 6, bw = Math.min(26, cw - 14), m = this.mass(k)
        og.append(svg('line', { class: 'pg-chist-axis', x1: x0 + 6, y1: base, x2: x0 + ow - 6, y2: base }))
        const ms = m ? [ONE.sub(m), m] : [null, null]
        ;['false', 'true'].forEach((b, j) => {
          if (ms[j]) { const v = Math.max(0, Math.min(1, ms[j].value(P))); og.append(svg('rect', { class: 'pg-chist-out pg-chist-' + b, x: cx(j) - bw / 2, y: base - v * hh, width: bw, height: Math.max(0.5, v * hh) })) }
          og.append(svg('text', { class: 'pg-tmass', x: cx(j), y: base + rh / 2 + 4, 'text-anchor': 'middle' }, b))
        })
        const fy = base + rh + 2
        // (the mass at false follows from the one at true; after bind, the one at true is computed too)
        if (!bind) {
          og.append(svg('text', { class: 'pg-tmass pg-fill-auto' + (this.spec.mu ? ' pg-fill-mu' : '') + (this.right ? ' pg-tmass-ok' : ''), x: cx(0), y: fy + rh / 2 + 7, 'text-anchor': 'middle' }, ms[0] ? this.txt(showPoly(ms[0])) : '·'))
          og.append(this.field(k, 0, cx(1) - cw / 2 + 2, fy, cw - 4, rh + 4))
        } else {
          // (the mass at true, filled in, in a row of its own, as 2p − p² is wide; below it the mass at false)
          const lx = x0 + 8, fx = x0 + 44, fw = ow - 50, y2 = fy + rh + 12
          og.append(svg('text', { class: 'pg-fill-eq', x: lx, y: fy + rh / 2 + 6 }, 'true'))
          // (what is connected, not tapped here: the whole output is tapped)
          const v = this.picks[k][0]
          og.append(svg('rect', { class: 'pg-cslot' + (v ? ' pg-cslot-full' : ''), x: fx, y: fy, width: fw, height: rh + 4, rx: 6 }))
          og.append(svg('text', { class: v ? 'pg-tmass pg-fill-v' + (this.right ? ' pg-tmass-ok' : '') : 'pg-cfield pg-cfield-empty', x: fx + fw / 2, y: fy + rh / 2 + 7, 'text-anchor': 'middle' }, v ? this.txt(v) : '?'))
          og.append(svg('text', { class: 'pg-fill-eq', x: lx, y: y2 + rh / 2 + 6 }, 'false'))
          og.append(svg('circle', { class: 'pg-cport' + (this.sel?.out === k ? ' pg-cport-sel' : this.sel?.card !== undefined ? ' pg-cport-cand' : ''), cx: x, cy: oy + oh, r: 8 }))
          og.style.cursor = 'pointer'; og.dataset.answer = this.spec.cols[k].answer[0]
          og.addEventListener('click', ev => { ev.stopPropagation(); this.tapOut(k) })
          keyed(og, `out:${k}`, tr('Output {k}: {c}', { k: k + 1, c: v ? this.txt(v) : '?' }), () => this.tapOut(k), () => { this.picks[k][0] = null; this.wrong = false; this.save(); this.render() })
          og.append(svg('text', { class: 'pg-tmass pg-fill-auto' + (this.right ? ' pg-tmass-ok' : ''), x: fx + fw / 2, y: y2 + rh / 2 + 6, 'text-anchor': 'middle' }, ms[0] ? showPoly(ms[0]) : '·'))
        }
        og.append(svg('circle', { class: 'pg-cport', cx: x, cy: oy, r: 9 }))
        s.append(og)
      })
      // bind: the results below, each to be connected with its output, and the wires drawn so far
      if (bind) this.spec.cards.forEach((v, i) => {
        const x = xs[i], k = this.picks.findIndex(c => c[0] === v)
        if (k >= 0) s.append(svg('path', { class: 'pg-cwire', d: wirePath({ x: xs[k], y: oy + oh }, { x, y: cy }) }))
        const g = svg('g', { class: 'pg-cblock pg-fill-card' + (this.sel?.card === i ? ' pg-fill-card-sel' : ''), 'data-value': v })
        g.append(svg('rect', { x: x - chw / 2, y: cy, width: chw, height: ch, rx: 10 }))
        g.append(svg('text', { class: 'pg-tmass pg-fill-v', x, y: cy + ch / 2 + 6, 'text-anchor': 'middle' }, this.txt(v)))
        g.append(svg('circle', { class: 'pg-cport' + (this.sel?.card === i ? ' pg-cport-sel' : this.sel?.out !== undefined ? ' pg-cport-cand' : ''), cx: x, cy, r: 8 }))
        g.style.cursor = 'pointer'
        g.addEventListener('click', ev => { ev.stopPropagation(); this.tapCard(i) })
        keyed(g, `card:${i}`, tr('Result {t}', { t: this.txt(v) }), () => this.tapCard(i))
        s.append(g)
      })
      s.addEventListener('click', () => { if (this.open || this.sel) { this.open = null; this.sel = null; this.render() } })
      const task = el('div', 'pg-task'); task.append(el('b', '', tr(bind ? 'Task: connect each experiment with the probability that its second trial shows true.' : 'Task: fill in the mass at true after each map.')))
      const wrap = el('div', 'pg-fill-wrap'); wrap.append(s)
      this.picture = wrap
      showBoard(this, [task, wrap, ...(this.wrong ? [el('div', 'pg-quiz-warn', '✗ ' + tr('Not quite: at least one mass is wrong.'))] : [])])
      // (the whole board in sight, as a circuit: no wider than its height allows, on a phone too)
      const fitFill = () => {
        // (the room: from the top of the board to the bottom of the level as shown, less a warning below)
        if (!s.isConnected || this.root.hidden || !this.root.clientHeight) return
        const warn = this.board.querySelector('.pg-quiz-warn')?.offsetHeight ?? 0
        const room = this.root.getBoundingClientRect().bottom - s.getBoundingClientRect().top - warn - 14
        if (room > 0) { s.style.maxWidth = `${Math.max(200, Math.floor(room * W / H))}px`; s.style.marginInline = 'auto'; s.style.display = 'block' }
      }
      this.fitFill = fitFill; requestAnimationFrame(fitFill)
      if (!this.fitObs && 'ResizeObserver' in window) { this.fitObs = new ResizeObserver(() => this.fitFill?.()); this.fitObs.observe(this.board) }
      // the choice at the field tapped: p, 1 − p, 1, 0, as the choice of rw, apply, ⋯ at a theorem
      if (this.open) {
        const [k, j] = this.open, pop = el('span', 'pg-chip-pop pg-fill-pop')
        for (const v of this.spec.values ?? FILL_VALUES) {
          const c = el('button', 'pg-chip pg-chip-choice', this.txt(v)); c.type = 'button'; c.dataset.value = v
          onTap(c, ev => { ev.stopPropagation(); this.put(k, j, v) })
          pop.append(c)
        }
        const x = el('button', 'pg-chip-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('Close')); x.addEventListener('click', ev => { ev.stopPropagation(); this.open = null; this.render() })
        pop.append(x); wrap.append(pop)
        const field = s.querySelector(`.pg-fill-field[data-col="${k}"][data-i="${j}"]`)
        requestAnimationFrame(() => {
          const r = field.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), pw = pop.offsetWidth
          pop.style.left = Math.max(0, Math.min(wr.width - pw, r.left + r.width / 2 - wr.left - pw / 2)) + 'px'
          pop.style.top = (r.top - wr.top - pop.offsetHeight - 6) + 'px'
          pop.style.visibility = 'visible'
        })
      }
    }
  }

  class Circuit {
    constructor(root, index, onSolved) {
      this.root = root; this.index = index; this.onSolved = onSolved
      const d = root.dataset
      // (`size := "big"`: a larger board, for many gates)
      this.big = d.size === 'big'; this.CW = this.big ? 760 : CW; this.CH = this.big ? 700 : CH
      // (`height := "420"`: the height of the board of this level, the width stays)
      if (Number(d.height) > 0) this.CH = Math.max(300, Number(d.height))
      // (an input `y:*|0` depends on a wire: `y ∈ if c then {F, T} else {F}`; rows without it fall away)
      const ins = d.inputs.split(/\s+/).filter(Boolean)
      this.names = ins.map(t => t.split(':')[0])
      this.gates = d.gates.split(',').map(g => g.trim()).filter(g => GATES[g])
      // the target: a value per row, `0`/`1` for false/true, or numbers after `nat` (`nat 0112`)
      this.natOut = /^nat\s/.test(d.table ?? '')
      this.table = (d.table ?? '').replace(/^nat\s+/, '').replace(/\s+/g, '')
      this.goal = d.goal ?? ''
      // (an unknown map f: the circuit must be `shape`)
      this.shape = d.shape ?? ''
      // (the maps there are for the fields: all four)
      this.allowed = MAP_ORDER
      // (what lies on the board from the start and cannot be removed: `a=not; x>a.0`, gates and wires as in `play`)
      this.fixedGates = []; this.fixedWires = []
      for (const t of (d.start ?? '').split(';').map(t => t.trim()).filter(Boolean)) {
        // (`a=toNat@120,160`: where it lies; else one below the other in the middle)
        let m = /^(\w+)=(\w+)(?:@(\d+),(\d+))?$/.exec(t)
        if (m && GATES[m[2]]) { const k = this.fixedGates.length; this.fixedGates.push({ id: m[1], kind: m[2], x: m[3] ? Number(m[3]) : this.CW / 2, y: m[4] ? Number(m[4]) : 160 + 100 * k, fixed: true }); continue }
        m = /^(\w+)>(\w+)(?:\.(\d+))?$/.exec(t)
        if (m) this.fixedWires.push({ from: m[1], to: m[2], i: Number(m[3] ?? 0), fixed: true })
      }
      this.coins = (d.coins ?? '').split(/\s+/).filter(Boolean)
      this.random = this.coins.length > 0
      // a coin thrown after others, which coin depending on a wire (bind): `q|r` is
      // `if c then coin q else coin r`, with `c` what the player wires into it (`0`, `1`: pure false, true)
      // (`?|?`: the fields are open, the player puts a distribution into each)
      this.ctl0 = this.random ? this.coins.map(c => (c.includes('|') ? c.split('|') : null)) : ins.map(t => (t.includes(':') ? t.split(':')[1].split('|') : null))
      this.binds = this.ctl0.some(Boolean)
      this.openFields = this.ctl0.some(c => c?.includes('?'))
      // (`target := "f bernoulli p"`: the target is the distribution pushed through the map in `f`)
      this.targetF = this.random && /^f\s/.test(d.target)
      this.target0 = this.random ? parseDist(d.target.replace(/^f\s+/, '')) : null
      this.board = root.querySelector('.pg-board')
      this.key = keyOf(root)
      this.row = null; this.sel = null; this.selWire = null; this.selBlock = null
      this.history = []
      this.load()
      this.render()
    }
    get solved() { try { return localStorage.getItem(this.key) === '1' } catch { return false } }

    // ---- the circuit: the fixed blocks (inputs, output) and the gates and wires of the player
    // what lies beside the board: the gates, and with bind the four maps for its fields
    // the coins of a waiting coin: as the level says, or as the player chose (null: still open)
    get ctl() { return this.ctl0.map((c, k) => c && c.map((v, i) => (v === '?' ? (this.picks?.[k]?.[i] ?? null) : v))) }
    get paletteKinds() {
      if (this.openFields) return [...this.gates, ...DISTS.map(d => 'dist:' + d)]
      return this.gates.some(k => GATES[k].slots) || this.fixedGates.some(f => GATES[f.kind].slots) ? [...this.gates, ...this.allowed.map(m => 'map:' + m)] : this.gates }
    // the map in f (the same in every f)
    get target() {
      const t = this.target0, m = this.fmap
      if (!this.targetF || !t || !m) return t
      const mass = new Map()
      for (const [k, q] of t.mass) { const k2 = String(MAPS[m].f(k === 'true')); mass.set(k2, (mass.get(k2) ?? ZERO).add(q)) }
      return { space: t.space, mass }
    }
    get fmap() { return this.gatesOn.find(g => GATES[g.kind].shared)?.maps?.[0] ?? null }
    setMap(id, i, m) {
      const g = this.block(id)
      for (const h of GATES[g.kind].shared ? this.gatesOn.filter(h => h.kind === g.kind) : [g]) { h.maps = [...(h.maps ?? [null, null])]; h.maps[i] = m }
    }
    load() {
      let saved = null
      try { saved = JSON.parse(localStorage.getItem(this.key + ':circuit') ?? 'null') } catch {}
      this.gatesOn = saved?.gates ?? []   // { id, kind, x, y }
      this.wires = saved?.wires ?? []     // { from: id, to: id, i }
      this.putFixed()
      this.seq = saved?.seq ?? 1
      this.picks = saved?.picks ?? {}     // the coins in the open fields of waiting coins: { k: [T, F] }
      // (what was saved before the level changed: gates of kinds it has not, wires to what is not there)
      this.gatesOn = this.gatesOn.filter(g => GATES[g.kind] && !this.names.includes(g.id) && g.id !== 'out')
      this.wires = this.wires.filter(w => (this.names.includes(w.from) || this.block(w.from)) && (w.to === 'out' || this.block(w.to) || this.ctl[this.names.indexOf(w.to)]) && w.i < this.inputsOf(w.to))
    }
    // the fixed gates and wires: there, whatever was saved
    putFixed() {
      for (const f of this.fixedGates) if (!this.block(f.id)) this.gatesOn.unshift({ ...f })
      for (const f of this.fixedWires) if (!this.wires.some(w => w.from === f.from && w.to === f.to && w.i === f.i)) { this.wires = this.wires.filter(w => !(w.to === f.to && w.i === f.i)); this.wires.unshift({ ...f }) }
    }
    save() { try { localStorage.setItem(this.key + ':circuit', JSON.stringify({ gates: this.gatesOn, wires: this.wires, seq: this.seq, picks: this.picks })) } catch {} }
    inputAt(k) {
      // (a coin thrown after others, which coin depending on a wire: on the left, one below the other)
      // (with coins: below the coin it waits on, when that is a coin of the top row and has a column of its
      // own, as in `p ?|? p ?|?`; else in the middle, one below the other)
      if (this.ctl0?.[k] && this.random) {
        const tops = this.names.filter((_, j) => !this.ctl0[j]), from = this.wires?.find(w => w.to === this.names[k])?.from
        if (tops.length > 1 && tops.includes(from)) {
          const below = this.names.slice(0, k).filter((x, j) => this.ctl0[j] && this.wires.find(w => w.to === x)?.from === from).length
          return { x: this.inputAt(this.names.indexOf(from)).x, y: 185 + 140 * below }
        }
        // (a fixed gate before the first waiting coin, `a=not; x>a.0; a>y.0`: the coins one row lower)
        const gated = this.fixedWires.some(w => this.fixedGates.some(g => g.id === w.from) && this.ctl0[this.names.indexOf(w.to)])
        return { x: this.CW / 2, y: 185 + (gated ? 90 : 0) + 140 * this.ctl0.slice(0, k).filter(Boolean).length }
      }
      if (this.ctl0?.[k]) return { x: 110, y: 170 + 115 * this.ctl.slice(0, k).filter(Boolean).length }
      const top = this.names.map((_, j) => j).filter(j => !this.ctl?.[j]), r = top.indexOf(k)
      return { x: this.CW * (r + 1) / (top.length + 1), y: 48 }
    }
    get outAt() { return { x: this.CW / 2, y: this.CH - 46 } }
    // the output box: with a truth table as target, the target drawn in it (a column per row)
    outBox() {
      if (this.random) {
        // the target on the board: a column for each value, its mass in the target and in the output
        const t = this.target, keys = axis(t.space, [...t.mass.keys()])
        const longest = Math.max(...keys.map(k => String(t.mass.get(k) ?? ZERO).length), 3)
        const cols = keys.length, cw = Math.max(46, Math.min(Math.floor((this.CW - 104) / cols), longest * 8 + 14)), rh = 24
        // (a long mass that would need a small font: in lines, one summand a line, as in Counting with
        // three coins of their own; the rows of the target and the output grow with it)
        const lines = Math.floor((cw - 4) / (longest * 0.62)) >= 11 ? 1 : Math.max(...keys.map(k => massLines(String(t.mass.get(k) ?? ZERO)).length))
        const rhT = rh + (lines - 1) * MASS_LH
        // (above the masses a small histogram: the target dashed, the output filled, for the p of the picture)
        const hist = 64, h = 12 + hist + rh + 2 * rhT + 8, w = 84 + cols * cw + 12
        return { x: this.CW / 2, top: this.CH - 12 - h, w, h, cw, rh, rhT, lines, keys, hist }
      }
      // (few rows: bigger coins)
      const n = this.names.length, cols = this.rows.length, cw = cols <= 4 ? 32 : 22, rh = cols <= 4 ? 28 : 20
      const h = 14 + n * rh + 10 + 2 * (rh + 4) + 6, w = 84 + cols * cw + 12
      return { x: this.CW / 2, top: this.CH - 12 - h, w, h, cw, rh }
    }
    // a coin that waits, drawn as the bind gate: the fields T and F hold the coins (`coin p`, `pure true`),
    // the wire on top chooses the field (in the row shown the other one fades); no input at the side:
    // the coin in the field chosen is thrown. Its output, below, is the coin `y`.
    waitingCoin(x, k, a, vals, addPort) {
      const g = svg('g', { class: 'pg-cinput pg-cwait' }), top = a.y - CTLH / 2, w = this.wireTo(x, 0)
      const on = vals && w ? vals[w.from] : null
      const off = i => on !== null && on !== undefined && (on ? 1 : 0) === i
      const cx = i => a.x + (i ? 40 : -40), yf = top + 26, fw = 70, fh = 52
      g.append(svg('rect', { class: 'pg-cbody', x: a.x - CTLW / 2, y: top, width: CTLW, height: CTLH, rx: 10 }))
      g.append(svg('path', { class: 'pg-cbr pg-cbr-c', d: `M ${a.x} ${top} V ${top + 10}` }))
      ;[0, 1].forEach(i => {
        const c = this.ctl[k][i], open = this.ctl0[k][i] === '?'
        g.append(svg('path', { class: 'pg-cbr pg-cbr-c' + (off(i) ? ' pg-cbr-off' : ''), d: `M ${a.x} ${top + 10} H ${cx(i)} V ${yf} M ${cx(i) - 4} ${yf - 5} L ${cx(i)} ${yf} L ${cx(i) + 4} ${yf - 5}` }))
        g.append(svg('text', { class: 'pg-cbr-label' + (off(i) ? ' pg-cbr-off' : ''), x: cx(i) + (i ? 10 : -10), y: top + 22, 'text-anchor': 'middle' }, i ? 'F' : 'T'))
        const f = svg('g', { class: 'pg-cwfield' + (off(i) ? ' pg-cbr-off' : '') + (open ? ' pg-cwfield-open' : '') })
        f.append(svg('rect', { class: 'pg-cslot' + (c ? ' pg-cslot-full' : ''), x: cx(i) - fw / 2, y: yf, width: fw, height: fh, rx: 6 }), distGlyph(c, cx(i) - fw / 2, yf, fw, fh))
        if (open) {
          f.addEventListener('click', ev => { if (this.sel) return; ev.stopPropagation(); this.cycleField(k, i) })
          keyed(f, `field:${k}:${i}`, tr('Field {t} of {x}', { t: i ? 'F' : 'T', x }), () => { if (!this.sel) this.cycleField(k, i) })
        }
        g.append(f)
      })
      // (its name below, and in the row shown its value)
      const v = vals?.[x] ?? null
      g.append(svg('text', { class: 'pg-cname', x: a.x + CTLW / 2 - 6, y: a.y + CTLH / 2 - 6, 'text-anchor': 'end' }, v === null || v === undefined ? x : `${x} = ${v ? 'T' : 'F'}`))
      addPort(g, x, 'out')
      addPort(g, x, 'in', 0)
      g.addEventListener('click', ev => { if (!ev.target.closest('.pg-cport')) this.tapOut(x) })
      return g
    }
    block(id) { return this.gatesOn.find(g => g.id === id) }
    // where a port is: outputs below a block, inputs above it
    port(id, kind, i = 0) {
      const k = this.names.indexOf(id)
      if (k >= 0 && this.random && this.ctl[k]) { const a = this.inputAt(k); return kind === 'in' ? { x: a.x, y: a.y - CTLH / 2 } : { x: a.x, y: a.y + CTLH / 2 } }
      if (k >= 0) { const a = this.inputAt(k); return kind === 'in' ? { x: a.x, y: a.y - 30 } : { x: a.x, y: a.y + 30 } }
      if (id === 'out') { const b = this.outBox(); return { x: b.x, y: b.top } }
      const g = this.block(id), n = GATES[g.kind].n
      const H = gateH(g.kind)
      const P = GATES[g.kind].inPos?.[i]
      if (kind !== 'out' && P) return { x: g.x + P[0], y: g.y - H / 2 + P[1], side: P[2] }
      return kind === 'out' ? { x: g.x, y: g.y + H / 2 } : { x: g.x - GW / 2 + GW * (i + 1) / (n + 1), y: g.y - H / 2 }
    }
    inputsOf(id) { const k = this.names.indexOf(id); return id === 'out' ? 1 : k >= 0 ? (this.ctl[k] ? 1 : 0) : GATES[this.block(id).kind].n }
    typeOut(id) { return this.names.includes(id) ? 'bool' : gateOut(this.block(id).kind) }
    typeIn(id, i) { return id === 'out' ? null : this.names.includes(id) ? 'bool' : gateIn(this.block(id).kind, i) }
    // the coins a block depends on
    deps(id, seen = new Set()) {
      if (seen.has(id)) return seen; seen.add(id)
      for (const w of this.wires) if (w.to === id) this.deps(w.from, seen)
      return seen
    }
    fits(from, to, i) { const t = this.typeIn(to, i); return t === null || t === this.typeOut(from) }
    wireTo(id, i) { return this.wires.find(w => w.to === id && w.i === i) }
    // whether `to` reaches `from` along the wires (a wire from `from` to `to` would close a circle)
    reaches(from, to) {
      const seen = new Set(), stack = [to]
      while (stack.length) { const b = stack.pop(); if (b === from) return true; if (seen.has(b)) continue; seen.add(b); for (const w of this.wires) if (w.from === b) stack.push(w.to) }
      return false
    }
    change(f) {
      this.history.push(JSON.stringify({ gates: this.gatesOn, wires: this.wires, seq: this.seq, picks: this.picks }))
      f(); this.save(); this.sel = null; this.selWire = null; this.selBlock = null
      this.render(); this.check()
    }
    undo() { const h = this.history.pop(); if (!h) return; const o = JSON.parse(h); this.gatesOn = o.gates; this.wires = o.wires; this.seq = o.seq; this.picks = o.picks ?? {}; this.save(); this.render(); this.check() }
    // (something on the board beyond what the level starts with: also after a reload, with no history)
    get canReset() { return this.gatesOn.length > this.fixedGates.length || this.wires.length > this.fixedWires.length || this.gatesOn.some(g => g.maps?.some(Boolean)) || Object.values(this.picks ?? {}).some(p => p.some(Boolean)) }
    // (the level from scratch: what is stored of it goes too, also that it was solved)
    reset() {
      if (!this.canReset) return
      this.change(() => { this.gatesOn = []; this.wires = []; this.seq = 1; this.picks = {}; this.putFixed() })
      try { localStorage.removeItem(this.key) } catch {}
      this.render(); this.onSolved?.(false)
    }
    get canUndo() { return this.history.length > 0 }
    // a gate: where it is dropped, or in the first free place
    addGate(kind, at) {
      if (kind.startsWith('map:')) return this.putMap(kind.slice(4), at)
      if (kind.startsWith('dist:')) return this.putDist(kind.slice(5), at)
      if (!at) {
        const spots = []
        // (one below the other first: a chain of gates runs straight down)
        for (const x of this.big ? [this.CW / 2, this.CW / 2 - 220, this.CW / 2 + 220] : [this.CW / 2, this.CW / 2 - 135, this.CW / 2 + 135]) for (const y of this.binds ? [265, 345, 420, 500, 580] : this.big ? [170, 280, 385, 490] : [160, 260, 360]) spots.push({ x, y })
        // (not on a coin that waits, nor right below it: its output stays free)
        const boxes = this.random ? this.names.map((_, k) => k).filter(k => this.ctl0[k]).map(k => this.inputAt(k)) : []
        const clear = s => !boxes.some(b => Math.abs(b.x - s.x) < (CTLW + GW) / 2 + 10 && s.y - gateH(kind) / 2 < b.y + CTLH / 2 + 40 && s.y + gateH(kind) / 2 > b.y - CTLH / 2 - 10)
        at = spots.filter(s => s.y + gateH(kind) / 2 + 30 <= this.outBox().top && clear(s)).find(s => !this.gatesOn.some(g => Math.abs(g.x - s.x) < GW && Math.abs(g.y - s.y) < (gateH(g.kind) + gateH(kind)) / 2 + 20)) ?? { x: this.CW / 2, y: this.CH / 2 }
      }
      const c = this.clamp(at, kind)
      this.change(() => { this.gatesOn.push({ id: `g${this.seq++}`, kind, x: c.x, y: c.y, ...(GATES[kind].slots ? { maps: GATES[kind].shared ? [this.fmap] : [null, null] } : {}) }) })
    }
    // a map into a field of bind: where it is dropped (the field on that side), or a tap: the first empty field
    // a distribution into an open field of a waiting coin: where it is dropped, or a tap: the first empty one
    putDist(c, at) {
      const ks = this.names.map((_, k) => k).filter(k => this.ctl0[k]?.includes('?'))
      let k = null, i = 0
      if (at) {
        k = ks.find(j => { const a = this.inputAt(j); return Math.abs(at.x - a.x) <= CTLW / 2 + 10 && Math.abs(at.y - a.y) <= CTLH / 2 + 10 }) ?? null
        if (k !== null) i = at.x > this.inputAt(k).x ? 1 : 0
      } else {
        for (const j of ks) { const e = [0, 1].find(f => this.ctl0[j][f] === '?' && !this.picks?.[j]?.[f]); if (e !== undefined) { k = j; i = e; break } }
      }
      if (k === null || this.ctl0[k][i] !== '?') { this.flash(tr('Drag the trial into a field, T or F.')); return }
      this.change(() => { const p = [...(this.picks[k] ?? [null, null])]; p[i] = c; this.picks = { ...this.picks, [k]: p } })
    }
    cycleField(k, i) {
      this.change(() => { const p = [...(this.picks[k] ?? [null, null])]; p[i] = DISTS[(DISTS.indexOf(p[i]) + 1) % DISTS.length]; this.picks = { ...this.picks, [k]: p } })
    }
    putMap(m, at) {
      const binds = this.gatesOn.filter(g => GATES[g.kind].slots)
      let gate = null, i = 0
      if (at) {
        gate = binds.find(g => Math.abs(at.x - g.x) <= GW / 2 + 10 && Math.abs(at.y - g.y) <= gateH(g.kind) / 2 + 10)
        i = gate && GATES[gate.kind].slots > 1 && at.x > gate.x ? 1 : 0
      } else {
        gate = [...binds].reverse().find(g => [...Array(GATES[g.kind].slots).keys()].some(i => !g.maps?.[i])); if (gate) i = gate.maps?.[0] ? 1 : 0
      }
      if (!gate && binds.some(g => GATES[g.kind].shared)) gate = binds.find(g => GATES[g.kind].shared)
      if (!gate) { this.flash(tr(binds.length ? 'Drop the map into a field of bind (true or false).' : this.gates.includes('f') ? 'First take an f; its field takes the map.' : 'First take a bind; its fields take the maps.')); return }
      this.change(() => this.setMap(gate.id, i, m))
    }
    // a tap on a field: the next of the four maps
    cycleSlot(id, i) {
      this.change(() => { const g = this.block(id); this.setMap(id, i, this.allowed[(this.allowed.indexOf(g.maps?.[i] ?? null) + 1) % this.allowed.length]) })
    }
    clamp(a, kind) { const H = kind ? gateH(kind) : GH2; return { x: Math.max(GW / 2 + 6, Math.min(this.CW - GW / 2 - 6, a.x)), y: Math.max(90 + H / 2, Math.min(this.outBox().top - H / 2 - 30, a.y)) } }
    connect(from, to, i) {
      const kc = this.names.indexOf(to)
      if (kc >= 0 && [...this.deps(from)].some(d => this.names.indexOf(d) >= kc)) { this.flash(tr('The trial {y} can only depend on the trials drawn before it.', { y: to })); this.sel = null; this.render(); return }
      if (from === to || this.reaches(from, to)) { this.flash(tr('That would go round in a circle.')); this.sel = null; this.render(); return }
      if (!this.fits(from, to, i)) {
        this.flash(tr(this.typeOut(from) === 'nat' ? 'A number does not fit into an input for a trial.' : 'A trial does not fit into an input for a number (first toNat).'))
        this.sel = null; this.render(); return
      }
      // (an output with a wire of the level feeds that wire only: the level's start is not gone round)
      if (this.wires.some(w => w.fixed && w.from === from)) { this.flash(tr('{x} is wired by the level; it stays so.', { x: from })); this.sel = null; this.render(); return }
      if (this.wireTo(to, i)?.fixed) { this.flash(tr('This wire belongs to the level; it stays.')); this.sel = null; this.render(); return }
      this.change(() => { this.wires = this.wires.filter(w => !(w.to === to && w.i === i)); this.wires.push({ from, to, i }) })
    }
    tapOut(id) {
      this.selWire = null; this.selBlock = null
      if (this.sel?.kind === 'in') return this.connect(id, this.sel.id, this.sel.i)
      this.sel = this.sel?.kind === 'out' && this.sel.id === id ? null : { kind: 'out', id }
      this.render()
    }
    tapIn(id, i) {
      this.selWire = null; this.selBlock = null
      if (this.sel?.kind === 'out') return this.connect(this.sel.id, id, i)
      this.sel = this.sel?.kind === 'in' && this.sel.id === id && this.sel.i === i ? null : { kind: 'in', id, i }
      this.render()
    }
    // a tapped gate: completes a chosen port with its own (its first free input), else offers ✕
    tapGate(id) {
      // a second tap on it: ✕ (to remove it)
      if (this.sel?.kind === 'out' && this.sel.id === id) { this.sel = null; this.selBlock = this.block(id).fixed ? null : id; this.selWire = null; return this.render() }
      if (this.sel?.kind === 'out') { const n = this.inputsOf(id); const i = [...Array(n).keys()].find(i => !this.wireTo(id, i)) ?? 0; if (n) return this.connect(this.sel.id, id, i) }
      if (this.sel?.kind === 'in') return this.connect(id, this.sel.id, this.sel.i)
      if (this.selBlock === id) { this.selBlock = null; return this.render() }
      // a first tap chooses its output, for a wire from it
      this.sel = { kind: 'out', id }; this.selBlock = null; this.selWire = null
      this.render()
    }

    // ---- what the circuit computes
    // (an input named `true` or `false` is that constant: one value, the rows with the other fall away)
    // (the rows with `true` first, as the fields of a gate: T left, F right; the tables of the levels are
    // written with `false` first, and want reads them so)
    get rows() {
      const n = this.names.length, all = Array.from({ length: 2 ** n }, (_, r) => this.names.map((_, k) => !((r >> (n - 1 - k)) & 1)))
      return all.filter(r => this.names.every((nm, k) => (nm !== 'true' && nm !== 'false') || r[k] === (nm === 'true')))
    }
    // the value of each block in a row (null where an input is open)
    values(row) {
      const memo = {}
      const val = id => {
        if (id in memo) return memo[id]
        memo[id] = null  // (no circles: the wires make none)
        const k = this.names.indexOf(id)
        if (k >= 0) return (memo[id] = row[k])
        const n = this.inputsOf(id), ins = [...Array(n).keys()].map(i => { const w = this.wireTo(id, i); return w ? val(w.from) : null })
        if (ins.some(v => v === null)) return (memo[id] = null)
        return (memo[id] = id === 'out' ? ins[0] : GATES[this.block(id).kind].f(ins, this.block(id)))
      }
      for (const g of this.gatesOn) val(g.id)
      for (const w of this.wires) if (this.names.includes(w.to)) val(w.from)
      val('out')
      return memo
    }
    outputs() { return this.rows.map(r => this.values(r).out) }
    // the mass of a row: the product of the masses of its inputs
    // (a coin that depends on a wire: its coin by the value on that wire in the row; null while it is open)
    mass(row) {
      const vals = this.binds ? this.values(row) : null
      let m = ONE
      for (let k = 0; k < row.length; k++) {
        let q
        if (this.ctl[k]) { const w = this.wireTo(this.names[k], 0), c = w ? vals[w.from] : null; if (c === null || c === undefined) return null; const a = this.ctl[k][c ? 0 : 1]; if (a === null) return null; q = parsePoly(a) }
        else q = parsePoly(this.coins[k] ?? 'p')
        m = m.mul(row[k] ? q : complement(q))
      }
      return m
    }
    dist() {
      const outs = this.outputs()
      if (outs.some(o => o === null) || this.rows.some(r => this.mass(r) === null)) return null
      const nat = this.typeOut(this.wireTo('out', 0).from) === 'nat', mass = new Map(nat ? [] : [['true', ZERO], ['false', ZERO]])
      this.rows.forEach((r, k) => { const v = String(outs[k]); mass.set(v, (mass.get(v) ?? ZERO).add(this.mass(r))) })
      return { space: nat ? 'nat' : 'bool', mass }
    }
    want(k) {
      // (`f`: the target is f itself, for the map now in f)
      if (this.table === 'f') { const m = this.fmap; return m ? MAPS[m].f(this.rows[k][0]) : null }
      const c = this.table[this.table.length - 1 - k]; return c === '-' ? null : this.natOut ? Number(c) : c === '1'
    }
    // (without coins) whether a row is there: a dependent input takes only the values its wire allows
    // (null while a dependent input is not wired)
    present(row) {
      if (!this.binds) return true
      const vals = this.values(row)
      for (let k = 0; k < row.length; k++) {
        if (!this.ctl[k]) continue
        const w = this.wireTo(this.names[k], 0), c = w ? vals[w.from] : null
        if (c === null || c === undefined) return null
        const a = this.ctl[k][c ? 0 : 1]
        if (a !== '*' && (a === '1') !== row[k]) return false
      }
      return true
    }
    rowOk(k, outs) {
      const there = this.present(this.rows[k]), want = this.want(k)
      if (there === null) return false
      if (!there) return want === null
      // (without dependent inputs `-` is a row that does not count)
      if (want === null) return !this.binds && this.table !== 'f'
      return outs[k] === want
    }
    // the circuit as it has to be (with f), every field filled, and right in every row
    get right() {
      const outs = this.outputs()
      if (outs.some(o => o === null)) return false
      if (this.gatesOn.some(g => GATES[g.kind].slots && [...Array(GATES[g.kind].slots).keys()].some(i => !g.maps?.[i]))) return false
      return outs.every((o, k) => this.rowOk(k, outs))
    }
    // (the circuit of the statement: brackets around a single !x do not count)
    // (up to the order of the inputs of and, or: the board stays as the player wired it, a user report 2026-12-21)
    get shapeOk() { return !this.shape || this.commuted() }
    get done() {
      const outs = this.outputs()
      if (outs.some(o => o === null)) return false
      if (this.gatesOn.some(g => GATES[g.kind].slots && [...Array(GATES[g.kind].slots).keys()].some(i => !g.maps?.[i]))) return false
      // (every circuit with the right table or distribution solves the board, `!!x && !x` too; the
      // statement in Lean stays the level's, and the status names it when the circuit is another)
      if (this.random) { const d = this.dist(); return !!d && sameDist(d, this.target) }
      return outs.every((o, k) => this.rowOk(k, outs))
    }
    // the circuit as Lean writes it
    leanExpr(id = 'out') {
      if (this.names.includes(id)) return id
      const n = this.inputsOf(id), ins = [...Array(n).keys()].map(i => { const w = this.wireTo(id, i); return w ? this.leanExpr(w.from) : '?' })
      return id === 'out' ? ins[0] : GATES[this.block(id).kind].lean(ins, this.block(id))
    }
    leanCoin(c) { return c === null || c === undefined ? '?' : distName(c) }
    // a dependent input without coins: the values it may take, `if c then {F, T} else {F}`
    setOf(k) {
      const w = this.wireTo(this.names[k], 0), set = a => (a === '*' ? '{F, T}' : a === '1' ? '{T}' : '{F}')
      return `if ${w ? this.leanExpr(w.from) : '?'} then ${set(this.ctl[k][0])} else ${set(this.ctl[k][1])}`
    }
    // the coin of input k in Lean: with a wire into it, `if c then ⋯ else …`
    leanCoinOf(k) {
      if (!this.ctl[k]) return this.leanCoin(this.coins[k])
      const w = this.wireTo(this.names[k], 0)
      return `bif ${w ? this.leanExpr(w.from) : '?'} then ${this.leanCoin(this.ctl[k][0])} else ${this.leanCoin(this.ctl[k][1])}`
    }
    leanState() {
      const e = this.leanExpr()
      if (!this.random) return `fun ${this.names.join(' ')} => ${e}`
      return `draw ${this.names.map((x, k) => `let ${x} ← ${this.leanCoinOf(k)}`).join('; ')}; dirac (${e})`
    }
    // the target table as a decision by cases, input after input: `bif x then (bif y then true else
    // false) else …` (null with a row that does not count). (Not `fun | ⋯ => …`: its auxiliary
    // definition is unknown to the proof states of the REPL.)
    tableFn() {
      const ws = this.rows.map((r, k) => this.want(k))
      if (ws.some(w => w === null)) return null
      const n = this.names.length
      const tree = (k, row) => k === n ? String(ws[this.rows.findIndex(r => r.every((v, j) => v === row[j]))])
        : `(bif ${this.names[k]} then ${tree(k + 1, [...row, true])} else ${tree(k + 1, [...row, false])})`
      return tree(0, [])
    }
    // the statement of a circuit: it is the target table, `(x && y) = (bif x then ⋯ else …)`
    // (the level's own statement, `(x : Bool) : (x || !x) = true`, with the circuit built on the side
    // that is not the goal: the goal may stand left, `(x || y) = !(!x && !y)`; else circuit = goal, or table)
    statement() {
      const t = this.tableFn(), xs = this.names.join(' '), e = this.leanExpr()
      const own = this.sides(this.root.dataset.proof ?? ''), bare = x => {
        // (without whitespace, and without outer brackets that enclose all of it)
        x = x.replace(/\s+/g, ' ').trim()
        while (x[0] === '(') { let d = 0, k = 0; for (; k < x.length; k++) { if (x[k] === '(') d++; else if (x[k] === ')' && --d === 0) break } if (k !== x.length - 1) break; x = x.slice(1, -1).trim() }
        return x
      }
      if (own && this.goal) {
        const [b, l, r] = own, g = bare(this.goal)
        if (bare(r) === g) return `${b}: (${e}) = ${r}`
        if (bare(l) === g) return `${b}: ${l} = (${e})`
      }
      return `(${xs} : Bool) : (${e}) = ${this.goal ? `(${this.goal})` : t}`
    }
    // binders, left side, right side of a statement `binders : l = r` (null with gaps or no top-level =)
    sides(p) {
      if (/⟦/.test(p)) return null
      let d = 0, colon = -1, eq = -1
      for (let i = 0; i < p.length; i++) {
        const c = p[i]
        if ('([{'.includes(c)) d++
        else if (')]}'.includes(c)) d--
        else if (d === 0 && c === ':' && colon < 0 && p[i + 1] !== '=') colon = i
        else if (d === 0 && c === '=' && colon >= 0 && eq < 0 && !'<>=!:'.includes(p[i - 1]) && p[i + 1] !== '=') eq = i
      }
      return colon < 0 || eq < 0 ? null : [p.slice(0, colon), p.slice(colon + 1, eq).trim(), p.slice(eq + 1).trim()]
    }
    status() {
      // (the board solved, its proof in Lean still to do: the status says what comes next)
      if (this.done) return (this.proof && !this.proof.proved ? tr('Board solved: now prove it in Lean.') : tr('goals accomplished 🎉')) + (this.shapeOk ? '' : ' ' + tr('In Lean: {s}.', { s: this.shape }))
      if (this.sel?.kind === 'out') return tr('Now tap where it goes: a gate, or Output.')
      if (this.sel?.kind === 'in') return tr('Now tap where it comes from: a trial above, or a gate.')
      const loose = this.names.find((x, k) => this.ctl[k] && !this.wireTo(x, 0))
      const unfilled = this.names.find((x, k) => this.ctl[k]?.some(v => v === null))
      if (unfilled && !loose) return tr('Fill {y}: drag a trial into the field T and one into F (or tap a field).', { y: unfilled })
      if (loose) return tr('Wire the trial {y}: which trial it is depends on a wire into it, from a trial above or a gate.', { y: loose })
      // (a level without gates: a wire only)
      if (!this.gates.length && !this.wires.length) return tr('Tap {x}, then the Output.', { x: this.names[0] })
      // (an empty board: nothing to say; how to take a gate is known from the hints of the first levels)
      if (!this.gatesOn.length && !this.wires.length) return ''
      const open = this.gatesOn.find(g => [...Array(GATES[g.kind].n).keys()].some(i => !this.wireTo(g.id, i)))
      const empty = this.gatesOn.find(g => GATES[g.kind].slots && [...Array(GATES[g.kind].slots).keys()].some(i => !g.maps?.[i]))
      if (empty && !open) return tr(empty.kind === 'f' ? 'Choose f: drag a map into f, or tap its field.' : 'Fill bind: a map into the field true, one into false (drag it in, or tap the field).')
      if (open) return tr('Wire {g}: tap a trial above (or a gate), then {g}. Wires run from a dot ● down to a circle ○.', { g: tr(GATES[open.kind].label) })
      if (!this.wireTo('out', 0)) return ''
      const outs = this.outputs()
      if (outs.some(o => o === null)) return tr('An input of a gate is still open.')
      if (this.random) {
        const d = this.dist(), t = this.target
        if (!d) return tr('An input of a gate is still open.')
        if (d.space !== t.space) return tr('The distribution lives on {a}, the target on {b}.', { a: spaceName(d.space), b: spaceName(t.space) })
        const k = axis(t.space, [...d.mass.keys(), ...t.mass.keys()]).find(k => !(d.mass.get(k) ?? ZERO).eq(t.mass.get(k) ?? ZERO)) ?? 'true'
        return tr('At {k}: P = {m}, the target has {t}.', { k, m: String((d.mass.get(k) ?? ZERO).plain()), t: String(t.mass.get(k) ?? ZERO) })
      }
      const k = outs.filter((o, r) => this.rowOk(r, outs)).length
      return tr('{k} of {n} rows are right.', { k, n: outs.length })
    }
    check() {
      if (!this.done) return
      const first = !this.solved
      try { localStorage.setItem(this.key, '1') } catch {}
      this.render()
      this.onSolved?.(first)
    }
    // (the circuit of the statement up to the order of the inputs of and, or, `!x && x` for `x && !x`:
    // their wires are swapped for the comparison and swapped back; brackets around a single !x do not count)
    commuted() {
      const n = s => s.replace(/\s+/g, ' ').replace(/\((!\w+)\)/g, '$1'), want = n(this.shape)
      if (n(this.leanExpr()) === want) return true
      const sym = this.gatesOn.filter(g => ['and', 'or'].includes(g.kind))
      if (!sym.length || sym.length > 8) return false
      const flip = m => sym.forEach((g, j) => { if (m >> j & 1) this.wires.forEach(w => { if (w.to === g.id && w.i < 2) w.i = 1 - w.i }) })
      for (let m = 1; m < 1 << sym.length; m++) {
        flip(m); const same = n(this.leanExpr()) === want; flip(m)
        if (same) return true
      }
      return false
    }
    // (kept for the redraw that follows a refused wire: it builds a new info line)
    flash(text, again = false) { if (!again) this.flashed = { text, at: Date.now() }; if (!this.info) return; this.info.textContent = text; this.info.classList.add('pg-warn'); setTimeout(() => this.info.classList.remove('pg-warn'), 1500) }

    // ---- dragging
    toSvg(e) { const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(this.svg.getScreenCTM().inverse()) }
    overBoard(e) { const r = this.svg.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }
    // a gate of the side: a tap puts it on the board, a drag puts it where it is dropped (a finger
    // holds it a moment first, so that the list can still scroll)
    makePaletteDraggable(item, kind) {
      let dragging = false
      item.addEventListener('touchmove', e => { if (dragging) e.preventDefault() }, { passive: false })
      item.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return
        try { item.setPointerCapture(ev.pointerId) } catch {}
        const start = { x: ev.clientX, y: ev.clientY }
        let ghost = null, hold = null
        dragging = ev.pointerType !== 'touch'
        if (!dragging) hold = setTimeout(() => { dragging = true; item.classList.add('pg-held') }, 300)
        const move = e => {
          if (!dragging) return
          if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return
          if (!ghost) { ghost = el('div', 'pg-ghost pg-ghost-gate'); ghost.append(gateIcon(kind)); document.body.append(ghost); item.closest('.pg-popover')?.classList.add('pg-pop-dragging') }
          ghost.style.left = `${e.clientX - 59}px`; ghost.style.top = `${e.clientY - 40}px`
          this.svg.classList.toggle('pg-drop', this.overBoard(e))
        }
        const up = e => {
          item.removeEventListener('pointermove', move); item.removeEventListener('pointerup', up); item.removeEventListener('pointercancel', up)
          clearTimeout(hold); dragging = false; item.classList.remove('pg-held'); this.svg.classList.remove('pg-drop')
          // (the click that the browser sends after it may hit the new button of the side: it is ignored)
          this.paletteUp = Date.now()
          if (item.closest('.pg-popover')) this.picked?.()
          if (!ghost) { if (e.type === 'pointerup') this.addGate(kind); return }
          ghost.remove()
          if (e.type === 'pointerup' && this.overBoard(e)) this.addGate(kind, this.toSvg(e))
        }
        item.addEventListener('pointermove', move); item.addEventListener('pointerup', up); item.addEventListener('pointercancel', up)
      })
      // (a click without pointer events, e.g. from the keyboard)
      item.addEventListener('click', () => { if (Date.now() - (this.paletteUp ?? 0) > 800) { this.addGate(kind); if (item.closest('.pg-popover')) this.picked?.() } })
    }
    // a gate on the board: dragged to move it, or onto the bin to remove it; a tap chooses it
    makeGateDraggable(g, gate) {
      g.addEventListener('touchstart', e => { if (!e.target.closest('.pg-cport, .pg-cx')) e.preventDefault() }, { passive: false })
      g.addEventListener('pointerdown', ev => {
        if (ev.target.closest('.pg-cport, .pg-cx') || ev.button > 0) return
        try { g.setPointerCapture(ev.pointerId) } catch {}
        const start = this.toSvg(ev), bin = trashCan(), still = ev.pointerType === 'touch' ? 10 : 6
        let moved = false, d = { x: 0, y: 0 }
        const move = e => {
          if (this.pinched) { if (moved) { moved = false; g.removeAttribute('transform'); bin.classList.remove('pg-bin-shown', 'pg-bin-hot'); this.render() } return }
          const now = this.toSvg(e); d = { x: now.x - start.x, y: now.y - start.y }
          if (!moved && Math.hypot(d.x, d.y) < still) return
          moved = true
          // the bin, as in the IPM: in the corner of the part of the board that is seen
          if (!bin.classList.contains('pg-bin-shown')) {
            const r = this.svg.getBoundingClientRect(), bar = document.querySelector('.pg-toolbar')?.getBoundingClientRect()
            const bottom = Math.min(r.bottom, window.innerHeight, bar ? bar.top - 40 : Infinity)
            bin.style.left = `${Math.min(r.right, window.innerWidth) - 74}px`; bin.style.top = `${Math.max(r.top, bottom - 74)}px`
            bin.classList.add('pg-bin-shown')
          }
          const b = bin.getBoundingClientRect()
          bin.classList.toggle('pg-bin-hot', Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2)) < 48)
          g.setAttribute('transform', `translate(${d.x},${d.y})`)
          // the wires of the gate go with it
          for (const p of this.svg.querySelectorAll(`.pg-cwire[data-from="${gate.id}"], .pg-cwire[data-to="${gate.id}"]`)) {
            const w = this.wires[Number(p.dataset.k)], a = this.port(w.from, 'out'), b = this.port(w.to, 'in', w.i)
            const a2 = w.from === gate.id ? { x: a.x + d.x, y: a.y + d.y } : a, b2 = w.to === gate.id ? { ...b, x: b.x + d.x, y: b.y + d.y } : b
            p.setAttribute('d', wirePath(a2, b2))
          }
        }
        const up = e => {
          g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up)
          if (this.pinched) return
          if (!moved) { if (e.type === 'pointerup') { const f = ev.target.closest?.('[data-slot]'); if (f && !this.sel) this.cycleSlot(gate.id, Number(f.dataset.slot)); else this.tapGate(gate.id) } return }
          const hot = bin.classList.contains('pg-bin-hot') && e.type === 'pointerup' && !gate.fixed
          bin.classList.remove('pg-bin-shown', 'pg-bin-hot')
          if (hot) return this.change(() => { this.gatesOn = this.gatesOn.filter(x => x.id !== gate.id); this.wires = this.wires.filter(w => w.from !== gate.id && w.to !== gate.id) })
          const c = this.clamp({ x: gate.x + d.x, y: gate.y + d.y }, gate.kind)
          this.change(() => { const x = this.block(gate.id); x.x = c.x; x.y = c.y })
        }
        g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up)
      })
    }
    // a port: tapped (choose it, or complete the one chosen), or dragged to another port
    makePort(c, id, kind, i) {
      c.addEventListener('touchstart', e => e.preventDefault(), { passive: false })
      c.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return
        ev.stopPropagation()
        try { c.setPointerCapture(ev.pointerId) } catch {}
        const a = this.port(id, kind, i), start = { x: ev.clientX, y: ev.clientY }, still = ev.pointerType === 'touch' ? 12 : 6
        let line = null
        const move = e => {
          if (this.pinched) { line?.remove(); line = null; return }
          if (!line && Math.hypot(e.clientX - start.x, e.clientY - start.y) < still) return
          if (!line) { line = svg('path', { class: 'pg-cwire pg-cwire-new' }); this.svg.append(line) }
          const b = this.toSvg(e)
          line.setAttribute('d', kind === 'out' ? wirePath(a, b) : wirePath(b, a))
        }
        const up = e => {
          c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up)
          if (this.pinched) { line?.remove(); return }
          if (!line) { if (e.type === 'pointerup') (kind === 'out' ? this.tapOut(id) : this.tapIn(id, i)); return }
          line.remove()
          if (e.type !== 'pointerup') return
          // (the port under the finger, or else the nearest one of the other kind within reach)
          let t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.pg-cport')
          if (!t || t.dataset.kind === kind) {
            const reach = ev.pointerType === 'touch' ? 34 : 18, dist = x => { const r = x.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) }
            t = [...this.svg.querySelectorAll('.pg-cport:not(.pg-cport-hit)')].filter(x => x.dataset.kind && x.dataset.kind !== kind && dist(x) < reach).sort((x, y) => dist(x) - dist(y))[0]
          }
          if (!t || t.dataset.kind === kind) return
          if (kind === 'out') this.connect(id, t.dataset.block, Number(t.dataset.i))
          else this.connect(t.dataset.block, id, i)
        }
        c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
      })
    }

    // ---- drawing
    render() {
      const done = this.done, shown = this.row !== null, row = this.rows[this.row ?? 0], vals = shown ? this.values(row) : {}
      const s = svg('svg', { viewBox: `0 0 ${this.CW} ${this.CH}`, class: 'pg-svg pg-csvg' + (done ? ' pg-done' : '') })
      this.svg = s
      const bg = svg('rect', { class: 'pg-cbg', x: 0, y: 0, width: this.CW, height: this.CH })
      bg.addEventListener('click', () => { if (this.sel || this.selWire !== null || this.selBlock) { this.sel = null; this.selWire = null; this.selBlock = null; this.render() } })
      s.append(bg)
      s.setAttribute('role', 'group'); s.setAttribute('aria-label', tr('Board'))
      // (the parts by name, for the keyboard and for screen readers)
      const nameOf = id => id === 'out' ? tr('Output') : this.names.includes(id) ? id : `${tr(GATES[this.block(id).kind].label)} ${id}`
      // the wires, with the coin each carries in the row shown
      this.wires.forEach((w, k) => {
        const a = this.port(w.from, 'out'), b = this.port(w.to, 'in', w.i), d = wirePath(a, b)
        const g = svg('g', { class: 'pg-cwire-g' + (this.selWire === k ? ' pg-cwire-sel' : '') })
        const hit = svg('path', { class: 'pg-cwire-hit', d }), path = svg('path', { class: 'pg-cwire' + (this.typeOut(w.from) === 'nat' ? ' pg-cwire-nat' : ''), d, 'data-from': w.from, 'data-to': w.to, 'data-k': k })
        g.append(hit, path)
        const tapWire = () => { this.selWire = this.selWire === k || w.fixed ? null : k; this.sel = null; this.selBlock = null; this.render() }
        g.addEventListener('click', tapWire)
        keyed(g, `wire:${w.from}:${w.to}:${w.i}`, tr('Wire from {x} to {y}', { x: nameOf(w.from), y: nameOf(w.to) }), tapWire, w.fixed ? null : () => this.change(() => { this.wires.splice(k, 1) }))
        if (this.selWire === k) {
          const m = { x: (a.x + b.x) / 2 + 22, y: (a.y + b.y) / 2 }
          const x = svg('g', { class: 'pg-cx' })
          x.append(svg('circle', { cx: m.x, cy: m.y, r: 13 }), svg('text', { x: m.x, y: m.y + 5, 'text-anchor': 'middle' }, '✕'))
          x.addEventListener('click', ev => { ev.stopPropagation(); this.change(() => { this.wires.splice(k, 1) }) })
          g.append(x)
        }
        s.append(g)
      })
      const portClass = (id, kind, i) => {
        const sel = this.sel, open = kind === 'in' && !this.wireTo(id, i)
        const chosen = sel && sel.kind === kind && sel.id === id && (kind === 'out' || sel.i === i)
        const fit = sel && sel.kind !== kind && (kind === 'in' ? this.fits(sel.id, id, i) : this.fits(id, sel.id, sel.i))
        const cand = sel && sel.kind !== kind && sel.id !== id && fit
        const nat = kind === 'out' ? this.typeOut(id) === 'nat' : this.typeIn(id, i) === 'nat'
        return 'pg-cport' + (nat ? ' pg-cport-nat' : '') + (open ? ' pg-cport-open' : '') + (chosen ? ' pg-cport-sel' : '') + (cand && (kind === 'out' || open) ? ' pg-cport-cand' : '')
      }
      const addPort = (g, id, kind, i = 0) => {
        const q = this.port(id, kind, i)
        const c = svg('circle', { class: portClass(id, kind, i), cx: q.x, cy: q.y, r: kind === 'out' ? 7 : 9, 'data-block': id, 'data-kind': kind, 'data-i': i })
        // (around it a larger circle that is not seen: a finger hits a port of 7 units, on a phone some
        // 11 pixels wide, only now and then, the user; 18 units still keep the two inputs of a gate apart)
        const hit = svg('circle', { class: 'pg-cport pg-cport-hit', cx: q.x, cy: q.y, r: TOUCH() ? 18 : 12, 'data-block': id, 'data-kind': kind, 'data-i': i })
        this.makePort(hit, id, kind, i); g.append(hit)
        this.makePort(c, id, kind, i)
        keyed(c, `port:${id}:${kind}:${i}`, kind === 'out' ? tr('Output of {x}', { x: nameOf(id) }) : id === 'out' ? tr('Output') : tr('Input {i} of {x}', { i: i + 1, x: nameOf(id) }), () => kind === 'out' ? this.tapOut(id) : this.tapIn(id, i))
        if (this.sel && this.sel.kind === kind && this.sel.id === id && (kind === 'out' || this.sel.i === i)) c.setAttribute('aria-pressed', 'true')
        g.append(c)
      }
      // the inputs: a coin each, with its value in the row shown
      this.names.forEach((x, k) => {
        const a = this.inputAt(k), g = svg('g', { class: 'pg-cinput' })
        if (this.random && this.ctl[k]) { s.append(this.waitingCoin(x, k, a, shown ? vals : null, addPort)); return }
        // (a coin on top: the small block of its distribution, with its histogram; its name on the left;
        // in the row shown its value beside it)
        if (this.random) {
          g.append(svg('rect', { class: 'pg-cslot pg-cslot-full pg-cinput-block', x: a.x - 34, y: a.y - 23, width: 68, height: 46, rx: 6 }), distGlyph(this.coins[k], a.x - 34, a.y - 23, 68, 46))
          g.append(svg('text', { class: 'pg-cname', x: a.x - 40, y: a.y + 5, 'text-anchor': 'end' }, `${x} ←`))
          if (shown) { const v = row[k], chip = svg('g', { class: 'pg-gchip pg-gchip-' + v }); chip.append(svg('circle', { cx: a.x + 46, cy: a.y + 12, r: 10 }), svg('text', { class: 'pg-gchip-big', x: a.x + 46, y: a.y + 16, 'text-anchor': 'middle' }, v ? 'T' : 'F')); g.append(chip) }
          g.append(svg('line', { class: 'pg-cinput-stem', x1: a.x, y1: a.y + 23, x2: a.x, y2: a.y + 30 }))
          addPort(g, x, 'out')
          g.addEventListener('click', ev => { if (!ev.target.closest('.pg-cport')) this.tapOut(x) })
          s.append(g); return
        }
        if (this.ctl[k]) g.append(svg('text', { class: 'pg-cname', x: a.x + 30, y: a.y + 5 }, this.random ? `${x} ← ${this.leanCoinOf(k)}` : `${x} ∈ ${this.setOf(k)}`))
        else g.append(svg('text', { class: 'pg-cname', x: a.x, y: a.y - (this.random && this.names.filter((_, j) => !this.ctl[j]).length < 3 ? 26 : 19), 'text-anchor': 'middle' }, this.random && this.names.filter((_, j) => !this.ctl[j]).length < 3 ? `${x} ← ${this.leanCoin(this.coins[k])}` : x))
        // (as in the table below: a circle of the same size with ?, and in the row shown its value, T or F)
        g.append(svg('circle', { class: 'pg-cinput-hit', cx: a.x, cy: a.y, r: 22 }))
        const r = this.random ? 12 : this.outBox().rh <= 20 ? 9 : 12, v = shown ? row[k] : x === 'true' ? true : x === 'false' ? false : null
        const chip = svg('g', { class: 'pg-gchip pg-cinput-chip ' + (v === null ? 'pg-cinput-empty' : 'pg-gchip-' + v) })
        chip.append(svg('circle', { cx: a.x, cy: a.y, r }))
        chip.append(svg('text', { class: r > 9 ? 'pg-gchip-big' : '', x: a.x, y: a.y + (r > 9 ? 4.5 : 3.5), 'text-anchor': 'middle' }, v === null ? '?' : v ? 'T' : 'F'))
        g.append(chip)
        g.append(svg('line', { class: 'pg-cinput-stem', x1: a.x, y1: a.y + r, x2: a.x, y2: a.y + 30 }))
        addPort(g, x, 'out')
        if (this.ctl[k]) addPort(g, x, 'in', 0)
        g.addEventListener('click', ev => { if (!ev.target.closest('.pg-cport')) this.tapOut(x) })
        s.append(g)
      })
      // the gates
      for (const gate of this.gatesOn) {
        const G = GATES[gate.kind], g = svg('g', { class: 'pg-cblock' + (this.selBlock === gate.id ? ' pg-cblock-sel' : '') + (gate.fixed ? ' pg-cblock-fixed' : ''), 'data-id': gate.id, 'data-kind': gate.kind })
        const H = gateH(gate.kind)
        g.append(svg('rect', { x: gate.x - GW / 2, y: gate.y - H / 2, width: GW, height: H, rx: 12 }))
        if (G.slots) g.append(bindInside(gate.maps, gate.x, gate.y, gate.kind, shown && gate.kind === 'bind' ? vals[this.wireTo(gate.id, 0)?.from] : null))
        else { const pic = gatePicture(gate.kind); pic.setAttribute('transform', `translate(${gate.x - 14},${gate.y - 2})`); g.append(pic) }
        for (let i = 0; i < G.n; i++) addPort(g, gate.id, 'in', i)
        addPort(g, gate.id, 'out')
        // the coin at its output, in the row shown
        const v = vals[gate.id]
        if (v !== null && v !== undefined) { const c = coin(v, 13); pose(c, gate.x + GW / 2 - (G.slots ? 18 : 24), G.slots ? gate.y + H / 2 - 16 : gate.y, 1, v); c.classList.add('pg-cval'); g.append(c) }
        if (this.selBlock === gate.id) {
          const x = svg('g', { class: 'pg-cx' })
          x.append(svg('circle', { cx: gate.x + GW / 2 + 4, cy: gate.y - H / 2 - 4, r: 13 }), svg('text', { x: gate.x + GW / 2 + 4, y: gate.y - H / 2 + 1, 'text-anchor': 'middle' }, '✕'))
          x.addEventListener('pointerdown', ev => ev.stopPropagation())
          x.addEventListener('click', ev => { ev.stopPropagation(); this.change(() => { this.gatesOn = this.gatesOn.filter(y => y.id !== gate.id); this.wires = this.wires.filter(w => w.from !== gate.id && w.to !== gate.id) }) })
          g.append(x)
        }
        this.makeGateDraggable(g, gate)
        for (const r of g.querySelectorAll('[data-slot]')) keyed(r, `slot:${gate.id}:${r.dataset.slot}`, tr('Field {t} of {x}', { t: Number(r.dataset.slot) + 1, x: nameOf(gate.id) }), () => { if (!this.sel) this.cycleSlot(gate.id, Number(r.dataset.slot)) })
        keyed(g, `gate:${gate.id}`, nameOf(gate.id), () => this.tapGate(gate.id),
          gate.fixed ? null : () => this.change(() => { this.gatesOn = this.gatesOn.filter(y => y.id !== gate.id); this.wires = this.wires.filter(w => w.from !== gate.id && w.to !== gate.id) }),
          (dx, dy) => this.change(() => { const x = this.block(gate.id), c = this.clamp({ x: x.x + 20 * dx, y: x.y + 20 * dy }, gate.kind); x.x = c.x; x.y = c.y }))
        s.append(g)
      }
      // the output
      const o = this.outAt, og = svg('g', { class: 'pg-coutput' })
      if (this.random) {
        const b = this.outBox(), x0 = b.x - b.w / 2, t = this.target, d = this.dist(), { cw, rh } = b
        og.append(svg('rect', { class: 'pg-cbox', x: x0, y: b.top, width: b.w, height: b.h, rx: 14 }))
        const { rhT } = b, top1 = b.top + 12 + b.hist + rh
        const cx = k => x0 + 84 + cw / 2 + k * cw, y = i => (i === 0 ? b.top + 12 + b.hist + rh / 2 : top1 + rhT / 2 + (i - 1) * rhT) + 4
        const text = (x, yy, s, cls, anchor = 'middle') => og.append(svg('text', { class: cls, x, y: yy, 'text-anchor': anchor }, s))
        // the histogram
        const base = b.top + 8 + b.hist, hh = b.hist - 6, bw = Math.min(26, cw - 14)
        og.append(svg('line', { class: 'pg-chist-axis', x1: x0 + 80, y1: base, x2: x0 + b.w - 8, y2: base }))
        const val = m => { try { const v = m?.value(P); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null } catch { return null } }
        b.keys.forEach((k, j) => {
          const tv = val((t.mass.get(k) ?? ZERO).plain()), dmk = d && d.space === t.space ? (d.mass.get(k) ?? ZERO) : null, dv = dmk ? val(dmk.plain()) : null
          if (dv !== null) og.append(svg('rect', { class: 'pg-chist-out' + (k === 'true' || k === 'false' ? ' pg-chist-' + k : ''), x: cx(j) - bw / 2, y: base - dv * hh, width: bw, height: dv * hh }))
          if (tv !== null) og.append(svg('rect', { class: 'pg-chist-target', x: cx(j) - bw / 2, y: base - tv * hh, width: bw, height: tv * hh }))
        })
        text(x0 + 10, y(0), tr('value'), 'pg-tlabel', 'start')
        text(x0 + 10, y(1), tr('Target'), 'pg-tlabel pg-tlabel-target', 'start')
        text(x0 + 10, y(2), tr('Output'), 'pg-tlabel', 'start')
        og.append(svg('line', { class: 'pg-gsep', x1: x0 + 8, y1: b.top + 12 + b.hist + rh + 2, x2: x0 + b.w - 8, y2: b.top + 12 + b.hist + rh + 2 }))
        // (long masses in narrow columns: a smaller font)
        const piece = s => (b.lines > 1 ? massLines(s) : [s])
        const longest = Math.max(...b.keys.flatMap(k => piece(String(t.mass.get(k) ?? ZERO)).map(x => x.length)))
        const fs = Math.max(7, Math.min(12, Math.floor((cw - 4) / (longest * 0.62))))
        const textM = (x, yy, s, cls) => {
          const ls = piece(s), te = svg('text', { class: cls, x, y: yy - (ls.length - 1) * MASS_LH / 2, 'text-anchor': 'middle' })
          ls.forEach((l, i) => te.append(svg('tspan', { x, dy: i ? MASS_LH : 0 }, l)))
          te.style.fontSize = fs + 'px'; og.append(te)
        }
        b.keys.forEach((k, j) => {
          const tm = t.mass.get(k) ?? ZERO
          text(cx(j), y(0), String(k), 'pg-tmass')
          textM(cx(j), y(1), String(tm), 'pg-tmass pg-tmass-target')
          const dm = d && d.space === t.space ? (d.mass.get(k) ?? ZERO) : null
          textM(cx(j), y(2), dm ? String(dm.plain()) : '·', 'pg-tmass ' + (dm ? (dm.eq(tm) ? 'pg-tmass-ok' : 'pg-tmass-bad') : ''))
        })
        if (shown && vals.out !== null && vals.out !== undefined) { const j = b.keys.indexOf(String(vals.out)); if (j >= 0) og.insertBefore(svg('rect', { class: 'pg-gused-col', x: cx(j) - cw / 2, y: b.top + 6, width: cw, height: b.h - 12, rx: 7 }), og.children[1]) }
      } else {
        // the target, as a map: a column for each row (the values of the inputs above the line),
        // the target below, and what the circuit gives
        const b = this.outBox(), x0 = b.x - b.w / 2, outs = this.outputs(), n = this.names.length
        og.append(svg('rect', { class: 'pg-cbox', x: x0, y: b.top, width: b.w, height: b.h, rx: 14 }))
        const { cw, rh } = b, r = rh <= 20 ? 9 : 12
        const cx = k => x0 + 84 + cw / 2 + k * cw, yIn = i => b.top + 14 + rh / 2 + i * rh, ySep = b.top + 14 + n * rh + 5, yT = ySep + rh / 2 + 8, yO = yT + rh + 4
        if (shown) og.append(svg('rect', { class: 'pg-gused-col', x: cx(this.row) - cw / 2, y: b.top + 6, width: cw, height: b.h - 12, rx: 7 }))
        const label = (y, t, cls = '') => og.append(svg('text', { class: 'pg-tlabel ' + cls, x: x0 + 10, y: y + 4 }, t))
        const chip = (x, y, v, cls = '') => {
          const c = svg('g', { class: 'pg-gchip pg-gchip-' + (v === null ? 'none' : typeof v === 'number' ? 'num' : v) + ' ' + cls })
          c.append(svg('circle', { cx: x, cy: y, r: v === null ? 4 : r }))
          if (v !== null) c.append(svg('text', { class: r > 9 ? 'pg-gchip-big' : '', x, y: y + (r > 9 ? 4.5 : 3.5), 'text-anchor': 'middle' }, typeof v === 'number' ? String(v) : v ? 'T' : 'F'))
          og.append(c)
        }
        // (a row not in the target: a dash; a row that falls away by the wires: faded, no output)
        const dash = (x, y, cls = '') => og.append(svg('text', { class: 'pg-gdash ' + cls, x, y: y + 5, 'text-anchor': 'middle' }, '–'))
        const there = this.rows.map(r => this.present(r))
        this.names.forEach((nm, i) => { label(yIn(i), nm); this.rows.forEach((r, k) => chip(cx(k), yIn(i), r[i], there[k] === false ? 'pg-gchip-gone' : '')) })
        og.append(svg('line', { class: 'pg-gsep', x1: x0 + 8, y1: ySep, x2: x0 + b.w - 8, y2: ySep }))
        label(yT, tr('Target'), 'pg-tlabel-target')
        this.rows.forEach((r, k) => { const w = this.want(k); if (w === null) dash(cx(k), yT, 'pg-gdash-target'); else chip(cx(k), yT, w) })
        label(yO, tr('Output'))
        this.rows.forEach((r, k) => {
          const ok = outs[k] === null || there[k] === null ? '' : this.rowOk(k, outs) ? 'pg-gchip-ok' : 'pg-gchip-bad'
          if (there[k] === false) dash(cx(k), yO, ok); else chip(cx(k), yO, outs[k], ok)
        })
        // (tap a column: its values on the board; again: hidden)
        this.rows.forEach((r, k) => {
          const hit = svg('rect', { class: 'pg-ccol-hit', x: cx(k) - cw / 2, y: b.top + 6, width: cw, height: b.h - 12 })
          // (while the output has no wire, a tap on the box chooses its input, for a wire to it, in either order)
          hit.addEventListener('click', ev => { if (this.sel || !this.wireTo('out', 0)) return; ev.stopPropagation(); this.row = this.row === k ? null : k; this.render() })
          keyed(hit, `col:${k}`, tr('Row {k} on the board', { k: k + 1 }), () => { if (this.sel || !this.wireTo('out', 0)) return; this.row = this.row === k ? null : k; this.render() })
          og.append(hit)
        })
      }
      addPort(og, 'out', 'in', 0)
      og.addEventListener('click', ev => { if (!ev.target.closest('.pg-cport')) this.tapIn('out', 0) })
      s.append(og)

      // the truth table (and with coins: the mass of each row, and the distribution)
      const outs = this.outputs()
      const table = el('table', 'pg-truth')
      const head = el('tr')
      for (const x of this.names) head.append(el('th', '', x))
      if (this.random) head.append(el('th', '', tr('P(row)')))
      if (!this.random) head.append(el('th', 'pg-truth-target', tr('Target')))
      head.append(el('th', '', tr('Output')))
      table.append(head)
      const chip = v => el('span', 'pg-tf pg-tf-' + (v === null ? 'none' : typeof v === 'number' ? 'num' : v), v === null ? '·' : typeof v === 'number' ? String(v) : v ? 'T' : 'F')
      this.rows.forEach((r, k) => {
        const want = this.want(k), got = outs[k]
        const tr_ = el('tr', (k === this.row ? 'pg-truth-sel ' : '') + (this.random ? (got ? 'pg-truth-true' : '') : got === null ? '' : got === want ? 'pg-truth-ok' : 'pg-truth-bad'))
        for (const v of r) { const td = el('td'); td.append(chip(v)); tr_.append(td) }
        if (this.random) tr_.append(el('td', 'pg-truth-p', String(this.mass(r) ?? '?')))
        if (!this.random) { const td = el('td', 'pg-truth-target'); td.append(chip(want)); tr_.append(td) }
        const td = el('td'); td.append(chip(got)); tr_.append(td)
        tr_.addEventListener('click', () => { this.row = this.row === k ? null : k; this.render() })
        table.append(tr_)
      })
      // (the side: the table, and the target; one above the other beside the board, side by side below it)
      // (below the board, closed at first: the board, with the target at its bottom, is what counts —
      // the user)
      const side = el('details', 'pg-cside'), sideA = el('div', 'pg-cside-a'), sideB = el('div', 'pg-cside-b')
      side.open = !!this.sideOpen
      side.addEventListener('toggle', () => { this.sideOpen = side.open; this.fit() })
      const sideBody = el('div', 'pg-cside-body'); sideBody.append(sideA, sideB)
      side.append(el('summary', '', tr('Rows and masses')), sideBody)
      // (the values on the board: tap a row of the table, or a column of the output box)
      if (this.random) sideA.append(table, el('div', 'pg-truth-note', tr('Tap a row to see its trials on the board.')))
      if (this.random) {
        const d = this.dist()
        if (d) {
          // the mass at true: the masses of the rows where the output is true, added up
          // (for each point of the output: the masses of its rows, added up)
          for (const k of axis(d.space, [...d.mass.keys()]).filter(k => d.space === 'bool' ? k === 'true' : true)) {
            const terms = this.rows.filter((r, j) => String(outs[j]) === k).map(r => String(this.mass(r)))
            sideB.append(el('div', 'pg-truth-sum', `P(${tr('Output')} = ${k}) = ${terms.length ? terms.join(' + ') : '0'}${terms.length > 1 ? ' = ' + (d.mass.get(k) ?? ZERO).plain() : ''}`))
          }
          sideB.append(targetChart([{ dist: d }], tr('Output'), 'pg-out-svg'))
        }
        sideB.append(targetChart([{ dist: this.target }]), el('div', 'pg-truth-note', tr('The mass of each output: the sum of P over its rows.')))
        const slider = el('label', 'pg-slider'), input = el('input')
        input.type = 'range'; input.min = '0.05'; input.max = '0.95'; input.step = '0.05'; input.value = String(P)
        input.addEventListener('input', () => { P = Number(input.value); try { localStorage.setItem('fg:p', input.value) } catch {}; this.render() })
        slider.append(`${tr('the picture for p =')} ${P.toFixed(2)} `, input)
        sideB.append(slider)
      }
      const rowEl = el('div', 'pg-row pg-crow')
      const zoomed = this.zoomBox(s)
      // (on the stage: no table of rows and masses, the user; the slider for p is in the tool bar)
      if (this.random) rowEl.append(zoomed, ...(STAGE ? [] : [side]))
      else { const col = el('div', 'pg-cboard-col'); col.append(zoomed); rowEl.append(col) }
      this.fitting = { s: zoomed, box: this.random ? zoomed : rowEl.firstChild, bar: null }

      const moves = el('div', 'pg-moves')
      for (const kind of this.paletteKinds) {
        const b = el('button', 'pg-move pg-gate-item')
        b.append(gateIcon(kind)); b.title = kind.startsWith('dist:') ? distName(kind.slice(5)) : tr(kind.startsWith('map:') ? MAPS[kind.slice(4)].label : GATES[kind].label)
        b.type = 'button'; b.dataset.move = kind; b.dataset.fk = `move:${kind}`; b.setAttribute('aria-label', b.title)
        this.makePaletteDraggable(b, kind)
        moves.append(b)
      }
      const tools = el('div', 'pg-tools')
      const undo = el('button', 'pg-tool', '↶ ' + tr('Undo')), reset = el('button', 'pg-tool', '⟲ ' + tr('Start over'))
      undo.type = reset.type = 'button'
      undo.disabled = !this.canUndo; reset.disabled = !this.gatesOn.length && !this.wires.length
      undo.addEventListener('click', () => this.undo()); reset.addEventListener('click', () => this.reset())
      tools.append(undo, reset)
      this.info = el('div', 'pg-info', '')
      if (this.flashed && Date.now() - this.flashed.at < 1500) this.flash(this.flashed.text, true)
      const ln = el('div', 'pg-lean-state')
      ln.append(el('span', 'pg-lean-label', tr('Lean:') + ' '), el('code', '', this.leanState()))
      // (with coins: what the target is, a distribution; without: the hint at the game piece says it)
      const task = el('div', 'pg-task')
      if (this.random) task.append(el('b', '', tr('Task: build a circuit whose output has the distribution of the target.')))
      this.picture = rowEl
      const parts = [...(this.random ? [task] : []), rowEl, this.info, ln, el('div', 'pg-moves-head', tr('Gates')), moves, tools]
      // the proof is about the circuit built (without coins)
      if (done && !this.random && this.proof && !this.shape) this.proof.setStatement(this.statement())
      // (on the stage the status line, the green frame and Next say it: nothing new below the board, so
      // that nothing moves when the level is solved)
      if (done && !STAGE) {
        const box = el('div', 'pg-solved')
        box.append(el('div', 'pg-solved-head', tr('goals accomplished 🎉')))
        {
          box.append(el('div', 'pg-solved-lean-head', tr(this.random ? 'In Lean, for every p:' : 'In Lean:')))
          box.append(el('pre', 'pg-lean', this.random ? `${this.leanState()}\n  -- ${tr('Ber: true with probability')} ${(this.target.mass.get('true') ?? ZERO).plain()}` : `${this.proof?.lemma ? theoremHead(this.proof.lemma) : 'example'} ${this.shape ? this.root.dataset.proof.replace(/⟦[^⟧]*⟧/g, '▢') : this.statement()}`))
        }
        const next = el('button', 'pg-next', tr('Next ›'))
        next.type = 'button'
        next.addEventListener('click', () => this.onNext?.())
        box.append(next)
        parts.push(box)
      }
      showBoard(this, parts)
      // (zoomed in: where the board was scrolled to stays)
      if (this.zoomWrap && this.zoomAt) { this.zoomWrap.scrollLeft = this.zoomAt.x; this.zoomWrap.scrollTop = this.zoomAt.y }
      this.fit()
    }
    // The board in a frame that can be zoomed, as a picture on a phone: two fingers spread it (or ＋
    // and −), one finger moves it in the frame. The frame keeps its size, so nothing around it moves.
    zoomBox(s) {
      const box = el('div', 'pg-czoom-box'), wrap = el('div', 'pg-czoom')
      this.zoom ??= 1
      wrap.style.aspectRatio = `${this.CW} / ${this.CH}`
      wrap.style.setProperty('--pg-zoom', String(this.zoom))
      wrap.classList.toggle('pg-zoomed', this.zoom > 1)
      wrap.append(s); this.zoomWrap = wrap
      wrap.addEventListener('scroll', () => { this.zoomAt = { x: wrap.scrollLeft, y: wrap.scrollTop } })
      // to the zoom z, the point (cx, cy) of the frame (on the screen) staying where it is
      const set = (z, cx, cy) => {
        z = Math.min(4, Math.max(1, z))
        const r = wrap.getBoundingClientRect()
        cx ??= r.left + r.width / 2; cy ??= r.top + r.height / 2
        const ux = (cx - r.left + wrap.scrollLeft) / this.zoom, uy = (cy - r.top + wrap.scrollTop) / this.zoom
        this.zoom = Math.abs(z - 1) < 0.04 ? 1 : z
        wrap.style.setProperty('--pg-zoom', String(this.zoom)); wrap.classList.toggle('pg-zoomed', this.zoom > 1)
        wrap.scrollLeft = ux * this.zoom - (cx - r.left); wrap.scrollTop = uy * this.zoom - (cy - r.top)
        this.zoomAt = { x: wrap.scrollLeft, y: wrap.scrollTop }
        out.disabled = this.zoom <= 1; one.hidden = this.zoom <= 1
      }
      let pin = null
      const two = e => { const [a, b] = e.touches; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 } }
      wrap.addEventListener('touchstart', e => {
        if (e.touches.length !== 2) return
        e.preventDefault(); this.pinching = true
        pin = { ...two(e), z: this.zoom }
      }, { capture: true, passive: false })
      wrap.addEventListener('touchmove', e => {
        if (!pin || e.touches.length !== 2) return
        e.preventDefault()
        const t = two(e)
        set(pin.z * t.d / pin.d, t.x, t.y)
        // (and moved, as the two fingers move)
        wrap.scrollLeft -= t.x - pin.x; wrap.scrollTop -= t.y - pin.y; pin.x = t.x; pin.y = t.y
        this.zoomAt = { x: wrap.scrollLeft, y: wrap.scrollTop }
      }, { capture: true, passive: false })
      const end = e => { if (e.touches.length < 2 && pin) { pin = null; this.pinchedAt = Date.now(); setTimeout(() => { this.pinching = false }, 0) } }
      wrap.addEventListener('touchend', end, { capture: true }); wrap.addEventListener('touchcancel', end, { capture: true })
      const btns = el('div', 'pg-zoom-btns')
      const inn = el('button', 'pg-zoom-btn', '＋'), out = el('button', 'pg-zoom-btn', '−'), one = el('button', 'pg-zoom-btn pg-zoom-one', '1×')
      for (const [b, t] of [[inn, tr('Zoom in')], [out, tr('Zoom out')], [one, tr('Whole board')]]) { b.type = 'button'; b.title = t; b.setAttribute('aria-label', t) }
      inn.addEventListener('click', () => set(this.zoom * 1.5)); out.addEventListener('click', () => set(this.zoom / 1.5))
      one.addEventListener('click', () => set(1))
      out.disabled = this.zoom <= 1; one.hidden = this.zoom <= 1
      btns.append(inn, out, one)
      box.append(wrap, btns)
      return box
    }
    // (a finger of two that spread the board: no drag, no tap)
    get pinched() { return this.pinching || Date.now() - (this.pinchedAt ?? 0) < 350 }
    // the board as large as fits: its top (the coins) and its bottom (the target) both on the screen,
    // whatever its size; again when the space changes
    fit() {
      const f = this.fitting
      if (!f?.s.isConnected) return
      let sc = f.s.parentElement
      while (sc && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement
      if (!sc) return
      if (!this.fitObs) { this.fitObs = new ResizeObserver(() => this.fit()); this.fitObs.observe(sc) }
      if (!sc.clientHeight) return
      const top = f.s.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop
      const avail = sc.clientHeight - top - (f.bar ? f.bar.offsetHeight + 8 : 0) - 10
      // (at most as large as drawn: larger, the pieces were too large, the user)
      const cap = this.CW
      const w = Math.max(180, Math.min(cap, Math.floor(avail * this.CW / this.CH)))
      f.box.style.maxWidth = `${w}px`
      // On a phone the frame goes from edge to edge of the screen, but the board in it is at first only
      // as large as its top and its bottom both show (the user: else one does not know what to do);
      // zoomed in, it fills the frame's whole width.
      const wrap = f.s.querySelector('.pg-czoom')
      if (PHONE() && wrap) {
        const W = f.s.clientWidth || this.CW
        const sum = f.s.parentElement?.querySelector(':scope > .pg-cside > summary')?.offsetHeight ?? 0
        const h = Math.max(120, Math.min(avail - (sum ? sum + 34 : 0), W * this.CH / this.CW))
        wrap.style.aspectRatio = 'auto'; wrap.style.height = `${Math.floor(h)}px`
        wrap.style.setProperty('--pg-boardw', `${Math.min(W, Math.floor(h * this.CW / this.CH))}px`)
        f.s.style.setProperty('--pg-fitw', '100%')
      } else {
        if (wrap) { wrap.style.aspectRatio = `${this.CW} / ${this.CH}`; wrap.style.height = ''; wrap.style.removeProperty('--pg-boardw') }
        f.s.style.setProperty('--pg-fitw', `${w}px`)
        // (the expandable below the board: its first line stays on the screen, below the target)
        const side = f.s.parentElement?.querySelector(':scope > .pg-cside')
        if (side) {
          const sum = side.querySelector('summary')?.offsetHeight ?? 0
          const w2 = Math.max(180, Math.min(cap, Math.floor((avail - sum - 24) * this.CW / this.CH)))
          f.box.style.maxWidth = `${w2}px`; f.s.style.setProperty('--pg-fitw', `${w2}px`)
        }
      }
    }
  }
  // a wire, from an output (above) to an input (below)
  const wirePath = (a, b) => {
    const dy = Math.max(30, Math.abs(b.y - a.y) / 2)
    // (into an input at the left side of a gate: from the left)
    if (b.side === 'left') { const dx = Math.max(40, Math.abs(b.x - a.x) / 2); return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x - dx},${b.y} ${b.x},${b.y}` }
    if (b.side === 'right') { const dx = Math.max(40, Math.abs(b.x - a.x) / 2); return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x + dx},${b.y} ${b.x},${b.y}` }
    return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`
  }

  // ---------------------------------------------------------------- the proof

  // The namespace Lean's dot looks in after a hypothesis of this type (its last part: `s.Finite` and
  // `Set.Finite` give Finite, `a ⊆ b` Subset, `G →* H` MonoidHom); null for a function or a ∀.
  function dotHead(type) {
    type = type.trim()
    if (/^∀ᶠ/.test(type)) return 'Eventually'
    if (/^∃ᶠ/.test(type)) return 'Frequently'
    if (/^∃/.test(type)) return 'Exists'
    if (/^¬/.test(type)) return 'Not'
    // (the operators outside parentheses, the weakest first)
    let depth = 0, flat = ''
    for (const ch of type) { if ('([{⟨'.includes(ch)) depth++; flat += depth ? ' ' : ch; if (')]}⟩'.includes(ch)) depth-- }
    for (const [op, head] of [[' ↔ ', 'Iff'], [' → ', null], [' ∨ ', 'Or'], [' ∧ ', 'And'], [' = ', 'Eq'], [' ≠ ', 'Ne'], [' ≤ ', 'le'], [' < ', 'lt'],
      [' ∈ ', 'mem'], [' ⊆ ', 'Subset'], [' →o ', 'OrderHom'], [' →+* ', 'RingHom'], [' →* ', 'MonoidHom'], [' →+ ', 'AddMonoidHom'], [' ≃ ', 'Equiv']])
      if (flat.includes(op)) return head
    const name = /^[\p{L}_][\p{L}\p{N}_.']*/u.exec(type)?.[0]
    return name ? name.split('.').pop() : null
  }

  // The second part of a level, as in the Natural Number Game: once the board is solved, its statement
  // is to be proved in Lean, one tactic after another (`/start` and `/check` of the bridge, in the
  // context Lean/Rules.lean). The inventory holds the tactics and rules introduced so far (by the
  // number of the level, `"2.3"`) and the lemmas proved in earlier levels; a line that uses anything
  // else is refused before Lean sees it.

  // The box of a chip under the mouse: one for the page, over everything, below the chip (above it
  // when there is no room below); gone when the mouse leaves the chip or the inventory is drawn anew.
  // The game's simp: `simp [h]` goes to Lean as `simp only [the game's simp rules, h]`, so that it uses
  // exactly the rules marked simp in the inventory (Lean's own simp set would prove the monad laws and
  // more by itself). Its rules: those of the inventory (SIMP_ITEMS, once in it: what the player proved
  // or was given), and the unfolding of notation (SIMP_ALWAYS); never a rule new in the level, which is
  // to be used by hand first.
  // (the training worlds: their levels show all that the world brought so far, not only what the
  // solution uses)
  const TRAINING_WORLDS = new Set()
  const TRAINING_STRICT = new Set()
  // the worlds where a proof is normalised after each line (Proof.toLean)
  // (in Hypergeometric, after `intro`, Lean's `(fun s => (s.toLeft, s.toRight)) s` reads `(s.toLeft, s.toRight)`,
  // and its `.1` `s.toLeft`: `dsimp only` reduces them)
  const NORM_WORLDS = new Map()
  // (theorems that a world always shows, once earned, whatever its solutions use: in Discrete and Bernoulli,
  // bool_ext, as it is so often about two distributions being equal, the user)
  // (Binomial: the monad laws in every level, once earned, the user)
  const MONAD_LAWS = ['dirac_bind', 'bind_dirac', 'bind_bind', 'map_dirac', 'bind_dirac_eq_map', 'map_bind', 'bind_map']
  const WORLD_ALWAYS = {}
  // (the rules a world keeps out of the game's simp: in Multi-Stage Experiments, Ber_bind_apply (proved in
  // Bernoulli) would do every level by itself, without the split by the first trial with bind_true that the
  // world teaches; as a rule for rw it stays)
  const SIMP_WITHOUT = {}
  // (rules of the game's simp in one world only: Hypergeometric, its bookkeeping of lists; Binomial has
  // the same list rules for rw; a name with ↓ is a simproc of Lean, always there; these are in simp even
  // in the level that brings them: the user 2026-12-14, simp for the bookkeeping)
  const SIMP_WORLD = {}
  // (the game's notation for the sets of sets of Building Filters: words, but no names to refuse)
  const NOTATION_WORDS = new Set(['𝓟ˢ', 'cofiniteˢ', 'atTopˢ', 'mapˢ'])
  const SIMP_ITEMS = ['mem_inter_iff', 'mem_preimage', 'mem_univ', 'mem_principalSets', 'mem_cofiniteSets', 'mem_atTopSets', 'compl_univ', 'compl_inter']
  // (and_self, and_true, true_and: a review of 2026-12-11 had `True ∧ True` left over after simp, with
  // neither constructor nor trivial at hand; Lean's simp closes it)
  const SIMP_ALWAYS = ['Function.comp_apply', 'id_eq', 'Nat.bodd_succ', 'and_self', 'and_true', 'true_and']
  const SIMP = new Set([...SIMP_ITEMS, ...SIMP_ALWAYS])
  // the head of a level's lemma: `@[simp] theorem` for a lemma that later goes into the game's simp
  // the tactic a part of a line starts with: one of the inventory's (`simp only` and `norm_num` are
  // named only to be refused: they are not in it)
  let TACTIC_RE = null
  const TACTIC_HEAD = () => TACTIC_RE ??= new RegExp(`^(${['simp only', 'norm_num', ...INVENTORY.filter(i => i.kind === 'tactic' && i.name !== '<;>').map(i => i.name)]
    .sort((x, y) => y.length - x.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=\\s|\\[|$)`)
  // (the switch ↑: of the tool bar: Lean writes the type at every arrow, (↑p : ℝ≥0∞) or (↑p : ℝ); the
  // statement goes to Lean with the option, and the goals come back with it. From [0, 1] on, where the
  // numbers of I become masses (back since 2026-12-08, the user))
  const TYPES_WORLDS = new Set()
  const typesHere = () => TYPES_WORLDS.has(document.querySelector('.pg-level')?.dataset.world)
  const typesOn = () => { if (!typesHere()) return false; try { return localStorage.getItem('fg:types') === '1' } catch { return false } }
  const leanStatement = s => `${typesOn() ? 'set_option pp.coercions.types true in\n' : ''}example ${s}`
  // (with the option, a variable p : I reads p : (↑I : Type); back to ↑I)
  // (and a mass as the statements write it: `Ber p {true}`, `f true {x}`, not Lean's `(Ber p) {true}`; the
  // brackets stay around a move or a block, `(P.map f) {true}`)
  // (since 2026-12-11 also `hypergeometric t f (k + m) {k}`, `urnSeq t f n {l}`, `uniformOn ↑S ↑T`: a name with words,
  // arrows and bracketed terms as its arguments)
  // (the instances of a type, as [Fintype α] or inst✝ : DecidableEq α, are not shown: only Lean needs
  // them, the user, 2026-12-12; the statement keeps them for Lean)
  const HIDDEN_INST = /\s*\[(?:Fintype|DecidableEq|MeasurableSpace|DiscreteMeasurableSpace|MeasurableSingletonClass|DecidablePred) [^\[\]]*\]/g
  const cleanGoal = g => g.replace(/^inst✝\S* : .*\n/gm, '').replace(/\(↑(\w+) : Type\)/g, '↑$1').replace(/\(([a-zA-Z]\w*(?: (?:↑?\w+|↑?\([^()]*\)))+)\) (\{|↑)/g, '$1 $2')
  // (the pictures of the worlds' intros: beside the text on a large screen, above it on a phone)
  const ARROW = '<defs><marker id="pg-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2b3b58"/></marker></defs>'
  const WORLD_ART = {
    'ENNReal': `<svg viewBox="0 0 360 260" role="img" aria-label="[0, ∞]">${ARROW}
      <line x1="30" y1="120" x2="262" y2="120" stroke="#1f2b42" stroke-width="3"/>
      <line x1="270" y1="120" x2="300" y2="120" stroke="#1f2b42" stroke-width="3" stroke-dasharray="3 6"/>
      ${[0, 1, 2, 3].map(k => `<line x1="${40 + 70 * k}" y1="112" x2="${40 + 70 * k}" y2="128" stroke="#1f2b42" stroke-width="2"/><text x="${40 + 70 * k}" y="150" text-anchor="middle" class="pg-art-num">${k}</text>`).join('')}
      <circle cx="330" cy="120" r="9" fill="#3f5378"/><text x="330" y="100" text-anchor="middle" class="pg-art-num">∞</text>
      <path d="M110,100 C95,60 55,60 42,100" fill="none" stroke="#c0392b" stroke-width="2.5" marker-end="url(#pg-ah)"/>
      <line x1="30" y1="96" x2="30" y2="134" stroke="#c0392b" stroke-width="4"/>
      <text x="76" y="50" text-anchor="middle" class="pg-art-label">1 − 2 = 0</text>
      <path d="M180,160 C220,225 300,225 328,136" fill="none" stroke="#2b3b58" stroke-width="2.5" marker-end="url(#pg-ah)"/>
      <text x="252" y="232" text-anchor="middle" class="pg-art-label">∞ + a = ∞</text>
    </svg>`,
    'Unit-Interval': `<svg viewBox="0 0 360 260" role="img" aria-label="p and σ p in [0, 1]">${ARROW}
      <line x1="40" y1="130" x2="320" y2="130" stroke="#1f2b42" stroke-width="4"/>
      <line x1="40" y1="118" x2="40" y2="142" stroke="#1f2b42" stroke-width="3"/><line x1="320" y1="118" x2="320" y2="142" stroke="#1f2b42" stroke-width="3"/>
      <text x="40" y="166" text-anchor="middle" class="pg-art-num">0</text><text x="320" y="166" text-anchor="middle" class="pg-art-num">1</text>
      <line x1="180" y1="70" x2="180" y2="190" stroke="#5c6b88" stroke-width="1.5" stroke-dasharray="4 5"/>
      <circle cx="124" cy="130" r="8" fill="#2e6fb8"/><text x="124" y="166" text-anchor="middle" class="pg-art-label">p</text>
      <circle cx="236" cy="130" r="8" fill="#3f5378"/><text x="236" y="166" text-anchor="middle" class="pg-art-label">σ p</text>
      <path d="M130,112 C150,70 210,70 230,112" fill="none" stroke="#2b3b58" stroke-width="2.5" marker-end="url(#pg-ah)"/>
      <text x="180" y="62" text-anchor="middle" class="pg-art-label">σ</text>
      <path d="M40,200 L40,210 L124,210 L124,200" fill="none" stroke="#2e6fb8" stroke-width="2"/><text x="82" y="234" text-anchor="middle" class="pg-art-num">p</text>
      <path d="M236,200 L236,210 L320,210 L320,200" fill="none" stroke="#2e6fb8" stroke-width="2"/><text x="278" y="234" text-anchor="middle" class="pg-art-num">p</text>
      <path d="M40,190 L40,180" fill="none"/>
    </svg>`,
  }
  // (portraits from Wikimedia Commons, 300 px, in img/ of the site: the person, a sentence, the credit)
  const C = 'https://commons.wikimedia.org/wiki/File:'
  const PD = { en: 'public domain', de: 'gemeinfrei' }
  const PORTRAITS = {
    'Sets': { img: 'zermelo.jpg', name: "Ernst Zermelo", life: '1871–1953',
      en: { at: "Born in Berlin, professor in Zurich, from 1926 in Freiburg, died in Freiburg.", world: "In 1908 he gave the first axioms of set theory." },
      de: { at: "Geboren in Berlin, Professor in Zürich, ab 1926 in Freiburg, gestorben in Freiburg.", world: "1908 gab er die ersten Axiome der Mengenlehre an." },
      by: { en: "photo, 1900s", de: "Foto, 1900er Jahre" }, lic: PD, src: C + "Ernst_Zermelo_1900s.jpg" },
    'Filters': { img: 'cartan.jpg', name: "Henri Cartan", life: '1904–2008',
      en: { at: "Born in Nancy, professor in Strasbourg and Paris, a founder of Bourbaki, died in Paris at 104.", world: "He introduced filters in 1937, in two short notes: the sets that are large enough." },
      de: { at: "Geboren in Nancy, Professor in Straßburg und Paris, einer der Gründer von Bourbaki, gestorben mit 104 Jahren in Paris.", world: "Er führte 1937 die Filter ein, in zwei kurzen Noten: die Mengen, die groß genug sind." },
      by: { en: "Konrad Jacobs, 1968, cropped", de: "Konrad Jacobs, 1968, zugeschnitten" }, lic: { en: 'CC BY-SA 2.0 de', de: 'CC BY-SA 2.0 de' }, src: C + "Henri_Cartan.jpg" },
    'Order': { img: 'schroeder.jpg', name: "Ernst Schröder", life: '1841–1902',
      en: { at: "Born in Mannheim, professor in Karlsruhe, died in Karlsruhe.", world: "His Algebra der Logik (1890–1905) gave the first exposition of abstract lattice theory, before lattices had their name." },
      de: { at: "Geboren in Mannheim, Professor in Karlsruhe, gestorben in Karlsruhe.", world: "Seine Algebra der Logik (1890–1905) enthält die erste Darstellung der abstrakten Verbandstheorie, bevor Verbände ihren Namen hatten." },
      by: { en: "photo, cropped", de: "Foto, zugeschnitten" }, lic: PD, src: C + "Ernst_schroeder.jpg" },
    'Eventually': { img: 'moore.jpg', name: "E. H. Moore", life: '1862–1932',
      en: { at: "Born in Marietta, Ohio, professor at the University of Chicago, died in Chicago.", world: "With H. L. Smith (1922) he defined limits along a directed set, the nets; filters say the same with sets: eventually." },
      de: { at: "Geboren in Marietta, Ohio, Professor an der University of Chicago, gestorben in Chicago.", world: "Mit H. L. Smith (1922) definierte er Grenzwerte entlang einer gerichteten Menge, die Netze; Filter sagen dasselbe mit Mengen: schließlich." },
      by: { en: "photo", de: "Foto" }, lic: PD, src: C + "Moore_Eliakim_2.jpeg" },
    'Map': { img: 'frechet.jpg', name: "Maurice Fréchet", life: '1878–1973',
      en: { at: "Born in Maligny, professor in Poitiers, Strasbourg and Paris, died in Paris.", world: "His thesis (1906) introduced metric spaces and limits in them; the name metric space is Hausdorff's." },
      de: { at: "Geboren in Maligny, Professor in Poitiers, Straßburg und Paris, gestorben in Paris.", world: "Seine Dissertation (1906) führte die metrischen Räume und Grenzwerte in ihnen ein; den Namen metrischer Raum gab Hausdorff." },
      by: { en: "photo", de: "Foto" }, lic: PD, src: C + "Frechet.jpeg" },
    'Continuity': { img: 'weierstrass.jpg', name: "Karl Weierstraß", life: '1815–1897',
      en: { at: "Born in Ostenfelde in Westphalia, a schoolteacher for fifteen years, from 1856 in Berlin, died in Berlin.", world: "He made the definition of continuity exact: for every ε there is a δ." },
      de: { at: "Geboren in Ostenfelde in Westfalen, fünfzehn Jahre lang Gymnasiallehrer, ab 1856 in Berlin, gestorben in Berlin.", world: "Er machte die Definition der Stetigkeit exakt: Zu jedem ε gibt es ein δ." },
      by: { en: "portrait, cropped", de: "Porträt, zugeschnitten" }, lic: PD, src: C + "Karl_Weierstrass.jpg" },
    'Limits': { img: 'cauchy.jpg', name: "Augustin-Louis Cauchy", life: '1789–1857',
      en: { at: "Born in Paris, professor at the École polytechnique, in exile in Turin and Prague from 1830 to 1838, died in Sceaux.", world: "His Cours d'analyse (1821) built analysis on limits." },
      de: { at: "Geboren in Paris, Professor an der École polytechnique, 1830 bis 1838 im Exil in Turin und Prag, gestorben in Sceaux.", world: "Sein Cours d'analyse (1821) baute die Analysis auf Grenzwerten auf." },
      by: { en: "Jean Roller, c. 1840", de: "Jean Roller, um 1840" }, lic: PD, src: C + "French_School_-_Portrait_of_Augustin-Louis_Cauchy_(1789-1857).jpg" },
    'Theorems': { img: 'bolzano.jpg', name: "Bernard Bolzano", life: '1781–1848',
      en: { at: "Born in Prague, priest and professor in Prague, removed from his chair in 1819, died in Prague.", world: "In 1817 he gave the first proof of the intermediate value theorem." },
      de: { at: "Geboren in Prag, Priester und Professor in Prag, 1819 seines Lehrstuhls enthoben, gestorben in Prag.", world: "1817 gab er den ersten Beweis des Zwischenwertsatzes." },
      by: { en: "portrait", de: "Porträt" }, lic: PD, src: C + "Bernard_Bolzano.jpg" },
    // (no person: the sign of the group, drawn for this game; the user 2026-12-27: Bourbaki belongs in this game)
    'Building': { img: 'bourbaki-bend.svg', name: 'Nicolas Bourbaki', life: '1934–',
      en: { at: 'Not a person: the pen name of a group of mostly French mathematicians, founded in Paris in 1934/35 by Henri Cartan, Claude Chevalley, Jean Delsarte, Jean Dieudonné, André Weil and others. Members are to leave at about 50; the group is still active.',
        world: 'Henri Cartan introduced filters in 1937, and Bourbaki\'s Topologie générale made them the language of limits, as in Mathlib today. In Bourbaki\'s books the sign ☡, a dangerous bend, marks a tricky passage.' },
      de: { at: 'Kein Mensch: der Deckname einer Gruppe meist französischer Mathematiker, gegründet 1934/35 in Paris von Henri Cartan, Claude Chevalley, Jean Delsarte, Jean Dieudonné, André Weil und anderen. Mit etwa 50 Jahren soll man ausscheiden; die Gruppe ist bis heute aktiv.',
        world: 'Henri Cartan führte die Filter 1937 ein, und Bourbakis Topologie générale machte sie zur Sprache der Grenzwerte, wie heute in Mathlib. In Bourbakis Büchern markiert das Zeichen ☡, eine gefährliche Kurve, eine schwierige Stelle.' },
      by: { en: 'the sign ☡, drawn for this game', de: 'das Zeichen ☡, für dieses Spiel gezeichnet' } },
  }
  const worldSlug = () => location.pathname.split('/').filter(Boolean).pop() ?? ''
  const imgBase = () => location.pathname.replace(/index\.html$/, '').replace(/[^/]+\/$/, '') + 'img/'
  const portraitNode = p => {
    const t = p[LANG] ?? p.en, f = el('figure', 'pg-portrait'), img = el('img'), cap = el('figcaption'), cred = el('div', 'pg-portrait-credit')
    img.src = imgBase() + p.img; img.alt = p.name; img.loading = 'lazy'
    const link = (href, text) => { const a = el('a', null, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a }
    cap.append(el('div', 'pg-portrait-name', `${p.name} (${p.life})`), el('div', 'pg-portrait-at', t.at))
    if (t.world) cap.append(el('div', 'pg-portrait-text', t.world))
    if (p.sig) { const s = el('img', 'pg-portrait-sig'); s.src = imgBase() + p.sig; s.alt = `${tr('Signature')}: ${p.name}`; s.loading = 'lazy'; cap.append(s) }
    // (a picture of our own: no licence, no link)
    const by = typeof p.by === 'string' ? tr(p.by) : (p.by[LANG] ?? p.by.en)
    if (!p.src) cred.append(`${tr('Picture')}: ${by}`)
    else cred.append(link(p.src, `${tr('Picture')}: ${by}, ${p.lic[LANG] ?? p.lic.en}, Wikimedia Commons`))
    if (p.sig) cred.append(' · ', link(p.sigSrc, `${tr('Signature')}: ${PD[LANG] ?? PD.en}, Wikimedia Commons`))
    cap.append(cred); f.append(img, cap)
    return f
  }
  // (the intro: its text, and the portrait and the picture of the world when there are)
  const introNodes = nodes => {
    const a = WORLD_ART[worldSlug()], p = PORTRAITS[worldSlug()]
    if (!a && !p) return nodes
    const box = el('div', 'pg-intro'), text = el('div', 'pg-intro-text'), pic = el('div', 'pg-intro-art')
    text.append(...nodes)
    if (p) pic.append(portraitNode(p))
    if (a) pic.insertAdjacentHTML('beforeend', a)
    box.append(pic, text)
    return [box]
  }
  // (a level that proves two lemmas at once, A ∧ B: their names in a comment over `example`)
  const theoremHead = lemma => lemma.includes(',') ? `-- ${lemma.split(',').map(x => x.trim()).join(', ')}\nexample` : `${SIMP.has(lemma) ? '@[simp] ' : ''}theorem ${lemma}`
  // the rules of the game's simp with the inventory `inv`, without those new in the level (`newHere`)
  // (and without those a world keeps out of simp, SIMP_WITHOUT: they stay in the inventory, for rw)
  const simpRulesOf = (inv, newHere, world) => [...SIMP_ALWAYS, ...SIMP_ITEMS.filter(n => inv.has(n)), ].filter(n => !newHere.has(n) && !SIMP_WITHOUT[world]?.includes(n)).concat((SIMP_WORLD[world] ?? []).filter(n => n.startsWith('↓') || inv.has(n)))
  // a line as Lean gets it: the game's simp as simp only with its rules
  // (and the game's push_cast closes a goal that became x = x, as simp does; Mathlib's leaves it open)
  // (and the game's constructor as apply And.intro: Lean's constructor also closes a = a, by Eq.refl, as rfl
  // would, even in a level without rfl; the game's splits A ∧ B, and nothing else)
  // (have h : T without :=, the new goal T first: Mathlib's have, not in this game's imports; Lean said ':=' expected, a playthrough 2026-12-30)
  const simpToLean = (line, rules) => line.split('<;>').map(p => p.replace(/^(\s*)simp(?:\s*\[(.*)\])?(\s+at\s.*?)?\s*$/, (_, sp, args, at) => `${sp}simp only [${[...rules, ...(args ? [args] : []), 'Nat.reduceAdd', 'Nat.reduceBEq'].join(', ')}]${at ?? ''} `).replace(/^(\s*)constructor\s*$/, '$1(first | apply And.intro | apply Iff.intro | apply Filter.mk) ').replace(/^(\s*)have\s+([^:=\s]+)\s*:(?!=)\s*((?:(?!:=).)+?)\s*$/, '$1(have $2 : $3 := ?$2; swap) ').replace(/^(\s*)push_cast\s*$/, '$1push_cast [eq_self_iff_true] ')).join('<;>')
  let HOVER = null
  function hoverShow(chip, sig, text) {
    hoverHide()
    // (a choice bubble is open: it stays on top, no statement box over it, the user 2026-12-19)
    if ([...document.querySelectorAll('.pg-chip-pop')].some(p => p.isConnected && p.offsetParent)) return
    HOVER = document.createElement('div'); HOVER.className = 'pg-chip-peek pg-chip-hover'
    const c = document.createElement('code'); c.className = 'pg-inv-sig'; c.textContent = sig
    const d = document.createElement('div'); d.textContent = text ?? ''
    HOVER.append(c, d); HOVER.chip = chip; document.body.append(HOVER)
    const r = chip.getBoundingClientRect(), w = HOVER.offsetWidth, h = HOVER.offsetHeight
    HOVER.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'
    HOVER.style.top = (r.bottom + 6 + h < innerHeight ? r.bottom + 6 : Math.max(8, r.top - 6 - h)) + 'px'
  }
  function hoverHide() { HOVER?.remove(); HOVER = null }
  // LEAN_SIGS begin (written by tests/sigs.py)
  const LEAN_SIGS = {
    "Nat.le_refl": "theorem Nat.le_refl (n : ℕ) : n ≤ n",
    "Nat.le_succ": "theorem Nat.le_succ (n : ℕ) : n ≤ n.succ",
    "mem_inter_iff": "theorem mem_inter_iff {α : Type u} (x : α) (a b : Set α) : x ∈ a ∩ b ↔ x ∈ a ∧ x ∈ b",
    "univ": "theorem univ {α : Type u} : Set α",
    "mem_ofPred_eq": "theorem mem_ofPred_eq {α : Type u} {x : α} {p : α → Prop} : (x ∈ {y | p y}) = p x",
    "trivial": "theorem trivial : True",
    "mem_univ": "theorem mem_univ {α : Type u} (x : α) : x ∈ univ",
    "mem_preimage": "theorem mem_preimage {α : Type u} {β : Type v} {f : α → β} {s : Set β} {a : α} : a ∈ f ⁻¹' s ↔ f a ∈ s",
    "Subset.antisymm": "theorem Subset.antisymm {α : Type u} {a b : Set α} (h₁ : a ⊆ b) (h₂ : b ⊆ a) : a = b",
    "Subset.refl": "theorem Subset.refl {α : Type u} (a : Set α) : a ⊆ a",
    "Subset.trans": "theorem Subset.trans {α : Type u} {a b c : Set α} (ab : a ⊆ b) (bc : b ⊆ c) : a ⊆ c",
    "inter_subset_left": "theorem inter_subset_left {α : Type u} {s t : Set α} : s ∩ t ⊆ s",
    "inter_subset_right": "theorem inter_subset_right {α : Type u} {s t : Set α} : s ∩ t ⊆ t",
    "subset_inter": "theorem subset_inter {α : Type u} {s t r : Set α} (rs : r ⊆ s) (rt : r ⊆ t) : r ⊆ s ∩ t",
    "subset_univ": "theorem subset_univ {α : Type u} (s : Set α) : s ⊆ univ",
    "inter_comm": "theorem inter_comm {α : Type u} (a b : Set α) : a ∩ b = b ∩ a",
    "preimage_mono": "theorem preimage_mono {α : Type u_1} {β : Type u_2} {f : α → β} {s t : Set β} (h : s ⊆ t) : f ⁻¹' s ⊆ f ⁻¹' t",
    "preimage_inter": "theorem preimage_inter {α : Type u_1} {β : Type u_2} {f : α → β} {s t : Set β} : f ⁻¹' (s ∩ t) = f ⁻¹' s ∩ f ⁻¹' t",
    "univ_mem": "theorem univ_mem {α : Type u_1} {f : Filter α} : univ ∈ f",
    "mem_of_superset": "theorem mem_of_superset {α : Type u_1} {f : Filter α} {x y : Set α} (hx : x ∈ f) (hxy : x ⊆ y) : y ∈ f",
    "inter_mem": "theorem inter_mem {α : Type u_1} {f : Filter α} {s t : Set α} (hs : s ∈ f) (ht : t ∈ f) : s ∩ t ∈ f",
    "inter_mem_iff": "theorem inter_mem_iff {α : Type u} {f : Filter α} {s t : Set α} : s ∩ t ∈ f ↔ s ∈ f ∧ t ∈ f",
    "principalSets": "theorem principalSets {α : Type u_1} (X : Set α) : Set (Set α)",
    "mem_principalSets": "theorem mem_principalSets {α : Type u_1} {X t : Set α} : t ∈ 𝓟ˢ X ↔ X ⊆ t",
    "mem_cofiniteSets": "theorem mem_cofiniteSets {α : Type u_1} {s : Set α} : s ∈ cofiniteˢ α ↔ sᶜ.Finite",
    "mem_atTopSets": "theorem mem_atTopSets {s : Set ℕ} : s ∈ atTopˢ ↔ ∃ a, ∀ (b : ℕ), a ≤ b → b ∈ s",
    "compl_univ": "theorem compl_univ {α : Type u_1} : univᶜ = ∅",
    "finite_empty": "theorem finite_empty {α : Type u} : ∅.Finite",
    "Finite.subset": "theorem Finite.subset {α : Type u} {s : Set α} (hs : s.Finite) {t : Set α} (ht : t ⊆ s) : t.Finite",
    "compl_subset_compl": "theorem compl_subset_compl {α : Type u_1} {s t : Set α} : sᶜ ⊆ tᶜ ↔ t ⊆ s",
    "compl_inter": "theorem compl_inter {α : Type u_1} (s t : Set α) : (s ∩ t)ᶜ = sᶜ ∪ tᶜ",
    "Finite.union": "theorem Finite.union {α : Type u} {s t : Set α} (hs : s.Finite) (ht : t.Finite) : (s ∪ t).Finite",
    "le_max_left": "theorem le_max_left {α : Type u_1} [LinearOrder α] (a b : α) : a ≤ max a b",
    "le_max_right": "theorem le_max_right {α : Type u_1} [LinearOrder α] (a b : α) : b ≤ max a b",
    "le_trans": "theorem le_trans {α : Type u_1} [Preorder α] {a b c : α} : a ≤ b → b ≤ c → a ≤ c",
    "univ_mem_principalSets": "theorem univ_mem_principalSets {α : Type u_1} (X : Set α) : univ ∈ 𝓟ˢ X",
    "principalSets_of_superset": "theorem principalSets_of_superset {α : Type u_1} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hUV : U ⊆ V) : V ∈ 𝓟ˢ X",
    "inter_mem_principalSets": "theorem inter_mem_principalSets {α : Type u_1} {X U V : Set α} (hU : U ∈ 𝓟ˢ X) (hV : V ∈ 𝓟ˢ X) : U ∩ V ∈ 𝓟ˢ X",
    "univ_mem_cofiniteSets": "theorem univ_mem_cofiniteSets {α : Type u_1} : univ ∈ cofiniteˢ α",
    "cofiniteSets_of_superset": "theorem cofiniteSets_of_superset {α : Type u_1} {U V : Set α} (hU : U ∈ cofiniteˢ α) (hUV : U ⊆ V) : V ∈ cofiniteˢ α",
    "inter_mem_cofiniteSets": "theorem inter_mem_cofiniteSets {α : Type u_1} {U V : Set α} (hU : U ∈ cofiniteˢ α) (hV : V ∈ cofiniteˢ α) : U ∩ V ∈ cofiniteˢ α",
    "univ_mem_atTopSets": "theorem univ_mem_atTopSets : univ ∈ atTopˢ",
    "atTopSets_of_superset": "theorem atTopSets_of_superset {U V : Set ℕ} (hU : U ∈ atTopˢ) (hUV : U ⊆ V) : V ∈ atTopˢ",
    "inter_mem_atTopSets": "theorem inter_mem_atTopSets {U V : Set ℕ} (hU : U ∈ atTopˢ) (hV : V ∈ atTopˢ) : U ∩ V ∈ atTopˢ",
    "le_def": "theorem le_def {α : Type u_1} {f g : Filter α} : f ≤ g ↔ ∀ x ∈ g, x ∈ f",
    "mem_principal": "theorem mem_principal {α : Type u_1} {s t : Set α} : s ∈ 𝓟 t ↔ t ⊆ s",
    "mem_top": "theorem mem_top {α : Type u_1} {s : Set α} : s ∈ ⊤ ↔ s = univ",
    "mem_bot": "theorem mem_bot {α : Type u_1} {s : Set α} : s ∈ ⊥",
    "mem_sup": "theorem mem_sup {α : Type u} {f g : Filter α} {s : Set α} : s ∈ f ⊔ g ↔ s ∈ f ∧ s ∈ g",
    "mem_cofinite": "theorem mem_cofinite {α : Type u_2} {s : Set α} : s ∈ cofinite ↔ sᶜ.Finite",
    "mem_atTop_sets": "theorem mem_atTop_sets {α : Type u_3} [Preorder α] [IsDirectedOrder α] [Nonempty α] {s : Set α} : s ∈ atTop ↔ ∃ a, ∀ (b : α), a ≤ b → b ∈ s",
    "finite_Iio": "theorem finite_Iio {α : Type u_1} [Preorder α] [LocallyFiniteOrderBot α] (a : α) : (Iio a).Finite",
    "mem_Iio": "theorem mem_Iio {α : Type u_1} [Preorder α] {b x : α} : x ∈ Iio b ↔ x < b",
    "lt_of_not_ge": "theorem lt_of_not_ge {α : Type u_1} [LinearOrder α] {a b : α} (h : ¬b ≤ a) : a < b",
    "le_of_not_gt": "theorem le_of_not_gt {α : Type u_1} [LinearOrder α] {a b : α} (h : ¬b < a) : a ≤ b",
    "absurd": "theorem absurd {a : Prop} {b : Sort v} (h₁ : a) (h₂ : ¬a) : b",
    "eventually_iff": "theorem eventually_iff {α : Type u} {f : Filter α} {P : α → Prop} : (∀ᶠ (x : α) in f, P x) ↔ {x | P x} ∈ f",
    "eventually_atTop": "theorem eventually_atTop {α : Type u_3} [Preorder α] [IsDirectedOrder α] {p : α → Prop} [Nonempty α] : (∀ᶠ (x : α) in atTop, p x) ↔ ∃ a, ∀ (b : α), a ≤ b → p b",
    "not_eventually": "theorem not_eventually {α : Type u} {p : α → Prop} {f : Filter α} : (¬∀ᶠ (x : α) in f, p x) ↔ ∃ᶠ (x : α) in f, ¬p x",
    "frequently_atTop": "theorem frequently_atTop {α : Type u_3} [Preorder α] [IsDirectedOrder α] {p : α → Prop} [Nonempty α] : (∃ᶠ (x : α) in atTop, p x) ↔ ∀ (a : α), ∃ b, a ≤ b ∧ p b",
    "mapSets": "theorem mapSets {α : Type u_1} {β : Type u_2} (F : Filter α) (m : α → β) : Set (Set β)",
    "mem_mapSets": "theorem mem_mapSets {α : Type u_1} {β : Type u_2} {F : Filter α} {m : α → β} {s : Set β} : s ∈ mapˢ F m ↔ m ⁻¹' s ∈ F",
    "preimage_univ": "theorem preimage_univ {α : Type u_1} {β : Type u_2} {f : α → β} : f ⁻¹' univ = univ",
    "mem_map": "theorem mem_map {α : Type u_1} {β : Type u_2} {f : Filter α} {m : α → β} {t : Set β} : t ∈ map m f ↔ m ⁻¹' t ∈ f",
    "preimage_id": "theorem preimage_id {α : Type u_1} {s : Set α} : id ⁻¹' s = s",
    "preimage_comp": "theorem preimage_comp {α : Type u_1} {β : Type u_2} {γ : Type u_3} {f : α → β} {g : β → γ} {s : Set γ} : g ∘ f ⁻¹' s = f ⁻¹' g ⁻¹' s",
    "tendsto_atTop_atTop": "theorem tendsto_atTop_atTop {α : Type u_3} {β : Type u_4} [Nonempty α] [Preorder α] [IsDirectedOrder α] {f : α → β} [Preorder β] : Tendsto f atTop atTop ↔ ∀ (b : β), ∃ i, ∀ (a : α), i ≤ a → b ≤ f a",
    "mem_atTop": "theorem mem_atTop {α : Type u_2} [Preorder α] (a : α) : {b | a ≤ b} ∈ atTop",
    "ContinuousAt": "theorem ContinuousAt {X : Type u_1} {Y : Type u_2} [TopologicalSpace X] [TopologicalSpace Y] (f : X → Y) (x : X) : Prop",
    "continuousAt_iff_eps_delta": "theorem continuousAt_iff_eps_delta (f : ℝ → ℝ) (x : ℝ) : ContinuousAt f x ↔ ∀ ε > 0, ∃ δ > 0, ∀ (y : ℝ), dist y x < δ → dist (f y) (f x) < ε",
    "Metric.mem_nhds_iff": "theorem Metric.mem_nhds_iff {α : Type u} [PseudoMetricSpace α] {x : α} {s : Set α} : s ∈ 𝓝 x ↔ ∃ ε > 0, Metric.ball x ε ⊆ s",
    "Metric.mem_ball": "theorem Metric.mem_ball {α : Type u} [PseudoMetricSpace α] {x y : α} {ε : ℝ} : y ∈ Metric.ball x ε ↔ dist y x < ε",
    "Metric.ball_mem_nhds": "theorem Metric.ball_mem_nhds {α : Type u} [PseudoMetricSpace α] (x : α) {ε : ℝ} (ε0 : 0 < ε) : Metric.ball x ε ∈ 𝓝 x",
    "Metric.tendsto_atTop": "theorem Metric.tendsto_atTop {α : Type u} {β : Type v} [PseudoMetricSpace α] [Nonempty β] [SemilatticeSup β] {u : β → α} {a : α} : Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε",
    "dist_self": "theorem dist_self {α : Type u} [PseudoMetricSpace α] (x : α) : dist x x = 0",
    "StrictMono.le_apply": "theorem StrictMono.le_apply {β : Type u_2} [LinearOrder β] [WellFoundedLT β] {f : β → β} (hf : StrictMono f) {x : β} : x ≤ f x",
    "StrictMono.tendsto_atTop": "theorem StrictMono.tendsto_atTop {φ : ℕ → ℕ} (h : StrictMono φ) : Tendsto φ atTop atTop",
    "Tendsto.prodMk_nhds": "theorem Tendsto.prodMk_nhds {X : Type u} {Y : Type v} [TopologicalSpace X] [TopologicalSpace Y] {γ : Type u_5} {x : X} {y : Y} {f : Filter γ} {mx : γ → X} {my : γ → Y} (hx : Tendsto mx f (𝓝 x)) (hy : Tendsto my f (𝓝 y)) : Tendsto (fun c => (mx c, my c)) f (𝓝 (x, y))",
    "tendsto_add": "theorem tendsto_add {M : Type u_3} [TopologicalSpace M] [Add M] [ContinuousAdd M] {a b : M} : Tendsto (fun p => p.1 + p.2) (𝓝 (a, b)) (𝓝 (a + b))",
    "tendsto_mul": "theorem tendsto_mul {M : Type u_3} [TopologicalSpace M] [Mul M] [ContinuousMul M] {a b : M} : Tendsto (fun p => p.1 * p.2) (𝓝 (a, b)) (𝓝 (a * b))",
    "abs_lt": "theorem abs_lt {α : Type u_1} [AddGroup α] [LinearOrder α] [AddLeftMono α] {a b : α} [AddRightMono α] : |a| < b ↔ -b < a ∧ a < b",
    "half_pos": "theorem half_pos {α : Type u_1} [Semifield α] [PartialOrder α] [PosMulReflectLT α] {a : α} [IsStrictOrderedRing α] (h : 0 < a) : 0 < a / 2",
    "tendsto_order": "theorem tendsto_order {α : Type u} {β : Type v} [ts : TopologicalSpace α] [Preorder α] [OrderTopology α] {f : β → α} {a : α} {x : Filter β} : Tendsto f x (𝓝 a) ↔ (∀ a' < a, ∀ᶠ (b : β) in x, a' < f b) ∧ ∀ a' > a, ∀ᶠ (b : β) in x, f b < a'",
    "neg_lt_zero": "theorem neg_lt_zero {α : Type u} [AddGroup α] [LT α] [AddLeftStrictMono α] {a : α} : -a < 0 ↔ 0 < a",
    "tendsto_neg": "theorem tendsto_neg {G : Type u_1} [TopologicalSpace G] [Neg G] [ContinuousNeg G] (a : G) : Tendsto Neg.neg (𝓝 a) (𝓝 (-a))",
    "sub_eq_add_neg": "theorem sub_eq_add_neg {G : Type u_1} [SubNegMonoid G] (a b : G) : a - b = a + -b",
    "tendsto_inv_atTop_zero": "theorem tendsto_inv_atTop_zero {𝕜 : Type u_1} [Semifield 𝕜] [LinearOrder 𝕜] [IsStrictOrderedRing 𝕜] [TopologicalSpace 𝕜] [OrderTopology 𝕜] : Tendsto (fun r => r⁻¹) atTop (𝓝 0)",
    "tendsto_natCast_atTop_atTop": "theorem tendsto_natCast_atTop_atTop {R : Type u_2} [Semiring R] [PartialOrder R] [IsOrderedRing R] [Archimedean R] : Tendsto Nat.cast atTop atTop",
    "one_div": "theorem one_div {G : Type u_1} [DivInvMonoid G] (a : G) : 1 / a = a⁻¹",
    "Function.comp_def": "theorem Function.comp_def {α : Sort u_1} {β : Sort u_2} {δ : Sort u_3} (f : β → δ) (g : α → β) : f ∘ g = fun x => f (g x)",
    "Nat.cast_add": "theorem Nat.cast_add {R : Type u_1} [AddMonoidWithOne R] (m n : ℕ) : (↑(m + n) : R) = (↑m : R) + (↑n : R)",
    "Nat.cast_one": "theorem Nat.cast_one {R : Type u_1} [AddMonoidWithOne R] : (↑1 : R) = 1",
    "lt_trichotomy": "theorem lt_trichotomy {α : Type u_1} [LinearOrder α] (a b : α) : a < b ∨ a = b ∨ b < a",
    "left_lt_add_div_two": "theorem left_lt_add_div_two {α : Type u_1} [Semifield α] [PartialOrder α] [PosMulReflectLT α] {a b : α} [IsStrictOrderedRing α] : a < (a + b) / 2 ↔ a < b",
    "add_div_two_lt_right": "theorem add_div_two_lt_right {α : Type u_1} [Semifield α] [PartialOrder α] [PosMulReflectLT α] {a b : α} [IsStrictOrderedRing α] : (a + b) / 2 < b ↔ a < b",
    "Eventually.exists": "theorem Eventually.exists {α : Type u} {p : α → Prop} {f : Filter α} [f.NeBot] (hp : ∀ᶠ (x : α) in f, p x) : ∃ x, p x",
    "lt_of_lt_of_le": "theorem lt_of_lt_of_le {α : Type u_1} [Preorder α] {a b c : α} (hab : a < b) (hbc : b ≤ c) : a < c",
    "lt_of_le_of_lt": "theorem lt_of_le_of_lt {α : Type u_1} [Preorder α] {a b c : α} (hab : a ≤ b) (hbc : b < c) : a < c",
    "Tendsto.abs": "theorem Tendsto.abs {G : Type u_1} [TopologicalSpace G] [AddCommGroup G] [LinearOrder G] [IsOrderedAddMonoid G] [OrderTopology G] {α : Type u_2} {l : Filter α} {f : α → G} {a : G} (h : Tendsto f l (𝓝 a)) : Tendsto (fun x => |f x|) l (𝓝 |a|)",
    "abs_zero": "theorem abs_zero {α : Type u_1} [Lattice α] [AddGroup α] [AddLeftMono α] : |0| = 0",
    "mul_zero": "theorem mul_zero {M₀ : Type u} [self : MulZeroClass M₀] (a : M₀) : a * 0 = 0",
    "neg_zero": "theorem neg_zero {G : Type u_1} [NegZeroClass G] : -0 = 0",
    "abs_mul": "theorem abs_mul {α : Type u_1} [Ring α] [LinearOrder α] [IsOrderedRing α] (a b : α) : |a * b| = |a| * |b|",
    "abs_le": "theorem abs_le {G : Type u_1} [AddCommGroup G] [LinearOrder G] [IsOrderedAddMonoid G] {a b : G} : |a| ≤ b ↔ -b ≤ a ∧ a ≤ b",
    "abs_nonneg": "theorem abs_nonneg {α : Type u_1} [Lattice α] [AddGroup α] [AddLeftMono α] [AddRightMono α] (a : α) : 0 ≤ |a|",
    "mul_le_mul_of_nonneg_right": "theorem mul_le_mul_of_nonneg_right {α : Type u_1} [Mul α] [Zero α] [Preorder α] {a b c : α} [MulPosMono α] (hbc : b ≤ c) (ha : 0 ≤ a) : b * a ≤ c * a",
    "le_refl": "theorem le_refl {α : Type u_1} [Preorder α] (a : α) : a ≤ a",
    "le_principal_iff": "theorem le_principal_iff {α : Type u} {s : Set α} {f : Filter α} : f ≤ 𝓟 s ↔ s ∈ f",
    "principal_mono": "theorem principal_mono {α : Type u} {s t : Set α} : 𝓟 s ≤ 𝓟 t ↔ s ⊆ t",
    "le_top": "theorem le_top {α : Type u} [LE α] [OrderTop α] {a : α} : a ≤ ⊤",
    "bot_le": "theorem bot_le {α : Type u} [LE α] [OrderBot α] {a : α} : ⊥ ≤ a",
    "le_sup_left": "theorem le_sup_left {α : Type u} [SemilatticeSup α] {a b : α} : a ≤ a ⊔ b",
    "sup_le": "theorem sup_le {α : Type u} [SemilatticeSup α] {a b c : α} : a ≤ c → b ≤ c → a ⊔ b ≤ c",
    "Eventually.of_forall": "theorem Eventually.of_forall {α : Type u} {p : α → Prop} {f : Filter α} (hp : ∀ (x : α), p x) : ∀ᶠ (x : α) in f, p x",
    "Eventually.mp": "theorem Eventually.mp {α : Type u} {p q : α → Prop} {f : Filter α} (hp : ∀ᶠ (x : α) in f, p x) (hq : ∀ᶠ (x : α) in f, p x → q x) : ∀ᶠ (x : α) in f, q x",
    "Eventually.mono": "theorem Eventually.mono {α : Type u} {p q : α → Prop} {f : Filter α} (hp : ∀ᶠ (x : α) in f, p x) (hq : ∀ (x : α), p x → q x) : ∀ᶠ (x : α) in f, q x",
    "Eventually.and": "theorem Eventually.and {α : Type u} {p q : α → Prop} {f : Filter α} : Filter.Eventually p f → Filter.Eventually q f → ∀ᶠ (x : α) in f, p x ∧ q x",
    "evens_notMem_atTop": "theorem evens_notMem_atTop : {n | n % 2 = 0} ∉ atTop",
    "univ_mem_mapSets": "theorem univ_mem_mapSets {α : Type u_1} {β : Type u_2} (F : Filter α) (m : α → β) : univ ∈ mapˢ F m",
    "mapSets_of_superset": "theorem mapSets_of_superset {α : Type u_1} {β : Type u_2} {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapˢ F m) (hUV : U ⊆ V) : V ∈ mapˢ F m",
    "inter_mem_mapSets": "theorem inter_mem_mapSets {α : Type u_1} {β : Type u_2} {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapˢ F m) (hV : V ∈ mapˢ F m) : U ∩ V ∈ mapˢ F m",
    "map_id": "theorem map_id {α : Type u_1} {f : Filter α} : map id f = f",
    "map_mono": "theorem map_mono {α : Type u_1} {β : Type u_2} {m : α → β} : Monotone (map m)",
    "map_map": "theorem map_map {α : Type u_1} {β : Type u_2} {γ : Type u_3} {f : Filter α} {m : α → β} {m' : β → γ} : map m' (map m f) = map (m' ∘ m) f",
    "tendsto_def": "theorem tendsto_def {α : Type u_1} {β : Type u_2} {f : α → β} {l₁ : Filter α} {l₂ : Filter β} : Tendsto f l₁ l₂ ↔ ∀ s ∈ l₂, f ⁻¹' s ∈ l₁",
    "tendsto_id": "theorem tendsto_id {α : Type u_1} {x : Filter α} : Tendsto id x x",
    "tendsto_add_atTop_nat": "theorem tendsto_add_atTop_nat (k : ℕ) : Tendsto (fun a => a + k) atTop atTop",
    "Tendsto.mono_right": "theorem Tendsto.mono_right {α : Type u_1} {β : Type u_2} {f : α → β} {x : Filter α} {y z : Filter β} (hy : Tendsto f x y) (hz : y ≤ z) : Tendsto f x z",
    "Tendsto.comp": "theorem Tendsto.comp {α : Type u_1} {β : Type u_2} {γ : Type u_3} {f : α → β} {g : β → γ} {x : Filter α} {y : Filter β} {z : Filter γ} (hg : Tendsto g y z) (hf : Tendsto f x y) : Tendsto (g ∘ f) x z",
    "continuousAt_id": "theorem continuousAt_id {X : Type u_1} [TopologicalSpace X] {x : X} : ContinuousAt id x",
    "ContinuousAt.comp": "theorem ContinuousAt.comp {X : Type u_1} {Y : Type u_2} {Z : Type u_3} [TopologicalSpace X] [TopologicalSpace Y] [TopologicalSpace Z] {f : X → Y} {x : X} {g : Y → Z} (hg : ContinuousAt g (f x)) (hf : ContinuousAt f x) : ContinuousAt (g ∘ f) x",
    "tendsto_const_nhds": "theorem tendsto_const_nhds {X : Type u} [TopologicalSpace X] {α : Type u_1} {x : X} {f : Filter α} : Tendsto (fun x_1 => x) f (𝓝 x)",
    "Tendsto.add": "theorem Tendsto.add {M : Type u_1} [TopologicalSpace M] [Add M] [ContinuousAdd M] {α : Type u_2} {f g : α → M} {x : Filter α} {a b : M} (hf : Tendsto f x (𝓝 a)) (hg : Tendsto g x (𝓝 b)) : Tendsto (fun x => f x + g x) x (𝓝 (a + b))",
    "Tendsto.mul": "theorem Tendsto.mul {M : Type u_1} [TopologicalSpace M] [Mul M] [ContinuousMul M] {α : Type u_2} {f g : α → M} {x : Filter α} {a b : M} (hf : Tendsto f x (𝓝 a)) (hg : Tendsto g x (𝓝 b)) : Tendsto (fun x => f x * g x) x (𝓝 (a * b))",
    "Tendsto.neg": "theorem Tendsto.neg {G : Type u_1} {α : Type u_2} [TopologicalSpace G] [Neg G] [ContinuousNeg G] {f : α → G} {l : Filter α} {y : G} (h : Tendsto f l (𝓝 y)) : Tendsto (fun x => -f x) l (𝓝 (-y))",
    "Tendsto.add_const": "theorem Tendsto.add_const {M : Type u_1} [TopologicalSpace M] [Add M] [SeparatelyContinuousAdd M] {α : Type u_2} {f : α → M} {x : Filter α} {a : M} (b : M) (hf : Tendsto f x (𝓝 a)) : Tendsto (fun x => f x + b) x (𝓝 (a + b))",
    "Tendsto.sub": "theorem Tendsto.sub {G : Type u_1} {α : Type u_2} [TopologicalSpace G] [Sub G] [ContinuousSub G] {f g : α → G} {l : Filter α} {a b : G} (hf : Tendsto f l (𝓝 a)) (hg : Tendsto g l (𝓝 b)) : Tendsto (fun x => f x - g x) l (𝓝 (a - b))",
    "Tendsto.sub_const": "theorem Tendsto.sub_const {G : Type u_1} {α : Type u_2} [TopologicalSpace G] [Sub G] [ContinuousSub G] {c : G} {f : α → G} {l : Filter α} (h : Tendsto f l (𝓝 c)) (b : G) : Tendsto (fun x => f x - b) l (𝓝 (c - b))",
    "Tendsto.const_mul": "theorem Tendsto.const_mul {M : Type u_1} [TopologicalSpace M] [Mul M] [SeparatelyContinuousMul M] {α : Type u_2} {f : α → M} {x : Filter α} {a : M} (b : M) (hf : Tendsto f x (𝓝 a)) : Tendsto (fun x => b * f x) x (𝓝 (b * a))",
    "tendsto_one_div_atTop_nhds_zero_nat": "theorem tendsto_one_div_atTop_nhds_zero_nat : Tendsto (fun n => 1 / (↑n : ℝ)) atTop (𝓝 0)",
    "tendsto_one_div_add_atTop_nhds_zero_nat": "theorem tendsto_one_div_add_atTop_nhds_zero_nat : Tendsto (fun n => 1 / ((↑n : ℝ) + 1)) atTop (𝓝 0)"
    }
  // LEAN_SIGS end
  // (no prototype: LEAN_SIGS['constructor'] was Object's constructor, shown as the signature of the tactic constructor)
  Object.setPrototypeOf(LEAN_SIGS, null)
  // (a theorem as it is written in a proof, the same way for every one, from a review of 2026-12-11:
  // "mass_le_one P b takes P explicitly, mass_ne_top has P and b implicit; one sees it only in the error"):
  // its name and its explicit arguments in front, `binomial_succ p n : binomial p (n + 1) = …`, the hypotheses
  // as `(h : …)`; the implicit ones ({…}) and the instances ([…]) left out, Lean finds them. The arguments
  // from Lean's own signature (LEAN_SIGS); only where their names are those of the shown statement.)
  // (an argument `f : α → β` is data, not a hypothesis)
  const explicitArgs = name => {
    const full = LEAN_SIGS[name]
    if (!full) return null
    const s = full.replace(/^theorem\s+\S+\s*/, ''), out = []
    let i = 0
    while (i < s.length) {
      if (s[i] === ' ') { i++; continue }
      const close = { '(': ')', '{': '}', '[': ']', '⦃': '⦄' }[s[i]]
      if (!close) break
      let d = 0, j = i
      for (; j < s.length; j++) { if ('({[⦃'.includes(s[j])) d++; if (')}]⦄'.includes(s[j])) d--; if (d === 0) break }
      const b = s.slice(i + 1, j), open = s[i]; i = j + 1
      if (open !== '(') continue
      const k = b.indexOf(' : '), type = b.slice(k + 3)
      for (const n of b.slice(0, k).split(' ')) out.push({ name: n, type, prop: /[=≠≤<↔∧∨¬∈∉⊆∀∃]|IsProbabilityMeasure|\.Nodup\b/.test(type) })
    }
    return out
  }
  // (the implicit arguments that apply cannot find from the goal: in {…}, not a type, and not in the conclusion after
  // the last →; mul_left_cancel {a b c : G} : a * b = a * c → b = c has a. For a key `a :=`, the user 2026-12-28)
  const namedArgs = name => {
    const full = LEAN_SIGS[name]
    if (!full) return []
    const s = full.replace(/^theorem\s+\S+\s*/, ''), out = []
    let i = 0
    while (i < s.length) {
      if (s[i] === ' ') { i++; continue }
      const close = { '(': ')', '{': '}', '[': ']', '⦃': '⦄' }[s[i]]
      if (!close) break
      let d = 0, j = i
      for (; j < s.length; j++) { if ('({[⦃'.includes(s[j])) d++; if (')}]⦄'.includes(s[j])) d--; if (d === 0) break }
      const b = s.slice(i + 1, j), open = s[i]; i = j + 1
      const k = b.indexOf(' : ')
      if ((open === '{' || open === '⦃') && k > 0 && !/^(Type|Sort)\b/.test(b.slice(k + 3).trim())) out.push(...b.slice(0, k).split(' '))
    }
    let concl = s.slice(i).replace(/^:\s*/, ''), d = 0, last = -1
    for (let q = 0; q < concl.length; q++) { const c = concl[q]; if ('({[⦃'.includes(c)) d++; else if (')}]⦄'.includes(c)) d--; else if (d === 0 && c === '→') last = q }
    concl = concl.slice(last + 1)
    return out.filter(n => !new RegExp(`(^|[^\\p{L}\\p{N}_'.])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}_'])`, 'u').test(concl))
  }
  // (a rule that takes arguments: an explicit one (a b c : G), or a hypothesis after the binders, inv_mem : x ∈ s → x⁻¹ ∈ s)
  const takesArgs = name => {
    const full = LEAN_SIGS[name]
    if (!full) return false
    if (explicitArgs(name)?.length) return true
    const s = full.replace(/^theorem\s+\S+\s*/, '')
    let d = 0, top = -1
    for (let q = 0; q < s.length; q++) { const c = s[q]; if ('({[⦃'.includes(c)) d++; else if (')}]⦄'.includes(c)) d--; else if (d === 0 && top < 0 && s.startsWith(' : ', q)) top = q; else if (d === 0 && top >= 0 && c === '→') return true }
    return false
  }
  // (the statement of an item without a name and arguments in front: `(h : a ≤ 1) : a ≠ ∞` stays so)
  const topColon = t => { let d = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if ('({[⦃'.includes(c)) d++; else if (')}]⦄'.includes(c)) d--; else if (d === 0 && t.startsWith(' : ', i)) return i } return -1 }
  const shownSig = it => {
    if (!it || it.kind === 'tactic' || !it.sig) return it?.sig ?? it?.name ?? ''
    let sig = it.sig, hyps = ''
    if (sig.startsWith(it.name + ' ') || sig.startsWith(it.name + ' :')) {
      const k = topColon(sig)
      if (k < 0) return sig
      // (the hypotheses written in front, `(h : a ≤ 1)`, stay; names and instances go)
      hyps = (sig.slice(it.name.length, k).match(/\((?:[^()]|\([^()]*\))*\)/g) ?? []).filter(b => / : /.test(b)).join(' ')
      sig = sig.slice(k + 3)
    } else if (sig.startsWith('(')) {
      const k = topColon(sig)
      if (k > 0) { hyps = sig.slice(0, k); sig = sig.slice(k + 3) }
    }
    const args = explicitArgs(it.name)
    const word = n => new RegExp(`(?<![\\w'.₀-₉])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w'₀-₉])`)
    const data = (args ?? []).filter(a => !a.prop).map(a => a.name)
    // (an argument named otherwise in the shown statement, Mathlib's `b` where the game says `x`: none shown)
    const ok = data.every(n => word(n).test(sig + ' ' + hyps))
    return [it.name, ...(ok ? data : []), hyps].filter(Boolean).join(' ') + ' : ' + sig
  }
  // the tactics kept in every world, once earned (the others only in the worlds that use them)
  const TACTICS_KEPT = new Set(['rfl', 'exact', 'apply', 'rw', 'cases', 'ring'])
  const INVENTORY = [
    { name: 'rw', kind: 'tactic', insert: 'rw []', sig: 'rw [h]   rw [← h]   rw [h₁, h₂]',
      en: 'Rewrites the goal with the equation h: its left side becomes its right side (with ←, the other way round). Closes the goal when it then reads a = a. It does not rewrite under bound names (fun x => …, ∀ x, ∃ x): there, simp_rw (the rules in the order given) or simp only (in any order).',
      de: 'Schreibt das Ziel mit der Gleichung h um: Ihre linke Seite wird zu ihrer rechten (mit ← umgekehrt). Schließt das Ziel, wenn es danach a = a lautet. Es schreibt nicht unter gebundenen Namen um (fun x => …, ∀ x, ∃ x): dort simp_rw (die Regeln in der angegebenen Reihenfolge) oder simp only (in beliebiger Reihenfolge).' },
    { name: 'apply', kind: 'tactic', insert: 'apply ', sig: 'apply h',
      en: 'If h : P → Q and ⊢ Q, then apply h leaves you with ⊢ P. The end of h, Q, has to match your goal exactly; the assumptions of h, here P, then appear as new goals. For example, with h : s ∈ F → t ∈ F and ⊢ t ∈ F, apply h leaves you with ⊢ s ∈ F.',
      de: 'Ist h : P → Q und ⊢ Q, dann lässt dir apply h das Ziel ⊢ P. Das Ende von h, Q, muss genau zu deinem Ziel passen; die Annahmen von h, hier P, erscheinen dann als neue Ziele. Zum Beispiel lässt dir apply h mit h : s ∈ F → t ∈ F bei ⊢ t ∈ F das Ziel ⊢ s ∈ F.' },
    { name: 'rfl', kind: 'tactic', insert: 'rfl', sig: 'rfl',
      en: 'Closes a goal a = b whose two sides become the same after reducing: Lean unfolds definitions before comparing both sides.',
      de: 'Schließt ein Ziel a = b, dessen beide Seiten nach dem Reduzieren gleich werden: Lean löst Definitionen auf, bevor es beide Seiten vergleicht.' },
    { name: 'cases', kind: 'tactic', insert: 'cases x', sig: 'cases x',
     
     
      en: 'Splits h into its cases: for h : False there is none, and the goal is closed.',
      de: 'Zerlegt h in seine Fälle: Für h : False gibt es keinen, und das Ziel ist geschlossen.' },
    { name: 'revert', kind: 'tactic', insert: 'revert ', sig: 'revert x y',
      en: 'Takes variables back into the statement: from x : α and ⊢ P x it makes ⊢ ∀ x, P x.',
      de: 'Nimmt Variablen zurück in die Aussage: Aus x : α und ⊢ P x macht es ⊢ ∀ x, P x.' },
    { name: 'simp', kind: 'tactic', insert: 'simp', sig: 'simp   simp [h₁, h₂, …]   simp at h',
      en: 'The simplifier: rewrites with the rules marked simp, again and again, until none applies, also under fun, ∀ and ∃, where rw cannot. simp [h] adds your rule h; simp at h simplifies the assumption h instead of the goal.',
      de: 'Der Simplifier: schreibt mit den Regeln mit der Marke simp um, immer wieder, bis keine mehr passt, auch unter fun, ∀ und ∃, wo rw es nicht kann. simp [h] nimmt deine Regel h dazu; simp at h vereinfacht die Annahme h statt des Ziels.' },
    { name: '<;>', kind: 'tactic', insert: ' <;> ', sig: 't₁ <;> t₂',
      en: 'Runs t₂ on every goal that t₁ leaves: constructor <;> exact h.',
      de: 'Führt t₂ auf jedem Ziel aus, das t₁ übrig lässt: constructor <;> exact h.' },
    { name: 'ext', kind: 'tactic', insert: 'ext x', sig: 'ext x',
      en: 'For a goal s = t between sets: it suffices that x ∈ s ↔ x ∈ t for every x. Likewise for g = h between functions: g x = h x for every x.',
      de: 'Für ein Ziel s = t zwischen Mengen: Es genügt, dass x ∈ s ↔ x ∈ t für jedes x gilt. Ebenso für g = h zwischen Funktionen: g x = h x für jedes x.' },
    { name: 'exact', kind: 'tactic', insert: 'exact ', sig: 'exact h',
      en: 'Closes the goal with h, when h says exactly what the goal says.',
      de: 'Schließt das Ziel mit h, wenn h genau das sagt, was das Ziel sagt.' },
    { name: 'by_cases', kind: 'tactic', insert: 'by_cases h : ', sig: 'by_cases h : P',
      en: 'Two cases: one goal with h : P, one with h : ¬P.', de: 'Zwei Fälle: ein Ziel mit h : P, eines mit h : ¬P.' },
    { name: 'intro', kind: 'tactic', insert: 'intro ', sig: 'intro x h',
      en: 'For a goal ∀ x, A x → B x (or Set.MapsTo g A B, which says this): takes a point x and the assumption h : A x, and leaves the goal B x.', de: 'Für ein Ziel ∀ x, A x → B x (oder Set.MapsTo g A B, das dies sagt): nimmt einen Punkt x und die Annahme h : A x und lässt das Ziel B x.' },
    { name: 'constructor', kind: 'tactic', insert: 'constructor', sig: 'constructor',
      en: 'For a goal A ∧ B: the two goals A and B, one after the other.', de: 'Für ein Ziel A ∧ B: die zwei Ziele A und B, eines nach dem anderen.' },
    { name: 'obtain', kind: 'tactic', insert: 'obtain ⟨⟩ := ', sig: 'obtain ⟨x, hx, h⟩ := h', en: 'Takes an assumption apart: h : ∃ x ∈ s, P x gives a point x, hx : x ∈ s and P x; h : A ∧ B gives A and B. rfl in place of a name for an equation x = e puts e for x everywhere.', de: 'Nimmt eine Annahme auseinander: h : ∃ x ∈ s, P x gibt einen Punkt x, hx : x ∈ s und P x; h : A ∧ B gibt A und B. rfl statt eines Namens für eine Gleichung x = e setzt überall e für x ein.' },
    { name: 'use', kind: 'tactic', insert: 'use ', sig: 'use a',
      en: 'For a goal ∃ a, P a: use a names the a, and leaves P a.',
      de: 'Für ein Ziel ∃ a, P a: use a nennt das a und lässt P a übrig.' },
    { name: 'omega', kind: 'tactic', insert: 'omega', sig: 'omega', en: 'Closes goals of linear arithmetic on ℕ and ℤ (+, * by a number, %, /), also from such assumptions: n + 3 > n, (2 * n) % 2 = 0.', de: 'Schließt Ziele linearer Arithmetik auf ℕ und ℤ (+, * mit einer Zahl, %, /), auch aus solchen Annahmen: n + 3 > n, (2 * n) % 2 = 0.' },
    { name: 'Nat.le_refl', kind: 'rule', sig: 'n ≤ n', en: 'Every number is ≤ itself.', de: 'Jede Zahl ist ≤ sich selbst.' },
    { name: 'Nat.le_succ', kind: 'rule', sig: 'n ≤ n + 1', en: 'n + 1 is at least n.', de: 'n + 1 ist mindestens n.' },
    { name: 'linarith', kind: 'tactic', insert: 'linarith', sig: 'linarith', en: 'Closes a goal <, ≤ or = (or False) that follows from the assumptions by adding them up, with numbers as factors.', de: 'Schließt ein Ziel <, ≤ oder = (oder False), das durch Addieren der Annahmen folgt, mit Zahlen als Faktoren.' },
    { name: 'mem_inter_iff', kind: 'rule', sig: 'x ∈ S ∩ T ↔ x ∈ S ∧ x ∈ T', en: 'In the intersection: in both.', de: 'Im Schnitt: in beiden.' },
    { name: 'univ', kind: 'rule', sig: 'univ = {x | True}', en: 'The set of all elements (rw [univ] unfolds it).', de: 'Die Menge aller Elemente (rw [univ] entfaltet sie).' },
    { name: 'mem_ofPred_eq', kind: 'rule', sig: '(a ∈ {x | p x}) = p a', en: 'In the set of the x with p x: p holds.', de: 'In der Menge der x mit p x: p gilt.' },
    { name: 'trivial', kind: 'rule', sig: 'trivial : True', en: 'The proof of True.', de: 'Der Beweis von True.' },
    { name: 'mem_univ', kind: 'lemma', sig: 'mem_univ x : x ∈ univ', en: 'Proved by you in Sets: every element is in univ.', de: 'Von dir bewiesen in „Mengen“: Jedes Element liegt in univ.' },
    { name: 'mem_preimage', kind: 'rule', sig: 'x ∈ f ⁻¹\' V ↔ f x ∈ V', en: 'In the preimage: the image is in V.', de: 'Im Urbild: Das Bild liegt in V.' },
    { name: 'Subset.antisymm', kind: 'rule', sig: 'S ⊆ T → T ⊆ S → S = T', en: 'Two sets, each in the other, are equal.', de: 'Zwei Mengen, jede in der anderen, sind gleich.' },
    { name: 'Subset.refl', kind: 'lemma', sig: 'Subset.refl S : S ⊆ S', en: 'Proved by you in Sets: a set is a subset of itself.', de: 'Von dir bewiesen in „Mengen“: Eine Menge ist Teilmenge von sich selbst.' },
    { name: 'Subset.trans', kind: 'lemma', sig: 'S ⊆ T → T ⊆ U → S ⊆ U', en: 'Proved by you in Sets: ⊆ is transitive.', de: 'Von dir bewiesen in „Mengen“: ⊆ ist transitiv.' },
    { name: 'inter_subset_left', kind: 'lemma', sig: 'S ∩ T ⊆ S', en: 'Proved by you in Sets: the intersection lies in the left set.', de: 'Von dir bewiesen in „Mengen“: Der Schnitt liegt in der linken Menge.' },
    { name: 'inter_subset_right', kind: 'lemma', sig: 'S ∩ T ⊆ T', en: 'Proved by you in Sets: the intersection lies in the right set.', de: 'Von dir bewiesen in „Mengen“: Der Schnitt liegt in der rechten Menge.' },
    { name: 'subset_inter', kind: 'lemma', sig: 'U ⊆ S → U ⊆ T → U ⊆ S ∩ T', en: 'Proved by you in Sets: in both sets, so in their intersection.', de: 'Von dir bewiesen in „Mengen“: In beiden Mengen, also in ihrem Schnitt.' },
    { name: 'subset_univ', kind: 'lemma', sig: 'subset_univ S : S ⊆ univ', en: 'Proved by you in Sets: every set lies in univ.', de: 'Von dir bewiesen in „Mengen“: Jede Menge liegt in univ.' },
    { name: 'inter_comm', kind: 'lemma', sig: 'inter_comm S T : S ∩ T = T ∩ S', en: 'Proved by you in Sets: the intersection does not depend on the order.', de: 'Von dir bewiesen in „Mengen“: Der Schnitt hängt nicht von der Reihenfolge ab.' },
    { name: 'preimage_mono', kind: 'lemma', sig: 'V ⊆ W → f ⁻¹\' V ⊆ f ⁻¹\' W', en: 'Proved by you in Sets: a larger set has a larger preimage.', de: 'Von dir bewiesen in „Mengen“: Eine größere Menge hat ein größeres Urbild.' },
    { name: 'preimage_inter', kind: 'lemma', sig: 'f ⁻¹\' (V ∩ W) = f ⁻¹\' V ∩ f ⁻¹\' W', en: 'Proved by you in Sets: the preimage of an intersection.', de: 'Von dir bewiesen in „Mengen“: Das Urbild eines Schnitts.' },
    { name: 'univ_mem', kind: 'rule', sig: 'univ ∈ F', en: 'A filter contains univ (the first property of a filter).', de: 'Ein Filter enthält univ (die erste Eigenschaft eines Filters).' },
    { name: 'mem_of_superset', kind: 'rule', sig: 'S ∈ F → S ⊆ T → T ∈ F', en: 'A filter contains every larger set (the second property).', de: 'Ein Filter enthält jede größere Menge (die zweite Eigenschaft).' },
    { name: 'inter_mem', kind: 'rule', sig: 'S ∈ F → T ∈ F → S ∩ T ∈ F', en: 'A filter contains the intersection of two of its sets (the third property).', de: 'Ein Filter enthält den Schnitt zweier seiner Mengen (die dritte Eigenschaft).' },
    { name: 'univ_mem\'', kind: 'lemma', sig: '(∀ x, x ∈ S) → S ∈ F', en: 'Proved by you in Filters: a set that holds every element is in the filter.', de: 'Von dir bewiesen in „Filter“: Eine Menge, die jedes Element enthält, liegt im Filter.' },
    { name: 'inter_mem_iff', kind: 'lemma', sig: 'S ∩ T ∈ F ↔ S ∈ F ∧ T ∈ F', en: 'Proved by you in Filters: the intersection is in F exactly when both sets are.', de: 'Von dir bewiesen in „Filter“: Der Schnitt liegt genau dann in F, wenn beide Mengen es tun.' },
    { name: 'principalSets', kind: 'rule', aka: '𝓟ˢ', sig: '𝓟ˢ X : Set (Set α)', en: 'The sets that contain X, written 𝓟ˢ X.', de: 'Die Mengen, die X enthalten, geschrieben 𝓟ˢ X.' },
    { name: 'mem_principalSets', kind: 'rule', sig: 't ∈ 𝓟ˢ X ↔ X ⊆ t', en: 'What it means to be in 𝓟ˢ X.', de: 'Was es heißt, in 𝓟ˢ X zu liegen.' },
    { name: 'mem_cofiniteSets', kind: 'rule', sig: 's ∈ cofiniteˢ α ↔ sᶜ.Finite', en: 'What it means to be in cofiniteˢ α: a finite complement.', de: 'Was es heißt, in cofiniteˢ α zu liegen: ein endliches Komplement.' },
    { name: 'mem_atTopSets', kind: 'rule', sig: 's ∈ atTopˢ ↔ ∃ a, ∀ b, a ≤ b → b ∈ s', en: 'What it means to be in atTopˢ: everything from some a on.', de: 'Was es heißt, in atTopˢ zu liegen: alles ab einem a.' },
    { name: 'compl_univ', kind: 'rule', sig: 'univᶜ = ∅', en: 'The complement of everything is empty.', de: 'Das Komplement von allem ist leer.' },
    { name: 'finite_empty', kind: 'rule', sig: '∅.Finite', en: 'The empty set is finite.', de: 'Die leere Menge ist endlich.' },
    { name: 'Finite.subset', kind: 'rule', sig: 'S.Finite → T ⊆ S → T.Finite', en: 'A subset of a finite set is finite.', de: 'Eine Teilmenge einer endlichen Menge ist endlich.' },
    { name: 'compl_subset_compl', kind: 'rule', sig: 'Sᶜ ⊆ Tᶜ ↔ T ⊆ S', en: 'Complements turn ⊆ around.', de: 'Komplemente drehen ⊆ um.' },
    { name: 'compl_inter', kind: 'rule', sig: '(S ∩ T)ᶜ = Sᶜ ∪ Tᶜ', en: 'De Morgan: the complement of an intersection.', de: 'De Morgan: das Komplement eines Schnitts.' },
    { name: 'Finite.union', kind: 'rule', sig: 'S.Finite → T.Finite → (S ∪ T).Finite', en: 'The union of two finite sets is finite.', de: 'Die Vereinigung zweier endlicher Mengen ist endlich.' },
    { name: 'le_max_left', kind: 'rule', sig: 'le_max_left a b : a ≤ max a b', en: 'The maximum is at least the left number.', de: 'Das Maximum ist mindestens die linke Zahl.' },
    { name: 'le_max_right', kind: 'rule', sig: 'le_max_right a b : b ≤ max a b', en: 'The maximum is at least the right number.', de: 'Das Maximum ist mindestens die rechte Zahl.' },
    { name: 'le_trans', kind: 'rule', sig: 'a ≤ b → b ≤ c → a ≤ c', en: '≤ is transitive.', de: '≤ ist transitiv.' },
    { name: 'univ_mem_principalSets', kind: 'lemma', sig: 'univ ∈ 𝓟ˢ X', en: 'Proved by you in Building Filters: univ contains X.', de: 'Von dir bewiesen in „Filter bauen“: univ enthält X.' },
    { name: 'principalSets_of_superset', kind: 'lemma', sig: 'U ∈ 𝓟ˢ X → U ⊆ V → V ∈ 𝓟ˢ X', en: 'Proved by you in Building Filters: larger sets contain X too.', de: 'Von dir bewiesen in „Filter bauen“: Größere Mengen enthalten X auch.' },
    { name: 'inter_mem_principalSets', kind: 'lemma', sig: 'U ∈ 𝓟ˢ X → V ∈ 𝓟ˢ X → U ∩ V ∈ 𝓟ˢ X', en: 'Proved by you in Building Filters: the intersection contains X too.', de: 'Von dir bewiesen in „Filter bauen“: Der Schnitt enthält X auch.' },
    { name: 'univ_mem_cofiniteSets', kind: 'lemma', sig: 'univ ∈ cofiniteˢ α', en: 'Proved by you in Building Filters: the complement of univ is finite.', de: 'Von dir bewiesen in „Filter bauen“: Das Komplement von univ ist endlich.' },
    { name: 'cofiniteSets_of_superset', kind: 'lemma', sig: 'U ∈ cofiniteˢ α → U ⊆ V → V ∈ cofiniteˢ α', en: 'Proved by you in Building Filters: a larger set has a smaller complement.', de: 'Von dir bewiesen in „Filter bauen“: Eine größere Menge hat ein kleineres Komplement.' },
    { name: 'inter_mem_cofiniteSets', kind: 'lemma', sig: 'U ∈ cofiniteˢ α → V ∈ cofiniteˢ α → U ∩ V ∈ cofiniteˢ α', en: 'Proved by you in Building Filters: two finite complements give a finite one.', de: 'Von dir bewiesen in „Filter bauen“: Zwei endliche Komplemente ergeben ein endliches.' },
    { name: 'univ_mem_atTopSets', kind: 'lemma', sig: 'univ ∈ atTopˢ', en: 'Proved by you in Building Filters: univ holds all numbers.', de: 'Von dir bewiesen in „Filter bauen“: univ enthält alle Zahlen.' },
    { name: 'atTopSets_of_superset', kind: 'lemma', sig: 'U ∈ atTopˢ → U ⊆ V → V ∈ atTopˢ', en: 'Proved by you in Building Filters: larger sets hold the large numbers too.', de: 'Von dir bewiesen in „Filter bauen“: Größere Mengen enthalten die großen Zahlen auch.' },
    { name: 'inter_mem_atTopSets', kind: 'lemma', sig: 'U ∈ atTopˢ → V ∈ atTopˢ → U ∩ V ∈ atTopˢ', en: 'Proved by you in Building Filters: from max a c on in both.', de: 'Von dir bewiesen in „Filter bauen“: Ab max a c in beiden.' },
    { name: 'filter_upwards', kind: 'tactic', insert: 'filter_upwards [', sig: 'filter_upwards [h₁, h₂] with x hx₁ hx₂', en: 'For a goal ∀ᶠ x in F, Q x (or S ∈ F) and h₁ : ∀ᶠ x in F, P₁ x (or S₁ ∈ F), …: leaves the goal Q x, with hx₁ : P₁ x, … for a point x. In the list also terms, such as hu S hS.', de: 'Für ein Ziel ∀ᶠ x in F, Q x (oder S ∈ F) und h₁ : ∀ᶠ x in F, P₁ x (oder S₁ ∈ F), …: lässt das Ziel Q x, mit hx₁ : P₁ x, … für einen Punkt x. In der Liste auch Terme, etwa hu S hS.' },
    { name: 'have', kind: 'tactic', insert: 'have h := ', sig: 'have h := t   have h : P', en: 'have h := t keeps the statement of t as an assumption h. have h : P makes P a goal of its own; once it is proved, h : P is there for the rest.', de: 'have h := t merkt sich die Aussage von t als Annahme h. have h : P macht P zu einem eigenen Ziel; ist es bewiesen, steht h : P für den Rest bereit.' },
    { name: 'le_def', kind: 'rule', sig: 'F ≤ G ↔ ∀ S ∈ G, S ∈ F', en: 'F lies below G: every set of G is a set of F.', de: 'F liegt unter G: Jede Menge von G ist eine Menge von F.' },
    { name: 'mem_principal', kind: 'rule', sig: 'T ∈ 𝓟 S ↔ S ⊆ T', en: 'The sets of the principal filter 𝓟 S: those that contain S.', de: 'Die Mengen des Hauptfilters 𝓟 S: die, die S enthalten.' },
    { name: 'mem_top', kind: 'rule', sig: 'S ∈ ⊤ ↔ S = univ', en: 'The largest filter ⊤ has only univ.', de: 'Der größte Filter ⊤ hat nur univ.' },
    { name: 'mem_bot', kind: 'rule', sig: 'S ∈ ⊥', en: 'The smallest filter ⊥ has every set.', de: 'Der kleinste Filter ⊥ hat jede Menge.' },
    { name: 'mem_sup', kind: 'rule', sig: 'S ∈ F ⊔ G ↔ S ∈ F ∧ S ∈ G', en: 'The sets of the supremum: those of both.', de: 'Die Mengen des Supremums: die von beiden.' },
    { name: 'mem_cofinite', kind: 'rule', known: true, sig: 's ∈ cofinite ↔ sᶜ.Finite', en: 'Mathlib\'s cofinite filter: its sets have a finite complement (as cofiniteˢ).', de: 'Mathlibs kofiniter Filter: Seine Mengen haben ein endliches Komplement (wie cofiniteˢ).' },
    { name: 'mem_atTop_sets', kind: 'rule', known: true, sig: 's ∈ atTop ↔ ∃ a, ∀ b ≥ a, b ∈ s', en: 'Mathlib\'s atTop: its sets contain everything from some a on (as atTopˢ).', de: 'Mathlibs atTop: Seine Mengen enthalten alles ab einem a (wie atTopˢ).' },
    { name: 'finite_Iio', kind: 'rule', sig: 'finite_Iio a : (Iio a).Finite', en: 'On ℕ: the numbers below a are finitely many.', de: 'Auf ℕ: Die Zahlen unter a sind endlich viele.' },
    { name: 'mem_Iio', kind: 'rule', sig: 'x ∈ Iio a ↔ x < a', en: 'Iio a: the numbers below a.', de: 'Iio a: die Zahlen unter a.' },
    { name: 'lt_of_not_ge', kind: 'rule', sig: '¬ b ≤ a → a < b', en: 'Not b ≤ a: then a < b.', de: 'Nicht b ≤ a: dann a < b.' },
    { name: 'le_of_not_gt', kind: 'rule', sig: '¬ b < a → a ≤ b', en: 'Not b < a: then a ≤ b.', de: 'Nicht b < a: dann a ≤ b.' },
    { name: 'absurd', kind: 'rule', sig: 'absurd : P → ¬ P → Q', en: 'From P and not P: anything.', de: 'Aus P und nicht P: alles.' },
    { name: 'eventually_iff', kind: 'rule', sig: '(∀ᶠ x in F, P x) ↔ {x | P x} ∈ F', en: 'Eventually P: the set where P holds is in F.', de: 'Schließlich P: Die Menge, wo P gilt, liegt in F.' },
    { name: 'eventually_atTop', kind: 'rule', sig: '(∀ᶠ n in atTop, P n) ↔ ∃ N, ∀ n ≥ N, P n', en: 'Eventually in atTop: from some N on.', de: 'Schließlich in atTop: ab einem N.' },
    { name: 'not_eventually', kind: 'rule', sig: '(¬ ∀ᶠ x in F, P x) ↔ ∃ᶠ x in F, ¬ P x', en: 'Not eventually P: frequently not P.', de: 'Nicht schließlich P: häufig nicht P.' },
    { name: 'frequently_atTop', kind: 'rule', sig: '(∃ᶠ n in atTop, P n) ↔ ∀ a, ∃ b ≥ a, P b', en: 'Frequently in atTop: above every a there is a b with P b.', de: 'Häufig in atTop: Über jedem a gibt es ein b mit P b.' },
    { name: 'mapSets', kind: 'rule', aka: 'mapˢ', sig: 'mapˢ F m : Set (Set β)', en: 'The sets whose preimage under m is in F, written mapˢ F m.', de: 'Die Mengen, deren Urbild unter m in F liegt, geschrieben mapˢ F m.' },
    { name: 'mem_mapSets', kind: 'rule', sig: 's ∈ mapˢ F m ↔ m ⁻¹\' s ∈ F', en: 'What it means to be in mapˢ F m.', de: 'Was es heißt, in mapˢ F m zu liegen.' },
    { name: 'preimage_univ', kind: 'rule', sig: 'm ⁻¹\' univ = univ', en: 'The preimage of everything is everything.', de: 'Das Urbild von allem ist alles.' },
    { name: 'mem_map', kind: 'rule', sig: 'S ∈ map f F ↔ f ⁻¹\' S ∈ F', en: 'The sets of the image filter: their preimage is in F.', de: 'Die Mengen des Bildfilters: Ihr Urbild liegt in F.' },
    { name: 'preimage_id', kind: 'rule', sig: 'id ⁻¹\' S = S', en: 'The preimage under id.', de: 'Das Urbild unter id.' },
    { name: 'preimage_comp', kind: 'rule', sig: '(g ∘ f) ⁻¹\' S = f ⁻¹\' (g ⁻¹\' S)', en: 'The preimage under a composition.', de: 'Das Urbild unter einer Verkettung.' },
    { name: 'tendsto_atTop_atTop', kind: 'lemma', sig: 'Tendsto f atTop atTop ↔ ∀ b, ∃ i, ∀ a, i ≤ a → b ≤ f a', en: 'Proved by you in Map and Limit: f tends to infinity: above every b from some i on.', de: 'Von dir bewiesen in „Bild und Grenzwert“: f geht gegen unendlich: über jedem b ab einem i.' },
    { name: 'mem_atTop', kind: 'lemma', sig: 'mem_atTop b : {x | b ≤ x} ∈ atTop', en: 'Proved by you in Map and Limit: the numbers from b on are a set of atTop.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Die Zahlen ab b sind eine Menge von atTop.' },
    { name: 'ContinuousAt', kind: 'rule', sig: 'ContinuousAt f x = Tendsto f (𝓝 x) (𝓝 (f x))', en: 'Continuity at x (rw [ContinuousAt] unfolds it).', de: 'Stetigkeit in x (rw [ContinuousAt] entfaltet es).' },
    { name: 'continuousAt_iff_eps_delta', kind: 'lemma', sig: 'ContinuousAt f x ↔ ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε', en: 'Proved by you in Continuity: continuity at x is the ε-δ statement.', de: 'Von dir bewiesen in „Stetigkeit“: Stetigkeit in x ist die ε-δ-Aussage.' },
    { name: 'Metric.mem_nhds_iff', kind: 'rule', sig: 's ∈ 𝓝 x ↔ ∃ ε > 0, Metric.ball x ε ⊆ s', en: 'In ℝ: a neighbourhood of x contains a ball around x.', de: 'In ℝ: Eine Umgebung von x enthält eine Kugel um x.' },
    { name: 'Metric.mem_ball', kind: 'rule', sig: 'y ∈ Metric.ball x ε ↔ dist y x < ε', en: 'In the ball around x: closer to x than ε.', de: 'In der Kugel um x: näher an x als ε.' },
    { name: 'Metric.ball_mem_nhds', kind: 'lemma', sig: 'Metric.ball_mem_nhds x hε : Metric.ball x ε ∈ 𝓝 x', en: 'Proved by you in Continuity: a ball around x is a neighbourhood of x.', de: 'Von dir bewiesen in „Stetigkeit“: Eine Kugel um x ist eine Umgebung von x.' },
    { name: 'Metric.tendsto_atTop', kind: 'lemma', sig: 'Tendsto u atTop (𝓝 a) ↔ ∀ ε > 0, ∃ N, ∀ n ≥ N, dist (u n) a < ε', en: 'Proved by you in Limits in ℝ: a limit of a sequence is the ε-N statement.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Ein Grenzwert einer Folge ist die ε-N-Aussage.' },
    { name: 'dist_self', kind: 'rule', sig: 'dist x x = 0', en: 'The distance of a point to itself.', de: 'Der Abstand eines Punkts zu sich selbst.' },
    { name: 'StrictMono.le_apply', kind: 'rule', sig: 'StrictMono φ → n ≤ φ n', en: 'A strictly increasing φ : ℕ → ℕ: φ n is at least n.', de: 'Ein streng wachsendes φ : ℕ → ℕ: φ n ist mindestens n.' },
    { name: 'StrictMono.tendsto_atTop', kind: 'lemma', sig: 'StrictMono φ → Tendsto φ atTop atTop', en: 'Proved by you in Limits in ℝ: a strictly increasing φ : ℕ → ℕ tends to infinity.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Ein streng wachsendes φ : ℕ → ℕ geht gegen unendlich.' },
    { name: 'Tendsto.prodMk_nhds', kind: 'rule', sig: 'Tendsto u F (𝓝 a) → Tendsto v F (𝓝 b) → Tendsto (fun n => (u n, v n)) F (𝓝 (a, b))', en: 'Two limits make a limit of pairs.', de: 'Zwei Grenzwerte ergeben einen Grenzwert von Paaren.' },
    { name: 'tendsto_add', kind: 'rule', sig: 'Tendsto (fun p => p.1 + p.2) (𝓝 (a, b)) (𝓝 (a + b))', en: '+ is continuous.', de: '+ ist stetig.' },
    { name: 'tendsto_mul', kind: 'rule', sig: 'Tendsto (fun p => p.1 * p.2) (𝓝 (a, b)) (𝓝 (a * b))', en: '* is continuous.', de: '* ist stetig.' },
    { name: 'abs_lt', kind: 'rule', sig: '|a| < b ↔ -b < a ∧ a < b', en: 'The absolute value below b: a between -b and b.', de: 'Der Betrag unter b: a zwischen -b und b.' },
    { name: 'half_pos', kind: 'rule', sig: '0 < ε → 0 < ε / 2', en: 'Half of a positive number is positive.', de: 'Die Hälfte einer positiven Zahl ist positiv.' },
    { name: 'tendsto_order', kind: 'rule', sig: 'Tendsto f F (𝓝 a) ↔ (∀ a\' < a, ∀ᶠ x in F, a\' < f x) ∧ (∀ a\' > a, ∀ᶠ x in F, f x < a\')', en: 'A limit in ℝ: eventually above every a\' < a and below every a\' > a.', de: 'Ein Grenzwert in ℝ: schließlich über jedem a\' < a und unter jedem a\' > a.' },
    { name: 'neg_lt_zero', kind: 'rule', sig: '-a < 0 ↔ 0 < a', en: '-a is negative exactly when a is positive.', de: '-a ist genau dann negativ, wenn a positiv ist.' },
    { name: 'tendsto_neg', kind: 'rule', sig: 'tendsto_neg a : Tendsto (fun x => -x) (𝓝 a) (𝓝 (-a))', en: '- is continuous.', de: '- ist stetig.' },
    { name: 'sub_eq_add_neg', kind: 'rule', sig: 'a - b = a + -b', en: 'Minus is plus the negative.', de: 'Minus ist plus das Negative.' },
    { name: 'tendsto_inv_atTop_zero', kind: 'rule', sig: 'Tendsto (fun x => x⁻¹) atTop (𝓝 0)', en: 'x⁻¹ tends to 0 as x tends to infinity.', de: 'x⁻¹ geht gegen 0, wenn x gegen unendlich geht.' },
    { name: 'tendsto_natCast_atTop_atTop', kind: 'rule', sig: 'Tendsto (fun n : ℕ => (n : ℝ)) atTop atTop', en: 'The natural numbers in ℝ tend to infinity.', de: 'Die natürlichen Zahlen in ℝ gehen gegen unendlich.' },
    { name: 'one_div', kind: 'rule', sig: '1 / a = a⁻¹', en: 'One over a is the inverse.', de: 'Eins durch a ist das Inverse.' },
    { name: 'Function.comp_def', kind: 'rule', sig: 'f ∘ g = fun x => f (g x)', en: 'The composition, written out.', de: 'Die Verkettung, ausgeschrieben.' },
    { name: 'Nat.cast_add', kind: 'rule', sig: '((m + n : ℕ) : ℝ) = m + n', en: 'The cast of a sum.', de: 'Die Umwandlung einer Summe.' },
    { name: 'Nat.cast_one', kind: 'rule', sig: '((1 : ℕ) : ℝ) = 1', en: 'The cast of 1.', de: 'Die Umwandlung von 1.' },
    { name: 'lt_trichotomy', kind: 'rule', sig: 'lt_trichotomy a b : a < b ∨ a = b ∨ b < a', en: 'Two real numbers: smaller, equal or larger.', de: 'Zwei reelle Zahlen: kleiner, gleich oder größer.' },
    { name: 'left_lt_add_div_two', kind: 'rule', sig: 'a < (a + b) / 2 ↔ a < b', en: 'The midpoint lies above a exactly when b does.', de: 'Die Mitte liegt genau dann über a, wenn b es tut.' },
    { name: 'add_div_two_lt_right', kind: 'rule', sig: '(a + b) / 2 < b ↔ a < b', en: 'The midpoint lies below b exactly when a does.', de: 'Die Mitte liegt genau dann unter b, wenn a es tut.' },
    { name: 'Eventually.exists', kind: 'rule', sig: '(∀ᶠ n in atTop, P n) → ∃ n, P n', en: 'Eventually P: then P holds somewhere.', de: 'Schließlich P: dann gilt P irgendwo.' },
    { name: 'lt_of_lt_of_le', kind: 'rule', sig: 'a < b → b ≤ c → a < c', en: '< then ≤ gives <.', de: '< und dann ≤ ergibt <.' },
    { name: 'lt_of_le_of_lt', kind: 'rule', sig: 'a ≤ b → b < c → a < c', en: '≤ then < gives <.', de: '≤ und dann < ergibt <.' },
    { name: 'Tendsto.abs', kind: 'rule', sig: 'Tendsto u F (𝓝 a) → Tendsto (fun n => |u n|) F (𝓝 |a|)', en: 'The absolute value is continuous.', de: 'Der Betrag ist stetig.' },
    { name: 'abs_zero', kind: 'rule', sig: '|0| = 0', en: 'The absolute value of 0.', de: 'Der Betrag von 0.' },
    { name: 'mul_zero', kind: 'rule', sig: 'a * 0 = 0', en: 'Times 0 is 0.', de: 'Mal 0 ist 0.' },
    { name: 'neg_zero', kind: 'rule', sig: '-0 = 0', en: 'Minus 0 is 0.', de: 'Minus 0 ist 0.' },
    { name: 'abs_mul', kind: 'rule', sig: 'abs_mul a b : |a * b| = |a| * |b|', en: 'The absolute value of a product.', de: 'Der Betrag eines Produkts.' },
    { name: 'abs_le', kind: 'rule', sig: '|a| ≤ b ↔ -b ≤ a ∧ a ≤ b', en: 'The absolute value at most b: a between -b and b.', de: 'Der Betrag höchstens b: a zwischen -b und b.' },
    { name: 'abs_nonneg', kind: 'rule', sig: 'abs_nonneg a : 0 ≤ |a|', en: 'An absolute value is not negative.', de: 'Ein Betrag ist nicht negativ.' },
    { name: 'mul_le_mul_of_nonneg_right', kind: 'rule', sig: 'b ≤ c → 0 ≤ a → b * a ≤ c * a', en: 'Multiplying by a ≥ 0 keeps ≤.', de: 'Multiplizieren mit a ≥ 0 erhält ≤.' },
    { name: 'le_refl', kind: 'lemma', sig: 'F ≤ F', en: 'Proved by you in Order: every filter lies below itself.', de: 'Von dir bewiesen in „Ordnung“: Jeder Filter liegt unter sich selbst.' },
    { name: 'le_principal_iff', kind: 'lemma', sig: 'F ≤ 𝓟 S ↔ S ∈ F', en: 'Proved by you in Order: F lies inside S exactly when S ∈ F.', de: 'Von dir bewiesen in „Ordnung“: F liegt genau dann in S, wenn S ∈ F.' },
    { name: 'principal_mono', kind: 'lemma', sig: '𝓟 S ≤ 𝓟 T ↔ S ⊆ T', en: 'Proved by you in Order: principal filters are ordered as their sets.', de: 'Von dir bewiesen in „Ordnung“: Hauptfilter sind geordnet wie ihre Mengen.' },
    { name: 'le_top', kind: 'lemma', sig: 'F ≤ ⊤', en: 'Proved by you in Order: ⊤ is the largest filter.', de: 'Von dir bewiesen in „Ordnung“: ⊤ ist der größte Filter.' },
    { name: 'bot_le', kind: 'lemma', sig: '⊥ ≤ F', en: 'Proved by you in Order: ⊥ is the smallest filter.', de: 'Von dir bewiesen in „Ordnung“: ⊥ ist der kleinste Filter.' },
    { name: 'le_sup_left', kind: 'lemma', sig: 'F ≤ F ⊔ G', en: 'Proved by you in Order: F lies below the supremum.', de: 'Von dir bewiesen in „Ordnung“: F liegt unter dem Supremum.' },
    { name: 'sup_le', kind: 'lemma', sig: 'F ≤ H → G ≤ H → F ⊔ G ≤ H', en: 'Proved by you in Order: the supremum is the least upper bound.', de: 'Von dir bewiesen in „Ordnung“: Das Supremum ist die kleinste obere Schranke.' },
    { name: 'Eventually.of_forall', kind: 'lemma', sig: '(∀ x, P x) → ∀ᶠ x in F, P x', en: 'Proved by you in Eventually: always, so eventually.', de: 'Von dir bewiesen in „Schließlich“: Immer, also schließlich.' },
    { name: 'Eventually.mp', kind: 'lemma', sig: '(∀ᶠ x in F, P x) → (∀ᶠ x in F, P x → Q x) → ∀ᶠ x in F, Q x', en: 'Proved by you in Eventually: eventually P, and eventually P gives Q: eventually Q.', de: 'Von dir bewiesen in „Schließlich“: Schließlich P, und schließlich folgt aus P Q: schließlich Q.' },
    { name: 'Eventually.mono', kind: 'lemma', sig: '(∀ᶠ x in F, P x) → (∀ x, P x → Q x) → ∀ᶠ x in F, Q x', en: 'Proved by you in Eventually: eventually P, and P gives Q: eventually Q.', de: 'Von dir bewiesen in „Schließlich“: Schließlich P, und aus P folgt Q: schließlich Q.' },
    { name: 'Eventually.and', kind: 'lemma', sig: '(∀ᶠ x in F, P x) → (∀ᶠ x in F, Q x) → ∀ᶠ x in F, P x ∧ Q x', en: 'Proved by you in Eventually: eventually both.', de: 'Von dir bewiesen in „Schließlich“: Schließlich beides.' },
    { name: 'evens_notMem_atTop', kind: 'lemma', sig: '{n : ℕ | n % 2 = 0} ∉ atTop', en: 'Proved by you in Eventually: the even numbers are not eventually all numbers.', de: 'Von dir bewiesen in „Schließlich“: Die geraden Zahlen sind nicht schließlich alle Zahlen.' },
    { name: 'univ_mem_mapSets', kind: 'lemma', sig: 'univ ∈ mapˢ F m', en: 'Proved by you in Map and Limit: the preimage of univ is in F.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Das Urbild von univ liegt in F.' },
    { name: 'mapSets_of_superset', kind: 'lemma', sig: 'U ∈ mapˢ F m → U ⊆ V → V ∈ mapˢ F m', en: 'Proved by you in Map and Limit: a larger set has a larger preimage.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Eine größere Menge hat ein größeres Urbild.' },
    { name: 'inter_mem_mapSets', kind: 'lemma', sig: 'U ∈ mapˢ F m → V ∈ mapˢ F m → U ∩ V ∈ mapˢ F m', en: 'Proved by you in Map and Limit: the preimage of an intersection.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Das Urbild eines Schnitts.' },
    { name: 'map_id', kind: 'lemma', sig: 'map id F = F', en: 'Proved by you in Map and Limit: the image under id.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Das Bild unter id.' },
    { name: 'map_mono', kind: 'lemma', sig: 'F ≤ G → map f F ≤ map f G', en: 'Proved by you in Map and Limit: map is monotone.', de: 'Von dir bewiesen in „Bild und Grenzwert“: map ist monoton.' },
    { name: 'map_map', kind: 'lemma', sig: 'map g (map f F) = map (g ∘ f) F', en: 'Proved by you in Map and Limit: the image of the image.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Das Bild des Bilds.' },
    { name: 'tendsto_def', kind: 'lemma', sig: 'Tendsto f F G ↔ ∀ S ∈ G, f ⁻¹\' S ∈ F', en: 'Proved by you in Map and Limit: the preimage of each set of G is in F.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Das Urbild jeder Menge von G liegt in F.' },
    { name: 'tendsto_id', kind: 'lemma', sig: 'Tendsto id F F', en: 'Proved by you in Map and Limit: the identity.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Die Identität.' },
    { name: 'tendsto_add_atTop_nat', kind: 'lemma', sig: 'tendsto_add_atTop_nat k : Tendsto (fun n => n + k) atTop atTop', en: 'Proved by you in Map and Limit: n + k tends to infinity.', de: 'Von dir bewiesen in „Bild und Grenzwert“: n + k geht gegen unendlich.' },
    { name: 'Tendsto.mono_right', kind: 'lemma', sig: 'Tendsto f F G → G ≤ H → Tendsto f F H', en: 'Proved by you in Map and Limit: a larger target.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Ein größeres Ziel.' },
    { name: 'Tendsto.comp', kind: 'lemma', sig: 'Tendsto g G H → Tendsto f F G → Tendsto (g ∘ f) F H', en: 'Proved by you in Map and Limit: limits compose.', de: 'Von dir bewiesen in „Bild und Grenzwert“: Grenzwerte hintereinander.' },
    { name: 'continuousAt_id', kind: 'lemma', sig: 'ContinuousAt id x', en: 'Proved by you in Continuity: id is continuous.', de: 'Von dir bewiesen in „Stetigkeit“: id ist stetig.' },
    { name: 'ContinuousAt.comp', kind: 'lemma', sig: 'ContinuousAt g (f x) → ContinuousAt f x → ContinuousAt (g ∘ f) x', en: 'Proved by you in Continuity: the composition is continuous at x.', de: 'Von dir bewiesen in „Stetigkeit“: Die Verkettung ist stetig in x.' },
    { name: 'tendsto_const_nhds', kind: 'lemma', sig: 'Tendsto (fun n => c) atTop (𝓝 c)', en: 'Proved by you in Limits in ℝ: a constant sequence converges.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Eine konstante Folge konvergiert.' },
    { name: 'Tendsto.congr\'', kind: 'lemma', sig: '(∀ᶠ n in F, u n = v n) → Tendsto u F G → Tendsto v F G', en: 'Proved by you in Limits in ℝ: eventually equal maps have the same limits.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Schließlich gleiche Abbildungen haben dieselben Grenzwerte.' },
    { name: 'Tendsto.add', kind: 'lemma', sig: 'Tendsto u F (𝓝 a) → Tendsto v F (𝓝 b) → Tendsto (fun n => u n + v n) F (𝓝 (a + b))', en: 'Proved by you in Limits in ℝ: the limit of a sum.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Der Grenzwert einer Summe.' },
    { name: 'Tendsto.mul', kind: 'lemma', sig: 'Tendsto u F (𝓝 a) → Tendsto v F (𝓝 b) → Tendsto (fun n => u n * v n) F (𝓝 (a * b))', en: 'Proved by you in Limits in ℝ: the limit of a product.', de: 'Von dir bewiesen in „Grenzwerte in ℝ“: Der Grenzwert eines Produkts.' },
    { name: 'Tendsto.neg', kind: 'lemma', sig: 'Tendsto u F (𝓝 a) → Tendsto (fun n => -u n) F (𝓝 (-a))', en: 'Proved by you in Limit Theorems: the limit of -u.', de: 'Von dir bewiesen in „Grenzwertsätze“: Der Grenzwert von -u.' },
    { name: 'Tendsto.add_const', kind: 'lemma', sig: 'Tendsto.add_const c : Tendsto u F (𝓝 a) → Tendsto (fun n => u n + c) F (𝓝 (a + c))', en: 'Proved by you in Limit Theorems: plus a constant.', de: 'Von dir bewiesen in „Grenzwertsätze“: Plus eine Konstante.' },
    { name: 'Tendsto.sub', kind: 'lemma', sig: 'Tendsto u F (𝓝 a) → Tendsto v F (𝓝 b) → Tendsto (fun n => u n - v n) F (𝓝 (a - b))', en: 'Proved by you in Limit Theorems: the limit of a difference.', de: 'Von dir bewiesen in „Grenzwertsätze“: Der Grenzwert einer Differenz.' },
    { name: 'Tendsto.sub_const', kind: 'lemma', sig: 'Tendsto.sub_const c : Tendsto u F (𝓝 a) → Tendsto (fun n => u n - c) F (𝓝 (a - c))', en: 'Proved by you in Limit Theorems: minus a constant.', de: 'Von dir bewiesen in „Grenzwertsätze“: Minus eine Konstante.' },
    { name: 'Tendsto.const_mul', kind: 'lemma', sig: 'Tendsto.const_mul c : Tendsto u F (𝓝 a) → Tendsto (fun n => c * u n) F (𝓝 (c * a))', en: 'Proved by you in Limit Theorems: times a constant.', de: 'Von dir bewiesen in „Grenzwertsätze“: Mal eine Konstante.' },
    { name: 'tendsto_one_div_atTop_nhds_zero_nat', kind: 'lemma', sig: 'Tendsto (fun n : ℕ => 1 / (n : ℝ)) atTop (𝓝 0)', en: 'Proved by you in Limit Theorems: 1 / n tends to 0.', de: 'Von dir bewiesen in „Grenzwertsätze“: 1 / n geht gegen 0.' },
    { name: 'tendsto_one_div_add_atTop_nhds_zero_nat', kind: 'lemma', sig: 'Tendsto (fun n : ℕ => 1 / ((n : ℝ) + 1)) atTop (𝓝 0)', en: 'Proved by you in Limit Theorems: 1 / (n + 1) tends to 0.', de: 'Von dir bewiesen in „Grenzwertsätze“: 1 / (n + 1) geht gegen 0.' },
    { name: 'tendsto_of_tendsto_of_tendsto_of_le_of_le\'', kind: 'lemma', sig: 'Tendsto u F (𝓝 a) → Tendsto w F (𝓝 a) → (∀ᶠ n in F, u n ≤ v n) → (∀ᶠ n in F, v n ≤ w n) → Tendsto v F (𝓝 a)', en: 'Proved by you in Limit Theorems: squeezed between two sequences with the same limit.', de: 'Von dir bewiesen in „Grenzwertsätze“: Eingeschlossen zwischen zwei Folgen mit demselben Grenzwert.' },
  ]
  Object.assign(DE, {
    'without generalizing': 'ohne generalizing', Proof: 'Beweis', 'Run': 'Ausführen', 'Inventory': 'Inventar', Tactics: 'Taktiken', Theorems: 'Sätze',
    'Goal': 'Ziel', 'goal {i} of {n}': 'Ziel {i} von {n}', 'Lean is thinking …': 'Lean denkt …',
    'Lean did not take this line. The message says why. Change the line and send it again; the lines before stay.': 'Lean hat diese Zeile nicht angenommen. Die Meldung sagt, warum. Ändere die Zeile und schick sie noch einmal; die Zeilen davor bleiben.',
    'Your lemma {x} is now in your inventory.': 'Dein Lemma {x} ist jetzt in deinem Inventar.',
    'In Lean: {s}.': 'In Lean: {s}.',
    'Your lemmas {x} are now in your inventory.': 'Deine Lemmas {x} sind jetzt in deinem Inventar.',
    'Remove the last line': 'Letzte Zeile entfernen',
    'The proof needs Lean: open the game with ?backend=… (the address of a bridge).': 'Der Beweis braucht Lean: Öffne das Spiel mit ?backend=… (der Adresse einer Bridge).',
    'Lean cannot be reached: {e}': 'Lean ist nicht erreichbar: {e}',
    'The game was updated on the server: please reload the page (↻ Reload on the map).': 'Das Spiel wurde auf dem Server erneuert: Bitte die Seite neu laden (↻ Neu laden auf der Karte).',
    '{x} is not unlocked yet.': '{x} ist noch nicht freigeschaltet.',
    '{x} is taken away in this level: it would give the answer away.': '{x} ist in diesem Level weggenommen: Es würde die Antwort verraten.',
    '{x} you have, but this level does not offer it: its inventory shows only what fits here.': '{x} hast du schon, aber dieses Level bietet es nicht an: Sein Inventar zeigt nur, was hier passt.',
    '{x} is not in your inventory.': '{x} ist nicht in deinem Inventar.',
    'A named argument ({x} := …)': 'Ein benanntes Argument ({x} := …)',
    'This tactic is not in your inventory: {x}': 'Diese Taktik ist nicht in deinem Inventar: {x}',
    'The name {x} is taken: a second {x} would hide the first (it becomes {x}✝, out of reach). Take another name, as {y}.': 'Den Namen {x} gibt es schon: Ein zweites {x} verdeckt das erste (es wird zu {x}✝, unerreichbar). Nimm einen anderen Namen, etwa {y}.',
    'use needs the thing it uses: use a.': 'use braucht das, was es verwendet: use a.',
    'Statement': 'Aussage', 'a tactic, e.g. intro x hx': 'eine Taktik, z. B. intro x hx', 'a tactic, e.g. rfl': 'eine Taktik, z. B. rfl', 
    
  })
  // Lean's messages, as the player sees the goals: short names, I for the unit interval; and in front of
  // the usual ones a sentence that says what to do
  // (is a hypothesis's type a statement, h : P {true} = Q {true}, or a kind of thing, P : Measure Bool,
  // f : Bool → Bool? A statement has a relation or a connective in it; ℝ≥0∞ and ℝ≥0 are names)
  // The parts of an assumption h : A ∧ B: h.1 and h.2, and further where a part is itself an ∧
  // (h.1.1 for (P ∧ Q) ∧ R, Hypergeometric); h : A ↔ B: h.1 and h.2 (its two directions)
  const topSplit = (t, op) => {
    t = t.trim()
    while (/^\(.*\)$/.test(t)) { let d = 0, ok = true; for (let i = 0; i < t.length - 1; i++) { if ('([{'.includes(t[i])) d++; else if (')]}'.includes(t[i])) d--; if (d === 0) { ok = false; break } } if (!ok) break; t = t.slice(1, -1).trim() }
    // (→ binds weaker than ∧ and ↔: A ∧ B → C is an implication, no parts)
    let d = 0
    for (let i = 0; i < t.length; i++) { if ('([{'.includes(t[i])) d++; else if (')]}'.includes(t[i])) d--; else if (d === 0 && /[∀∃λ]/.test(t[i])) break; else if (d === 0 && t[i] === '→') return null }
    d = 0
    for (let i = 0; i < t.length; i++) {
      if ('([{'.includes(t[i])) d++; else if (')]}'.includes(t[i])) d--
      else if (d === 0 && t[i] === op) return [t.slice(0, i).trim(), t.slice(i + 1).trim()]
      // (a binder, ∀ x ∈ l, … or ∃ x, …: everything after it belongs to it)
      else if (d === 0 && /[∀∃λ]/.test(t[i])) return null
    }
    return null
  }
  // (obtain: the patterns for an assumption ∃ x ∈ s, … or A ∧ B: a name for each point and each part,
  // ⟨x, hx, h⟩; and for a part that is an equation with a name on one side, rfl in its place, which puts
  // the other side for that name everywhere: obtain ⟨x, hx, rfl⟩ := hl, the user, as rw with its choices)
  // (a name not yet used, the first free one of `want`, else in ASCII with a number, h1, h2, …: a name
  // with a subscript, h₁, a mouse-only player could not tap, an agent who played it through)
  const freshIn = (used, ...want) => {
    let n = want.find(w => !used.has(w))
    if (n === undefined) { const base = want[0].replace(/[\d₀-₉']+$/, '') || 'h'; for (let k = 1; used.has(n = base + k); k++); }
    used.add(n); return n
  }
  // (a name that can be typed, and so tapped: h, h1, h₁, hx', not h✝ or a✝, which Lean hides)
  const usable = n => /^[\p{L}_][\p{L}\p{N}_'!?]*$/u.test(n) && !/^inst/.test(n)
  const obtainPatterns = (type, taken, own) => {
    const used = new Set(taken), names = [], bound = []
    const pick = (...want) => freshIn(used, ...want)
    let t = type.trim()
    // (y ∈ f '' s and y ∈ Set.range f are an ∃ underneath: ⟨x, hx, rfl⟩ and ⟨x, rfl⟩; the tap said there was nothing to take
    // apart, the user 2026-12-29)
    { const img = /^(\S+)\s*∈\s*.+\s''\s*.+$/.exec(t), rng = /^(\S+)\s*∈\s*Set\.range\b/.exec(t)
      if (img || rng) { const x = pick('x', 'c', 'y', 'z'), hx = pick('h' + x), e = pick('h' + x + '2', 'he'); return img ? [`⟨${x}, ${hx}, rfl⟩`, `⟨${x}, ${hx}, ${e}⟩`] : [`⟨${x}, rfl⟩`, `⟨${x}, ${e}⟩`] } }
    // (x ∈ S ∩ T and x ∈ S ∪ T are an ∧ and an ∨ underneath: ⟨h1, h2⟩ and h | h; the tap offered nothing, the user 2027-01-01)
    { const mem = /^(\S+)\s*∈\s*(.+)$/.exec(t), cap = mem && topSplit(mem[2], '∩'), cup = mem && !cap && topSplit(mem[2], '∪')
      if (cap) return [`⟨${pick('h1', "h1'")}, ${pick('h2', "h2'")}⟩`]
      if (cup) { const n = own ?? pick('h'); return [`${n} | ${n}`] } }
    // (an ∨: one case each, obtain h | h := h, the assumption's own name for both; an equation with a name
    // on one side also rfl, as in obtain rfl | hx := hx, the agent who played it through)
    const or = topSplit(t, '∨')
    if (or && !/^∃/.test(t)) {
      const n = own ?? pick('h'), local = new Set(taken)
      const isName = e => /^[^\s()⟨⟩\[\]{}.,]+$/.test(e.trim()) && local.has(e.trim())
      const parts = [or[0]]; for (let rest = or[1], q; rest !== null;) { q = topSplit(rest, '∨'); if (q) { parts.push(q[0]); rest = q[1] } else { parts.push(rest); rest = null } }
      const out = [parts.map(() => n).join(' | ')]
      parts.forEach((p, i) => { const eq = topSplit(p, '='); if (eq && (isName(eq[0]) || isName(eq[1]))) out.push(parts.map((_, j) => j === i ? 'rfl' : n).join(' | ')) })
      return out
    }
    for (let m; (m = /^∃\s*\(?([^,]*?)\)?\s*,\s*/.exec(t)); t = t.slice(m[0].length).trim()) {
      // (∃ δ > 0, …: δ and hδ, as for ∈; it gave ⟨δ, >, 0, h⟩, a playthrough 2026-12-30)
      const b = m[1].trim(), mem = /^(\S+)\s*(?:∈|∉|>|<|≥|≤|≠|⊆)/.exec(b)
      // (Lean's a_1 for a name taken: x, y, z read better)
      if (mem) { const x = /_\d+$/.test(mem[1]) ? pick('x', 'y', 'z', mem[1]) : pick(mem[1], mem[1] + "'"); bound.push(mem[1]); names.push({ name: x }, { name: pick('h' + x, 'h' + x + "'") }) }
      else for (const x of b.replace(/\s*:.*$/, '').split(/\s+/).filter(Boolean)) { bound.push(x); names.push({ name: pick(x, x + "'") }) }
    }
    const parts = []
    for (let rest = t, q; rest !== null;) { q = topSplit(rest, '∧'); if (q) { parts.push(q[0]); rest = q[1] } else { parts.push(rest); rest = null } }
    if (!names.length && parts.length < 2) return []
    const hs = parts.length === 1 ? [pick('h', 'h2', 'h3')] : parts.map((_, k) => pick(`h${k + 1}`, `h${k + 1}'`))
    parts.forEach((part, k) => names.push({ name: hs[k], part }))
    const local = new Set([...taken, ...bound])
    const isName = e => /^[^\s()⟨⟩\[\]{}.,]+$/.test(e.trim()) && local.has(e.trim())
    const pat = ns => `⟨${ns.join(', ')}⟩`
    const out = [pat(names.map(n => n.name))]
    names.forEach((n, i) => {
      const eq = n.part && topSplit(n.part, '=')
      if (eq && (isName(eq[0]) || isName(eq[1]))) out.push(pat(names.map((m, j) => j === i ? 'rfl' : m.name)))
    })
    return out
  }
  // (intro: the names for all that the goal lets intro take, at once: ∀ x ∈ s, takes x and hx; ∀ x y, or
  // ∀ (x : T), the points; A → B a fact h, then on in B; ¬A and a ≠ b a fact; and what intro unfolds by
  // itself: s.PairwiseDisjoint f takes a ha b hb hab, Function.Injective f a b h, s ⊆ t a ha; the user:
  // intro should take all it can)
  const introNames = (tgt, taken) => {
    const used = new Set(taken), names = []
    const pick = (...want) => freshIn(used, ...want)
    // (the first top-level position of a character, before any binder at the top)
    const top = (t, ch) => {
      let d = 0
      for (let i = 0; i < t.length; i++) {
        if ('([{⟨⦃'.includes(t[i])) d++; else if (')]}⟩⦄'.includes(t[i])) d--
        else if (d === 0 && t[i] === ch) return i
        else if (d === 0 && /[∀∃λ]/.test(t[i]) && i > 0) return -1
      }
      return -1
    }
    let t = tgt.trim()
    for (let k = 0; k < 12 && t; k++) {
      let m
      // (∀ᶠ x in F is no ∀ that intro takes: intro a' < a1 ᶠ b in atTop, a playtest 2026-12-27)
      if (/^∀ᶠ/.test(t)) break
      if ((m = /^∀\s*/.exec(t))) {
        const c = top(t, ',')
        if (c < 0) break
        const b = t.slice(m[0].length, c).trim(); t = t.slice(c + 1).trim()
        // (a bound with ∈, and with > ≥ < ≤ ≠ as in ∀ ε > 0, ∀ n ≥ N: the name and its fact, not intro ε > 0, a playtest 2026-12-27)
        const mem = /^(.+?)\s*(?:∈|>|≥|<|≤|≠)\s*(.+)$/.exec(b.replace(/^[(⦃{]\s*|\s*[)⦄}]$/g, ''))
        if (mem) for (const v of mem[1].split(/\s+/).filter(Boolean)) { const x = pick(v, v + "'"); names.push(x, pick('h' + x, 'h' + x + "'")) }
        else for (const grp of b.match(/[(⦃{][^)⦄}]*[)⦄}]|[^\s(⦃{]+/g) ?? []) {
          const vs = grp.replace(/^[(⦃{]|[)⦄}]$/g, '').replace(/\s*:.*$/, '').split(/\s+/).filter(Boolean)
          for (const v of vs) names.push(pick(v, v + "'"))
        }
        continue
      }
      // (also (↑{l ∈ … | …}).PairwiseDisjoint f, a set in brackets, an agent who played it through)
      if (/^\S*\.PairwiseDisjoint\b|^\(.*\)\.PairwiseDisjoint\b|^Set\.PairwiseDisjoint\b/.test(t)) {
        const a = pick('a', 'a1', 'a2'), b = pick('b', 'b1', 'b2')
        names.push(a, pick('h' + a), b, pick('h' + b), pick('hab', 'h' + a + b)); break
      }
      if (/^Function\.Injective\b/.test(t)) { names.push(pick('a', 'a1', 'a2'), pick('b', 'b1', 'b2'), pick('h', 'h2')); break }
      // (the other statements by name: what intro takes from their definition, Monotone l is ∀ a b, a ≤ b →
      // l a ≤ l b; plain intro h named the point h, the user 2026-12-26, Galois Connections)
      if (/^(Monotone|Antitone|StrictMono|StrictAnti)\b/.test(t)) { names.push(pick('a', 'a1', 'a2'), pick('b', 'b1', 'b2'), pick('h', 'hab', 'h2')); break }
      if (/^GaloisConnection\b/.test(t)) { names.push(pick('a', 'a1', 'a2'), pick('b', 'b1', 'b2')); break }
      if (/^Function\.(LeftInverse|RightInverse)\b/.test(t)) { names.push(pick('a', 'x', 'a1')); break }
      if (/^Function\.Surjective\b/.test(t)) { names.push(pick('b', 'y', 'b1')); break }
      // (an equivalence, A ↔ B, ↔ binding weaker than ⊆ and →: nothing more to take; f '' a ⊆ b ↔ … gave
      // intro a b x hx, which Lean refused, the user 2026-12-26, Galois Connections 7)
      if (top(t, '↔') > 0) break
      // (and at A ∧ B, A ∨ B: s = t → s ⊆ t ∧ t ⊆ s gave intro h a ha, the user 2026-12-26, Sets 9)
      if (top(t, '∧') > 0 || top(t, '∨') > 0) break
      // (F ≤ G for filters is ∀ s ∈ G, s ∈ F, and Tendsto f F G is map f F ≤ G: intro takes a set s and hs, not a
      // fact h, a playtest 2026-12-27)
      // (only when ≤ is the whole goal and no number is in it: after (∃ i, …) → 0 ≤ x it gave intro h a ha, the user 2026-12-27)
      if (!names.length && !/\d/.test(t) && !/^¬/.test(t) && top(t, '→') < 0 && (/^(Filter\.)?Tendsto\b/.test(t) || top(t, '≤') > 0)) { const a = pick('s', 'U', 's1'); names.push(a, pick('h' + a)); break }
      const arrow = top(t, '→')
      if (arrow > 0) { names.push(pick('h', 'h2', 'h3', 'h4')); t = t.slice(arrow + 1).trim(); continue }
      if (/^¬/.test(t) || top(t, '≠') > 0) { names.push(pick('h', 'h2', 'h3', 'h4')); break }
      const sub = top(t, '⊆')
      if (sub > 0) { const a = pick('a', 'x', 'a1'); names.push(a, pick('h' + a)); break }
      break
    }
    return names
  }
  const projections = (n, type) => {
    const out = [n]
    const go = (name, t, depth) => {
      // (↔ binds weaker than ∧: A ↔ B ∧ C has the parts A and B ∧ C)
      const iff = depth === 0 ? topSplit(t, '↔') : null
      if (iff) { out.push(`${name}.1`, `${name}.2`); return }
      const p = topSplit(t, '∧')
      if (!p) return
      for (const [k, part] of p.entries()) { out.push(`${name}.${k + 1}`); if (depth < 2) go(`${name}.${k + 1}`, part, depth + 1) }
    }
    go(n, type, 0)
    return out
  }
  // (and a statement by its name, gc : GaloisConnection l u or h : Tendsto f l₁ l₂: rw [gc_def] at gc by
  // taps too; without it the choice had no `rw at gc`, the user 2026-12-26)
  const isFact = type => /[=≠≤≥<>↔∧∨¬∃∀∈∉⊆]|\bTrue\b|\bFalse\b|^IsProbabilityMeasure\b|\.Nodup\b|^(?:Filter\.)?(?:GaloisConnection|Monotone|Antitone|StrictMono|StrictAnti|MonotoneOn|AntitoneOn|Function\.(?:Injective|Surjective|Bijective|LeftInverse|RightInverse)|Tendsto|Continuous|ContinuousAt|ContinuousOn|IsLUB|IsGLB|IsLeast|IsGreatest|IsOpen|IsClosed|IsCompact|Odd|Even|Nat\.Prime|Prime)\b/.test(String(type).replace(/ℝ≥0∞?/g, '').trim())
  const leanText = m => m.replace(/MeasureTheory\.(?:DiscreteMeasure\.|Measure\.)?/g, '').replace(/FilterGame\./g, '').replace(/↑I/g, 'I')
  // Hovering over a part of a goal (or tapping it) shows what Lean knows about it, as in VS Code: its
  // type, its form with the implicit arguments, and the docstring of its constant. The bridge sends the
  // goals of the last step as tagged text with these hovers (`hovers` of /check, by the tactic
  // `game_hovers` of Lean/Rules.lean). `g` is the goal as the game has it (its text, cleaned); the
  // tagged text is used only where it gives the same text, else null (the goal as plain text).
  function hoverPre(g, info, i) {
    const goal = info?.goals?.[i], hovers = info?.hovers
    if (!goal || !hovers) return null
    const segs = []
    const walk = (c, tags) => {
      if (c == null) return
      if (c.text !== undefined) segs.push({ t: c.text, tags })
      else if (c.append) c.append.forEach(x => walk(x, tags))
      else if (c.tag) walk(c.tag[1], [...tags, c.tag[0]])
    }
    if (goal.case) segs.push({ t: `case ${goal.case}\n`, tags: [] })
    for (const h of goal.hyps) {
      segs.push({ t: `${h.names.join(' ')} : `, tags: [] }); walk(h.type, [])
      if (h.value) { segs.push({ t: ' := ', tags: [] }); walk(h.value, []) }
      segs.push({ t: '\n', tags: [] })
    }
    segs.push({ t: '⊢ ', tags: [] }); walk(goal.type, [])
    const raw = segs.map(x => x.t).join(''), shown = leanText(g), clean = leanText(cleanGoal(raw))
    // (a long assumption is broken over lines by Lean in other places in the tagged text, which prints
    // each type alone: the same text up to spaces and line breaks is enough, the tagged one is shown;
    // the user: no hovers in a goal with a long induction hypothesis)
    if (clean !== shown && clean.replace(/\s+/g, '') !== shown.replace(/\s+/g, '')) return null
    // (the game's cleaning only leaves out characters: which of raw stay)
    const keep = new Uint8Array(raw.length)
    for (let k = 0, j = 0; k < raw.length && j < clean.length; k++) if (raw[k] === clean[j]) { keep[k] = 1; j++ }
    const pre = el('pre', 'pg-hv-goal')
    const open = [{ node: pre, tag: null }]
    let at = 0
    for (const x of segs) {
      let common = 0
      while (common < x.tags.length && common + 1 < open.length && open[common + 1].tag === x.tags[common]) common++
      open.length = common + 1
      for (const t of x.tags.slice(common)) {
        const span = el('span', 'pg-hv'); span.dataset.h = t
        open[open.length - 1].node.append(span); open.push({ node: span, tag: t })
      }
      let text = ''
      for (const ch of x.t) { if (keep[at]) text += ch; at += ch.length }
      if (text) open[open.length - 1].node.append(text)
    }
    pre.hovers = hovers
    return pre
  }
  // Hovering over a name of the statement (the blue box) shows what hovering over it in the goal shows:
  // its type, its definition, its docstring, the user. The statement is the level's own text, not Lean's,
  // so its names are matched: each name (an identifier, or the variable before a dot, l of l.map) that is
  // a part of its own in the goal before the first line gets that part's hover.
  function hoverWords(stmt, info) {
    const goal = info?.goals?.[0], hovers = info?.hovers
    if (!goal || !hovers) return
    const tagOf = new Map()
    const walk = (c, tags) => {
      if (c == null) return
      if (c.text !== undefined) { const w = c.text.trim(); if (tags.length && /^[A-Za-z_][\w'.]*$/.test(w) && !tagOf.has(w)) tagOf.set(w, tags[tags.length - 1]) }
      else if (c.append) c.append.forEach(x => walk(x, tags))
      else if (c.tag) walk(c.tag[1], [...tags, c.tag[0]])
    }
    for (const h of goal.hyps) walk(h.type, [])
    walk(goal.type, [])
    // (a name that is no part of its own, only the head of one, hypergeometric of hypergeometric t f n: that part's hover)
    const textOf = c => c == null ? '' : c.text !== undefined ? c.text : c.append ? c.append.map(textOf).join('') : c.tag ? textOf(c.tag[1]) : ''
    const heads = c => {
      if (c == null || c.text !== undefined) return
      if (c.append) return c.append.forEach(heads)
      // (the inner parts first: the smallest part with that head wins, hypergeometric t f n, not the whole equation)
      if (c.tag) { heads(c.tag[1]); const m = /^\(?([A-Za-z_][\w'.]*)\s/.exec(textOf(c.tag[1])); if (m && !tagOf.has(m[1])) tagOf.set(m[1], c.tag[0]) }
    }
    for (const h of goal.hyps) heads(h.type)
    heads(goal.type)
    if (!tagOf.size) return
    const texts = [], tw = document.createTreeWalker(stmt, NodeFilter.SHOW_TEXT)
    for (let n; (n = tw.nextNode());) if (!n.parentElement.closest('.pg-gap, .pg-word')) texts.push(n)
    for (const n of texts) {
      const frag = document.createDocumentFragment(); let last = 0, hit = false
      for (const m of n.data.matchAll(/[A-Za-z_][\w']*(?:\.[A-Za-z_][\w']*)*/g)) {
        let w = m[0], tag = tagOf.get(w)
        if (tag === undefined) { w = m[0].split('.')[0]; tag = tagOf.get(w) }
        if (tag === undefined) continue
        frag.append(n.data.slice(last, m.index))
        const sp = el('span', 'pg-hv', w); sp.dataset.h = tag; frag.append(sp)
        last = m.index + w.length; hit = true
      }
      if (!hit) continue
      frag.append(n.data.slice(last)); n.replaceWith(frag)
    }
    stmt.classList.add('pg-hv-goal'); stmt.hovers = hovers
  }
  // the popup, one for the page
  let hoverPop = null, hoverAt = null
  function showHover(span) {
    const h = span.closest('.pg-hv-goal')?.hovers?.[Number(span.dataset.h)]
    if (!h) return hideHover()
    hoverPop ??= document.body.appendChild(el('div', 'pg-hover-pop'))
    hoverAt?.classList.remove('pg-hv-at')
    hoverAt = span; span.classList.add('pg-hv-at')
    hoverPop.replaceChildren()
    const head = el('div', 'pg-hover-head')
    head.append(el('code', '', leanText(h.expr ?? span.textContent)))
    if (h.type) head.append(el('span', 'pg-hover-type', ' : '), el('code', '', leanText(h.type)))
    hoverPop.append(head)
    if (h.doc) {
      const doc = el('div', 'pg-hover-doc')
      h.doc.split(/(`[^`]*`)/).forEach((part, k) => doc.append(k % 2 ? el('code', '', part.slice(1, -1)) : part))
      hoverPop.append(doc)
    }
    hoverPop.hidden = false
    const r = span.getBoundingClientRect(), w = Math.min(window.innerWidth - 16, 448)
    hoverPop.style.maxWidth = `${w}px`
    hoverPop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`
    const below = r.bottom + 6, height = hoverPop.offsetHeight
    hoverPop.style.top = `${below + height < window.innerHeight - 8 ? below : Math.max(8, r.top - height - 6)}px`
  }
  function hideHover() {
    if (hoverPop) hoverPop.hidden = true
    hoverAt?.classList.remove('pg-hv-at'); hoverAt = null
  }
  // (with the mouse: after a moment over the part, as a tooltip)
  let hoverTimer = null
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(hoverTimer)
    const span = e.target.closest?.('.pg-hv')
    if (span) hoverTimer = setTimeout(() => { if (span.isConnected && span.matches(':hover')) showHover(span) }, 300)
    else if (hoverAt) hideHover()
  })
  // (on a phone: tap a part; a tap elsewhere closes it)
  document.addEventListener('click', e => {
    const span = e.target.closest?.('.pg-hv')
    if (span && span !== hoverAt) showHover(span); else hideHover()
  })
  window.addEventListener('scroll', hideHover, { capture: true, passive: true })

  const ADVICE = [
    // (a rule about a distribution, for something not known to be one)
    [/failed to synthesize[\s\S]*IsProbabilityMeasure/, 'Lean does not know that this is a distribution: [IsProbabilityMeasure …] is missing.',
      'Lean weiß nicht, dass das eine Verteilung ist: [IsProbabilityMeasure …] fehlt.'],
    // (exact with a rule whose form the goal does not have: Lean finds nothing for its blank)
    [/typeclass instance problem is stuck/, 'The goal does not have the form of the rule: Lean finds nothing to put into its blanks.',
      'Das Ziel hat nicht die Form der Regel: Lean findet nichts für ihre Leerstellen.'],
    // (a gap filled with something of a wrong type: `begin`, the bridge's kind `statement`)
    [/^the statement: /, 'Filled like this, the statement has a part of a wrong type: Lean cannot even read it. Fill the gaps anew.',
      'So gefüllt hat die Aussage einen Teil vom falschen Typ: Lean kann sie nicht einmal lesen. Füll die Lücken neu.'],
    // (the left side may stand there after all, with a bound name in it: then that is the reason)
    // (only when the left side does stand in the goal, its blanks ?a anything: else it is simply not there)
    [{ test: m => {
      const g = /Did not find an occurrence of the pattern\s*([\s\S]*?)\s*in the target expression\s*([\s\S]*?)(?:\n\n|$)/.exec(m)
      if (!g || !/(\bdo(?:_rand)?\b|\bfun\b|∑)/.test(g[2])) return false
      const norm = t => t.replace(/\s+/g, ' ').trim()
      const pat = norm(g[1]).replace(/[.*+^${}()|[\]\\]/g, '\\$&').replace(/\?[\w'.₀-₉]+/g, '.+?')
      try { return new RegExp(pat).test(norm(g[2])) } catch { return true }
    } },
      'rw rewrites only parts without a bound name (the x in fun x => …, ∑ x, …, let x ← P). So rw may not see a part that stands there, such as !!x. simp_rw can rewrite there.',
      'rw schreibt nur Teile ohne gebundenen Namen um (das x in fun x => …, ∑ x, …, let x ← P). Deshalb sieht rw einen Teil nicht, auch wenn er dasteht, etwa !!x. simp_rw kann dort umschreiben.'],
    // (rw [Submodule.ne_bot_iff] at h with h : ¬I = ⊥ from by_cases: the rule has I ≠ ⊥, the same for Lean's exact,
    // not for rw, which looks at the signs, the user 2026-12-29)
    [{ test: m => /Did not find an occurrence of the pattern\s*[^\n]*≠[\s\S]*in the target expression[\s\S]*¬/.test(m) },
      'The rule has a ≠ b, the hypothesis ¬a = b: the same for Lean, but rw looks at the signs. Take the rule with .mp instead: (rule).mp h.',
      'Die Regel hat a ≠ b, die Annahme ¬a = b: für Lean dasselbe, aber rw schaut auf die Zeichen. Nimm die Regel stattdessen mit .mp: (Regel).mp h.'],
    [/Did not find an occurrence of the pattern/, 'The left side of the rule does not occur in the goal as it stands.',
      'Die linke Seite der Regel kommt im Ziel so nicht vor.'],
    [/motive is not type correct/, 'rw cannot rewrite here; try simp only.', 'rw kann hier nicht umschreiben; versuche simp only.'],
    [/simp made no progress/, 'simp found nothing to rewrite.', 'simp hat nichts gefunden, was es umschreiben kann.'],
    [/could not unify the conclusion of `@funext`/, 'funext needs a goal g = h between functions.', 'funext braucht ein Ziel g = h zwischen Funktionen.'],
    [/must not contain free variables/, 'decide computes only statements without variables: split the variables first, with cases.', 'decide rechnet nur Aussagen ohne Variablen aus: Teile die Variablen erst auf, mit cases.'],
    [/Tactic `decide` proved that the proposition/, 'The statement is false, at least in one case.', 'Die Aussage ist falsch, mindestens in einem Fall.'],
    [/Tactic `rfl` failed/, 'The two sides are not the same, not even after computing.', 'Die beiden Seiten sind nicht gleich, auch nicht nach Ausrechnen.'],
    [/[Nn]o goals/, 'There is no goal left.', 'Es ist kein Ziel mehr übrig.'],
    [/Unknown (identifier|constant)/, 'Lean does not know this name.', 'Diesen Namen kennt Lean nicht.'],
    [/^(Lean cannot be reached|Lean ist nicht erreichbar)/, 'Lean cannot be reached just now (perhaps it is restarting). Send the line again in a moment.', 'Lean ist gerade nicht erreichbar (vielleicht startet es neu). Schick die Zeile gleich noch einmal.'],
    // (a review of 2026-12-11: `exact ne_top_of_le_one h` was "a typo?", while the argument a was missing:
    // only Lean's parse errors are typos; a rule with an argument too few or too many is said so)
    [/^Function expected/, 'The rule takes fewer arguments here: only those written in front of the colon in its statement (Show statements); Lean finds the others itself.',
      'Die Regel nimmt hier weniger Argumente: nur die, die in ihrer Aussage vor dem Doppelpunkt stehen (Aussagen zeigen); die anderen findet Lean selbst.'],
    [/Type mismatch[\s\S]*has type[\s\S]*→[\s\S]*but is expected to have type/, 'The rule still waits for an argument: its statement (Show statements) says which ones come in front, in which order.',
      'Die Regel wartet noch auf ein Argument: Ihre Aussage (Aussagen zeigen) sagt, welche vorne stehen, in welcher Reihenfolge.'],
    // (exact Tendsto.comp tendsto_add (…) on a goal Tendsto (fun n => u n + v n) …: Lean guesses the inner function of the
    // composition from the goal, wrongly; the same term with have goes, a playthrough 2026-12-30)
    [/mismatch[\s\S]*in the application\s+(Tendsto\.comp|\S+\.comp)\b/, 'Lean has to guess the parts of the composition from the goal, and guesses wrong. Write the same term with have h2 := …, then exact h2.',
      'Lean muss die Teile der Verkettung aus dem Ziel erraten und rät falsch. Schreib denselben Term mit have h2 := …, dann exact h2.'],
    // (have h2 := h (mem_atTop b) with h : ∀ s ∈ atTop, …: the set comes first, then its proof; Lean's mismatch said
    // nothing, the user 2027-01-01)
    [/has type[\s\S]*∈[\s\S]*but is expected to have type\s+Set\b/, 'The set itself comes first, then the proof that it lies there: h S hS, or h _ hS, with _ for the set Lean finds itself.',
      'Zuerst kommt die Menge selbst, dann der Beweis, dass sie dort liegt: h S hS, oder h _ hS, mit _ für die Menge, die Lean selbst findet.'],
    [/Application type mismatch|Type mismatch/, 'An argument does not fit where it stands: its statement (Show statements) says which arguments come in front, in which order.',
      'Ein Argument passt nicht an seine Stelle: Die Aussage der Regel (Aussagen zeigen) sagt, welche Argumente vorne stehen, in welcher Reihenfolge.'],
    // (have h2 := hf b 1 with hf : Function.Injective f, whose points are ⦃a₁ a₂⦄: Lean's "(kernel) declaration has
    // metavariables" said nothing, the user 2026-12-28)
    [/declaration has metavariables/, 'Lean cannot fill in everything in this line: an argument is missing, or one stands where Lean finds it itself. The statement of the rule (Show statements) says which arguments come in front.',
      'Lean kann in dieser Zeile nicht alles ausfüllen: Ein Argument fehlt, oder eines steht dort, wo Lean es selbst findet. Die Aussage der Regel (Aussagen zeigen) sagt, welche Argumente vorne stehen.'],
    // (rw [GaloisInsertion.l_sup_u]: its left side starts with the map l, unknown to Lean until the rule gets its
    // insertion; Lean's "pattern is a metavariable" said nothing, the user 2026-12-29)
    [/pattern to be substituted is a metavariable/, 'Lean does not know which map the rule is about: give it its Galois connection or insertion, as in rw [GaloisConnection.l_sup gc].',
      'Lean weiß nicht, um welche Abbildung es in der Regel geht: Gib ihr ihre Galois-Verbindung oder -Insertion mit, wie in rw [GaloisConnection.l_sup gc].'],
    // (rw [ha.1] with ha.1 : a ∈ T, the goal a ∈ T: Lean's "Invalid rewrite argument" said nothing, the user 2027-01-01)
    [/Invalid rewrite argument|equality or iff proof expected/, 'rw rewrites only with an equation (=) or an equivalence (↔). This term proves a statement itself: if that is the goal, exact closes it.',
      'rw schreibt nur mit einer Gleichung (=) oder einer Äquivalenz (↔) um. Dieser Term beweist selbst eine Aussage: Ist sie das Ziel, schließt exact es.'],
    // (a line ending where its term has not ended, apply or exact foo ≤: the bridge says so, a playthrough 2026-12-30)
    [/this line is not finished/, 'This line is not finished: something is missing at its end.', 'Diese Zeile ist nicht fertig: An ihrem Ende fehlt noch etwas.'],
    [/unexpected token|unexpected end of input|^expected /, 'Lean cannot read this line: a typo?', 'Lean kann diese Zeile nicht lesen: ein Tippfehler?'],
  ]
  const advice = m => { const a = ADVICE.find(([r]) => r.test(m)); return a ? (LANG === 'de' ? a[2] : a[1]) : '' }
  // (apply add_left_cancel (a := (-a)) before intro a, the goal ∀ a, …: "Lean does not know this name" said
  // nothing, the user 2026-12-29: the name is bound in the goal, not yet one of the player's)
  const bound = (m, goal) => {
    const n = /unknown identifier [`'‘]([^`'’]+)[`'’]/i.exec(m)?.[1]
    if (!n || /\./.test(n)) return ''
    const t = String(goal ?? '').split('⊢').slice(1).join('⊢').trim()
    const nm = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), w = `(?<![\\p{L}\\p{N}_'])${nm}(?![\\p{L}\\p{N}_'])`
    if (new RegExp(`^∀\\s*[^,]*?${w}`, 'u').test(t)) return LANG === 'de'
      ? `${n} gibt es hier noch nicht: Im Ziel ist ${n} nur gebunden, durch ∀ ${n}. Erst intro ${n} macht es zu deinem.`
      : `There is no ${n} here yet: in the goal, ${n} is only bound, by ∀ ${n}. intro ${n} first makes it yours.`
    if (new RegExp(`(∀|∃!?|fun|λ|⋃|⋂|∑|∏)\\s*[^,=]*?${w}`, 'u').test(t)) return LANG === 'de'
      ? `${n} gibt es hier nicht: Im Ziel ist ${n} nur gebunden und steht nur innen, nicht als eigener Name.`
      : `There is no ${n} here: in the goal, ${n} is only bound and stands only inside, not as a name of its own.`
    return ''
  }
  Object.assign(DE, { 'What Lean says': 'Was Lean sagt', 'Rows and masses': 'Zeilen und Massen' })

  // On a phone the proof is played without the keyboard (it would cover the screen): the input line is
  // put together by taps (inventory, names of the goal, ⌫), unless the player asks for the keyboard (⌨).
  const PHONE = () => matchMedia('(max-width: 700px)').matches
  const TOUCH = () => matchMedia('(pointer: coarse)').matches || PHONE()
  let KEYBOARD = false
  // (the input of a proof grows with its text: anew when the width changes)
  addEventListener('resize', () => document.querySelectorAll('.pg-proof-input textarea').forEach(i => { i.style.height = 'auto'; i.style.height = `${i.scrollHeight + i.offsetHeight - i.clientHeight}px` }))
  class Proof {
    constructor(level, onChange) {
      const root = level.root
      this.level = level; this.root = root; this.onChange = onChange
      // (the choice of a tapped theorem closes with Escape, and with a tap beside it)
      const close = () => { if (this.choice) { this.choice = null; this.render() } }
      document.addEventListener('keydown', e => { if (e.key === 'Escape') close() })
      // (a press on a choice that something else took, the user: "the choice stays open but is not taken,
      // sometimes": by its place, the choice all the same)
      // (diagnosis, the user: "the choice stays open, sometimes": while a choice is open, each press and
      // click, where it went, as an event to the server; at most 12 a choice)
      const where = e => { const t = e.target, c = t?.closest?.('button, [class]'); return `${t?.tagName?.toLowerCase()}.${(c?.className?.baseVal ?? c?.className ?? '').toString().split(' ').slice(0, 2).join('.')} "${(c?.textContent ?? '').trim().slice(0, 18)}" ${e.pointerType ?? ''} ${Math.round(e.clientX)},${Math.round(e.clientY)}` }
      this.diag = msg => { if (this.choice && (this.diagN = (this.diagN ?? 0) + 1) <= 12) track('diag', this.levelRoot, { msg: `${this.choice.from}: ${msg}`.slice(0, 200) }) }
      for (const t of ['pointerdown', 'pointerup', 'click']) document.addEventListener(t, e => { if (this.choice && this.box.contains(e.target) || this.choice && t !== 'pointerup') this.diag(`${t} ${where(e)}`) }, true)
      document.addEventListener('pointerdown', e => {
        if (!this.choice || e.button !== 0 || e.target.closest?.('.pg-chip-pop')) return
        const hit = [...this.box.querySelectorAll('.pg-chip-pop .pg-chip-choice')].find(c => {
          const r = c.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
        })
        if (hit) { console.warn('fg: a choice taken by its place; the press went to', e.target); e.preventDefault(); e.stopPropagation(); hit.pgTap?.(e); return }
        if (!e.target.closest?.('.pg-chip, .pg-key, .pg-proof-input')) close()
      }, true)
      this.statement = root.dataset.proof; this.lemma = root.dataset.lemma
      // what this level may use, and what is new in it (FilterGame/Level.lean: from the levels before it)
      const names = a => { try { return new Set(JSON.parse(root.dataset[a] ?? '[]')) } catch { return new Set() } }
      this.root = root; this.group = root.dataset.group; this.world = root.dataset.world; this.inventory = names('inventory'); this.newHere = names('new')
      // (the theorems of this level only, if the level names them: the tactics: see available, the
      // theorems not needed here are left out, to keep the inventory short and to show the way)
      this.uses = root.dataset.uses ? new Set(root.dataset.uses.split(',').map(x => x.trim().replace(/^\+(?=.)/, '')).filter(Boolean)) : null
      // (`-rfl` in `uses`: the level takes this tactic away, so that the player rewrites; `+x`: shown as well, set by
      // hand, see INVENTORY.md)
      this.without = new Set([...(this.uses ?? [])].filter(x => /^-./.test(x)).map(x => x.slice(1)))
      this.context = root.dataset.proofContext ?? ''
      this.key = level.key + ':proof'
      this.lines = []
      try { this.lines = JSON.parse(localStorage.getItem(this.key) ?? '[]') } catch {}
      // Gaps: a part of the statement marked ⟦…⟧ is open; the player fills it first and then proves the
      // statement as filled. A wrong filling is no stop: its proof just never comes to an end.
      this.template = this.statement; this.levelRoot = root
      this.gapCount = (this.template.match(/⟦[^⟧]*⟧/g) ?? []).length
      this.fill = []
      try { this.fill = JSON.parse(localStorage.getItem(this.key + ':gaps') ?? '[]').slice(0, this.gapCount) } catch {}
      this.statement = this.filledStatement()
      this.goals = null; this.error = ''; this.busy = false; this.session = null; this.picked = null
      this.box = el('section', 'pg-proof')
      this.box.hidden = true
      this.texts = [...root.querySelectorAll(':scope > .pg-text > .pg-proof-text, :scope .pg-proof-text')]
      for (const t of this.texts) {
        // a paragraph that begins with “Tip.” is folded
        t.querySelectorAll('p').forEach(p => {
          const first = p.firstElementChild
          if (first && p.textContent.trimStart().startsWith(first.textContent) && /^(Tip|Tipp)\.$/.test(first.textContent.trim())) {
            const d = el('details', 'pg-tip'), s = el('summary', '', first.textContent.replace('.', ''))
            first.remove(); p.before(d); d.append(s, p)
          }
        })
      }
      root.append(this.box)
    }

    get proved() { try { return localStorage.getItem(this.key + 'd') === '1' } catch { return false } }
    get canUndo() { return !this.busy && (this.lines.length > 0 || this.fill.length > 0) }
    get gapsOpen() { return this.fill.length < this.gapCount }
    // (a gap with a choice, ⟦!x ‖ x, !x, false⟧: what is meant, and what is offered)
    // (several gaps in one statement: each offers the same choices, in the same order, all of them)
    get gapChoices() {
      const gs = this.template.match(/⟦[^⟧]*⟧/g) ?? [], g = gs[this.fill.length]
      if (!g || !g.includes('‖')) return null
      const split = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; if (ch === ',' && d === 0) { out.push(cur); cur = '' } else cur += ch } out.push(cur); return out }
      const of = x => split(x.slice(1, -1).split('‖')[1]).map(c => c.trim()).filter(Boolean)
      return gs.every(x => x.includes('‖')) ? [...new Set(gs.flatMap(of))] : of(g)
    }
    // the statement with the gaps as filled (▢ where not yet)
    filledStatement() {
      let i = 0
      return this.template.replace(/⟦[^⟧]*⟧/g, () => { const f = this.fill[i++]; return f === undefined ? '▢' : /\s/.test(f) && !/^\(.*\)$/.test(f) ? `(${f})` : f })
    }
    saveFill() { try { localStorage.setItem(this.key + ':gaps', JSON.stringify(this.fill)) } catch {} }
    // a filling that is not what is meant, with a sentence of the level for it: `:::hint (anchor := "wrong:a + b - a")`
    wrongHint() {
      const meant = (this.template.match(/⟦[^⟧]*⟧/g) ?? []).map(g => g.slice(1, -1).split('‖')[0].trim())
      for (const [k, f] of this.fill.entries()) {
        if (f === meant[k]) continue
        const h = [...this.levelRoot.querySelectorAll('.pg-hint')].find(h => h.dataset.at === `wrong:${f}`)
        if (h) return h
      }
      return null
    }
    // the gaps (from the k-th on) open again; the proof starts anew
    reopen(k = 0) {
      if (this.busy) return
      this.fill = this.fill.slice(0, k); this.saveFill()
      this.lines = []; try { localStorage.setItem(this.key, '[]') } catch {}
      this.session = null; this.goals = null; this.states = null; this.view = null; this.error = ''; this.failed = null; this.done = false
      this.statement = this.filledStatement(); this.render(); this.input?.focus({ preventScroll: true })
    }
    // the statement, when the board makes it (a circuit): a new one starts the proof anew
    setStatement(st) {
      if (st === this.statement) return
      this.statement = st; this.started = false; this.session = null; this.goals = null; this.states = null; this.view = null; this.error = ''
      if (!this.box.hidden) this.render()
    }
    status() {
      if (!BACKEND) return ''
      if (this.gapsOpen) return tr('Fill the gap ▢ in the statement first.')
      if (this.done) return tr('goals accomplished 🎉')
      if (this.busy) return tr('Lean is thinking …')
      if (this.error) return tr('Lean did not take the line: see why above the input.')
      if (!this.lines.length) return tr('Type a tactic, or tap one in the inventory.')
      const n = this.goals?.length ?? 0
      return n === 1 ? tr('One goal left.') : tr('{n} goals left.', { n })
    }
    // the inventory at this level: what was introduced up to here; the lemma of this level is not yet
    // (tactics: those kept always, once earned, and those that the levels of this world use; theorems
    // where the level needs them)
    available(item) {
      if (!item || !this.inventory.has(item.name)) return false
      if (item.kind === 'tactic' && this.without.has(item.name)) return false
      if (item.kind === 'tactic') return TACTICS_KEPT.has(item.name) || !this.worldTactics || this.worldTactics.has(item.name)
      if (this.without.has(item.name)) return false
      // (a training world: all that this world brought up to here, so the player picks what fits)
      if (TRAINING_WORLDS.has(this.world) && this.worldEarned.has(item.name)) return true
      // (ℝ≥0∞, the first of them: only that, the packages of its levels 1 and 7 and the lemmas proved here;
      // nothing that a level needs besides, so the inventory gives no solution away)
      if (TRAINING_STRICT.has(this.world)) return false
      if (WORLD_ALWAYS[this.world]?.has(item.name)) return true
      // (theorems: those that a solution of the level uses; every level lists its natural solutions)
      return !this.uses || this.uses.has(item.name)
    }
    // what the levels of this world brought up to this one: their new items, the lemmas of those before
    get worldEarned() {
      if (this._worldEarned) return this._worldEarned
      const s = new Set()
      for (const e of document.querySelectorAll('[data-world][data-new]')) {
        if (e.dataset.world !== this.world) continue
        // (data-new is a JSON list)
        let xs; try { xs = JSON.parse(e.dataset.new) } catch { xs = e.dataset.new.split(',') }
        for (const x of xs) if (x.trim()) s.add(x.trim())
        if (e === this.root) break
        for (const x of (e.dataset.lemma ?? '').split(',')) if (x.trim()) s.add(x.trim())
      }
      return this._worldEarned = s
    }
    isNew(item) { return this.newHere.has(item.name) }
    // the tactics that the levels of this world use (the page is the world): from the solutions
    // (`uses`, written by tests/uses.py) and the quizzes; none known, all earned ones
    get worldTactics() {
      if (this._worldTactics !== undefined) return this._worldTactics
      const tactics = INVENTORY.filter(i => i.kind === 'tactic').map(i => i.name), s = new Set()
      for (const e of document.querySelectorAll('[data-uses]')) for (const x of e.dataset.uses.split(',').map(x => x.trim().replace(/^\+(?=.)/, ''))) if (tactics.includes(x)) s.add(x)
      const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      for (const e of document.querySelectorAll('[data-tactic]'))
        for (const t of tactics) if (t === '<;>' ? e.dataset.tactic.includes(t) : new RegExp(`(?<![\\w.'])${esc(t)}(?![\\w.'])`).test(e.dataset.tactic)) s.add(t)
      return this._worldTactics = s.size ? s : null
    }
    // where an item comes in: world 0 has an inventory of its own (`w0`), the other worlds share one (`at`)
    get worldB() { return this.group === 'bool' }

    // shown once the board is solved, or when the player opens it before (tab ∀ Lean, the user)
    update() {
      const show = this.level.solved || this.root.classList.contains('pg-view-proof')
      if (show && this.box.hidden) { this.box.hidden = false; this.render() }
      else if (!show) this.box.hidden = true
      // Lean is asked only for the level shown
      if (show && !this.started && !this.root.hidden) { this.started = true; this.begin() }
      else if (show && this.session && !this.busy && !this.root.hidden && this.typesAt !== typesOn()) this.begin()
    }
    focus() { this.box.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => this.input?.focus({ preventScroll: true }), 400) }

    post(path, body) { return leanPost(path, body) }
    async begin() {
      if (!BACKEND || this.gapsOpen) { this.render(); return }
      this.busy = true; this.render()
      try {
        const r = await this.post('/start', { context: this.context, statement: leanStatement(this.statement) })
        // (a gap filled with something of a wrong type: Lean cannot even read the statement)
        if (r.error?.kind === 'statement' && this.gapCount) {
          this.error = 'the statement: ' + r.error.message; this.goals = null
          track('line', this.levelRoot, { tac: `gaps: ${this.fill.join(' | ')}`.slice(0, 120), ok: false, msg: r.error.message.slice(0, 200) })
        }
        else if (r.error) { this.error = r.error.message; this.goals = null }
        else {
          this.session = r.session; this.typesAt = typesOn(); this.goals = r.state.goals.map(cleanGoal)
          // (what hovering over the names of the statement shows: the hovers of the goal before the
          // first line, asked once; see hoverWords)
          try { const h0 = await this.post('/check', { session: this.session, proof: '', hovers: true }); this.stmtHover = h0.steps?.[h0.steps.length - 1]?.hovers ?? null } catch { this.stmtHover = null }
          await this.check(this.lines, true)
        }
      } catch (e) { this.error = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }) }
      this.busy = false; this.render()
    }
    // the rules of the game's simp in this level (see SIMP_ITEMS)
    simpRules() { return simpRulesOf(this.inventory, this.newHere, this.world) }
    // a line as Lean gets it: the game's simp as simp only with its rules
    // (in the worlds where ℝ and ℝ≥0∞ meet, the game normalises after each line: `ENNReal.ofReal ↑p` is
    // written back as the mass `↑p`, one form for one mass; `-norm` in `uses` switches it off)
    get normalises() { return NORM_WORLDS.has(this.world) && !this.without.has('norm') }
    toLean(line) {
      let l = simpToLean(line, this.simpRules())
      if (!this.normalises || !l.trim()) return l
      const m = /^(\s*(?:·\s*)?)(.*)$/.exec(l)
      return `${m[1]}(${m[2]}) <;> ${NORM_WORLDS.get(this.world)}`
    }
    // Lean on the proof `lines`: on success they become the proof, else the error is shown
    async check(lines, quiet = false) {
      const sent = lines.map(l => this.toLean(l)).join('\n')
      let r = await this.post('/check', { session: this.session, proof: sent, hovers: true })
      // (Lean on the server has forgotten the proof, after a restart: start it anew and ask once more)
      if (r.error?.kind === 'session') {
        const s = await this.post('/start', { context: this.context, statement: leanStatement(this.statement) })
        if (s.error) { this.error = s.error.message; return false }
        this.session = s.session
        r = await this.post('/check', { session: this.session, proof: sent, hovers: true })
      }
      if (r.error) { this.error = r.error.message; return false }
      // (the goals of the last step with what hovering over their parts shows; see hoverPre)
      // (only when the line is taken: after a failed one the goals shown are those before it, and the hovers of the
      // failed step fit them not, so no hover worked any more, the user 2026-12-28)
      const hov = r.steps[r.steps.length - 1].hovers ?? null
      const bad = r.steps.flatMap(s => s.diags.filter(d => d.severity === 1).map(d => d.message.text))
      if (bad.length) {
        this.error = /And\.intro|Iff\.intro|Filter\.mk/.test(bad[0]) ? tr('constructor splits a goal A ∧ B or A ↔ B, or builds a filter, and only that.') : bad[0]
        // (restoring saved lines: keep those before the first that fails; step i is the state after line i - 1)
        if (quiet) {
          const i = r.steps.findIndex(st => st.diags.some(d => d.severity === 1)), k = Math.max(1, i < 0 ? r.steps.length : i)
          this.lines = lines.slice(0, k - 1); this.goals = r.steps[k - 1].goals.map(g => cleanGoal(g.goal.text))
          this.hoverInfo = r.steps[k - 1].hovers ?? null
          this.states = r.steps.slice(0, k).map(st => st.goals.map(g => cleanGoal(g.goal.text)))
          // (saved lines that no longer fit, after the level changed: dropped without a word)
          this.error = ''; try { localStorage.setItem(this.key, JSON.stringify(this.lines)) } catch {}
        }
        return false
      }
      this.lines = lines; this.error = ''
      this.hoverInfo = hov
      this.goals = r.steps[r.steps.length - 1].goals.map(g => cleanGoal(g.goal.text))
      // (the goals after each line, for the steps of the proof: states[0] before the first line)
      this.states = r.steps.map(st => st.goals.map(g => cleanGoal(g.goal.text)))
      if (this.view >= this.states.length - 1) this.view = null
      try { localStorage.setItem(this.key, JSON.stringify(lines)) } catch {}
      if (r.completed && !this.proved) {
        try { localStorage.setItem(this.key + 'd', '1') } catch {}
        this.onChange?.()
      }
      this.done = r.completed
      return true
    }

    // the game's rules for a line: only tactics and theorems of the inventory
    refuse(line) {
      const local = new Set((this.goals ?? []).join('\n').split('\n').flatMap(l => (/^([^⊢:][^:]*?) :/.exec(l.trim())?.[1] ?? '').split(/\s+/)).filter(Boolean))
      // the types of the hypotheses, for Lean's dot: `hf.comp hg` with `hf : Tendsto f l₁ l₂` is Tendsto.comp
      const types = new Map((this.goals ?? []).join('\n').split('\n').flatMap(l => {
        const m = /^([^⊢:][^:]*?) : (.*)$/.exec(l.trim())
        return m ? m[1].split(/\s+/).map(n => [n, m[2]]) : []
      }))
      if (/sorry|\?|DiscreteMeasure|MeasureTheory|FilterGame\./.test(line)) return tr('{x} is not in your inventory.', { x: line })
      // (one tactic a line: what stands after `;` or `<|>`, or in a term after `by`, would reach Lean
      // without being checked against the inventory)
      if (/\n|(?<!<);(?!>)|<\|>|\bby\b/.test(line)) return tr('One tactic a line, from your inventory: no ";", no "<|>", no "by".')
      const parts = line.split('<;>')
      if (parts.length > 1 && !this.available(INVENTORY.find(i => i.name === '<;>'))) return tr('This tactic is not in your inventory: {x}', { x: '<;>' })
      for (let t of parts) {
        t = t.trim()
        const tac = TACTIC_HEAD().exec(t)?.[1]
        const item = INVENTORY.find(i => i.name === tac)
        if (!item || !this.available(item)) return tr('This tactic is not in your inventory: {x}', { x: t.split(/\s/)[0] || t })
        // (use alone was taken, and Lean left a goal with sorry, a playtest 2026-12-27, Functions 12)
        if (tac === 'use' && /^use\s*$/.test(t)) return tr('use needs the thing it uses: use a.')
        // (a new name that a hypothesis has already: the old one becomes h✝, out of reach; by_cases h : H ≤ K with h of
        // the statement, the user 2026-12-28. Not when the line uses the old one: have h := h x, obtain ⟨x, hx⟩ := hx)
        {
          const fresh = tac === 'by_cases' || tac === 'have' ? [/^\S+\s+([\p{L}_][\p{L}\p{N}_'₀-₉]*)\s*:/u.exec(t)?.[1]]
            : tac === 'intro' ? t.split(/\s+/).slice(1)
            : tac === 'obtain' ? (/^obtain\s+(.*?):=/.exec(t)?.[1].match(/[\p{L}_][\p{L}\p{N}_'₀-₉]*/gu) ?? []) : []
          for (const n of fresh.filter(n => n && n !== 'rfl' && n !== '_' && local.has(n))) {
            if ((t.match(new RegExp(`(?<![\\p{L}\\p{N}_'.])${n}(?![\\p{L}\\p{N}_'])`, 'gu')) ?? []).length > 1) continue
            let k = 2; while (local.has(`${n}${k}`)) k++
            return tr('The name {x} is taken: a second {x} would hide the first (it becomes {x}✝, out of reach). Take another name, as {y}.', { x: n, y: `${n}${k}` })
          }
        }
        // (the game's simp: `simp`, `simp [rules]`, each also `at h`; in no other form, as with options,
        // which would be Lean's own simp)
        if (tac === 'simp' && !/^simp(\s*\[.*\])?(\s+at\s+[^\[\]()]+)?$/.test(t)) return tr('This tactic is not in your inventory: {x}', { x: t })
        // the rules: in brackets, or the term of `exact`, `apply` and `have h := rule args`, with its arguments
        const inside = tac === 'have' ? /:=(.*)$/.exec(t)?.[1]?.trim() : tac === 'apply' || tac === 'exact' ? t.slice(5).trim() : /\[(.*)\]/.exec(t)?.[1]
        if ((tac === 'rw' || tac === 'simp_rw' || tac === 'simp only') && inside === undefined) return tr('This tactic is not in your inventory: {x}', { x: t })
        // each rule: its name is in the inventory (or a hypothesis of the goal, as ih), and so are the
        // names in its arguments
        const term = tac === 'have' || tac === 'apply' || tac === 'exact'
        for (const arg of (term ? [inside ?? ''] : (inside ?? '').split(',')).map(a => a.replace('←', '').trim()).filter(Boolean)) {
          // (`[t + f]_c.length`, the game's falling factorial: `_c` is no name)
          // (names in any letters: hε, hφ are names of the goal, not h)
          const ids = arg.replace(/\]_/g, '] ').match(/[\p{L}_][\p{L}\p{N}_.'₀-₉]*/gu) ?? []
          // (the names a `fun` in the argument binds: its own, `fun s => (s.toLeft, s.toRight)`)
          // (and the name of a set {a | f a = 1}, {x : α | …}: Subgroups 8 by constructor, the user 2026-12-28)
          const bound = new Set([...[...arg.matchAll(/\bfun\s+([^=:]+?)\s*(?::[^=]*)?=>/g)].flatMap(m => m[1].replace(/[()]/g, ' ').trim().split(/\s+/)),
            ...[...arg.matchAll(/\{\s*([\p{L}_][\p{L}\p{N}_']*)\s*(?::[^|{}]*)?\|/gu)].map(m => m[1])])
          for (const [k, id] of ids.entries()) {
            let it = INVENTORY.find(i => i.name === id || i.aka === id)
            // (`Nat.cast_ne_zero.mpr`, `h.trans`: a theorem of the inventory, with what Lean's dot makes of it)
            for (let ps = id.split('.'), j = ps.length - 1; !it && j > 0; j--) it = INVENTORY.find(i => i.name === ps.slice(0, j).join('.') && i.kind !== 'tactic')
            const name = it ? it.name : id
            // (a review of 2026-12-11: "Ber_apply_true is in the inventory, but locked; Fintype.sum_bool
            // locked later, though one had it before": each level shows only what fits it, said so)
            if (it && it.kind !== 'tactic' && !this.available(it)) return tr(this.without.has(name) ? '{x} is taken away in this level: it would give the answer away.'
              : this.inventory.has(name) ? '{x} you have, but this level does not offer it: its inventory shows only what fits here.' : '{x} is not unlocked yet.', { x: name })
            // (Lean's dot after a hypothesis: `hf.comp`, `gc.le_u_l`, `f.map_lfp` are theorems of the
            // namespace of its type; when the inventory has theorems of that namespace, this one must be
            // among them, or the level's lemma would be one word after a dot)
            const ps = id.split('.')
            if (!it && ps.length > 1 && types.has(ps[0])) {
              const head = dotHead(types.get(ps[0]))
              const ns = head && INVENTORY.filter(i => i.kind !== 'tactic' && new RegExp(`(^|\\.)${head}\\.[^.]+$`).test(i.name))
              if (ns?.length) {
                const d = ns.find(i => i.name.endsWith('.' + ps[1]))
                if (!d) return tr('{x} is not in your inventory.', { x: head + '.' + ps[1] })
                if (!this.available(d)) return tr(this.inventory.has(d.name) ? '{x} you have, but this level does not offer it: its inventory shows only what fits here.' : '{x} is not unlocked yet.', { x: d.name })
              }
            }
            // (`x.toNat` with a local x is the player's own: the name before the first dot counts)
            if (!it && !NOTATION_WORDS.has(id) && !local.has(id) && !local.has(id.split('.')[0]) && !bound.has(id.split('.')[0]) && id !== '_' && (k === 0 || /[._]/.test(id))) return tr('{x} is not in your inventory.', { x: id })
          }
        }
      }
      return null
    }

    // the choices for the open gap: a bubble right under the statement, its tip at the gap ▢
    gapPop() {
      const pop = el('div', 'pg-gap-pop'), row = el('div', 'pg-gap-pop-choices')
      for (const c of this.gapChoices) {
        const b = el('button', 'pg-chip pg-gap-choice', c); b.type = 'button'; b.disabled = this.busy
        onTap(b, () => { if (!this.busy) { this.input.value = c; this.run() } })
        row.append(b)
      }
      // (without a note that a wrong choice leaves the proof without an end: the user, 2026-12-16)
      pop.append(el('div', 'pg-gap-pop-head', tr('What belongs in the gap ▢?')), row)
      // (the tip under the gap: placed once the page is laid out)
      requestAnimationFrame(() => {
        const g = this.box?.querySelector('.pg-gap-now'), r = pop.getBoundingClientRect()
        if (!g || !r.width) return
        const gr = g.getBoundingClientRect()
        pop.style.setProperty('--tail-x', `${Math.min(Math.max(gr.left + gr.width / 2 - r.left, 18), r.width - 18)}px`)
      })
      return pop
    }
    gapFirst(v) {
      this.error = tr('First, fill in the gaps in the statement.'); this.failed = v || null
      this.input.value = this.typed = ''; this.choice = null; this.render()
    }
    async run() {
      // (a gap open: the input fills it; with the last one Lean starts on the statement as filled)
      if (this.gapsOpen) {
        const v = this.input.value.trim()
        if (!v || this.busy) return
        // (a line of the proof while a gap is open: not yet, the statement first)
        if (this.gapChoices ? !this.gapChoices.includes(v) : INVENTORY.some(i => i.kind === 'tactic' && i.name === v.split(/[\s\[]/)[0])) return this.gapFirst(v)
        this.fill.push(v); this.saveFill(); this.typed = ''; this.choice = null; this.error = ''; this.failed = null
        this.statement = this.filledStatement()
        if (this.gapsOpen) { this.render(); this.input?.focus({ preventScroll: true }); return }
        this.lines = []; this.session = null; this.goals = null; this.states = null; this.error = ''
        await this.begin(); this.input?.focus({ preventScroll: true })
        return
      }
      let line = unabbrev(this.input.value, true).trim()
      // (rw [a, b — the bracket closed)
      const open = (line.match(/\[/g) ?? []).length - (line.match(/\]/g) ?? []).length
      if (open > 0) line += ']'.repeat(open)
      this.choice = null
      if (!line || this.busy) return
      // (no proof on the server, as Lean could not be reached: try again, and say so when it fails)
      if (!this.session) {
        if (!BACKEND) return
        await this.begin()
        if (!this.session) { this.failed = line; this.error ||= tr('Lean cannot be reached: {e}', { e: '' }); this.render(); return }
      }
      // (by_cases with a name that is taken: a new one, by_cases h2 : …, so the old h stays in reach; the line is shown so,
      // the user 2026-12-28)
      { const m = /^(\s*(?:·\s*)?by_cases\s+)([\p{L}_][\p{L}\p{N}_'₀-₉]*)(\s*:)/u.exec(line)
        if (m && this.vars().some(v => v.name === m[2])) line = m[1] + this.fresh(m[2] + '2', m[2] + '3', m[2] + '4') + m[3] + line.slice(m[0].length) }
      const no = this.refuse(line)
      // (a line that is refused, or that Lean does not take, leaves the input: it is shown with the error)
      this.failed = null
      if (no) { this.error = no; this.failed = line; this.typed = ''; this.render(); track('line', this.levelRoot, { tac: line.slice(0, 120), ok: false, msg: no.slice(0, 200) }); return }
      this.busy = true; this.render()
      let ok = false
      let reached = true
      const before = this.goals?.length ?? 0
      try { ok = await this.check([...this.lines, line]); if (!ok) this.failed = line; this.typed = '' } catch (e) { reached = false; this.error = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }) }
      if (reached) track('line', this.levelRoot, { tac: line.slice(0, 120), ok, ...(ok ? {} : { msg: String(this.error).slice(0, 200) }) })
      this.busy = false; this.render(); this.input?.focus({ preventScroll: true }); this.reveal()
      // (a goal closed and others still open: said for a moment over the goals, the user; the whole
      // proof done has its own message)
      if (ok && !this.done && this.goals && this.goals.length < before) this.toast(tr('✓ goal closed, {n} left', { n: this.goals.length }))
      // (a tip that comes in between, after a line with this tactic: `:::hint (anchor := "after:cases")`)
      if (ok) this.onLine?.(line)
      // (the first line Lean does not take, in the whole game: one tip at its message)
      if (reached && !ok) this.firstRed()
    }
    // a short message over the goals (or in the middle of the screen when they are not in view)
    toast(text) {
      const t = document.body.appendChild(el('div', 'pg-toast', text))
      const r = this.box?.querySelector('.pg-goals')?.getBoundingClientRect()
      if (r && r.width && r.top >= 0 && r.top < window.innerHeight - 40) { t.style.left = `${r.left + r.width / 2}px`; t.style.top = `${r.top + Math.min(r.height / 2, 60)}px` }
      setTimeout(() => t.classList.add('pg-toast-out'), 1300)
      setTimeout(() => t.remove(), 1900)
    }
    firstRed() {
      try { if (localStorage.getItem('fg:tips') === 'off' || localStorage.getItem('fg:first-red')) return; localStorage.setItem('fg:first-red', '1') } catch { return }
      tipBox(tr('Tip'), [{ nodes: [el('p', '', tr('Lean did not take this line. The message says why. Change the line and send it again; the lines before stay.'))], anchor: () => this.box.querySelector('.pg-proof-error') }])
    }
    async back() {
      if (!this.lines.length && this.fill.length) return this.reopen(this.fill.length - 1)
      if (this.busy || !this.lines.length) return
      this.busy = true; this.render()
      try { await this.check(this.lines.slice(0, -1)) } catch (e) { this.error = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }) }
      this.done = false
      this.busy = false; this.render()
    }
    // the proof from line k on removed (✕ at the line), and the input empty
    async cut(k) {
      if (this.busy || k < 1 || k > this.lines.length) return
      this.busy = true; this.error = ''; this.failed = null; this.choice = null; this.view = null; this.typed = ''; this.render()
      try { await this.check(this.lines.slice(0, k - 1)) } catch (e) { this.error = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }) }
      this.done = false
      this.busy = false; this.render(); this.input?.focus({ preventScroll: true }); this.reveal()
    }
    atStart() { return !this.lines.length && !this.error && !this.failed && !this.done }
    // the tactic a line starts with (the longest name: simp only before simp)
    tacticOf(line) {
      const l = String(line).trim()
      return INVENTORY.filter(i => i.kind === 'tactic' && (l === i.name || l.startsWith(i.name + ' ') || l.startsWith(i.name + '['))).map(i => i.name).sort((a, b) => b.length - a.length)[0]
    }
    // (the goals now and the input in view, below the steps that grow)
    reveal() {
      if (STAGE) { const m = this.box.querySelector('.pg-proof-scroll'); if (m) m.scrollTop = this.atStart() ? 0 : m.scrollHeight; return }
      const to = this.input?.isConnected ? this.input.closest('.pg-proof-input') : this.box.querySelector('.pg-proof-done')
      to?.scrollIntoView({ block: 'nearest' })
    }
    // The steps of the proof, as in the Natural Number Game: each line with the goal after it (the
    // goal only, folded; a tap shows the whole state there). Each line is indented as in Lean: after a
    // line that splits the goal (cases), the lines on each new goal one step further in, the first of
    // each with ·, and with its case. A line that closes a goal while others are left says so.
    steps() {
      const st = this.states ?? [], out = []
      let open = (st[0] ?? []).map(() => ({ depth: 0, fresh: false }))
      this.lines.forEach((line, j) => {
        const before = st[j] ?? [], after = st[j + 1] ?? [], g = open[0] ?? { depth: 0, fresh: false }
        const m = Math.max(0, after.length - before.length + 1)
        const kids = Array.from({ length: m }, () => ({ depth: m > 1 ? g.depth + 1 : g.depth, fresh: m > 1 }))
        const tag = /^case\s+(\S+)/.exec(before[0] ?? '')?.[1]
        out.push({ k: j + 1, line, depth: g.depth, bullet: g.fresh, tag: before.length > 1 || g.depth ? tag : null,
          of: before.length > 1 ? before.length : 0, before: before.length, after: after.length })
        open = [...kids, ...open.slice(1)]
        if (open.length !== after.length) open = after.map((_, i) => open[i] ?? { depth: 0, fresh: false })
      })
      return out
    }
    async restart() {
      // (with gaps: they open again, the statement is the player's)
      if (this.gapCount) return this.reopen(0)
      if (this.busy || !this.lines.length) return
      this.busy = true; this.error = ''; this.typed = ''; this.render()
      try { await this.check([]) } catch (e) { this.error = tr('Lean cannot be reached: {e}', { e: e?.message ?? String(e) }) }
      this.done = false
      this.busy = false; this.render(); this.input?.focus({ preventScroll: true })
    }
    // the names in the goal now, with their types (`x y : Bool` gives x and y)
    vars() {
      const out = []
      // (a long hypothesis goes on over indented lines, `ih :` alone on the first: its type is all of them)
      let last = []
      for (const l of String(this.goals?.[0] ?? '').split('\n')) {
        if (/^\s*⊢/.test(l)) break
        if (/^\s/.test(l) && last.length) { for (const v of last) v.type = `${v.type} ${l.trim()}`.trim(); continue }
        const m = /^\s*([^:⊢]+?)\s*:\s*(.*)$/.exec(l)
        last = []
        if (m && !/^case\b/.test(l)) for (const n of m[1].split(/\s+/)) if (n) { const v = { name: n, type: m[2].trim() }; out.push(v); last.push(v) }
      }
      return out
    }
    // a name not yet taken in the goal
    fresh(...want) { return freshIn(new Set(this.vars().map(v => v.name)), ...want) }
    // a line put together by taps, into the input (it runs with Run or Enter, as a typed one):
    // after `t <;>` it goes on that line, else it takes the place of what is there
    // (`base`: the line before the tap, `cases f true <;> `, kept over a choice in two steps)
    put(text, base) {
      const v = (this.input?.value ?? '')
      this.choice = null; this.caret = null
      this.input.value = this.typed = (base ?? (/<;>\s*$/.test(v) ? v.replace(/\s*$/, ' ') : '')) + text
      this.render(); this.input?.focus({ preventScroll: true })
      // (a tactic that needs nothing more, rfl, decide, ring, simp, push_cast: it runs right away)
      if (/^(rfl|decide|ring|simp|push_cast)$/.test(text) || /^simp at \S+$/.test(text)) this.run()
    }
    // (a tactic with nothing to work on here: said so, nothing in the input)
    nothing(text) { this.choice = null; this.error = text; this.render() }
    // a tapped tactic into the input: whole when it needs nothing more, with a choice when it needs a
    // name (cases x or cases y), else its start (rw [, apply …) for the rules to come
    tapTactic(it) {
      const v = this.input?.value ?? ''; this.caret = null
      // (several: a bubble at the chip with what to choose, `x` `y`; one: no question)
      const ask = (options, label = o => o) => { if (options.length === 1) return this.put(options[0]); this.choice = { from: it.name, options: options.map(o => ({ text: o, label: label(o) })) }; this.render() }
      switch (it.name) {
        case '<;>': this.input.value = this.typed = v.replace(/\s*$/, '') + ' <;> '; this.choice = null; this.render(); this.input.focus({ preventScroll: true }); return
        case 'cases': {
          // (the Bool and ℕ variables and the assumptions to split, always: with a number in the goal the
          // assumptions were missing, an agent who played it through; an assumption A ∨ B as obtain h | h := h,
          // since cases would leave both cases with a hidden name h✝)
          const vs = this.vars().filter(x => usable(x.name)), b = vs.filter(x => /^(Bool|ℕ|Nat)$/.test(x.type))
          const ob = INVENTORY.find(i => i.name === 'obtain'), hasObtain = ob && this.available(ob)
          // (an assumption cases can split: ∨, ∧, ↔, ∃, an equation, x ∈ [], False; not x ∈ S for a Finset)
          const flat = t => t.replace(/\([^()]*\)/g, '()')
          const facts = vs.filter(x => isFact(x.type) && !/^[∀¬]/.test(x.type.trim()) && !/[→≠]/.test(flat(x.type)) && /[∨∧↔∃]|(?<![≤≥<>!])=|∈ \[\]|^False$/.test(flat(x.type)))
          const split = x => { const or = topSplit(x.type, '∨'); return or && hasObtain ? obtainPatterns(x.type, vs.map(v => v.name), x.name).map(p => `obtain ${p} := ${x.name}`)[0] : `cases ${x.name}` }
          const pick = [...b.map(x => `cases ${x.name}`), ...facts.map(split)]
          // (a map f : Bool → …: its value at a point is a Bool too, `cases f true`; first f, then the point)
          const fs = vs.filter(x => /^Bool → Bool$/.test(x.type)).map(x => ({ text: `cases ${x.name}`, label: x.name,
            next: ['true', 'false'].map(v => ({ text: `cases ${x.name} ${v}`, label: v })) }))
          if (fs.length) { this.choice = { from: it.name, options: [...pick.map(o => ({ text: o, label: o.startsWith('obtain ') ? o : o.replace(/^cases /, '') })), ...fs] }; return this.render() }
          const lab = o => o.startsWith('obtain ') ? o : o.replace(/^cases /, '')
          // (a name in the input first, with its key, then the chip: that one, without a question; a player
          // who tapped n and then cases, 2026-12-19)
          const typed = pick.find(o => o === `cases ${v.trim()}`)
          if (typed) return this.put(typed)
          return pick.length ? ask(pick, lab) : this.nothing(tr('No variable in this goal to split with cases.'))
        }
        case "induction'": {
          // (over a number n: 0 and n + 1; over a list l: [] and y :: l, a new name y for the entry in front)
          // (and for a number, with the other numbers of the goal let free: generalizing k, so that ih holds
          // for every k, the user)
          // (generalizing: each other number alone, and all of them at once, generalizing w b; for a list
          // too, induction' l with y l ih generalizing w b, the agent who played it through)
          // (and what else can be let free: a Finset S, as the urn in noRepSequence_mass, Hypergeometric)
          const nats = this.vars().filter(x => /^(ℕ|Nat)$/.test(x.type)).map(x => x.name)
          const free = this.vars().filter(x => /^(ℕ|Nat)$|^(Finset|Set|List)\b/.test(x.type)).map(x => x.name)
          const gens = others => [...others.map(y => [y]), ...(others.length > 1 ? [others] : [])]
          // (not the variable itself, nor what its type depends on: l : List (urn t f) cannot be let free of
          // t and f, "target depends on it", the user)
          const typeOf = x => this.vars().find(v => v.name === x)?.type ?? ''
          const with_ = (base, x) => [base, ...gens(free.filter(y => y !== x && !new RegExp(`(?<![\\w.'])${y}(?![\\w'])`).test(typeOf(x)))).map(g => `${base} generalizing ${g.join(' ')}`)]
          // (in two steps, so that the bubble stays short: first the variable, then without or with
          // generalizing; a single variable: only the second step, the user)
          const bases = [...nats.map(x => [x, `induction' ${x} with ${x} ih`]),
            ...this.vars().filter(x => /^List\b/.test(x.type)).map(x => [x.name, `induction' ${x.name} with ${this.fresh('y', 'a', 'b')} ${x.name} ih`])]
          if (!bases.length) return this.nothing(tr('No natural number or list in this goal for induction.'))
          // (a name in the input first, then the chip: only that one, as in cases)
          { const b = bases.find(([x]) => x === v.trim()); if (b) { this.input.value = this.typed = ''; bases.splice(0, bases.length, b) } }
          const second = ([x, base]) => with_(base, x).map(o => ({ text: o, label: o === base ? tr('without generalizing') : o.slice(base.length + 1) }))
          if (bases.length === 1) { const opts = second(bases[0]); if (opts.length === 1) return this.put(opts[0].text); this.choice = { from: it.name, options: opts }; return this.render() }
          this.choice = { from: it.name, options: bases.map(b => { const opts = second(b); return opts.length > 1 ? { label: b[0], text: b[1], next: opts } : { label: b[0], text: b[1] } }) }
          return this.render()
        }
        case 'obtain': {
          // (the assumptions to take apart, ∃ … or A ∧ B; the pattern from its type, the player chooses
          // with or without rfl; several assumptions: first which, then the pattern)
          const vs = this.vars(), taken = vs.map(v => v.name)
          const hyps = vs.filter(v => usable(v.name)).map(v => ({ v, pats: obtainPatterns(v.type, taken, v.name) })).filter(x => x.pats.length)
          if (!hyps.length) return this.nothing(tr('No assumption ∃ …, A ∧ B or A ∨ B to take apart.'))
          // (the user: say which assumption; each choice is the whole line, obtain ⟨…⟩ := hl, and with several
          // assumptions the first step shows each with its type)
          const opts = ({ v, pats }) => pats.map(q => ({ text: `obtain ${q} := ${v.name}`, label: `obtain ${q} := ${v.name}` }))
          const short = t => t.length > 34 ? t.slice(0, 32) + ' …' : t
          if (hyps.length === 1) { const o = opts(hyps[0]); if (o.length === 1) return this.put(o[0].text); this.choice = { from: it.name, options: o }; return this.render() }
          this.choice = { from: it.name, options: hyps.map(h => { const o = opts(h), label = `${h.v.name} : ${short(h.v.type)}`; return o.length > 1 ? { label, text: o[0].text, next: o } : { label, text: o[0].text } }) }
          return this.render()
        }
        case 'decide': return this.put('decide')
        case 'revert': {
          // (all the names of the goal, in their order: the player may take some away)
          const ns = this.vars().map(x => x.name).filter(usable)
          return ns.length ? this.put(`revert ${ns.join(' ')}`) : this.nothing(tr('No variable in this goal to revert.'))
        }
        case 'funext': return this.put(`funext ${this.fresh('x', 'y', 'z', 'b')}`)
        case 'ext': return this.put(`ext ${this.fresh('x', 'b', 'y')}`)
        case 'exact': return this.put('exact ')
        case 'intro': {
          // (all that intro can take from the goal, named after it; nothing known: a fact h)
          const goal = String(this.goals?.[0] ?? ''), tgt = goal.slice(goal.indexOf('⊢') + 1).trim()
          const ns = introNames(tgt, this.vars().map(v => v.name))
          return this.put(`intro ${ns.length ? ns.join(' ') : this.fresh('h', 'h2', 'h3')}`)
        }
        // (both forms, have h2 : P (P a goal of its own) and have h2 := t: the tap gave only :=, and have hb : b = 1 - a
        // was not to be had by taps, the user 2026-12-29)
        case 'have': { const n = this.fresh('h2', 'h3', 'h4'); return ask([`have ${n} : `, `have ${n} := `], o => o + '…') }
        // (a name not taken, h or h2, …: by_cases h with an h of the statement hid it, the user 2026-12-28)
        case 'by_cases': return this.put(`by_cases ${this.fresh('h', 'h2', 'h3', 'h4')} : `)
        case 'rw': return this.put('rw [')
        case 'simp only': return this.put('simp only [')
        case 'simp_rw': return this.put('simp_rw [')
        case 'norm_num': return this.put('norm_num')
        // (simp on the goal, or on an assumption that is a statement, `simp at h`: one choice each, as
        // for a theorem with rw at h; typed, simp at h always went, the user 2026-12-14)
        case 'simp': {
          const facts = this.vars().filter(f => usable(f.name) && isFact(f.type))
          return ask(['simp', ...facts.map(f => `simp at ${f.name}`)])
        }
        case 'filter_upwards': {
          // (all assumptions ∀ᶠ … at once, and a name for each at the point: hP → hp, else hP')
          // (and S ∈ F with the filter F of the goal, as filter_upwards takes them too; only ∀ᶠ went in, a playthrough 2026-12-30)
          const goal = String(this.goals?.[0] ?? ''), tgt = goal.slice(goal.indexOf('⊢') + 1).trim()
          const F = (/^∀ᶠ[^,]*?\sin\s(.+?),/.exec(tgt) ?? /^\S.*?\s∈\s(.+)$/.exec(tgt))?.[1]?.trim()
          const inF = t => { const m = /^\S.*?\s∈\s(.+)$/.exec(String(t).trim()); return !!F && !!m && m[1].trim() === F }
          const vs = this.vars(), ev = vs.filter(v => usable(v.name) && (/^∀ᶠ/.test(v.type) || inF(v.type))), taken = new Set(vs.map(v => v.name))
          // (hu : ∀ s ∈ G, u ⁻¹' s ∈ F with hS : S ∈ G goes in as the term hu S hS: the game offered h alone, and
          // one had to think of changing it, the user 2027-01-02)
          const terms = []
          for (const v of vs) {
            const m = usable(v.name) && /^∀\s+(\S+)\s+∈\s+(.+?),\s*(.+)$/.exec(String(v.type).trim())
            if (!m || !inF(m[3])) continue
            for (const w of vs) {
              const k = /^(.+?)\s+∈\s+(.+)$/.exec(String(w.type).trim())
              if (!usable(w.name) || !k || k[2].trim() !== m[2].trim()) continue
              const S = k[1].trim()
              terms.push({ name: `${v.name} ${/\s/.test(S) ? `(${S})` : S} ${w.name}`, base: v.name })
            }
          }
          const all = [...ev, ...terms]
          if (!all.length) return this.put('filter_upwards')
          const x = this.fresh('x', 'n', 'y', 'z')
          const ns = all.map(v => { const b = v.base ?? v.name, l = b.toLowerCase(); let n = l !== b && !taken.has(l) ? l : b + "'"; while (taken.has(n)) n += "'"; taken.add(n); return n })
          return this.put(`filter_upwards [${all.map(v => v.name).join(', ')}] with ${x} ${ns.join(' ')}`)
        }
        case 'apply': case 'exists': return this.put(it.name + ' ')
        default: return this.put(it.insert.trim())
      }
    }
    // A tapped rule. In open brackets (rw [, simp only [, norm_num [): right after [ or ←, after a comma
    // with a space, after a space (␣: an argument of the rule before) right there, else as the next rule
    // with a comma. After apply, exact or have: there, or as an argument. After rw [a]: into its brackets.
    // Else it starts a line: with which tactic, the player chooses (a bubble at the rule: rw, simp_rw,
    // apply, exact, those of the inventory), since that is what is to be learnt; with rw alone, rw [rule].
    // (the distributions a theorem with a distribution as its first argument can be about: those of the
    // context, P, f true and f false of a kernel f, and the trials of the goal, (Ber p); Lean cannot guess
    // it from `1` in `rw [← mass_total]`. Not for prob_bool and its like: the goal IsProbabilityMeasure …
    // says which, the user)
    measures() {
      const goal = String(this.goals?.[0] ?? ''), i = goal.indexOf('⊢')
      const vs = this.vars().filter(x => /^(Measure|DiscreteMeasure)\b/.test(x.type)).map(x => x.name)
      // (a kernel f : Bool → Measure Bool: its two measures, f true and f false)
      for (const x of this.vars()) if (/^Bool → (Measure|DiscreteMeasure)\b/.test(x.type)) vs.push(`(${x.name} true)`, `(${x.name} false)`)
      const cs = [...(i < 0 ? '' : goal.slice(i)).matchAll(/\bBer (\w+|\([^()]*\))/g)].map(m => `(Ber ${m[1]})`)
      return [...new Set([...vs, ...cs])]
    }
    // (a rule whose argument the rewrite cannot find on the side it starts from, rw [← add_symm_eq_one]:
    // the 1 has no p, and Lean leaves a hole ?m in the goal; the rule with the names of the goal of that
    // type, add_symm_eq_one p, the arguments it can find as _, the user; null when nothing is missing)
    fills(name, back) {
      const full = LEAN_SIGS[name], args = explicitArgs(name)
      if (!full || !args?.length) return null
      const s = full.replace(/^theorem\s+\S+\s*/, ''), k = topColon(s)
      if (k < 0) return null
      const body = s.slice(k + 3), eq = topSplit(body, '=') ?? topSplit(body, '↔')
      if (!eq) return null
      // (`[n]_k`: the k after `]_` is there too, the user)
      const from = (back ? eq[1] : eq[0]).replace(/\]_/g, '] ')
      const word = x => new RegExp(`(?<![\\w'.₀-₉])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w'₀-₉])`)
      const missing = a => !a.prop && !word(a.name).test(from)
      const last = args.reduce((j, a, i) => missing(a) ? i : j, -1)
      if (last < 0) return null
      const norm = t => t.replace(/\bENNReal\b/g, 'ℝ≥0∞').replace(/\bNat\b/g, 'ℕ').replace(/^↑/, '').trim()
      const vs = this.vars()
      let combos = [[]]
      for (const a of args.slice(0, last + 1)) {
        if (!missing(a)) { combos = combos.map(c => [...c, '_']); continue }
        const c = vs.filter(x => usable(x.name) && norm(x.type) === norm(a.type)).map(x => x.name)
        if (!c.length) return null
        combos = combos.flatMap(x => c.map(y => [...x, y])).slice(0, 6)
      }
      return combos.map(c => `${name} ${c.join(' ')}`)
    }
    tapRule(it) {
      const v = this.input?.value ?? '', n = it.name, t = v.replace(/\s+$/, '')
      // (the caret inside the line, as in the brackets of an argument (Nat.le_add_right k ▏)): the name there)
      // (only a name of the goal, ih hl' hx: a rule of the inventory goes on at the end, rw [… (…), next])
      // (and any rule when the caret stands in open parentheses, rw [foo (▏)], from the key (…))
      // (also in an open tuple, exact ⟨▏⟩ from the key ⟨…⟩: there the rule went behind ⟩, the user 2026-12-26)
      const open = h => { let d = 0; for (const ch of h) { if (ch === '(' || ch === '⟨') d++; else if (ch === ')' || ch === '⟩') d-- } return d > 0 }
      if (this.caret != null && this.caret < v.length && v.trim() && (this.vars().some(x => x.name === n) || open(v.slice(0, this.caret)))) return this.putTerm(n)
      this.choice = null; this.caret = null
      // (after ␣ in a line with a rule: the tapped rule is an argument of the one before, in parentheses,
      // with the caret inside for its own arguments, rw [← Nat.choose_mul_factorial_mul_factorial
      // (Nat.le_add_right k m)], exact Finset.mem_of_mem_erase (ih hl' hx); the agent who played it through)
      const arg = (head, tail) => { this.around(`${head} (${n}`, `)${tail}`) }
      if (/ $/.test(v) && t) {
        const closed = /^(.*\S)\s*\]$/.exec(t)
        if (closed && /\[[^\]]*\S/.test(t) && !/[\[,←]$/.test(closed[1])) return arg(closed[1], ']')
        if (/^(apply|exact|have\b.*:=|exists)\s+\S/.test(t.replace(/^.*<;>\s*/, '')) && !/:=$/.test(t)) return arg(t, '')
      }
      // (a theorem about a distribution, `measure: true`: the name alone, or with one of them)
      const ms = it.measure ? this.measures() : []
      let names = [n, ...ms.map(m => `${n} ${m}`)]
      // (an assumption h : A ∧ B or A ↔ B: also its parts, h.1 and h.2, as in exact h.2, Hypergeometric)
      const hv = this.vars().find(x => x.name === n)
      if (hv && /∧|↔/.test(hv.type)) names = projections(n, hv.type)
      // (a rule T.f of the inventory with an assumption gi : T …: also gi.f, as in have gc := gi.gc; the user 2026-12-29:
      // statements belong to the inventory, not to the keys of the names)
      { const k = n.lastIndexOf('.')
        if (!hv && k > 0) {
          const head = n.slice(0, k), dot = this.vars().filter(x => usable(x.name) && String(x.type).trim().split(/\s/)[0] === head).map(x => `${x.name}.${n.slice(k + 1)}`)
          // (and a proved rule of that type in the inventory, Subgroup.gi G : GaloisInsertion …, as its argument:
          // rw [GaloisInsertion.l_sup_u (Subgroup.gi G)]; a second rule tapped went in after a comma, the user 2026-12-29)
          const vs = new Set(this.vars().map(x => x.name))
          const args = INVENTORY.filter(i => i.kind !== 'tactic' && i.name !== n && i.sig && this.available(i) && (!this.uses || this.uses.has(i.name))).flatMap(i => {
            const m = /^(.+?)\s+:\s+(\S+)/.exec(i.sig), toks = m ? m[1].trim().split(/\s+/) : []
            return m && m[2] === head && toks[0] === i.name && toks.slice(1).every(t => vs.has(t)) ? [toks.length > 1 ? `${n} (${toks.join(' ')})` : `${n} ${i.name}`] : []
          })
          names = [...dot, ...args, ...names]
        } }
      // (a theorem at a point too, `point: true`, mass_not P b: the places P {b} of the goal, so that the
      // player says where it goes; plain rw [mass_not] takes the first it finds)
      if (it.point) {
        const goal = String(this.goals?.[0] ?? ''), i = goal.indexOf('⊢'), tgt = i < 0 ? '' : goal.slice(i)
        const at = ms.flatMap(m => ['true', 'false'].filter(b => tgt.includes(`${m} {${b}}`)).map(b => `${n} ${m} ${b}`))
        if (at.length) names = [n, ...at]
      }
      // (a theorem about one step of binomial, `binom: true`, binomial_succ p n: the places binomial p (n + 1) of
      // the goal, with their arguments, so that the player says where it goes without a keyboard; plain
      // rw [binomial_succ] takes the first it finds, the user)
      if (it.binom) {
        const goal = String(this.goals?.[0] ?? ''), i = goal.indexOf('⊢'), tgt = i < 0 ? '' : goal.slice(i)
        const prev = a => {
          const s = a.replace(/^\((.*)\)$/, '$1').trim()
          if (/^\d+$/.test(s)) return +s > 0 ? String(+s - 1) : null
          const m = /^(.*\S)\s*\+\s*1$/.exec(s)
          return m ? (/\s/.test(m[1]) ? `(${m[1]})` : m[1]) : null
        }
        const at = [...tgt.matchAll(/\bbinomial (\w+|\([^()]*\)) (\w+|\([^()]*\))/g)].map(m => [m[1], prev(m[2])]).filter(([, k]) => k !== null).map(([q, k]) => `${n} ${q} ${k}`)
        if (at.length) names = [n, ...new Set(at)]
      }
      // (add_comm, mul_comm: which sum or product of the goal turns; plain rw [add_comm] turns the first,
      // add_comm a turns the one with a on the left, the agent who played it through)
      if (/^(add_comm|mul_comm)$/.test(n)) {
        const goal = String(this.goals?.[0] ?? ''), i = goal.indexOf('⊢'), tgt = i < 0 ? goal : goal.slice(i + 1)
        const at = [...new Set(lefts(tgt, n === 'add_comm' ? '+' : '*'))].slice(0, 5).map(a => `${n} ${a}`)
        if (at.length) names = [n, ...at]
      }
      // (a theorem that needs a lemma as its argument, `withArg: [lemma, types]`, sum_lists (mass_of_count
      // p k m): with the lemma and the names of the goal of those types; the name alone would leave Lean
      // a hole it cannot fill, the user)
      if (it.withArg) {
        const vs = this.vars(), withs = []
        for (const [lem, types] of it.withArg) {
          const used = new Set()
          const args = types.map(ty => { const x = vs.find(v => v.type.replace(/^↑/, '') === ty && !used.has(v.name)); if (x) used.add(x.name); return x?.name })
          if (this.available(INVENTORY.find(i => i.name === lem)) && args.every(Boolean)) withs.push(`${n} (${lem} ${args.join(' ')})`)
        }
        if (withs.length) names = withs
      }
      // (the rule alone, no other choice: with the arguments a rewrite cannot find, see fills)
      const plain = names.length === 1 && names[0] === n && !hv
      const fill = back => (plain && this.fills(n, back)) || names
      const set = make => {
        if (names.length > 1) { this.choice = { from: n, options: names.map(x => ({ label: x, text: make(x), set: true })) }; return this.render() }
        this.input.value = this.typed = make(names[0]); this.render()
      }
      // (an assumption that is no equation, hx : x ∈ K: no rule of its own, so an argument of the rule before, rw [foo hx];
      // it went in after a comma, a playthrough 2026-12-30)
      const noEq = hv && !/=|↔/.test(String(hv.type))
      if (/\[[^\]]*$/.test(v)) {
        if (noEq && /[^\s\[,←]$/.test(t)) return set(x => t + ' ' + x)
        if (/^\s*(rw|simp_rw|rewrite)\b/.test(t.replace(/^.*<;>\s*/, ''))) names = fill(t.endsWith('←'))
        if (/[\[←]$/.test(t)) return set(x => t + (t.endsWith('←') ? ' ' : '') + x)
        if (/,$/.test(t)) return set(x => t + ' ' + x)
        if (/ $/.test(v)) return set(x => v + x)
        return set(x => t + ', ' + x)
      }
      // (after `t <;>`: the tactic that follows it counts, as at the start of a line)
      const seg = t.replace(/^.*<;>\s*/, '')
      if (/^(apply|exact)$/.test(seg)) return set(x => `${t} ${x}`)
      if (/^(norm_num|simp)$/.test(seg)) return this.put(`${t} [${n}]`, '')
      if (/\[[^\]]*\S[^\]]*\]$/.test(t)) {
        // (an assumption, hl: an argument of the rule before, rw [card_isLeft_mem hl], or a rule of its
        // own, rw [x, h] with h : a = b; the player chooses, the user)
        if (noEq) return set(x => t.replace(/\s*\]$/, ` ${x}]`))
        if (hv) {
          const last = t.replace(/\s*\]$/, '').split(/[\[,]\s*/).pop()
          this.choice = { from: n, options: names.flatMap(x => [{ label: `${last} ${x}`, text: t.replace(/\s*\]$/, ` ${x}]`), set: true }, { label: x, text: t.replace(/\s*\]$/, `, ${x}]`), set: true }]) }
          return this.render()
        }
        return set(x => t.replace(/\s*\]$/, `, ${x}]`))
      }
      // (a rule with arguments of its own, after a rule in the line: an argument of that one, in parentheses with the caret
      // inside, have h2 := mul_mem (inv_mem ▏); without them it stood there bare, mul_mem inv_mem ha, the user 2026-12-28)
      if (!hv && names.length === 1 && takesArgs(n) && /^(apply|exact|have\b.*:=|exists)\s+\S/.test(seg) && !/:=$/.test(t)) return arg(t, '')
      // (a theorem A ↔ B: also its directions .2 and .1 for exact, apply and have, exact neg_lt_zero.2 hε; without them only
      // a detour by rw at, a playthrough 2026-12-30)
      const iffSig = !hv && INVENTORY.find(i => i.name === n && i.kind !== 'tactic')?.sig
      const withIff = xs => iffSig && /↔/.test(iffSig) ? [...xs, ...xs.flatMap(x => /\s/.test(x) ? [`(${x}).2`, `(${x}).1`] : [`${x}.2`, `${x}.1`])] : xs
      if (/:=$/.test(t) || /^exists$/.test(seg) || /^(apply|exact|have|exists)\b/.test(seg)) { names = withIff(names); return set(x => t + ' ' + x) }
      // (simp [rule]: here, since a tapped simp runs right away)
      const ways = [['rw', x => `rw [${x}]`], ['simp_rw', x => `simp_rw [${x}]`], ['simp', x => `simp [${x}]`], ['apply', x => `apply ${x}`], ['exact', x => `exact ${x}`]]
        .filter(([k]) => { const i = INVENTORY.find(x => x.name === k); return i && this.available(i) })
        // (an assumption that is no equation, hp : P x: no rw with it, Lean refuses it; it offered rw at each fact, the user 2027-01-01)
        .filter(([k]) => !(noEq && k === 'rw'))
      // (and backwards, rw [← x] and simp_rw [← x], right after each: without a keyboard, the key ← only
      // starts a rw, the user)
      for (const [k, mk] of [['simp_rw', x => `simp_rw [← ${x}]`], ['rw', x => `rw [← ${x}]`]]) {
        const j = ways.findIndex(([w]) => w === k)
        if (j >= 0) ways.splice(j + 1, 0, [`${k} ←`, mk])
      }
      // (rw at an assumption of the goal, `rw [prob_bool] at h`: one way for each named assumption that
      // is a statement, not a thing such as `P : Measure Bool`)
      if (ways.some(([k]) => k === 'rw')) {
        const facts = this.vars().filter(v => usable(v.name) && isFact(v.type))
        // (and backwards, rw [← h] at h2, right after each, the user; not at the tapped fact itself)
        ways.splice(1, 0, ...facts.filter(f => f.name !== n).flatMap(f => [[`rw at ${f.name}`, x => `rw [${x}] at ${f.name}`], [`rw ← at ${f.name}`, x => `rw [← ${x}] at ${f.name}`]]))
      }
      // (and simp [x] at h, right after simp [x], the same way)
      { const j = ways.findIndex(([k]) => k === 'simp')
        if (j >= 0) ways.splice(j + 1, 0, ...this.vars().filter(v => usable(v.name) && isFact(v.type)).map(f => [`simp at ${f.name}`, x => `simp [${x}] at ${f.name}`])) }
      // (first the tactic, then, for a theorem about a distribution, which one)
      const opt = ([label, make]) => {
        const nm = /^(rw|simp_rw)\b/.test(label) ? fill(/ ←(\s|$)/.test(label)) : /^(apply|exact)$/.test(label) ? withIff(names) : names
        return nm.length > 1 ? { label, next: nm.map(x => ({ label: x, text: make(x) })) } : { label, text: make(nm[0]) }
      }
      if (ways.length > 1) { this.choice = { from: n, options: ways.map(opt) }; return this.render() }
      const o = opt(ways[0] ?? ['rw', x => `rw [${x}]`])
      if (o.next) { this.choice = { from: n, options: o.next }; return this.render() }
      this.put(o.text)
    }

    // the choice of a tapped theorem or fact, right at it: rw, apply, exact, …
    choicePop() {
      if (this.diagFor !== this.choice) { this.diagFor = this.choice; this.diagN = 0 }
      hoverHide()
      const pop = el('span', 'pg-chip-pop')
      for (const o of this.choice.options) {
        const c = el('button', 'pg-chip pg-chip-choice', o.label); c.type = 'button'; c.title = o.text
        // (an option with a second choice: `f`, then `true` or `false`)
        onTap(c, c.pgTap = () => {
          this.diag?.(`taken ${o.label}`)
          if (!this.choice) return
          if (o.next) {
            const v = this.input?.value ?? '', base = this.choice.base ?? (/<;>\s*$/.test(v) ? v.replace(/\s*$/, ' ') : '')
            if (o.text) this.input.value = this.typed = base + o.text
            this.choice = { from: this.choice.from, options: o.next, base }; this.render()
          }
          // (in an open line, rw [← …: the input as it is, with the choice)
          else if (o.set) { this.choice = null; this.input.value = this.typed = o.text; this.render() }
          else this.put(o.text, this.choice.base)
        })
        pop.append(c)
      }
      const x = el('button', 'pg-chip-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('Close')); x.addEventListener('click', () => { this.choice = null; this.render() })
      pop.append(x)
      return pop
    }

    // A name into the input: after a word with a space (rw [mass_not P false]), after [ or ← right away.
    // (at the caret: the chips and ⌫ work on what is before it and keep what is after it, so that a word
    // can go into the middle of a line, `induction' l with y l ih generalizing w b`, the agent who played
    // it through; no caret set, or at the end: at the end)
    atCaret() { const v = this.input?.value ?? '', c = this.caret; return c == null || c >= v.length ? [v, ''] : [v.slice(0, c), v.slice(c)] }
    around(head, tail) {
      const glue = tail && head && !/\s$/.test(head) && !/^[\s\]),⟩]/.test(tail) ? ' ' : ''
      this.input.value = this.typed = head + glue + tail; this.caret = tail ? head.length : null
      this.render(); if (tail) this.input?.focus({ preventScroll: true })
    }
    // (the key (…): parentheses for an argument after the last rule, rw [foo (▏)], exact foo (▏), the caret
    // inside, so that what is tapped next goes in there; it replaced ␣, whose parentheses came only with
    // a rule tapped after it, the user 2026-12-19)
    openArg() {
      const [v, tail] = this.atCaret(), r = v.replace(/\s+$/, '')
      this.choice = null
      if (!r) return
      const closed = !tail && /^(.*\S)\s*\]$/.exec(r)
      if (closed && /\[[^\]]*\S/.test(r) && !/[\[,←]$/.test(closed[1])) return this.around(`${closed[1]} (`, ')]')
      this.around(`${r} (`, `)${tail}`)
    }
    putTerm(t) {
      const [v, tail] = this.atCaret(), r = v.replace(/\s+$/, '')
      this.choice = null
      const set = x => this.around(x, tail)
      // ← (backwards, in rw): before the next rule
      if (t === '←') {
        if (!r) return set('rw [← ')
        if (/\[[^\]]*$/.test(v)) return set(/[\[,]$/.test(r) ? r + (r.endsWith(',') ? ' ' : '') + '← ' : r + ', ← ')
        if (/\]$/.test(r)) return set(r.replace(/\s*\]$/, ', ← '))
        return
      }
      if (t === ' ') return set(r + ' ')
      // (a sign after its term, sᶜ, a⁻¹; and digits after a digit: 2 then 3 is 23, Sunzi's riddle, a playtest 2026-12-27)
      // (also on the last argument inside rw [mul_assoc a b b]: b⁻¹ there, not ]⁻¹ after it, the user 2026-12-28)
      const rwArgs = !tail && /^(rw|simp_rw|simp only|simp|norm_num|nth_rewrite \d+) \[[^\]]*\S\]$/.test(r)
      if (rwArgs && (t === 'ᶜ' || t === '⁻¹' || (/^\d+$/.test(t) && /\d\]$/.test(r)))) return set(r.replace(/\]$/, `${t}]`))
      if (t === 'ᶜ' || t === '⁻¹' || (/^\d+$/.test(t) && /\d$/.test(r))) return set(r + t)
      // (after rw [x] or simp_rw [x], put together by taps: an argument of x, inside the brackets)
      if (!tail && /^(rw|simp_rw|simp only|simp|norm_num|nth_rewrite \d+) \[[^\]]*\S\]$/.test(r)) return set(r.replace(/\]$/, ` ${t}]`))
      // (the next part of a tuple ⟨x, hx, rfl⟩, from the key ,)
      if (t === ',') return set(r + ', ')
      set(/(^|[\[(⟨]|←)$/.test(r) ? r + (r.endsWith('←') ? ' ' : '') + t : /,$/.test(r) ? r + ' ' + t : r + ' ' + t)
    }
    // the last word (or sign) of the input away
    erase() {
      const [h, tail] = this.atCaret(), rest = h.replace(/\s+$/, '').replace(/(<;>|[\w.'₀-₉!?]+|.)$/u, '').replace(/\s+$/, '')
      this.choice = null
      this.around(rest, !tail ? '' : rest ? tail.replace(/^\s*/, ' ') : tail.replace(/^\s+/, ''))
    }
    // The keys of a phone, under the input: the names of the goal (its variables and hypotheses),
    // true and false (where the goal is about Bool), ←, and ⌫, clear, ⌨ (the keyboard after all).
    keys() {
      const box = el('div', 'pg-keys')
      // (the keys only grow within a level, beside the proof: a row more moved the inventory under the mouse, and the
      // next tap hit another rule; a playthrough 2026-12-30)
      if (WIDE.matches && this.keysH) box.style.minHeight = this.keysH + 'px'
      // (and room for three rows from the start: it still grew under the mouse row by row, a playthrough 2026-12-30)
      requestAnimationFrame(() => {
        if (!WIDE.matches || !box.isConnected || box.querySelector('.pg-chip-pop')) return
        const k = box.querySelector('.pg-key'), three = k ? 3 * k.offsetHeight + 2 * (parseFloat(getComputedStyle(box).rowGap) || 0) : 0
        this.keysH = Math.max(this.keysH ?? 0, three, box.offsetHeight); box.style.minHeight = this.keysH + 'px'
      })
      const key = (label, title, f, cls = '') => { const b = el('button', 'pg-key' + cls, label); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.disabled = this.busy; b.addEventListener('click', f); box.append(b); return b }
      // (a gap open: the names of the statement, and signs to put a term together)
      const binders = () => [...this.template.matchAll(/\(([^():]+?)\s*:\s*([^()]*)\)/g)].filter(m => !/^Type\b/.test(m[2].trim())).flatMap(m => m[1].trim().split(/\s+/))
      // (the choices for a gap: in a bubble at the statement, gapPop, not here)
      if (this.gapsOpen && this.gapChoices) return box
      if (this.gapsOpen) {
        for (const n of [...new Set(binders()), '*', 'σ', '(', ')']) key(n, n, () => this.putTerm(n), ' pg-key-name')
        key('⌫', tr('Delete the last word'), () => this.erase(), ' pg-key-op')
        key('✕', tr('Clear the input'), () => { this.input.value = this.typed = ''; this.render() }, ' pg-key-op')
        if (TOUCH()) key('⌨', tr(KEYBOARD ? 'No keyboard' : 'Keyboard'), () => { KEYBOARD = !KEYBOARD; this.render(); if (KEYBOARD) this.input?.focus() }, ' pg-key-op' + (KEYBOARD ? ' pg-on' : ''))
        return box
      }
      const names = [...new Set(this.vars().map(v => v.name).filter(usable))]
      // (true and false only where the goal is about Bool: a coin, a map on Bool, …)
      const bool = /\b(Bool|true|false|Ber)\b/.test(String(this.goals?.[0] ?? this.statement ?? ''))
      // (in the real numbers: the numbers of the goal and ×, for a factor as in linear_combination 2 * h)
      const goal = String(this.goals?.[0] ?? this.statement ?? '')
      // (and in ℕ and ℤ, with 0 and 1 always: h 0 for a surjection onto ℕ, the user 2026-12-26, Functions 15)
      // (without a number type the numbers of the goal still, the 1 of a group: (a := f 1), the user 2026-12-28)
      const numType = /ℝ|ℕ|ℤ/.test(goal + String(this.statement ?? ''))
      const nums = numType ? [...new Set(['0', '1', '2', ...(goal.match(/(?<![\w₀-₉.])\d+(?![\w₀-₉])/g) ?? [])])].slice(0, 5) : [...new Set(goal.match(/(?<![\w₀-₉.^\[])\d+(?![\w₀-₉\]])/g) ?? [])].slice(0, 3)
      // (a name of a fact, a hypothesis as h : P true = Q true, is used as a theorem of the inventory:
      // at the start of a line it asks with which tactic; a name of a thing, P or true, goes in as it is)
      // (and an assumption about a predicate, hq : Q x with Q : ℕ → Prop: no sign in it, it went in as a name, the user 2027-01-01)
      const preds = new Set(this.vars().filter(v => /(^|→\s*)Prop\s*$/.test(String(v.type).trim())).map(v => v.name))
      const isPred = t => { const h = String(t).trim().replace(/^¬\s*/, '').split(/[\s(]/)[0]; return preds.has(h) }
      const facts = new Set(this.vars().filter(v => isFact(v.type) || isPred(v.type)).map(v => v.name))
      // (a name with its type, as its title)
      const tips = Object.fromEntries(this.vars().map(v => [v.name, `${v.name} : ${v.type}`]))
      for (const n of [...names, ...(bool ? ['true', 'false'] : []), ...nums]) {  // (the * of numbers comes with the signs below; here it came twice, Complete 12)
        if (!facts.has(n)) { key(n, tips[n] ?? n, () => this.putTerm(n), ' pg-key-name'); continue }
        const kb = key(n, tips[n] ?? n, () => this.tapRule({ name: n }), ' pg-key-name pg-key-fact')
        // (its choice: on a phone a line of its own under the keys; else over what is below, as at an item
        // of the inventory, so that nothing moves, an agent who played it through by mouse)
        if (this.choice?.from === n) {
          const pop = this.choicePop(); box.append(pop)
          if (!PHONE()) {
            pop.classList.add('pg-chip-pop-above')
            requestAnimationFrame(() => {
              pop.style.left = `${Math.max(0, Math.min(kb.offsetLeft, box.clientWidth - pop.offsetWidth))}px`
              pop.style.top = `${kb.offsetTop + kb.offsetHeight + 4}px`
              pop.style.visibility = 'visible'
            })
          }
        }
      }
      // (a goal ⊢ Set G: a set {a | …}, inside it its bound name, = ∈ and 1, exact {a | f a = 1}; Subgroups 8 offered
      // nothing after constructor, the user 2026-12-28)
      const inSet = /\{([\p{L}_][\p{L}\p{N}_'₀-₉]*) \|[^{}]*$/u.exec(this.atCaret()[0])
      if (/(^|⊢\s*)Set\s/m.test(goal) && !inSet) {
        const bn = ['a', 'x', 'y', 'z', 'b'].find(n => !names.includes(n))
        key(`{${bn} | …}`, tr('A set {x | …}'), () => { const [v, tail] = this.atCaret(), r = v.replace(/\s+$/, ''); this.choice = null; this.around(r ? `${r} {${bn} | ` : `{${bn} | `, `}${tail}`) }, ' pg-key-name')
      }
      if (inSet) for (const n of [inSet[1], ...(nums.includes('1') ? [] : ['1']), ...['=', '∈'].filter(op => !String(this.goals?.[0] ?? this.statement ?? '').includes(op))]) key(n, n, () => this.putTerm(n), ' pg-key-name')
      // (max of two numbers, for a goal ∃ with two numbers at hand: use max a c, the boss of Building Filters,
      // a playtest 2026-12-27)
      if (/∃/.test(goal) && this.vars().filter(v => /^(ℕ|ℤ|ℝ)$/.test(String(v.type).trim())).length >= 2) key('max', 'max', () => this.putTerm('max'), ' pg-key-name')
      // (the signs of the goal, to write a term by taps: inf_comm (a ⊔ b) c, hsq (a + b), by_cases h : H ≤ K; before, only
      // names went in, and an argument a ⊔ b needed the keyboard, the user and a playtest, 2026-12-27)
      const full = String(this.goals?.[0] ?? this.statement ?? '')
      // (with numbers + - * always, / over ℝ: a witness 3 * 2 or -5, a + 1, ε / 2, a playtest 2026-12-27)
      const arith = op => numType && ('+-*'.includes(op) || (op === '/' && /ℝ/.test(full + String(this.statement ?? ''))))
      for (const op of ['+', '-', '*', '/', '⊔', '⊓', '∪', '∩', 'ᶜ', '⁻¹', '≤', '<', '=', '≠', '⊥', '⊤']) if (full.includes(op) || arith(op)) key(op, op, () => this.putTerm(op), ' pg-key-name')
      key('_', tr('A placeholder: Lean finds it'), () => this.putTerm('_'), ' pg-key-name')
      // (out of the parentheses of (…): what is tapped next goes after them)
      if (/^\)/.test(this.atCaret()[1])) key(')', tr('Close the parentheses'), () => { const [v, tail] = this.atCaret(); this.choice = null; this.around(v.replace(/\s+$/, '') + ')', tail.slice(1)) }, ' pg-key-name')
      key('←', tr('backwards (in rw)'), () => this.putTerm('←'), ' pg-key-name pg-key-back')
      key('(…)', tr('An argument in parentheses'), () => this.openArg(), ' pg-key-name')
      // (after apply mul_left_cancel: a key `a :=` for each argument Lean cannot find, (a := ▏) with what is tapped
      // next inside, the user 2026-12-28)
      {
        const [v, tail] = this.atCaret(), m = /^(apply|exact)\s+([\p{L}_][\p{L}\p{N}_.'₀-₉]*)((?:\s+\([\p{L}_][\p{L}\p{N}_']* := [^()]*\))*)\s*$/u.exec(v)
        if (m && !tail) for (const n of namedArgs(m[2]).filter(n => !m[3].includes(`(${n} :=`)))
          key(`${n} :=`, tr('A named argument ({x} := …)', { x: n }), () => { this.choice = null; this.around(`${v.replace(/\s+$/, '')} (${n} := `, ')') }, ' pg-key-name')
      }
      // (a tuple, exact ⟨x, hx, rfl⟩ for a goal ∃ x, x ∈ s ∧ f x = y, where the goal has ∃, ∧ or an image f '' s:
      // without them, Galois Connections 7 needed the keyboard, the user 2026-12-26)
      // (and for a goal that is a structure, ⊢ Filter α: its parts in a tuple, Building Filters 4, a playtest 2026-12-27)
      if (/∃|∧|''/.test(goal) || /(^|⊢\s*)Filter\s/m.test(goal)) {
        key('⟨…⟩', tr('A tuple ⟨…, …⟩'), () => { const [v, tail] = this.atCaret(), r = v.replace(/\s+$/, ''); this.choice = null; this.around(r ? `${r} ⟨` : '⟨', `⟩${tail}`) }, ' pg-key-name')
        key(',', tr('The next part of the tuple'), () => this.putTerm(','), ' pg-key-name')
        key('rfl', 'rfl', () => this.putTerm('rfl'), ' pg-key-name')
      }
      key('⌫', tr('Delete the last word'), () => this.erase(), ' pg-key-op')
      key('✕', tr('Clear the input'), () => { this.choice = null; this.input.value = this.typed = ''; this.render() }, ' pg-key-op')
      // (the keyboard: on a touch screen only; elsewhere one types anyway)
      if (TOUCH()) key('⌨', tr(KEYBOARD ? 'No keyboard' : 'Keyboard'), () => { KEYBOARD = !KEYBOARD; this.render(); if (KEYBOARD) this.input?.focus() }, ' pg-key-op' + (KEYBOARD ? ' pg-on' : ''))
      // (the keys never get lower in a level: when a line takes a name away, the inventory under them
      // stays where it is, and a click meant for an item hits it; an agent who played it through by mouse)
      if (this.keysH) box.style.minHeight = `${this.keysH}px`
      requestAnimationFrame(() => { if (box.isConnected && !box.querySelector(':scope > .pg-chip-pop:not(.pg-chip-pop-above)')) this.keysH = Math.max(this.keysH ?? 0, box.offsetHeight) })
      return box
    }

    render() {
      if (HOVER && this.box.contains(HOVER.chip)) hoverHide()
      if (this.box.hidden) return
      const head = el('h3', 'pg-proof-head', tr('Proof'))
      // (with a gap open, no name: Set.image_inter_subset said ⊆ before the player chose, the user 2026-12-26)
      const stmt = el('pre', 'pg-proof-statement', `${this.lemma && !this.gapsOpen ? theoremHead(this.lemma) : 'example'} `)
      // (on large screens a label above it: the statement is what to read first, the user)
      stmt.dataset.label = tr('To prove')
      // (the gaps: filled ones marked, the one to fill now ringed; a tap on a filled one opens it again)
      let gi = 0
      // (the words of the statement that a tip points at, `:::hint (anchor := "word:DiscreteMeasure")`)
      const words = [...(this.levelRoot?.querySelectorAll(':scope > .pg-text > .pg-hint') ?? [])].map(h => h.dataset.at).filter(a => a?.startsWith('word:')).map(a => a.slice(5))
      const plain = part => {
        part = part.replace(HIDDEN_INST, '')
        if (!words.length) { stmt.append(part); return }
        const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')')
        for (const t of part.split(re)) {
          if (!words.includes(t)) { stmt.append(t); continue }
          const w = el('span', 'pg-word', t); w.dataset.word = t; stmt.append(w)
        }
      }
      for (const part of this.template.split(/(⟦[^⟧]*⟧)/)) {
        if (!part.startsWith('⟦')) { plain(part); continue }
        const k = gi++, f = this.fill[k]
        const g = el('span', 'pg-gap' + (f !== undefined ? ' pg-gap-filled' : k === this.fill.length ? ' pg-gap-now' : ''), f === undefined ? '▢' : /\s/.test(f) && !/^\(.*\)$/.test(f) ? `(${f})` : f)
        if (f !== undefined) { g.title = tr('Fill the gaps anew'); g.addEventListener('click', () => this.reopen(k)) }
        stmt.append(g)
      }
      if (!this.gapsOpen && this.stmtHover) hoverWords(stmt, this.stmtHover)
      // (on a phone: the statement in two lines, a tap shows all of it; the goal below says it anyway,
      // and the room is for the goal, the user)
      if (STAGE && PHONE() && !this.gapsOpen) {
        if (!this.stmtOpen) stmt.classList.add('pg-clamp')
        stmt.addEventListener('click', e => { if (e.target.closest('.pg-gap, .pg-word')) return; this.stmtOpen = !this.stmtOpen; this.render() })
      }
      // (in the stage: the statement first, the heading Proof under it, over the lines)
      const parts = STAGE ? [stmt] : [head, ...this.texts, stmt]
      if (this.gapCount && !this.gapsOpen) {
        const again = el('button', 'pg-tool pg-gap-again', '✎ ' + tr('Fill the gaps anew')); again.type = 'button'; again.disabled = this.busy
        again.addEventListener('click', () => this.reopen(0))
        // (a wrong filling with a sentence of its own: said at once, in red, under the statement)
        const w = this.wrongHint()
        if (w) { const box = el('div', 'pg-quiz-warn pg-gap-wrong'); box.append(...[...w.children].map(c => c.cloneNode(true))); parts.push(box) }
        parts.push(again)
      } else if (this.gapsOpen && this.gapChoices) parts.push(this.gapPop())
      else if (this.gapsOpen) parts.push(el('div', 'pg-info pg-gap-info', tr('What belongs in the gap ▢? Put it together below and take it with Run.')))
      // (the board's solution is not repeated here: the Board tab at the top shows it)
      const sol = null
      if (!BACKEND) {
        parts.push(el('div', 'pg-info pg-warn', tr('The proof needs Lean: open the game with ?backend=… (the address of a bridge).')))
        if (sol) parts.push(sol)
        if (STAGE) parts.push(head)
        if (STAGE) { const main = el('div', 'pg-proof-main'); main.append(...parts); this.box.replaceChildren(main) } else this.box.replaceChildren(...parts)
        return
      }

      // the lines so far, each with the goal after it, and the goals now
      const hist = el('ol', 'pg-proof-steps')
      const goalLine = g => { const t = leanText(g), i = t.indexOf('⊢'); return i < 0 ? t : t.slice(i) }
      const brief = gs => {
        const b = el('div', 'pg-step-brief')
        if (!gs.length) { b.append(el('span', 'pg-step-qed', tr('no goals'))); return b }
        b.append(el('pre', '', goalLine(gs[0])))
        if (gs.length > 1) b.append(el('span', 'pg-step-more', tr('+ {n} more', { n: gs.length - 1 })))
        return b
      }
      const full = gs => {
        const f = el('div', 'pg-step-full')
        if (!gs.length) f.append(el('span', 'pg-step-qed', tr('no goals')))
        gs.forEach((g, i) => { const b = el('div', 'pg-goal' + (i ? ' pg-goal-later' : '')); if (gs.length > 1) b.append(el('div', 'pg-goal-no', tr('goal {i} of {n}', { i: i + 1, n: gs.length }))); b.append(el('pre', '', leanText(g))); f.append(b) })
        return f
      }
      const sts = this.states ?? []
      const toggle = k => { this.view = this.view === k ? null : k; this.keepScroll = true; this.render(); this.keepScroll = false }
      if (this.lines.length && sts[0]) {
        const li = el('li', 'pg-step pg-step-start' + (this.view === 0 ? ' pg-step-open' : ''))
        const head = el('div', 'pg-step-head'); head.append(el('span', 'pg-step-no', '0'), el('span', 'pg-step-start-label', tr('the statement')))
        head.addEventListener('click', () => toggle(0))
        const b0 = this.view === 0 ? full(sts[0]) : brief(sts[0]); b0.addEventListener('click', () => toggle(0)); li.append(head, b0)
        hist.append(li)
      }
      for (const s of this.steps()) {
        const last = s.k === this.lines.length
        const li = el('li', 'pg-step' + (last ? ' pg-step-last' : '') + (this.view === s.k ? ' pg-step-open' : ''))
        li.style.setProperty('--pg-depth', String(s.depth))
        const head = el('div', 'pg-step-head')
        head.append(el('span', 'pg-step-no', String(s.k)))
        const code = el('code', 'pg-step-code', (s.bullet ? '· ' : '') + s.line)
        head.append(code)
        // where it worked: on which goal (its case), and what became of the goals
        if (s.tag) head.append(el('span', 'pg-step-tag', s.tag))
        else if (s.of) head.append(el('span', 'pg-step-tag', tr('goal 1 of {n}', { n: s.of })))
        if (s.after > s.before) head.append(el('span', 'pg-step-note', tr('→ {n} goals', { n: s.after })))
        else if (s.after < s.before && s.after > 0) head.append(el('span', 'pg-step-note pg-step-closed', tr('✓ goal closed, {n} left', { n: s.after })))
        else if (s.after === 0 && sts.length > s.k) head.append(el('span', 'pg-step-note pg-step-closed', '✓'))
        const x = el('button', 'pg-step-x', '✕'); x.type = 'button'; x.disabled = this.busy
        x.title = tr('Remove the proof from this line on'); x.setAttribute('aria-label', x.title)
        x.addEventListener('click', ev => { ev.stopPropagation(); this.cut(s.k) })
        head.append(x)
        li.append(head)
        // (the last line: its goals are the goals now, below)
        if (!last && sts[s.k]) { head.addEventListener('click', () => toggle(s.k)); const b = this.view === s.k ? full(sts[s.k]) : brief(sts[s.k]); b.addEventListener('click', () => toggle(s.k)); li.append(b) }
        hist.append(li)
      }
      hideHover()  // (its part is drawn anew)
      const goals = el('div', 'pg-goals')
      // (on the stage the other goals come below the input: the line works on the one above it)
      const later = el('div', 'pg-goals pg-goals-later')
      if (this.done) goals.append(el('div', 'pg-proof-done', tr('goals accomplished 🎉') + (this.lemma ? ' ' + tr(this.lemma.includes(',') ? 'Your lemmas {x} are now in your inventory.' : 'Your lemma {x} is now in your inventory.', { x: this.lemma }) : '')))
      // (once proved: a closing text, `::::hint (anchor := "solved")` in the level, as the end of the game)
      if (this.done) for (const h of this.root.querySelectorAll(':scope > .pg-text > .pg-hint[data-at="solved"]')) {
        const end = el('div', 'pg-quiz-why pg-proof-end'); end.append(...[...h.children].map(c => c.cloneNode(true))); goals.append(end)
      }
      if (this.done && STAGE) {
        const next = el('button', 'pg-next', tr('Next ›')); next.type = 'button'
        next.addEventListener('click', () => this.level.onNextLevel?.())
        goals.append(next)
      }
      else if (this.goals) this.goals.forEach((g, i) => {
        // the goal now; the others folded, one line each
        const box = el(i ? 'details' : 'div', 'pg-goal' + (i ? ' pg-goal-later' : this.goals.length > 1 ? ' pg-goal-now' : ''))
        if (this.goals.length > 1) box.append(el(i ? 'summary' : 'div', 'pg-goal-no', i ? tr('goal {i} of {n}', { i: i + 1, n: this.goals.length }) : tr('goal 1 of {n}: the next line works on this one', { n: this.goals.length })))
        box.append(hoverPre(g, this.hoverInfo, i) ?? el('pre', '', leanText(g)))
        ;(i && STAGE ? later : goals).append(box)
      })
      if (this.busy) goals.append(el('div', 'pg-info', tr('Lean is thinking …')))
      // (no word when a line uses a tactic that no solution uses: whether it is a detour, the player finds
      // out alone, the user 2026-12-13)
      // an error: our sentence, and Lean's message (folded when there is a sentence)
      const err = el('div', 'pg-proof-error')
      err.hidden = !this.error
      if (this.error && this.failed) err.append(el('code', 'pg-proof-failed', this.failed))
      if (this.error) {
        const msg = leanText(this.error), say = bound(msg, this.goals?.[0]) || advice(msg)
        if (say) {
          const d = el('details'), sm = el('summary', '', tr('What Lean says'))
          d.append(sm, el('pre', '', msg))
          err.append(el('div', 'pg-proof-advice', say), d)
        } else err.append(el('pre', '', msg))
      }

      // the input
      const row = el('div', 'pg-proof-input')
      // (a text field that grows with what is typed, so that all of it stays in sight; Enter runs it)
      this.input = el('textarea'); this.input.rows = 1; this.input.spellcheck = false; this.input.autocapitalize = 'off'; this.input.autocomplete = 'off'; this.input.enterKeyHint = 'go'; this.input.setAttribute('autocorrect', 'off')
      this.input.placeholder = this.gapsOpen ? (this.gapChoices ? tr('what goes into ▢: choose it above') : tr('what goes into ▢, e.g. p')) : this.worldB ? tr('a tactic, e.g. rfl') : tr('a tactic, e.g. intro x hx')
      this.input.value = this.typed ?? ''
      // (the caret where it was: the chips put their word there)
      if (this.caret != null && this.caret < this.input.value.length) { const c = this.caret, i = this.input; i.setSelectionRange(c, c); requestAnimationFrame(() => { if (i === this.input) i.setSelectionRange(c, c) }) } else this.caret = null
      for (const ev of ['click', 'keyup', 'select', 'input']) this.input.addEventListener(ev, () => { const i = this.input; this.caret = i.selectionStart != null && i.selectionStart < i.value.length ? i.selectionStart : null })
      // (on a phone in one line: without the example)
      if (PHONE()) this.input.placeholder = this.input.placeholder.replace(/, (e\.g\.|z\. ?B\.) .*$/, '')
      // (on a phone: no keyboard, unless asked for with ⌨)
      if (TOUCH() && !KEYBOARD) { this.input.readOnly = true; this.input.inputMode = 'none' }
      // (the abbreviations of Lean's editors: \l becomes ← as in VS Code)
      const grow = () => { const i = this.input; if (!i.offsetParent) return; i.style.height = 'auto'; i.style.height = `${i.scrollHeight + i.offsetHeight - i.clientHeight}px` }
      this.input.addEventListener('input', () => {
        const i = this.input
        // (a line break, pasted: a space; a tactic is one line)
        if (/\n/.test(i.value)) { const at = i.selectionStart; i.value = i.value.replace(/\r?\n/g, ' '); i.setSelectionRange(at, at) }
        const at = i.selectionStart ?? i.value.length, before = i.value.slice(0, at), now = unabbrev(before, false)
        if (now !== before) { const c = now.indexOf('\uE000'), n = now.replace('\uE000', ''); i.value = n + i.value.slice(at); const to = c >= 0 ? c : n.length; i.setSelectionRange(to, to) }
        this.typed = i.value
        grow()
      })
      requestAnimationFrame(grow); this.growInput = grow
      this.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.run() } })
      const run = el('button', 'pg-check', tr('Run')); run.type = 'button'; run.disabled = this.busy || this.done
      run.addEventListener('click', () => this.run())
      row.append(this.input, run)
      const tools = el('div', 'pg-tools')
      const back = el('button', 'pg-tool', '↶ ' + tr('Remove the last line')); back.type = 'button'; back.disabled = this.busy || !this.lines.length
      back.addEventListener('click', () => this.back())
      const again = el('button', 'pg-tool', '⟲ ' + tr('Start over')); again.type = 'button'; again.disabled = this.busy || !this.lines.length
      again.addEventListener('click', () => this.restart())
      tools.append(back, again)

      // the inventory
      const inv = el('div', 'pg-inventory')
      const ihead = el('div', 'pg-moves-head', tr('Inventory'))
      // (what each one does: in the lexicon)
      const lex = [...document.querySelectorAll('#toc a')].find(a => /\/Lexicon\/$/.test(new URL(a.href, location.href).pathname))
      if (lex) { const a = el('a', 'pg-inv-lex', tr('📖 Lexicon')); a.href = lex.href; a.target = '_blank'; ihead.append(' ', a) }
      // (the statements of all items, for every screen: there is no hover on a phone)
      let sigs = false
      try { sigs = localStorage.getItem('fg:sigs') === 'on' } catch {}
      const st = el('button', 'pg-inv-sigs' + (sigs ? ' pg-on' : ''), tr(sigs ? 'Hide statements' : 'Show statements')); st.type = 'button'
      st.addEventListener('click', () => { try { localStorage.setItem('fg:sigs', sigs ? 'off' : 'on') } catch {}; this.render() })
      ihead.append(' ', st)
      inv.append(ihead)
      const sigOf = item => shownSig(item)
      // (a theorem: its whole statement in Lean, as Lean prints it; a tactic: how it is written)
      // (but where Lean states a monad law for every monad m, as the core of Lean does, the game's own form)
      const fullOf = item => (LEAN_SIGS[item.name] && !/>>=|<\$>|Monad m/.test(LEAN_SIGS[item.name]) && LEAN_SIGS[item.name]) || sigOf(item)
      const simpOn = this.available(INVENTORY.find(i => i.name === 'simp')), simpNow = new Set(this.simpRules()), isSimp = item => simpOn && simpNow.has(item.name)
      // (a rule of the game's simp that is new here: not yet in it, given by hand; a review of 2026-12-11:
      // "simp did not know Nat.choose_zero_right")
      const simpLater = item => simpOn && SIMP.has(item.name) && !simpNow.has(item.name) && this.newHere.has(item.name)
      const textOf0 = item => this.worldB && item.enb ? (LANG === 'de' ? item.deb : item.enb) : (LANG === 'de' ? item.de : item.en)
      const textOf = item => (textOf0(item) ?? '') + (isSimp(item) ? ' ' + tr('simp: the simplifier uses it by itself.') : simpLater(item) ? ' ' + tr('simp: new here, so not yet by itself; give it: simp [{x}].', { x: item.name }) : '')
      for (const [kind, title] of [['tactic', tr('Tactics')], ['rule', tr('Theorems')]]) {
        const group = el('div', 'pg-inv-group')
        group.append(el('span', 'pg-inv-title', title + ':'))
        // (in alphabetical order: in a large inventory one finds things)
        for (const item of INVENTORY.filter(i => (kind === 'tactic' ? i.kind === 'tactic' : i.kind !== 'tactic') && this.available(i)).sort(byShortName)) {
          const b = el('button', 'pg-chip' + (item.kind === 'lemma' ? ' pg-chip-lemma' : '') + (isSimp(item) ? ' pg-chip-simp' : '') + (this.isNew(item) ? ' pg-chip-new' : '') + (this.busy || this.done ? ' pg-chip-off' : '') + (this.peek === item.name ? ' pg-chip-on' : ''))
          b.append(...nameNodes(item.name))
          b.type = 'button'; b.dataset.item = item.name
          // (a mouse: on hover what it says, as the long press on a phone shows it, in a box over the page)
          b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverShow(b, fullOf(item), textOf(item)) })
          b.addEventListener('pointerleave', hoverHide)
          // a long press shows what it says (a phone has no hover); a tap puts it into the input
          let timer = null
          const stop = () => { clearTimeout(timer); timer = null }
          b.addEventListener('pointerdown', () => { stop(); this.pressed = false; timer = setTimeout(() => { timer = null; this.pressed = true; this.peek = this.peek === item.name ? null : item.name; this.render() }, 450) })
          for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop)
          b.addEventListener('contextmenu', e => e.preventDefault())
          b.addEventListener('click', () => {
            if (this.pressed) { this.pressed = false; return }
            if (this.gapsOpen) return this.gapFirst()
            if (!this.busy && !this.done) (item.kind === 'tactic' ? this.tapTactic(item) : this.tapRule(item))
          })
          // (tactics stay chips: their row says nothing more; the user)
          if (sigs && kind !== 'tactic') { const r = el('div', 'pg-inv-row'); r.append(b, el('code', 'pg-inv-sig', sigOf(item))); group.append(r) } else group.append(b)
          if (this.peek === item.name) {
            const pk = el('div', 'pg-chip-peek')
            pk.append(el('code', 'pg-inv-sig', fullOf(item)), el('div', '', textOf(item) ?? ''))
            const x = el('button', 'pg-chip-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('Close')); x.addEventListener('click', () => { this.peek = null; this.render() })
            pk.append(x)
            group.append(pk)
          }
          // its choice, right at it: x or y
          // (above the item, so that the box of its statement, below it on hover, covers nothing)
          if (this.choice?.from === item.name && !this.done) {
            const pop = this.choicePop(); pop.classList.add('pg-chip-pop-above'); group.append(pop)
            requestAnimationFrame(() => {
              pop.style.left = `${Math.max(0, Math.min(b.offsetLeft, group.clientWidth - pop.offsetWidth))}px`
              // (below the item: the items are mostly high up, and above them the bubble went out of view, the
              // user 2026-12-19; then scrolled into view, so that the choice is always seen)
              pop.style.top = `${b.offsetTop + b.offsetHeight + 4}px`
              let sc = pop.parentElement; while (sc && sc !== document.body && getComputedStyle(sc).overflowY === 'visible') sc = sc.parentElement
              if (sc === document.body) sc = null
              pop.style.visibility = 'visible'
              if (sc) { const p = pop.getBoundingClientRect(), q = sc.getBoundingClientRect(); if (p.bottom > q.bottom) sc.scrollTop += p.bottom - q.bottom + 4; else if (p.top < q.top) sc.scrollTop -= q.top - p.top + 4 }
            })
          }
        }
        inv.append(group)
      }
      parts.push(...(STAGE ? [head] : []), hist, goals, err)
      const below = STAGE && PHONE()
      if (!this.done && !below) parts.push(row)
      if (!STAGE) parts.push(tools)
      // the board's solution below what to do (the statement, the goals, the input)
      if (sol) parts.push(sol)
      // on the stage: the proof on the left, the inventory in a column on the right (below on phones)
      if (STAGE) {
        // The proof scrolls; the input stays where it is, below it (with the keys on a touch screen):
        // on a phone below a fixed line, with the inventory under it; else at the foot of the proof.
        const main = el('div', 'pg-proof-main'), scroll = el('div', 'pg-proof-scroll'), side = el('div', 'pg-proof-side')
        scroll.append(...parts)
        const foot = el('div', 'pg-proof-foot')
        if (!this.done) foot.append(row)
        if (!this.done && later.childElementCount && !below) foot.append(later)
        main.append(scroll)
        // (a phone: only the input stays; the keys scroll with the inventory under it; on a large
        // screen the keys head the inventory column: the same inventory everywhere, all by clicks)
        if (below) { const rest = el('div', 'pg-side-scroll'); if (!this.done) { if (later.childElementCount) rest.append(later); rest.append(this.keys()) } rest.append(inv); side.append(foot, rest) }
        else { if (!this.done) { main.append(foot); side.append(this.keys()) } side.append(inv) }
        // (where the proof and the inventory were scrolled to stays, after a tap)
        const top = this.box.querySelector('.pg-proof-scroll')?.scrollTop, oldInv = this.box.querySelector('.pg-side-scroll, .pg-proof-side .pg-inventory')?.scrollTop, oldSide = this.box.querySelector('.pg-proof-side')?.scrollTop
        // (between the proof and the inventory a line to drag sideways: a wide inventory needs fewer
        // rows; a double click gives the width back; the user)
        const gut = el('div', 'pg-gutter')
        gut.title = tr('Drag to change the width of the inventory')
        gut.addEventListener('pointerdown', e => {
          if (e.button !== 0) return
          e.preventDefault(); gut.setPointerCapture(e.pointerId); gut.classList.add('pg-on')
          const box = this.box.getBoundingClientRect()
          let w = side.getBoundingClientRect().width
          const move = ev => {
            w = Math.round(Math.max(200, Math.min(box.width - 480, box.right - ev.clientX - 4)))
            document.documentElement.style.setProperty('--pg-sidew', w + 'px')
          }
          const up = () => {
            gut.classList.remove('pg-on'); gut.removeEventListener('pointermove', move)
            try { localStorage.setItem('fg:sidew', String(w)) } catch {}
          }
          gut.addEventListener('pointermove', move)
          gut.addEventListener('pointerup', up, { once: true })
          gut.addEventListener('pointercancel', up, { once: true })
        })
        gut.addEventListener('dblclick', () => {
          document.documentElement.style.removeProperty('--pg-sidew')
          try { localStorage.removeItem('fg:sidew') } catch {}
        })
        this.box.replaceChildren(main, gut, side)
        // (the proof scrolled to its end, so that the goal now is in view; only a step opened or
        // closed keeps the place; again when the proof comes into view, or its space changes)
        // (at the start of a level, nothing played yet: its top, the statement, in view)
        const end = () => { scroll.scrollTop = this.atStart() ? 0 : scroll.scrollHeight }
        if (this.keepScroll && top != null) scroll.scrollTop = top; else { end(); requestAnimationFrame(end) }
        new ResizeObserver(() => { if (scroll.clientHeight && !this.keptAt) end() }).observe(scroll)
        scroll.addEventListener('scroll', () => { this.keptAt = scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 4 }, { passive: true })
        this.keptAt = false
        if (oldInv) (side.querySelector('.pg-side-scroll') ?? inv).scrollTop = oldInv
        if (oldSide) side.scrollTop = oldSide
        this.level.onRendered?.()
        return
      }
      parts.push(inv)
      if (this.done && !STAGE) {
        const next = el('button', 'pg-next', tr('Next level ›')); next.type = 'button'
        next.addEventListener('click', () => this.level.onNextLevel?.())
        parts.push(next)
      }
      this.box.replaceChildren(...parts)
      this.level.onRendered?.()
    }
  }

  // ---------------------------------------------------------------- the stage

  // A world's page shows one level at a time, on a stage as high as the screen (as in the
  // Incredible Proof Machine): on top the world, the level and a dot per level (← → also go to the
  // previous and next level); in the middle the board, or the proof once the board is solved; below,
  // a line that says what to do next, and the tool bar: Undo, Start over, Lean, Tips, Proof/Board,
  // Next. No text above the board: the texts are under Tips. A level's text appears once, when the
  // level is first played (with the text of the world at the first level), and the text of its proof
  // when the proof is first opened; the moves and rules new in a level come with it.
  let STAGE = false
  Object.assign(DE, {
    'The distribution lives on {a}, the target on {b}.': 'Die Verteilung lebt auf {a}, das Ziel auf {b}.',
    
    'At {k}: P = {m}, the target has {t}.': 'Bei {k}: P = {m}, das Ziel hat {t}.', 
    
    
    Delete: 'Löschen',
    
    
    
    'Lean did not take the line: see why above the input.': 'Lean hat die Zeile nicht genommen: warum, steht über der Eingabe.',
    'Type a tactic, or tap one in the inventory.': 'Tippe eine Taktik ein, oder tippe eine im Inventar an.', 'One goal left.': 'Noch ein Ziel.', '{n} goals left.': 'Noch {n} Ziele.',
    'Tips': 'Tipps', 'Types at the arrows': 'Typen an den Pfeilen', 'Types': 'Typen', 'Picture': 'Bild', 'constructor splits a goal A ∧ B or A ↔ B, or builds a filter, and only that.': 'constructor teilt ein Ziel A ∧ B oder A ↔ B oder baut einen Filter, und nur das.', 'Signature': 'Unterschrift', 'unknown': 'unbekannt', 'engraving, c. 1865': 'Stich, um 1865', 'photo, 1886': 'Foto, 1886', 'after François Quesnel': 'nach François Quesnel', 'Tip': 'Tipp', 'Got it': 'Verstanden', 'Close': 'Schließen', 'Restart': 'Neu', 'Next': 'Weiter', 'Next ›': 'Weiter ›',
    'Next world ›': 'Nächste Welt ›', 'Show statements': 'Aussagen zeigen', 'simp: the simplifier uses it by itself.': 'simp: der Simplifier benutzt es von selbst.', 'simp: new here, so not yet by itself; give it: simp [{x}].': 'simp: neu hier, daher noch nicht von selbst; gib es mit: simp [{x}].', 'Hide statements': 'Aussagen verbergen', 'Tap {x}, then the Output.': 'Tippe {x} an, dann den Ausgang.', 'No variable in this goal to split with cases.': 'In diesem Ziel gibt es keine Variable, die cases aufteilen könnte.', 'No natural number or list in this goal for induction.': 'In diesem Ziel gibt es keine natürliche Zahl und keine Liste für eine Induktion.',  'No variable in this goal to revert.': 'In diesem Ziel gibt es keine Variable für revert.', 'No assumption ∃ …, A ∧ B or A ∨ B to take apart.': 'Keine Annahme ∃ …, A ∧ B oder A ∨ B zum Auseinandernehmen.', plain: 'ohne', 'This wire belongs to the level; it stays.': 'Diese Leitung gehört zum Level; sie bleibt.', '{x} is wired by the level; it stays so.': '{x} ist vom Level verdrahtet; das bleibt so.', 'World': 'Welt', 'Board': 'Spielfeld', 'Proof ': 'Beweis', 'This world': 'Diese Welt',
    'no goals': 'keine Ziele', '+ {n} more': '+ {n} weitere', 'the statement': 'die Aussage', 'goal 1 of {n}': 'Ziel 1 von {n}',
    '→ {n} goals': '→ {n} Ziele', '✓ goal closed, {n} left': '✓ Ziel geschlossen, noch {n}', 'Remove the proof from this line on': 'Den Beweis ab dieser Zeile entfernen',
    'goal 1 of {n}: the next line works on this one': 'Ziel 1 von {n}: die nächste Zeile arbeitet an diesem',
    'backwards (in rw)': 'rückwärts (in rw)', 'A placeholder: Lean finds it': 'Ein Platzhalter: Lean findet ihn', 'Close the parentheses': 'Klammer schließen', 'An argument in parentheses': 'Ein Argument in Klammern', 'A tuple ⟨…, …⟩': 'Ein Tupel ⟨…, …⟩', 'A set {x | …}': 'Eine Menge {x | …}', 'The next part of the tuple': 'Der nächste Teil des Tupels', 'Delete the last word': 'Das letzte Wort löschen', 'Clear the input': 'Die Eingabe leeren',
    'Keyboard': 'Tastatur', 'No keyboard': 'Keine Tastatur',
    'Zoom in': 'Vergrößern', 'Zoom out': 'Verkleinern', 'Whole board': 'Ganzes Spielfeld',
    'To prove': 'Zu zeigen', 'Fill the gap ▢ in the statement first.': 'Erst die Lücke ▢ in der Aussage füllen.', 'First, fill in the gaps in the statement.': 'Fülle zuerst die Lücken in der Aussage.', 'Fill the gaps anew': 'Lücken neu füllen',
    'what goes into ▢: choose it above': 'was in ▢ gehört: wähl es oben aus',
    'What belongs in the gap ▢?': 'Was gehört in die Lücke ▢?',
    'Legal notice': 'Impressum', 'Provider': 'Anbieter',
    'Contact': 'Kontakt', 'Email:': 'E-Mail:', 'Web:': 'Web:',
    'What belongs in the gap ▢? Put it together below and take it with Run.': 'Was gehört in die Lücke ▢? Setz es unten zusammen und übernimm es mit Ausführen.',
    'what goes into ▢, e.g. p': 'was in ▢ kommt, z. B. p',
    'New in this level': 'Neu in diesem Level', 'New in this proof': 'Neu in diesem Beweis', 'Solve the board first.': 'Erst das Spielfeld lösen.',
  })
  // What the moves and building blocks do, for the tips (by kind of board: level, bool, build, src, walk).
  const MOVE_DOC = {
    'circuit:not': ['One input: true where it is false, and the other way round.', 'Ein Eingang: true, wo er false ist, und umgekehrt.'],
    'circuit:and': ['Two inputs: true when both are true.', 'Zwei Eingänge: true, wenn beide true sind.'],
    'circuit:or': ['Two inputs: true when at least one is true.', 'Zwei Eingänge: true, wenn mindestens einer true ist.'],
    'circuit:xor': ['Two inputs: true when exactly one is true.', 'Zwei Eingänge: true, wenn genau einer true ist.'],
    'circuit:toNat': ['From a trial to a number: false is 0, true is 1. Numbers run on blue wires.', 'Von einem Versuch zu einer Zahl: false ist 0, true ist 1. Zahlen laufen auf blauen Drähten.'],
    'circuit:atLeast2': ['From a number back to a trial: true when the number is at least 2.', 'Von einer Zahl zurück zu einem Versuch: true, wenn die Zahl mindestens 2 ist.'],
    'circuit:alwaysT': ['One input, and whatever it is: true. All the mass goes to true; the result is sure.', 'Ein Eingang, und was auch immer er ist: true. Die ganze Masse geht nach true; das Ergebnis ist sicher.'],
    'circuit:alwaysF': ['One input, and whatever it is: false. All the mass goes to false.', 'Ein Eingang, und was auch immer er ist: false. Die ganze Masse geht nach false.'],
    'circuit:bind': ['Two fields for maps Bool → Bool. The input on top chooses the field (T or F); the input on the right goes through the map in that field.', 'Zwei Felder für Abbildungen Bool → Bool. Der Eingang oben wählt das Feld (T oder F); der Eingang rechts geht durch die Abbildung in diesem Feld.'],
    'circuit:f': ['An unknown map: one field for a map, the same in every f on the board.', 'Eine unbekannte Abbildung: ein Feld für eine Abbildung, dieselbe in jedem f auf dem Spielfeld.'],
    'circuit:plus': ['Two numbers in: their sum.', 'Zwei Zahlen hinein: ihre Summe.'],
  }
  // A picture of a map Bool → …: the two sides on top, arrows to their images below.
  // the moves and building blocks a level offers: [key, label, picture]
  function movesOf(level) {
    if (level instanceof Circuit) return level.gates.map(g => ['circuit:' + g, tr(GATES[g].label), el('div', 'pg-map-sym', GATES[g].sym)])
    return []
  }
  const moveCard = ([key, label, pic]) => {
    const card = el('div', 'pg-tip-move'), doc = MOVE_DOC[key]
    if (pic) card.append(pic)
    const t = el('div', 'pg-tip-move-text')
    t.append(el('b', '', label), el('div', '', doc ? doc[LANG === 'de' ? 1 : 0] : ''))
    card.append(t)
    return card
  }
  // The names of the inventory: sorted by the name without its namespace, which stands small and grey
  // before it (`ENNReal.add_sub_cancel_left` beside `add_comm`), so that the order follows what a rule
  // says; a tap still inserts the whole name, which Lean needs (the user, 2026-12-16)
  const shortName = n => n.slice(n.lastIndexOf('.') + 1)
  const byShortName = (x, y) => shortName(x.name).localeCompare(shortName(y.name), 'en') || x.name.localeCompare(y.name, 'en')
  const nameNodes = n => n.includes('.') ? [el('span', 'pg-chip-ns', n.slice(0, n.lastIndexOf('.') + 1)), shortName(n)] : [n]
  const itemCard = it => {
    const card = el('div', 'pg-tip-item')
    // (a rule or lemma with its name: `zero_add : 0 + a = a`; a tactic as it is written)
    card.append(el('code', 'pg-inv-sig', shownSig(it)), el('div', '', LANG === 'de' ? it.de ?? '' : it.en ?? ''))
    return card
  }
  // A tip as speech bubbles, one after the other. Nothing is dimmed and the board stays playable: a
  // tap beside the bubble closes it (and still does what it does). A bubble at something of the proof
  // (an item, the gap) stands right below or above it; one at something of the board stands right
  // beside it, the thing ringed (on a large screen); a bubble with nothing to point at, and one at the board
  // on a phone, is a strip in the stage: above the board on a large screen, above the tool bar
  // on a phone; the board makes room for it. ✕ or Escape close them all; Next goes on. (a tip asked
  // for while one is open goes after it: a level in Lean only has its text, then its proof)
  let tour = null
  function tipBox(head, steps, done = () => {}) {
    steps = steps.filter(s => s.nodes.length)
    if (!steps.length) { done(); return }
    if (tour) { tour.add(steps, done); return }
    const overlay = el('div', 'pg-tip-overlay'), spot = el('div', 'pg-tip-spot'), tail = el('div', 'pg-tip-tail'), card = el('div', 'pg-tip-card')
    const top = el('div', 'pg-tip-top'), title = el('div', 'pg-tip-head'), x = el('button', 'pg-tip-x', '✕'), body = el('div', 'pg-tip-body')
    const foot = el('div', 'pg-tip-foot'), count = el('span', 'pg-tip-count'), ok = el('button', 'pg-tip-ok')
    const stage = document.querySelector('.pg-stage'), strip = el('div', 'pg-tip-strip')
    x.type = ok.type = 'button'; x.setAttribute('aria-label', tr('Close'))
    const dones = [done]
    let i = 0
    const M = 12, GAP = 14, PAD = 4
    const shown = a => !!a && !!(a.offsetParent || (a instanceof SVGElement && a.getClientRects().length))
    let moved = false, scrolledFor = -1
    const place = ev => {
      if (moved || (ev?.target instanceof Node && card.contains(ev.target))) return
      // (the text of a world, before its first level: the whole screen)
      card.classList.toggle('pg-tip-full', !!steps[i].full)
      overlay.classList.toggle('pg-tip-overlay-full', !!steps[i].full)
      if (steps[i].full) {
        strip.remove(); if (card.parentNode !== overlay) overlay.append(card)
        card.classList.remove('pg-tip-in-strip', 'pg-tip-float'); card.style.maxHeight = card.style.maxWidth = card.style.width = ''
        // (it covers the stage below its title and dots: the header, the map of the worlds and the dots of
        // the levels stay visible, to go elsewhere)
        const st = stage?.getBoundingClientRect(), head = stage?.querySelector(':scope > .pg-stage-top')?.getBoundingClientRect()
        // (on a large screen exactly over the stage, its text flush with the level's title; on a phone
        // to the right edge)
        const atStage = !!st && WIDE.matches
        card.classList.toggle('pg-tip-at-stage', atStage)
        // (without a stage, in the lexicon: right of the map of the worlds, which lies above it; with the
        // browser zoomed the text in the middle slid below the map, the user 2026-12-22)
        const map = st ? null : document.querySelector('.pg-has-map'), mr = map?.getBoundingClientRect()
        const side = map && getComputedStyle(map).position === 'fixed' && mr.width > 0 && mr.right > 0 && mr.right < innerWidth / 2 ? Math.round(mr.right) : 0
        card.style.left = st ? `${Math.max(0, atStage ? st.left : st.left - 8)}px` : side ? `${side}px` : ''
        card.style.right = atStage ? `${Math.max(0, document.documentElement.clientWidth - st.right)}px` : ''
        // (without a stage, as on the front page and in the lexicon: below the header of the site, which
        // stays on top and covered its title)
        const siteHead = document.querySelector('header')?.getBoundingClientRect()
        card.style.top = head ? `${Math.max(0, head.bottom + 4)}px` : siteHead && siteHead.bottom > 0 ? `${Math.round(siteHead.bottom)}px` : ''
        spot.hidden = tail.hidden = true
        return
      }
      card.classList.remove('pg-tip-at-stage'); card.style.right = ''
      const a = steps[i].anchor?.(), has = shown(a)
      // (an item of the inventory further down: into view first, once per tip; a review of 2026-12-12:
      // "the frame was an empty box below the inventory")
      if (has && scrolledFor !== i && a.closest('.pg-inventory, .pg-keys')) { scrolledFor = i; a.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
      // (a tip in the proof, at an item, the gap or the statement: right at it, on a phone too)
      const near = has && !!a.closest('.pg-proof')
      // (the strip: where the bubble goes when it is one)
      // (an item of the inventory or a key on a large screen: the tip in the left column too, the item lit;
      // beside it, the bubble lay over the input line, the user 2026-12-19)
      const side = has && WIDE.matches && !!a.closest('.pg-inventory, .pg-keys')
      // (the user, 2026-12-27: a tip at a button hangs at that button: in the right column, right below it
      // or above it, with the tail; it covers neither the statement nor the input line. Only when the column
      // has no room for it, in the left column as before)
      const sideCol = side ? a.closest('.pg-proof-side') : null
      if (stage && sideCol) {
        const col = sideCol.getBoundingClientRect(), r = a.getBoundingClientRect()
        const barTop = stage.querySelector('.pg-toolbar')?.getBoundingClientRect().top ?? innerHeight
        const low = Math.min(innerHeight, barTop > 200 ? barTop : innerHeight) - 8, high = Math.max(col.top, 0) + 8
        const w = Math.max(col.width - 16, 260), x0 = Math.max(M, col.right - 8 - w)
        strip.remove()
        if (card.parentNode !== overlay) overlay.append(card)
        card.classList.remove('pg-tip-in-strip', 'pg-tip-float')
        Object.assign(card.style, { width: `${w}px`, maxWidth: `${w}px`, maxHeight: '' })
        const need = card.offsetHeight, below = low - r.bottom - GAP, above = r.top - GAP - high
        const down = below >= need || (below >= above && below >= Math.min(need, 180))
        if (down || above >= Math.min(need, 180)) {
          card.style.maxHeight = `${down ? below : above}px`
          const h = card.offsetHeight, cx = r.left + r.width / 2
          card.style.left = `${x0}px`; card.style.top = `${down ? r.bottom + GAP : r.top - GAP - h}px`
          tail.hidden = false
          tail.style.left = `${Math.min(Math.max(x0 + 18, cx), x0 + w - 18) - 9}px`
          tail.style.top = `${down ? r.bottom + GAP - 9 : r.top - GAP - 9}px`
          spot.hidden = false
          Object.assign(spot.style, { left: `${r.left - PAD}px`, top: `${r.top - PAD}px`, width: `${r.width + 2 * PAD}px`, height: `${r.height + 2 * PAD}px` })
          return
        }
      }
      if (stage && (!has || side || (!WIDE.matches && !near))) {
        // (on a large screen: on top of the left column, the proof or the board, so that the right one, the
        // keys and the inventory, stays where it is, the user; elsewhere below the title and the dots)
        const left = WIDE.matches ? [...stage.querySelectorAll('.pg-level:not([hidden]) .pg-proof-main, .pg-level:not([hidden]) .pg-main')].find(shown) : null
        const at = WIDE.matches ? stage.querySelector(':scope > .pg-stage-top') : stage.querySelector(':scope > .pg-status')
        // (the user, 2026-12-11, after a review "the layout jumps when a tip closes": the strip no longer
        // pushes the column down, it lies over it, right below the statement, so that one sees both: in the
        // proof below "To prove" (and above the input line, where there is room), or, scrolled away, above
        // the current goal; on a board below its goal block, else above it)
        if (left) {
          strip.remove()
          if (card.parentNode !== overlay) overlay.append(card)
          card.classList.add('pg-tip-in-strip', 'pg-tip-float')
          const col = left.getBoundingClientRect(), H = innerHeight
          const ctop = Math.max(col.top, 0) + 8, bottom = Math.min(col.bottom, H) - 8
          const rect = q => { const e = left.querySelector(q); const r = e && shown(e) ? e.getBoundingClientRect() : null; return r && r.bottom > ctop && r.top < bottom ? r : null }
          const stmt = rect('.pg-proof-statement'), foot = rect('.pg-proof-foot'), goal = rect('.pg-goals'), out = rect('.pg-coutput')
          let top = ctop, max = (bottom - ctop) * 0.45, above = null
          // (the statement with what belongs to it: the choices for its gap right below it)
          const pop = rect('.pg-gap-pop')
          // (never over the input line: the tip scrolls in the room above it, the second review of 2026-12-11)
          if (stmt) {
            top = Math.max(stmt.bottom, pop?.bottom ?? 0) + 8
            const end = foot ? foot.top - 8 : bottom
            max = end - top
            // (too little room below a long statement for the whole tip: it moves up over the statement, as
            // far as it needs; a review of 2026-12-12: "half a line of tip, at the boss no text at all")
            Object.assign(card.style, { maxHeight: '', width: `${col.width - 16}px`, maxWidth: `${col.width - 16}px` })
            const need = card.offsetHeight
            if (need > max) {
              // (below the input line, where the column is empty, when there is more room there)
              const under = foot ? bottom - foot.bottom - 8 : 0
              if (under >= Math.min(need, 260) || under > end - ctop) { top = foot.bottom + 8; max = under }
              // (the user, 2026-12-27: never over the statement, which the tip is about: rather over the input
              // line, while the tip is open; over the statement only when below it there is no room at all)
              else if (bottom - top >= Math.min(need, 140)) max = bottom - top
              else { max = end - ctop; top = Math.max(ctop, end - need) }
            }
          }
          else if (goal) { above = goal.top - 8 }
          else if (out) { if (bottom - out.bottom - 8 >= 110) { top = out.bottom + 8; max = bottom - top } else above = out.top - 8 }
          Object.assign(card.style, { left: `${col.left + 8}px`, top: `${top}px`, maxWidth: `${col.width - 16}px`, width: `${col.width - 16}px`, maxHeight: `${Math.max(160, above ? above - ctop : max)}px` })
          if (above) card.style.top = `${Math.max(ctop, above - card.offsetHeight)}px`
          tail.hidden = true
          const r = side ? a.getBoundingClientRect() : null
          spot.hidden = !(r && r.width > 0 && r.bottom > 0 && r.top < innerHeight)
          if (!spot.hidden) Object.assign(spot.style, { left: `${r.left - PAD}px`, top: `${r.top - PAD}px`, width: `${r.width + 2 * PAD}px`, height: `${r.height + 2 * PAD}px` })
          return
        }
        card.classList.remove('pg-tip-float'); card.style.width = ''
        if (at && (WIDE.matches ? at.nextElementSibling !== strip : at.previousElementSibling !== strip)) WIDE.matches ? at.after(strip) : at.before(strip)
        if (card.parentNode !== strip) strip.append(card)
        card.classList.add('pg-tip-in-strip'); card.style.left = card.style.top = card.style.maxHeight = card.style.maxWidth = ''
        tail.hidden = true
      } else {
        strip.remove()
        if (card.parentNode !== overlay) overlay.append(card)
        card.classList.remove('pg-tip-in-strip', 'pg-tip-float'); card.style.width = ''
      }
      const r = has ? a.getBoundingClientRect() : null
      // (above the tool bar, which has the Tips button: a review of 2026-12-12)
      const barTop = stage?.querySelector('.pg-toolbar')?.getBoundingClientRect().top
      const W = document.documentElement.clientWidth, H = barTop > 200 ? Math.min(innerHeight, barTop + M - 4) : innerHeight
      const on = r && r.width > 0 && r.bottom > 0 && r.top < H
      spot.hidden = !on
      if (on) Object.assign(spot.style, { left: `${r.left - PAD}px`, top: `${r.top - PAD}px`, width: `${r.width + 2 * PAD}px`, height: `${r.height + 2 * PAD}px` })
      if (card.parentNode === strip) return
      card.style.maxWidth = ''
      if (!on) {
        // (no stage, or the thing is not on the screen: in the middle)
        tail.hidden = true
        card.style.maxHeight = `${H - 2 * M}px`
        card.style.left = `${Math.max(M, (W - card.offsetWidth) / 2)}px`; card.style.top = `${Math.max(M, (H - card.offsetHeight) / 2)}px`
        return
      }
      tail.hidden = false
      // right beside the thing, where there is more room (it may cover a part of the board); else below
      // or above it
      const cy = r.top + r.height / 2, R = r.right, L = r.left
      const right = W - R - GAP - M, left = L - GAP - M
      if (!near && Math.max(right, left) >= 260) {
        const toRight = right >= left
        card.style.maxWidth = `${Math.min(576, toRight ? right : left)}px`; card.style.maxHeight = `${H - 2 * M}px`
        const w = card.offsetWidth, h = card.offsetHeight
        const y = Math.min(Math.max(M, cy - h / 2), H - M - h)
        card.style.left = `${toRight ? R + GAP : L - GAP - w}px`; card.style.top = `${y}px`
        tail.style.left = `${(toRight ? R + GAP : L - GAP) - 9}px`
        tail.style.top = `${Math.min(Math.max(y + 14, cy - 9), y + h - 32)}px`
        return
      }
      // (at a word of the statement: below or above the whole statement, the tail at the word; it hangs at the
      // statement but covers none of it, the user 2026-12-27)
      const sb = a.closest('.pg-proof-statement')?.getBoundingClientRect()
      const vt = sb ? Math.min(sb.top, r.top) : r.top, vb = sb ? Math.max(sb.bottom, r.bottom) : r.bottom
      const below = H - vb - GAP - M, above = vt - GAP - M
      const down = below >= card.offsetHeight || below >= above
      card.style.maxHeight = `${Math.max(120, down ? below : above)}px`
      const w = card.offsetWidth, h = card.offsetHeight, cx = r.left + r.width / 2
      const l = Math.min(Math.max(M, cx - w / 2), W - M - w)
      card.style.left = `${l}px`; card.style.top = `${down ? vb + GAP : vt - GAP - h}px`
      tail.style.left = `${Math.min(Math.max(l + 18, cx), l + w - 18) - 9}px`
      tail.style.top = `${down ? vb + GAP - 9 : vt - GAP - 9}px`
    }
    // (a bubble beside its thing can be moved, by its title bar: it then stays where it was put, until Next)
    top.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 || x.contains(ev.target) || card.parentNode === strip || card.classList.contains('pg-tip-full')) return
      ev.preventDefault()
      const r = card.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top
      top.setPointerCapture(ev.pointerId)
      const move = e => {
        moved = true; tail.hidden = true
        const W = document.documentElement.clientWidth, H = innerHeight
        card.style.left = `${Math.min(Math.max(0, e.clientX - dx), W - 40)}px`
        card.style.top = `${Math.min(Math.max(0, e.clientY - dy), H - 40)}px`
      }
      const up = () => { top.removeEventListener('pointermove', move); top.removeEventListener('pointerup', up); top.removeEventListener('pointercancel', up) }
      top.addEventListener('pointermove', move); top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up)
    })
    const show = k => {
      i = k; moved = false
      const s = steps[i]
      title.textContent = '💡 ' + (s.head ?? head)
      body.replaceChildren(...s.nodes); body.scrollTop = 0
      count.textContent = steps.length > 1 ? `${i + 1} / ${steps.length}` : ''
      ok.textContent = i < steps.length - 1 ? tr('Next ›') : tr('Got it')
      place()
      s.anchor?.()?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
      place(); requestAnimationFrame(() => closed || place()); setTimeout(() => closed || place(), 250)
    }
    let closed = false
    const close = () => {
      closed = true; tour = null; overlay.remove(); back.disconnect(); strip.remove()
      document.removeEventListener('keydown', esc); document.removeEventListener('pointerdown', beside, true)
      removeEventListener('resize', place); document.removeEventListener('scroll', place, true)
      dones.forEach(f => f())
    }
    const esc = ev => { if (ev.key === 'Escape') close() }
    const beside = ev => { if (!card.contains(ev.target)) close() }
    x.addEventListener('click', close)
    ok.addEventListener('click', () => (i < steps.length - 1 ? show(i + 1) : close()))
    document.addEventListener('keydown', esc); addEventListener('resize', place); document.addEventListener('scroll', place, true)
    // (a new render of the level replaces its columns, and the strip with them: put it back)
    // (and a floating tip follows the column when the goal arrives and moves the input line down; the
    // user, 2026-12-19: "Der Tip sitzt falsch", it lay over the goal and the input)
    let queued = false
    const back = new MutationObserver(() => {
      if (!strip.isConnected && card.parentNode === strip) place()
      else if (card.classList.contains('pg-tip-float') && !queued) { queued = true; requestAnimationFrame(() => { queued = false; place() }) }
    })
    if (stage) back.observe(stage, { childList: true, subtree: true })
    top.append(title, x)
    foot.append(count, ok)
    card.append(top, body, foot)
    overlay.append(spot, tail)
    document.body.append(overlay)
    tour = { add: (more, d) => { steps.push(...more); dones.push(d); show(i) } }
    show(0)
    // (the tap that opened the tip is over; from now on a tap beside it closes it)
    setTimeout(() => document.addEventListener('pointerdown', beside, true), 0)
    // (a review of 2026-12-11: "tips steal the focus: what one types after a new tactic lands nowhere
    // until one closes the tip and clicks the field again": while one types in the proof, the focus
    // stays there (Escape or a tap beside closes the tip); else on the tip's button, and back after it)
    const typing = () => document.activeElement?.matches?.('textarea, input:not([type=button])')
    if (!typing()) ok.focus({ preventScroll: true })
    const inputLine = () => [...document.querySelectorAll('.pg-proof-input textarea')].find(b => b.offsetParent && !b.disabled)
    // (a second review of 2026-12-11: "typing while a tip is open swallows the first characters: rw
    // [add_comm] came in as [add_comm]": the space pressed the focused button. A character typed while
    // the focus is on the tip, or nowhere, goes to the proof's input line; Enter and Escape stay the tip's)
    const redirect = ev => {
      if (ev.key.length !== 1 || ev.ctrlKey || ev.metaKey || ev.altKey || typing()) return
      const f = document.activeElement
      if (f && f !== document.body && !card.contains(f)) return
      inputLine()?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', redirect, true)
    dones.push(() => document.removeEventListener('keydown', redirect, true))
    dones.push(() => {
      if (typing() || document.activeElement && document.activeElement !== document.body && !card.contains(document.activeElement)) return
      inputLine()?.focus({ preventScroll: true })
    })
  }
  // a button of the tool bar: a word on large screens, a symbol over a short word on phones
  // A part of a board from the keyboard: Tab reaches it, Enter or Space taps it, Delete removes it, the
  // arrows move it. (`fk` names the part: after the board is drawn anew, the same part has the focus.)
  function keyed(e, fk, label, tap, del = null, move = null) {
    e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', label); e.setAttribute('data-fk', fk)
    e.addEventListener('keydown', ev => {
      if (ev.target !== e || ev.ctrlKey || ev.metaKey || ev.altKey) return
      const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]
      const f = ev.key === 'Enter' || ev.key === ' ' ? tap : ev.key === 'Delete' || ev.key === 'Backspace' ? del : arrow && move ? () => move(...arrow) : null
      if (!f) return
      ev.preventDefault(); ev.stopPropagation(); f()
    })
    return e
  }
  function barButton(cls, icon, label, short = label) {
    const b = el('button', `pg-button ${cls}`)
    b.type = 'button'; b.title = label
    b.append(el('span', 'pg-ico', icon), el('span', 'pg-lbl', label), el('span', 'pg-short', short))
    return b
  }
  // The parts of a board, on the stage: the moves (or building blocks) in a column of their own, the
  // rest beside them; Undo and Start over go to the tool bar, what Lean says to the Lean panel.
  function showBoard(level, parts) {
    // drawn anew after each tap: where the board and its parts were scrolled to stays (no jump)
    const scrolled = [level.board, ...level.board.querySelectorAll('.pg-main, .pg-site, .pg-palette')]
      .map(e => [e === level.board ? null : e.classList[0], e.scrollTop, e.scrollLeft])
    const y = window.scrollY
    // (and the part that has the focus of the keyboard keeps it)
    const fk = level.board.contains(document.activeElement) ? document.activeElement.getAttribute('data-fk') : null
    const keep = () => {
      for (const [c, t, l] of scrolled) { const e = c ? level.board.querySelector('.' + c) : level.board; if (e) { e.scrollTop = t; e.scrollLeft = l } }
      if (fk) level.board.querySelector(`[data-fk="${CSS.escape(fk)}"]`)?.focus({ preventScroll: true })
      if (window.scrollY !== y) window.scrollTo(window.scrollX, y)
    }
    if (!STAGE) { level.board.replaceChildren(...parts); keep(); return }
    const lean = [], main = [], palette = []
    for (const p of parts) {
      const c = p.classList
      if (c?.contains('pg-lean-state') || (p.tagName === 'PRE' && c?.contains('pg-lean'))) lean.push(p)
      else if (c?.contains('pg-moves-head') || c?.contains('pg-moves') || c?.contains('pg-blocks') || c?.contains('pg-palette-target')) palette.push(p)
      else if (c?.contains('pg-tools')) { p.querySelectorAll('.pg-tool').forEach(b => b.remove()); if (p.children.length) palette.push(p) }
      else main.push(p)
    }
    const m = el('div', 'pg-main'), pal = el('div', 'pg-palette')
    m.append(...main); pal.append(...palette)
    level.board.replaceChildren(m, pal)
    keep()
    level.leanParts = lean
    level.onRendered?.()
  }

  function stage() {
    const roots = [...document.querySelectorAll('.pg-level')]
    if (!roots.length) return
    const ids = levelIds(roots)
    roots.forEach((r, i) => { r.dataset.id = ids[i] })
    moveKeys(location.pathname, ids)
    STAGE = true
    // (a level whose saved state no longer fits it, after the level changed: started afresh, its state forgotten)
    const make = (r, i) => new (r.classList.contains('pg-circuit') ? Circuit : r.classList.contains('pg-quiz') ? Quiz : r.classList.contains('pg-fill') ? Fill : LeanOnly)(r, i, () => refresh())
    const levels = roots.map((r, i) => {
      try { return make(r, i) } catch (e) {
        console.warn('level', i + 1, 'started afresh:', e)
        try { const k = keyOf(r); for (const key of Object.keys(localStorage)) if (key.startsWith(k + ":")) localStorage.removeItem(key) } catch {}
        r.querySelector('.pg-board')?.replaceChildren()
        return make(r, i)
      }
    })
    levels.forEach(l => { if (l.root.dataset.proof) l.proof = new Proof(l, () => refresh()) })
    const done = l => l.solved && (!l.proof || l.proof.proved)

    // the stage, in place of the heading, the text of the world and the levels
    const stg = el('div', 'pg-stage'), top = el('div', 'pg-stage-top'), titles = el('div', 'pg-stage-titles'), dots = el('div', 'pg-dots')
    const h1 = roots[0].parentElement?.querySelector('h1')
    // (the name of the world only, without Verso's number in front, `2. Binomial`, the user)
    const worldTitle = el('div', 'pg-stage-title', (h1?.textContent ?? '').replace('🔗', '').trim().replace(/^\d+(\.\d+)*\.?\s+/, '')), levelTitle = el('div', 'pg-level-title')
    titles.append(worldTitle, levelTitle)
    // the two halves of a level, equal in rank: the board and the Lean proof
    const tabs = el('div', 'pg-tabs'), tabBoard = el('button', 'pg-tab'), tabLean = el('button', 'pg-tab')
    tabBoard.type = tabLean.type = 'button'
    tabs.append(tabBoard, tabLean)
    top.append(titles, tabs, dots)
    roots[0].before(stg)
    // the text of the world: between the heading and the first level
    const intro = []
    for (let n = stg.previousSibling; n && n !== h1; n = n.previousSibling) intro.unshift(n)
    const world = el('div', 'pg-world-text'); world.append(...intro); world.hidden = true
    const leanBox = el('div', 'pg-lean-box'), status = el('div', 'pg-status'), bar = el('div', 'pg-toolbar')
    // (read out when it changes: what the last tap did, and what comes next)
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite')
    stg.append(top, ...roots, leanBox, status, bar, world)
    if (h1) h1.hidden = true
    document.documentElement.classList.add('pg-playing')

    let current = 0
    const view = () => (levels[current].proof && roots[current].classList.contains('pg-view-proof') ? 'proof' : 'board')
    const setView = v => {
      const l = levels[current]
      roots.forEach(r => r.classList.remove('pg-view-proof'))
      if (v === 'proof' && l.proof) { roots[current].classList.add('pg-view-proof'); l.proof.update(); showProofTip(current) }
      refresh()
      // (at once, not after a pause: what one types right after "To the proof ›" lands in the line)
      const toLine = () => { if (view() === 'proof' && !document.querySelector('.pg-tip-overlay') && !document.activeElement?.matches?.('textarea, input:not([type=button])')) l.proof?.input?.focus({ preventScroll: true }) }
      if (v === 'proof') { toLine(); setTimeout(toLine, 50) }
    }
    // the name of a level: the words in italics at the start of its text
    const levelName = k => {
      const t = [...roots[k].querySelectorAll(':scope > .pg-text > .pg-lang:not(.pg-proof-text)')].find(e => e.lang === LANG)
      const em = t?.querySelector('p > :is(em, strong):first-child')
      if (!em) return ''
      const c = em.cloneNode(true); c.querySelectorAll('.katex-mathml, annotation').forEach(e => e.remove())
      // (a title that runs on into its sentence, *The same with filters,* …: without its comma in the header, a playtest 2026-12-27)
      return c.textContent.trim().replace(/[.:,;]$/, '')
    }
    const clone = nodes => nodes.map(n => n.cloneNode(true))
    // (a text that is only the name of the level, `*At most one.*`, is no tip)
    const nameOnly = k => {
      const t = [...roots[k].querySelectorAll(':scope > .pg-text > .pg-lang:not(.pg-proof-text)')].find(e => e.lang === LANG)
      // (without the hidden copy of the maths, as in levelName: `*$k$ times true.*`, the user 2026-12-19)
      const c = t?.cloneNode(true); c?.querySelectorAll('.katex-mathml, annotation').forEach(e => e.remove())
      return !!c && !!levelName(k) && c.textContent.trim().replace(/[.:]$/, '') === levelName(k)
    }
    const levelText = k => nameOnly(k) ? [] : clone([...roots[k].querySelectorAll(':scope > .pg-text > .pg-lang:not(.pg-proof-text)')])
    const worldText = () => clone([...world.childNodes].filter(n => !n.classList?.contains('pg-hint')))
    // the hints (`:::hint`, FilterGame/Level.lean): of the world, the short text of its first tip; of a
    // level, bubbles at a part of its board
    const HINT_AT = { output: '.pg-coutput', input: '.pg-cinput' }
    const hintText = h => clone([...h.children])
    const worldHint = () => world.querySelector(':scope > .pg-hint[data-at="world"]')
    // (`:::hint (anchor := "intro")` of a world: its opening text, the first tip of its first level, on the whole screen)
    const introHint = () => world.querySelector(':scope > .pg-hint[data-at="intro"]')
    const introSteps = k => k === 0 && introHint() ? [{ head: worldTitle.textContent, nodes: introNodes(hintText(introHint())), full: true }] : []
    // (`move:not`: at the move or building block not, in place of its card)
    // (hints in the proof: at an item, `item:rfl`; at the gap to fill, `gap`; at the keys, `keys`; at the statement, `statement`)
    // (`goal`: at the goals; and `lean`: a tip of the proof at nothing, in the middle)
    // (`back`: at the key ←)
    const PROOF_AT = { gap: '.pg-gap-now', keys: '.pg-keys', back: '.pg-key-back', statement: '.pg-proof-statement', goal: '.pg-goals', types: '.pg-types-button', lean: null }
    // (`word:DiscreteMeasure`: at this word of the statement)
    const proofHint = h => h.dataset.at.startsWith('item:') || h.dataset.at.startsWith('word:') || h.dataset.at in PROOF_AT
    const boardHints = k => [...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint:not([data-at="none"])')].filter(h => !proofHint(h) && !/^(after|old|wrong|hyp|goal):/.test(h.dataset.at) && h.dataset.at !== 'solved')
    // (a hint in between: `after:cases`, once a line of the proof with the tactic cases is taken, at the
    // goals; the button Tips shows it again when the proof has such a line)
    const tacOf = line => line.trim().split(/[\s\[]/)[0]
    const afterTips = (k, tac) => [...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint')].filter(h => h.dataset.at === `after:${tac}`)
      .map(h => ({ nodes: hintText(h), anchor: () => visible(roots[k].querySelector('.pg-goal-now')) ?? visible(roots[k].querySelector('.pg-goals')) }))
    const afterTipsNow = k => [...new Set((levels[k].proof?.lines ?? []).map(tacOf))].flatMap(t => afterTips(k, t))
    // (a hint when an assumption of this form first stands there: `hyp:∃`, `hyp:∧`, at the goals; the
    // user: obtain is taught where the first ∃ comes, not at the start)
    // (also `goal:False`: the goal is exactly that; and several at once, `goal:False & hyp:≠`: all of them;
    // the user: a tip when the goal is False and an assumption a ≠ b stands there)
    const hypTips = k => {
      const types = (levels[k].proof?.vars?.() ?? []).map(v => v.type)
      const g = String(levels[k].proof?.goals?.[0] ?? ''), target = g.includes('⊢') ? g.slice(g.indexOf('⊢') + 1).replace(/\s+/g, ' ').trim() : null
      // (`hyp:a≠b&a=b`: an assumption a ≠ b and one a = b, or b = a, with the same a and b)
      const contra = () => types.some(t => { const m = /^(.+?) ≠ (.+)$/.exec(t); return m && types.some(u => u === `${m[1]} = ${m[2]}` || u === `${m[2]} = ${m[1]}`) })
      const holds = c => c === 'hyp:a≠b&a=b' ? contra() : c.startsWith('hyp:') ? types.some(t => t.includes(c.slice(4))) : c.startsWith('goal:') ? target === c.slice(5).trim() : false
      return [...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint')].filter(h => /^(hyp|goal):/.test(h.dataset.at) && h.dataset.at.split(' & ').every(holds))
        .map(h => ({ key: h.dataset.at, nodes: hintText(h), anchor: () => visible(roots[k].querySelector('.pg-goal-now')) ?? visible(roots[k].querySelector('.pg-goals')) }))
    }
    const levelHints = k => boardHints(k).map(h => ({
      nodes: hintText(h), anchor: h.dataset.at.startsWith('move:') ? atMove(k, h.dataset.at) : () => visible(roots[k].querySelector(HINT_AT[h.dataset.at] ?? h.dataset.at)) }))
    // the moves new in a level: not offered by a level before it on this page
    // (the gates and, or, not come in the world Bool: in the worlds after it they are known, not new)
    const fromBool = k => levels[k] instanceof Circuit && levels[k].root.dataset.group !== 'bool' ? ['circuit:and', 'circuit:or', 'circuit:not'] : []
    const newMoves = k => {
      const before = new Set([...levels.slice(0, k).flatMap(l => movesOf(l).map(m => m[0])), ...fromBool(k)])
      const seen = new Set()
      return movesOf(levels[k]).filter(m => !before.has(m[0]) && !seen.has(m[0]) && seen.add(m[0]))
    }
    // (known: an item with a card of the same statement before, for the game's sets of sets: no card again, the level text
    // names it; mem_cofinite, mem_atTop_sets in Order 6, the user 2027-01-01)
    const newItems = k => { const p = levels[k].proof; return p ? INVENTORY.filter(i => p.isNew(i) && i.kind !== 'lemma' && !i.known) : [] }
    // what a bubble of a tip points at: a new move or gate on the board (on a phone the gates may be
    // behind ＋), a new item in the inventory
    const visible = e => (e?.offsetParent || (e instanceof SVGElement && e.getClientRects().length) ? e : null)
    const atMove = (k, key) => () => {
      const name = key.slice(key.indexOf(':') + 1)
      return visible([...roots[k].querySelectorAll('[data-move]')].find(b => b.dataset.move.split(/\s+/)[0] === name && b.offsetParent))
        ?? (levels[k] instanceof Circuit ? visible(add) : null)
    }
    const atItem = (k, name) => () => visible([...roots[k].querySelectorAll('.pg-chip[data-item]')].find(b => b.dataset.item === name))
    // (the user, 2026-12-28: a text of a level in Lean only that names a rule of the inventory in its code,
    // `sup_le_iff`, `apply mul_left_cancel (a := a⁻¹)`, hangs at the button of that rule, also when the rule is
    // not new here; else one that shows a tactic at work, `by_cases ha : a = 0` (not a bare `ring`: "without ring");
    // the first such button on screen, in the order of the text)
    const statedAt = k => {
      if (!(levels[k] instanceof LeanOnly)) return undefined
      const codes = levelText(k).flatMap(n => n.querySelectorAll ? [...n.querySelectorAll('code')] : []).map(c => c.textContent.trim())
      const words = c => c.split(/[\s()\[\],⟨⟩]+/)
      const rules = codes.flatMap(c => words(c).filter(w => INVENTORY.some(i => i.kind !== 'tactic' && i.name === w)))
      const tactics = codes.flatMap(c => INVENTORY.filter(i => i.kind === 'tactic' && c.startsWith(i.name + ' ')).map(i => i.name))
      const names = [...rules, ...tactics]
      return names.length ? () => names.map(n => atItem(k, n)()).find(Boolean) ?? null : undefined
    }
    // (the first tip of a world, by itself: the short text of the world, when it has one)
    // (the tip that comes by itself: no text of the level when it has bubbles at the board, never the
    // text of the world, only its short hint)
    const boardTip = (k, withWorld, auto = false) => {
      // (`:::hint (anchor := "old:not")`, without text: `not` is not new here, though new on this page)
      const old = [...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint')].map(h => h.dataset.at).filter(a => a.startsWith('old:')).map(a => a.slice(4))
      const hinted = new Set([...boardHints(k).map(h => h.dataset.at).filter(a => a.startsWith('move:')).map(a => a.slice(5)), ...old])
      const at = [...levelHints(k), ...newMoves(k).filter(m => !hinted.has(m[0].slice(m[0].indexOf(':') + 1))).map(m => ({ head: tr('New in this level'), nodes: [moveCard(m)], anchor: atMove(k, m[0]) }))]
      const first = auto && k === 0 && worldHint() ? [{ nodes: hintText(worldHint()) }]
        : packed(k) ? []
        : auto && at.length ? []
        : [{ nodes: [...levelText(k), ...(withWorld && !auto && !introHint() && worldText().length ? [el('div', 'pg-tip-sub', tr('This world')), ...worldText()] : [])], anchor: statedAt(k) }]
      return [...first, ...at]
    }
    // (hints at an item of the inventory: `:::hint (anchor := "item:rfl")`; the tip that comes by
    // itself: no text of the proof when it has bubbles at the inventory)
    const proofTip = (k, auto = false) => {
      const all = [...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint')].filter(proofHint)
      const hints = all.filter(h => h.dataset.at.startsWith('item:')), hinted = new Set(hints.map(h => h.dataset.at.slice(5)))
      const at = h => () => (h.dataset.at.startsWith('word:') ? visible(roots[k].querySelector(`.pg-proof-statement .pg-word[data-word="${CSS.escape(h.dataset.at.slice(5))}"]`)) ?? visible(roots[k].querySelector('.pg-proof-statement'))
        : PROOF_AT[h.dataset.at] ? visible(roots[k].querySelector(PROOF_AT[h.dataset.at]) ?? document.querySelector(PROOF_AT[h.dataset.at])) : null)
      // (a new item with a hint of its own: the hint alone, without the card of the item)
      const steps = [...all.filter(h => !h.dataset.at.startsWith('item:')).map(h => ({ nodes: hintText(h), anchor: at(h) })), ...hints.filter(h => h.children.length).map(h => { const it = INVENTORY.find(i => i.name === h.dataset.at.slice(5)); return { head: it && newItems(k).includes(it) ? tr('New in this proof') : undefined, nodes: hintText(h), anchor: atItem(k, h.dataset.at.slice(5)) } }),
        ...cards(newItems(k).filter(it => !hinted.has(it.name)), k)]
      return [...(auto && steps.length ? [] : [{ nodes: clone(levels[k].proof?.texts ?? []) }]), ...steps]
    }
    // (the new items as cards, one each; a package of five or more: one card with all of them (four still one
    // each, at their buttons: the user, 2026-12-28, Complete 12))
    // (an empty hint at an item, `:::hint (anchor := "item:prob_iff")` with no text: no card for it)
    // (many new at once: one tip of the level, not pinned to one of them)
    // (in a level in Lean only, its text goes on top of that one card: one tip, not two)
    const itemHinted = k => new Set([...roots[k].querySelectorAll(':scope > .pg-text > .pg-hint')].map(h => h.dataset.at).filter(a => a.startsWith('item:')).map(a => a.slice(5)))
    const packed = k => levels[k] instanceof LeanOnly && newItems(k).filter(it => !itemHinted(k).has(it.name)).length >= 5
    const cards = (its, k) => its.length >= 5 ? [{ head: tr('New in this proof'), nodes: [...(packed(k) ? levelText(k) : []), ...[...its].sort(byShortName).map(itemCard)] }]
      : its.map(it => ({ head: tr('New in this proof'), nodes: [itemCard(it)], anchor: atItem(k, it.name) }))
    const tipsOff = () => { try { return localStorage.getItem('fg:tips') === 'off' } catch { return false } }
    const once = (key, f) => {
      if (tipsOff()) return
      try { if (localStorage.getItem(key)) return } catch {}
      f(() => { try { localStorage.setItem(key, '1') } catch {} })
    }
    // (a level with `:::hint (anchor := "none")`: no tip comes by itself on the board (in a level in Lean
    // only: none at all; in the proof of a board: only its anchored hints, not its text); the button
    // Tips still shows them)
    const quiet = k => !!roots[k].querySelector(':scope > .pg-text > .pg-hint[data-at="none"]')
    const pointing = k => levels[k] instanceof LeanOnly && !(k === 0 && worldHint()) && proofTip(k, true).some(s => s.anchor)
    const showBoardTip = k => (quiet(k) || pointing(k)) ? (introSteps(k).length && once(`${levels[k].key}:intro`, mark => tipBox(tr('Tip'), introSteps(k), mark)))
      : once(`${levels[k].key}:tip`, mark => tipBox(tr('Tip'), [...introSteps(k), ...boardTip(k, k === 0, true)], mark))
    const showProofTip = k => (quiet(k) && (levels[k] instanceof LeanOnly || !proofTip(k, true).some(s => s.anchor))) || once(`${levels[k].key}:proof-tip`, mark => tipBox(tr('Tip'), proofTip(k, true), mark))

    // the tool bar
    const undo = barButton('pg-undo', '↶', tr('Undo')), restart = barButton('pg-restart', '⟲', tr('Start over'), tr('Restart'))
    const lean = barButton('pg-lean-button', 'λ', 'Lean'), tips = barButton('pg-tips-button', '💡', tr('Tips'))
    const next = barButton('pg-next-button', '›', tr('Next ›'), tr('Next'))
    const types = barButton('pg-types-button', '↑:', tr('Types at the arrows'), tr('Types'))
    // (the page after the last world is the Lexicon: no world, and so no Next at the last level)
    const nextWorld = [document.querySelector('nav.prev-next-buttons a[rel="next"]')].find(a => a && !/(^|\/)Lexicon\/?(#.*)?$/.test(a.getAttribute('href')))
    // On phones the gates of a circuit are behind ＋ (as in the IPM): a popover above the tool bar;
    // a tap takes a gate, a finger held on one drags it onto the board.
    const add = barButton('pg-add-button', '＋', tr('Add a gate'), tr('Gate')), pop = el('div', 'pg-popover')
    pop.hidden = true
    const closePop = () => { pop.hidden = true; pop.classList.remove('pg-pop-dragging'); add.setAttribute('aria-expanded', 'false') }
    const openPop = () => {
      const l = levels[current]
      const head = el('div', 'pg-pop-head'), close = el('button', 'pg-pop-close', '✕'), list = el('div', 'pg-pop-list')
      close.type = 'button'; close.setAttribute('aria-label', tr('Close')); close.addEventListener('click', closePop)
      head.append(el('span', 'pg-pop-title', tr('Add a gate')), close)
      for (const kind of l.paletteKinds) {
        const b = el('button', 'pg-move pg-gate-item')
        b.append(gateIcon(kind)); b.title = kind.startsWith('dist:') ? distName(kind.slice(5)) : tr(kind.startsWith('map:') ? MAPS[kind.slice(4)].label : GATES[kind].label)
        b.type = 'button'; b.dataset.move = kind
        l.makePaletteDraggable(b, kind)
        list.append(b)
      }
      l.picked = closePop
      pop.replaceChildren(head, list)
      pop.hidden = false; add.setAttribute('aria-expanded', 'true')
    }
    add.addEventListener('click', () => (pop.hidden ? openPop() : closePop()))
    document.addEventListener('pointerdown', ev => { if (!pop.hidden && !pop.contains(ev.target) && !add.contains(ev.target)) closePop() })
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !pop.hidden) closePop() })
    undo.addEventListener('click', () => { const l = levels[current]; if (view() === 'proof') l.proof.back(); else l.undo() })
    restart.addEventListener('click', () => { const l = levels[current]; if (view() === 'proof') l.proof.restart(); else l.reset() })
    let leanOpen = false
    try { leanOpen = localStorage.getItem('fg:lean') === '1' } catch {}
    types.addEventListener('click', () => { try { localStorage.setItem('fg:types', typesOn() ? '0' : '1') } catch {}; refresh(); levels[current].proof?.update() })
    lean.addEventListener('click', () => { leanOpen = !leanOpen; try { localStorage.setItem('fg:lean', leanOpen ? '1' : '0') } catch {}; refresh() })
    // (the button Tips: exactly the tips that come by themselves, in a quiet level too (where none
    // come by themselves); greyed out in a level without any)
    // (exactly what comes by itself, no more, the user: a tip that comes by itself can be had again
    // with the button, and there is no tip that only the button has; a quiet level has none)
    const autoBoard = k => (quiet(k) || pointing(k)) ? introSteps(k) : [...introSteps(k), ...boardTip(k, k === 0, true)]
    const autoProof = k => (quiet(k) && (levels[k] instanceof LeanOnly || !proofTip(k, true).some(s => s.anchor))) ? [] : proofTip(k, true)
    const sameTips = k => (view() !== 'proof' ? autoBoard(k)
      : [...(levels[k] instanceof LeanOnly ? autoBoard(k) : []), ...autoProof(k), ...afterTipsNow(k), ...hypTips(k)]).filter(s => s.nodes.length)
    tips.addEventListener('click', () => { const t = sameTips(current); if (t.length) { tipBox(tr('Tips'), t); track('tips', roots[current], { view: view() }) } })
    tabBoard.addEventListener('click', () => setView('board'))
    // (the Lean proof of a board: open also before the board is solved, as every level is, the user)
    tabLean.addEventListener('click', () => setView('proof'))
    // Next: from the board to the Lean proof of the same level, from there to the next level
    const toLean = () => { const l = levels[current]; return !!l.proof && view() === 'board' && l.solved }
    const goNext = () => {
      if (toLean()) setView('proof')
      else if (current < levels.length - 1) show(current + 1)
      // (from the boss: the next world at its first level, with the world's tip, also when it was seen before, the user 2027-01-02)
      else if (nextWorld) { try { sessionStorage.setItem('worldTip', '1') } catch {} location.href = nextWorld.getAttribute('href').replace(/#.*$/, '') + '#level-1' }
    }
    next.addEventListener('click', goNext)
    // (the Lean line of a board is gone, the user: the inventory of a board are its gates)
    // (the slider for p, in the tool bar: in a board with coins p; the picture for this p)
    const pBox = el('label', 'pg-slider pg-bar-slider'), pIn = el('input'), pVal = el('span', 'pg-slider-val')
    pIn.type = 'range'; pIn.min = '0.05'; pIn.max = '0.95'; pIn.step = '0.05'
    pIn.addEventListener('input', () => {
      P = Number(pIn.value); try { localStorage.setItem('fg:p', pIn.value) } catch {}
      levels[current].render(); refresh()
    })
    pBox.title = tr('(only an example; the masses hold for every p)')
    pBox.append(pVal, pIn)
    const qBox = el('label', 'pg-slider pg-bar-slider'), qIn = el('input'), qVal = el('span', 'pg-slider-val')
    qIn.type = 'range'; qIn.min = '0.05'; qIn.max = '0.95'; qIn.step = '0.05'
    qIn.addEventListener('input', () => {
      QV = Number(qIn.value); try { localStorage.setItem('fg:q', qIn.value) } catch {}
      levels[current].render(); refresh()
    })
    qBox.title = tr('(only an example; the masses hold for every q)')
    qBox.append(qVal, qIn)
    // (the sliders together: on a phone one above the other, so that the buttons keep their room)
    const sliders = el('div', 'pg-sliders'); sliders.append(pBox, qBox)
    bar.append(undo, restart, sliders, add, types, tips, next)
    bar.before(pop)

    // (a boss or a mid-boss, by its text: it begins with *Boss…* or *Mid-boss…*; its dot has a thicker
    // rim, the user)
    const isBoss = x => /^(Mid-)?boss\b/i.test(x.root?.querySelector(':scope > .pg-text > .pg-lang-en > p:first-child > strong:first-child')?.textContent?.trim() ?? '')
    const refresh = () => {
      const l = levels[current], v = view()
      const dotAt = [...dots.children].indexOf(document.activeElement)
      dots.replaceChildren(...levels.map((x, k) => {
        // (half: the board solved, the proof not yet; a level in Lean only has no board, so no half)
        const half = !done(x) && x.solved && !(x instanceof LeanOnly)
        const d = el('button', 'pg-dot' + (done(x) ? ' pg-dot-done' : half ? ' pg-dot-half' : '') + (k === current ? ' pg-dot-current' : '') + (isBoss(x) ? ' pg-dot-boss' : ''))
        d.type = 'button'
        d.title = tr('Level {i} of {n}', { i: k + 1, n: levels.length })
        d.setAttribute('aria-label', d.title + (done(x) ? `, ${tr('solved')}` : half ? `, ${tr('board solved')}` : ''))
        if (k === current) d.setAttribute('aria-current', 'step')
        d.addEventListener('click', () => show(k))
        return d
      }))
      if (dotAt >= 0) dots.children[dotAt]?.focus({ preventScroll: true })
      levels.forEach(x => x.proof?.update())
      levelTitle.textContent = levelName(current)
      // (the part shown solved: the status line and the frame of the level green)
      // (what is on the screen now: after Start over no longer, though the level stays solved, ✓)
      const shownDone = v === 'proof' ? !!l.proof?.done : !!(l.done ?? l.checked?.ok)
      // (a board solved, its proof in Lean still to do: the status says so; a circuit does itself)
      let st = (v === 'proof' ? l.proof.status() : l.status?.()) ?? ''
      if (toLean() && shownDone && !(l instanceof Circuit)) st = `${st} ${tr('Now prove it in Lean.')}`.trim()
      // (on a phone the task line is not shown: while the status has nothing to say, it says the task)
      if (!st && v === 'board' && PHONE()) st = roots[current].querySelector('.pg-task')?.textContent.trim() ?? ''
      if (status.textContent !== st) status.textContent = st
      status.classList.toggle('pg-status-done', shownDone)
      for (const x of levels) x.root.classList.toggle('pg-level-done', x === l && shownDone)
      undo.disabled = v === 'proof' ? !l.proof.canUndo : !l.canUndo
      tips.disabled = !sameTips(current).length
      restart.disabled = v === 'proof' ? !l.proof.canUndo : !(l.canReset ?? l.canUndo)
      lean.hidden = v === 'proof'
      types.hidden = v !== 'proof' || !typesHere(); types.setAttribute('aria-pressed', String(typesOn()))
      add.hidden = !(l instanceof Circuit) || v === 'proof'
      pBox.hidden = !(l instanceof Circuit && l.random) || v === 'proof'
      pIn.value = String(P); pVal.textContent = `p = ${P.toFixed(2)}`
      qBox.hidden = pBox.hidden || !l.coins?.some(c => /q/.test(c))
      qIn.value = String(QV); qVal.textContent = `q = ${QV.toFixed(2)}`
      if (add.hidden || pop.dataset.level !== String(current)) { closePop(); pop.dataset.level = String(current) }
      lean.setAttribute('aria-pressed', String(leanOpen))
      leanBox.hidden = true
      if (!leanBox.hidden) leanBox.replaceChildren(...l.leanParts)
      tabs.hidden = !l.proof || l instanceof LeanOnly
      tabBoard.textContent = `▦ ${tr('Board')}${l.solved ? ' ✓' : ''}`
      tabLean.textContent = `∀ Lean${l.proof?.proved ? ' ✓' : ''}`
      tabBoard.classList.toggle('pg-tab-on', v === 'board'); tabLean.classList.toggle('pg-tab-on', v === 'proof')
      tabBoard.classList.toggle('pg-tab-done', !!l.solved); tabLean.classList.toggle('pg-tab-done', !!l.proof?.proved)
      tabLean.disabled = false
      tabLean.title = ''
      const last = current === levels.length - 1, lean2 = toLean()
      next.disabled = last && !nextWorld && !lean2
      next.style.display = next.disabled ? 'none' : ''
      // (Next names where it goes: to the proof of the board just solved, else on; and it is green only
      // when this level, or its board, is solved: before, it is a button like the others)
      const nextLabel = tr(lean2 ? 'To the proof ›' : last ? 'Next world ›' : 'Next ›')
      for (const e of next.querySelectorAll('.pg-lbl')) e.textContent = nextLabel
      for (const e of next.querySelectorAll('.pg-short')) e.textContent = tr(lean2 ? 'Proof' : 'Next')
      next.title = nextLabel
      next.classList.toggle('pg-next-ready', (lean2 || done(l)) && !next.disabled)
      next.classList.toggle('pg-glow', (lean2 || done(l)) && !next.disabled)
      const n = levels.filter(done).length
      if (n !== doneBefore) { doneBefore = n; worldMap() }
      progress()
    }
    let doneBefore = -1
    // (for the statistics: the time played at a level, counted while one taps or types, with pauses of
    // at most two minutes; sent when one leaves the level or the page; board and proof when first solved)
    let since = Date.now(), active = 0, playing = null
    const solvedNow = levels.map(l => [!!l.solved, done(l)])
    const tick = () => { const t = Date.now(); active += Math.min(t - since, 120000); since = t }
    const spent = () => {
      if (playing === null) return
      tick()
      if (active >= 1000) track('time', roots[playing], { secs: Math.round(active / 1000) })
      active = 0
    }
    for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, tick, true)
    document.addEventListener('visibilitychange', () => { if (document.hidden) spent(); else since = Date.now() })
    window.addEventListener('pagehide', spent)
    const progress = () => levels.forEach((l, k) => {
      const [b, d] = solvedNow[k]
      if (l.solved && !b && !(l instanceof LeanOnly)) track('board', roots[k])
      if (done(l) && !d) track('solved', roots[k])
      solvedNow[k] = [!!l.solved, done(l)]
    })
    levels.forEach(l => { l.onRendered = () => { if (l === levels[current]) refresh() } })
    const show = k => {
      spent()
      current = Math.max(0, Math.min(levels.length - 1, k))
      playing = current; since = Date.now(); active = 0
      track('open', roots[current], { done: done(levels[current]) })
      roots.forEach((r, i) => { r.hidden = i !== current; r.classList.remove('pg-view-proof') })
      history.replaceState(null, '', `${location.pathname}${location.search}#level-${current + 1}`)
      try { localStorage.setItem(`fg:last:${siteRoot()}`, JSON.stringify({ href: `${location.pathname}#level-${current + 1}`, title: `${worldTitle.textContent} · ${levelName(current) || current + 1}` })) } catch {}
      levels[current].onShow?.()
      levels[current].render()
      if (levels[current] instanceof LeanOnly) { showBoardTip(current); setView('proof'); return }
      refresh()
      showBoardTip(current)
    }
    levels.forEach((l, k) => {
      l.onNextLevel = l.onNext = () => { if (levels[current] === l) goNext() }
      if (l.proof) l.proof.onLine = line => {
        const t = tacOf(line), steps = afterTips(k, t)
        if (steps.length && levels[current] === l) once(`${l.key}:after:${t}`, mark => tipBox(tr('Tip'), steps, mark))
        for (const h of hypTips(k)) if (levels[current] === l) once(`${l.key}:${h.key}`, mark => tipBox(tr('Tip'), [h], mark))
      }
    })
    // (in the proof, a character typed while the focus is on a button or nowhere goes to the input line,
    // not lost: after "To the proof ›" or a tap on a key; Enter and Space on a button stay the button's
    // only where there is no line to type in)
    document.addEventListener('keydown', ev => {
      if (ev.key.length !== 1 || ev.ctrlKey || ev.metaKey || ev.altKey || view() !== 'proof' || document.querySelector('.pg-tip-overlay')) return
      const f = document.activeElement
      if (f && f !== document.body && !f.matches('button, a')) return
      const box = levels[current].proof?.input
      if (box && box.offsetParent && !box.disabled) box.focus({ preventScroll: true })
    }, true)
    // ← and → go to the previous and next level (not while typing)
    document.addEventListener('keydown', ev => {
      if (ev.target.closest?.('input, textarea') || ev.altKey || ev.ctrlKey || ev.metaKey || document.querySelector('.pg-tip-overlay')) return
      // → as Next (the Lean proof first); ← back: from the proof to its board, else the level before
      if (ev.key === 'ArrowLeft') { if (view() === 'proof' && !(levels[current] instanceof LeanOnly)) setView('board'); else show(current - 1) }
      if (ev.key === 'ArrowRight' && !next.disabled) goNext()
    })
    try { localStorage.setItem(levelsKey(location.pathname), JSON.stringify(levels.map(l => [l instanceof LeanOnly ? 2 : l.proof ? 1 : 0, l.root.dataset.id]))) } catch {}
    try { if (sessionStorage.getItem('worldTip')) { sessionStorage.removeItem('worldTip'); for (const t of ['intro', 'tip', 'proof-tip']) localStorage.removeItem(`${levels[0].key}:${t}`) } } catch {}
    const fromHash = Number(/^#level-(\d+)$/.exec(location.hash)?.[1] ?? 0) - 1
    show(fromHash >= 0 ? fromHash : Math.max(0, levels.findIndex(l => !done(l))))
    // The stage fills the screen below the header; measured again when the window changes, without
    // scrolling (on phones the window changes when the address bar comes or goes, while one plays).
    let resizing
    const fit = () => {
      const top = stg.getBoundingClientRect().top + window.scrollY
      stg.style.height = `${Math.max(360, window.innerHeight - top - 8)}px`
    }
    window.scrollTo(0, 0)
    fit()
    window.addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(fit, 120) })
  }

  // ---------------------------------------------------------------- the map of the worlds

  // In place of the table of contents: a circle per world, one below the other, with the share of
  // its levels done (board solved, and proof proved where there is one), and lines along the way.
  // How many levels a world has, and which have a proof, is kept when its page is shown, and
  // fetched from its page once otherwise.
  Object.assign(DE, {
    'goals accomplished 🎉': 'Ziele erreicht 🎉', 'Board solved: now prove it in Lean.': 'Spielfeld gelöst: jetzt in Lean beweisen.',
    'Now prove it in Lean.': 'Jetzt in Lean beweisen.', 'To the proof ›': 'Zum Beweis ›', 'Proof': 'Beweis',
    'solved': 'gelöst', 'board solved': 'Spielfeld gelöst', 'no answer in time': 'keine Antwort in der Zeit',
    'One tactic a line, from your inventory: no ";", no "<|>", no "by".': 'Eine Taktik pro Zeile, aus deinem Inventar: kein „;“, kein „<|>“, kein „by“.',
    'Wire from {x} to {y}': 'Leitung von {x} nach {y}', 'Output of {x}': 'Ausgang von {x}', 'Input {i} of {x}': 'Eingang {i} von {x}',
    'Field {t} of {x}': 'Feld {t} von {x}', 'Field {t}: {c}': 'Feld {t}: {c}', 'Row {k} on the board': 'Zeile {k} auf dem Spielfeld',
  })
  Object.assign(DE, { 'Start the game over': 'Spiel neu beginnen', 'Yes, delete': 'Ja, löschen', No: 'Nein',
    'Delete all progress in this browser?': 'Allen Fortschritt in diesem Browser löschen?', Worlds: 'Welten', 'Lexicon': 'Lexikon', '📖 Lexicon': '📖 Lexikon', '▶ Start': '▶ Start', '▶ Continue': '▶ Weiterspielen',
    'Continue: {w}': 'Weiter: {w}' })
  const siteRoot = () => new URL('.', document.baseURI).pathname
  const worldLinks = () => [...document.querySelectorAll('#toc .split-toc.book tr')].map(tr => {
    const a = tr.querySelector('a'); if (!a) return null
    return { a, num: tr.querySelector('.num')?.textContent.trim().replace(/\.$/, '') ?? '', path: new URL(a.href).pathname }
  }).filter(w => w && !/\/Lexicon\/$/.test(w.path))
  // (the version: when levels move between worlds, the cached shapes are read anew)
  const levelsKey = path => `fg:levels46:${path}`
  // the worlds on a side way: which world they come after (not the one above them on the map)
  // The map as a graph, as in verso-nng: each world with the worlds it needs (else the one before it),
  // a branch in a column of its own, the names to the right of the tree.
  // (Multi-Stage Experiments: a side way (until 2026-12-07 from Several Trials, now part of Discrete and Bernoulli), since 2026-12-05;
  // since 2026-12-06 after Binomial, and on to Hypergeometric: Binomial first, then Multi-Stage, then Hypergeometric;
  // since 2026-12-07 after Bernoulli, the user: neither needs Binomial; Hypergeometric after Multi-Stage, since
  // drawing without putting back is a multi-stage experiment (each draw depends on the ones before). Since
  // 2026-12-07 (later) Binomial comes first, with Sequences in it; the side way in the middle column under
  // [0, 1], the user)
  const PREDS = { 'Sets': [], 'Filters': ['Sets'], 'Building': ['Filters'], 'Order': ['Building'], 'Eventually': ['Order'], 'Map': ['Eventually'], 'Continuity': ['Map'], 'Limits': ['Continuity'], 'Theorems': ['Limits'] }
  // (Hypergeometric straight under Binomial since 2026-12-10, the user)
  const COLUMN = {}
  const fetched = new Set()
  function worldMap() {
    const toc = document.querySelector('#toc'), worlds = worldLinks()
    if (!toc || !worlds.length) return
    const info = w => { try { return JSON.parse(localStorage.getItem(levelsKey(w.path))) } catch { return null } }
    // (and once per visit anew: the levels of a world kept from before were stale after levels came in, Map 7 of 13 until
    // the world was opened, a playthrough 2026-12-30)
    const fresh = w => { try { return sessionStorage.getItem(`fg:fresh:${w.path}`) } catch { return '1' } }
    for (const w of worlds) if ((!info(w) || !fresh(w)) && !fetched.has(w.path)) {
      fetched.add(w.path)
      try { sessionStorage.setItem(`fg:fresh:${w.path}`, '1') } catch {}
      fetch(w.a.href.replace(/#.*$/, '')).then(r => r.text()).then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html')
        const roots = [...doc.querySelectorAll('.pg-level')], ids = levelIds(roots)
        const levels = roots.map((r, i) => [r.classList.contains('pg-leanonly') ? 2 : r.dataset.proof ? 1 : 0, ids[i]])
        try { localStorage.setItem(levelsKey(w.path), JSON.stringify(levels)) } catch {}
        worldMap()
      }).catch(() => {})
    }
    const ls = k => { try { return localStorage.getItem(k) } catch { return null } }
    const count = w => {
      const levels = info(w)
      if (!levels) return null
      // (a level in Lean only: solved when its proof is; 2 in the list, 1 a level with a proof, 0 one without)
      moveKeys(w.path, levels.map(l => l[1]))
      return [levels.filter(([kind, id]) => (kind === 2 || ls(`fg:${w.path}:${id}`) === '1') && (!kind || ls(`fg:${w.path}:${id}:proofd`) === '1')).length, levels.length]
    }
    const slug = w => /([^/]+)\/$/.exec(w.path)?.[1] ?? ''
    const r = 16, dx = 36, dy = 54, x0 = 22, y0 = 24
    const col = w => COLUMN[slug(w)] ?? 0
    const cols = Math.max(...worlds.map(col)) + 1
    const at = i => ({ x: x0 + col(worlds[i]) * dx, y: y0 + i * dy })
    const lx = x0 + (cols - 1) * dx + r + 9
    const W2 = 250, H = y0 + (worlds.length - 1) * dy + 30
    const map = svg('svg', { viewBox: `0 0 ${W2} ${H}`, class: 'pg-map' })
    const finished = w => { const c = count(w); return !!(c && c[1] && c[0] === c[1]) }
    // the ways: from each world it needs (a straight line in a column, an S between columns)
    worlds.forEach((w, i) => {
      const preds = PREDS[slug(w)] ?? (i > 0 ? [slug(worlds[i - 1])] : [])
      for (const p of preds) {
        const j = worlds.findIndex(v => slug(v) === p)
        if (j < 0) continue
        // (over more than one row: the S in the first row, then straight down in the column of the world, so
        // that the way does not touch the worlds in between, e.g. Binomial between Bernoulli and Multi-Stage)
        const a = at(j), b = at(i), m = a.y + dy / 2, e = a.y + dy
        map.append(svg('path', { class: 'pg-map-edge' + (finished(worlds[j]) ? ' pg-map-edge-done' : ''),
          d: a.x === b.x ? `M${a.x},${a.y}L${b.x},${b.y}` : `M${a.x},${a.y}C${a.x},${m} ${b.x},${m} ${b.x},${e}L${b.x},${b.y}` }))
      }
    })
    worlds.forEach((w, i) => {
      const { x, y } = at(i), c = count(w), frac = c && c[1] ? c[0] / c[1] : 0
      const name = w.a.textContent.trim()
      const g = svg('a', { href: w.a.getAttribute('href').replace(/#.*$/, ''), class: 'pg-map-world' + (w.path === location.pathname ? ' pg-map-here' : '') + (c && c[0] === c[1] && c[1] ? ' pg-map-done' : '') })
      g.append(svg('title', {}, c ? `${name}: ${c[0]}/${c[1]}` : name))
      g.append(svg('circle', { cx: x, cy: y, r, class: 'pg-map-disc' }))
      if (frac > 0 && frac < 1) {
        const t = 2 * Math.PI * frac, ex = x + r * Math.sin(t), ey = y - r * Math.cos(t)
        g.append(svg('path', { d: `M${x},${y - r} A${r},${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${ex},${ey}`, class: 'pg-map-ring' }))
      }
      // (the worlds before chance have no number: a sign of their own)
      const sign = /Circuits\/$/.test(w.path) ? '∧' : /Discrete\/$/.test(w.path) ? 'P' : /ENNReal\/$/.test(w.path) ? '∞' : /Unit-Interval\/$/.test(w.path) ? 'I' : '•'
      // (the worlds of chance: a sign of their own too; a two-stage tree for the stages, a ring for the coin)
      const SIGNS = { 'Sets': '{ }', 'Filters': '𝓕', 'Building': '𝓟', 'Order': '≤', 'Eventually': '∀ᶠ', 'Map': '→', 'Continuity': '𝓝', 'Limits': 'ℝ', 'Theorems': '±' }
      const ws = slug(w)
      if (ws === 'Bernoulli') g.append(svg('circle', { cx: x, cy: y, r: r - 4, class: 'pg-map-coin' }))
      g.append(svg('text', { x, y: y + 5.5, 'text-anchor': 'middle', class: 'pg-map-n' + (/^Discrete$/.test(ws) ? ' pg-map-bf' : '') }, SIGNS[ws] ?? (/^Discrete$/.test(ws) ? 'P' : w.num || sign)))
      // (a long name in two lines: *Mehrstufige Experimente* does not fit beside the tree)
      const two = name.length > 18 && name.includes(' ') ? [name.slice(0, name.indexOf(' ')), name.slice(name.indexOf(' ') + 1)] : null
      if (two) two.forEach((t, j) => g.append(svg('text', { x: lx, y: y - 8 + 13 * j, class: 'pg-map-name' }, t)))
      else g.append(svg('text', { x: lx, y: y - 1, class: 'pg-map-name' }, name))
      g.append(svg('text', { x: lx, y: two ? y + 18 : y + 13, class: 'pg-map-count' }, c ? `${c[0]}/${c[1]}` : ''))
      map.append(g)
    })
    toc.querySelector('.pg-worlds')?.remove()
    const box = el('div', 'pg-worlds')
    box.append(el('div', 'pg-worlds-title', tr('Worlds')), map)
    const lex = [...document.querySelectorAll('#toc a')].find(a => /\/Lexicon\/$/.test(new URL(a.href).pathname))
    if (lex) {
      const t = el('a', 'pg-map-lexicon' + (new URL(lex.href).pathname === location.pathname ? ' pg-map-here' : ''), tr('📖 Lexicon'))
      t.href = lex.getAttribute('href').replace(/#.*$/, '')
      box.append(t)
    }
    // (reload: an app on the home screen of a phone has no button of its own for it)
    const rl = el('a', 'pg-map-lexicon pg-map-reload', tr('↻ Reload'))
    rl.href = '#'; rl.addEventListener('click', ev => { ev.preventDefault(); location.reload() })
    box.append(rl)
    // (small, under the worlds: who holds the game, and its legal notice, in a box of the game)
    const legal = el('div', 'pg-legal'), imp = el('a', '', tr('Legal notice'))
    imp.href = '#'; imp.addEventListener('click', ev => { ev.preventDefault(); tipBox(tr('Legal notice'), [{ nodes: legalNotice(), full: true }]) })
    // (and who wrote it, for feedback; the user, 2026-12-12)
    const con = el('a', '', tr('Contact'))
    con.href = '#'; con.addEventListener('click', ev => { ev.preventDefault(); tipBox(tr('Contact'), [{ nodes: contactNotice(), full: true }]) })
    legal.append('© 2026 Peter Pfaffelhuber · ', imp, ' · ', con)
    box.append(legal)
    ;(toc.querySelector('.first') ?? toc).prepend(box)
    toc.classList.add('pg-has-map')
  }

  Object.assign(DE, { '↻ Reload': '↻ Neu laden' })
  // A new version of the game, after a deploy: when the page comes back into sight (an app on the home
  // screen has no reload), the game asks the server whether the page has changed; if so, it reloads,
  // in the same level (the progress is in the browser's storage, the level in the address).
  ;(() => {
    if (!/^https?:$/.test(location.protocol)) return
    const stamp = async () => {
      try { const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }); return r.ok ? (r.headers.get('etag') ?? r.headers.get('last-modified')) : null } catch { return null }
    }
    let first = null, at = Date.now()
    stamp().then(x => { first = x })
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden || !first || Date.now() - at < 30000) return
      at = Date.now()
      const now = await stamp()
      if (now && now !== first && !document.hidden) location.reload()
    })
  })()

  // The legal notice (Impressum): the author, at the University of Freiburg (the user, 2026-12-14: no
  // Mathlib Initiative in this game)
  const legalNotice = () => {
    const link = (href, text) => { const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a }
    const p = (...xs) => { const e = el('p'); e.append(...xs); return e }
    return [
      p(el('strong', '', tr('Provider')), el('br'), 'Peter Pfaffelhuber', el('br'), 'Albert-Ludwigs-Universität Freiburg', el('br'),
        'Abteilung für Mathematische Stochastik', el('br'), 'Ernst-Zermelo-Str. 1, 79104 Freiburg'),
      p(el('strong', '', tr('Contact')), el('br'), tr('Email:') + ' ', link('mailto:Peter.pfaffelhuber@stochastik.uni-freiburg.de', 'Peter.pfaffelhuber@stochastik.uni-freiburg.de')),
    ]
  }

  // The contact: the author, and that feedback is welcome
  const contactNotice = () => {
    const p = (...xs) => { const e = el('p'); e.append(...xs); return e }
    const mail = el('a', '', 'Peter.pfaffelhuber@stochastik.uni-freiburg.de'); mail.href = 'mailto:Peter.pfaffelhuber@stochastik.uni-freiburg.de'
    return [
      p(el('strong', '', tr('Author')), el('br'), 'Peter Pfaffelhuber', el('br'), mail),
      p(tr('Feedback is always welcome.')),
    ]
  }
  Object.assign(DE, { 'Author': 'Autor', 'Feedback is always welcome.': 'Rückmeldungen sind immer willkommen.' })

  // The whole game from scratch: all that this browser stored of it (the levels solved, the boards, the
  // proofs) goes; the settings (language, tips, the p of the picture) stay. Asked on the page first.
  function resetControl() {
    const wipe = el('div', 'pg-start-reset'), ask = () => {
      const b = el('button', 'pg-start-reset-button', '⟲ ' + tr('Start the game over')); b.type = 'button'
      b.addEventListener('click', () => {
        const yes = el('button', 'pg-start-reset-yes', tr('Yes, delete')), no = el('button', 'pg-start-reset-no', tr('No'))
        yes.type = no.type = 'button'
        yes.addEventListener('click', () => {
          const root = siteRoot()
          try { for (const k of Object.keys(localStorage)) if (k.startsWith(`fg:${root}`) || k === `fg:last:${root}`) localStorage.removeItem(k) } catch {}
          location.href = root
        })
        no.addEventListener('click', ask)
        wipe.replaceChildren(el('div', 'pg-start-reset-q', tr('Delete all progress in this browser?')), yes, ' ', no)
      })
      wipe.replaceChildren(b)
    }
    ask()
    return wipe
  }

  // The front page: one button, which starts at the first world or goes on where one left off.
  function startButton() {
    if (document.querySelector('.pg-level, .pg-lexicon') || location.pathname.replace(/index\.html$/, '') !== siteRoot()) return
    const first = worldLinks()[0], h1 = document.querySelector('main h1')
    if (!first || !h1) return
    let last = null
    try { last = JSON.parse(localStorage.getItem(`fg:last:${siteRoot()}`)) } catch {}
    const box = el('div', 'pg-start')
    const go = el('a', 'pg-start-button', last ? tr('▶ Continue') : tr('▶ Start'))
    go.href = last?.href ?? first.a.getAttribute('href').replace(/#.*$/, '')
    box.append(go)
    if (last) {
      box.append(el('div', 'pg-start-where', tr('Continue: {w}', { w: last.title })))
      box.append(resetControl())
    }
    h1.after(box)
    // (the probability game has a Galton board here)
    document.documentElement.classList.add('pg-front')
  }

  // The logo of the front page (the user): a Galton board. Balls fall through 8 rows of pegs, at each
  // peg left or right with probability ½, and pile up in the bins as the binomial distribution, the
  // goal of the game; the dashed line is the expected pile. When a bin is full, the board empties and
  // starts again. A tap drops some balls more. Without motion (reduced motion): the piles, at rest.
  Object.assign(DE, { 'A Galton board: balls fall through rows of pegs and pile up as a binomial distribution':
    'Ein Galtonbrett: Kugeln fallen durch Reihen von Nägeln und häufen sich zur Binomialverteilung' })
  function galtonBoard() {
    const N = 8, W = 240, HT = 272, dx = 24, cx = W / 2, top = 30, dy = 18
    const binsTop = top + (N - 1) * dy + 14, floor = HT - 4, br = 4.4, step = 9
    const fits = Math.floor((floor - binsTop) / step), full = fits - 2
    const pmf = [...Array(N + 1)].map((_, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (N - i) / (i + 1); return c / 2 ** N })
    const cv = el('canvas', 'pg-galton'), dpr = Math.min(window.devicePixelRatio || 1, 3)
    cv.width = W * dpr; cv.height = HT * dpr
    cv.setAttribute('role', 'img')
    cv.setAttribute('aria-label', tr('A Galton board: balls fall through rows of pegs and pile up as a binomial distribution'))
    const g = cv.getContext('2d'); g.scale(dpr, dpr)
    const node = (r, k) => [cx + (k - r / 2) * dx, top + r * dy - 7.5]
    const binX = k => cx + (k - N / 2) * dx
    const ball = (x, y) => { g.beginPath(); g.arc(x, y, br, 0, 2 * Math.PI); g.fill() }
    let balls = [], landed = Array(N + 1).fill(0), taken = Array(N + 1).fill(0), phase = 'run', wait = 0, next = 0, fade = 1
    const draw = () => {
      g.clearRect(0, 0, W, HT)
      g.lineCap = 'round'
      // the funnel, the bins and the pegs
      g.strokeStyle = '#2b3a55'; g.lineWidth = 2
      g.beginPath(); g.moveTo(cx - 24, 1); g.lineTo(cx - 6, 14); g.moveTo(cx + 24, 1); g.lineTo(cx + 6, 14); g.stroke()
      g.strokeStyle = '#92a2c1'; g.lineWidth = 1.5; g.beginPath()
      for (let k = 0; k <= N + 1; k++) { const x = binX(k) - dx / 2; g.moveTo(x, binsTop); g.lineTo(x, floor) }
      g.moveTo(binX(0) - dx / 2, floor); g.lineTo(binX(N) + dx / 2, floor); g.stroke()
      g.fillStyle = '#2b3a55'
      for (let r = 0; r < N; r++) for (let k = 0; k <= r; k++) { g.beginPath(); g.arc(cx + (k - r / 2) * dx, top + r * dy, 2.6, 0, 2 * Math.PI); g.fill() }
      // the expected piles, for as many balls as have landed
      const total = landed.reduce((a, b) => a + b, 0)
      if (total) {
        g.save(); g.globalAlpha = 0.45 * fade; g.setLineDash([3, 3]); g.strokeStyle = '#2b3a55'; g.lineWidth = 1.2; g.beginPath()
        pmf.forEach((p, k) => { const y = Math.max(binsTop - 4, floor - total * p * step); k ? g.lineTo(binX(k), y) : g.moveTo(binX(k), y) })
        g.stroke(); g.restore()
      }
      g.fillStyle = '#3f5378'
      g.globalAlpha = fade
      landed.forEach((c, k) => { for (let h = 0; h < Math.min(c, fits); h++) ball(binX(k), floor - br - h * step) })
      g.globalAlpha = 1
      for (const b of balls) {
        const s = b.s, x = b.x0 + (b.x1 - b.x0) * s
        const y = b.fall ? b.y0 + (b.y1 - b.y0) * s * s : b.y0 + (b.y1 - b.y0) * s - (b.r > 0 ? 5 * Math.sin(Math.PI * s) : 0)
        ball(x, y)
      }
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      landed = pmf.map(p => Math.round(p / pmf[N / 2] * full)); draw(); return cv
    }
    const hop = (b, r, k, from) => { const [x1, y1] = node(r, k); Object.assign(b, { r, k, x0: from[0], y0: from[1], x1, y1, s: 0, dur: r ? 170 : 240, fall: false }) }
    const spawn = () => { const b = {}; hop(b, 0, 0, [cx, 3]); balls.push(b) }
    const arrive = b => {
      if (b.fall) { landed[b.k]++; b.done = true }
      else if (b.r < N) hop(b, b.r + 1, b.k + (Math.random() < 0.5 ? 0 : 1), [b.x1, b.y1])
      else {
        const h = taken[b.k]++
        if (h >= fits) { b.done = true; return }
        if (h + 1 >= full) phase = 'full'
        const y = floor - br - h * step
        Object.assign(b, { x0: b.x1, y0: b.y1, y1: y, s: 0, dur: 110 + (y - b.y1) * 2.4, fall: true })
      }
    }
    cv.addEventListener('click', () => { if (phase === 'run') for (let i = 0; i < 6; i++) setTimeout(spawn, i * 80) })
    let last = 0
    const frame = t => {
      if (!cv.isConnected) return
      const dt = Math.min(50, last ? t - last : 16); last = t
      for (const b of balls) { b.s = Math.min(1, b.s + dt / b.dur); if (b.s >= 1) arrive(b) }
      balls = balls.filter(b => !b.done)
      if (phase === 'run' && (next -= dt) <= 0) { spawn(); next = 220 + Math.random() * 140 }
      if (phase === 'full' && !balls.length && (wait += dt) > 1600) phase = 'fade'
      if (phase === 'fade' && (fade -= dt / 700) <= 0) {
        landed.fill(0); taken.fill(0); fade = 1; wait = 0; phase = 'run'
      }
      draw()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
    return cv
  }

  // ---------------------------------------------------------------- the lexicon

  // Every tactic and rule that a level brings; the same texts as in the tips. (This game has no
  // circuits, so none of the probability game's building blocks.)
  Object.assign(DE, {
    'Building blocks of the circuits': 'Bausteine der Schaltpläne', 'Tactics and rules': 'Taktiken und Regeln',
    'Rules': 'Regeln', 'Your lemmas': 'Deine Lemmas',
  })
  function lexicon() {
    const box = document.querySelector('.pg-lexicon')
    if (!box) return
    const parts = []
    {
      parts.push(el('h2', '', tr('Tactics and rules')))
      // what the levels bring (FilterGame/Level.lean)
      let items = new Set()
      try { items = new Set(JSON.parse(box.dataset.items ?? '[]')) } catch {}
      const shown = INVENTORY.filter(i => items.has(i.name))
      for (const [kind, title] of [['tactic', tr('Tactics')], ['rule', tr('Rules')], ['lemma', tr('Your lemmas')]]) {
        const items = shown.filter(i => i.kind === kind)
        if (!items.length) continue
        parts.push(el('h3', '', title))
        for (const it of items) {
          const card = el('div', 'pg-tip-item')
          const text = LANG === 'de' ? it.de ?? it.deb : it.en ?? it.enb
          card.append(el('b', '', it.name + ' '), el('code', 'pg-inv-sig', it.sig ?? ''), el('div', '', text ?? ''))
          parts.push(card)
        }
      }
    }
    box.replaceChildren(...parts)
  }

  function init() {
    try {
      applyLang()
      translatePage()
      languageSwitch()
      homeButton()
      stage()
      lexicon()
      startButton()
      worldMap()
    } finally { requestAnimationFrame(booted) }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()

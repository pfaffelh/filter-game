/-!
# The rules of the filter game

The context in which the levels are proved (base: Mathlib's filters and the topology of `ℝ`,
`import Mathlib.Topology.Instances.Real.Lemmas` and `import Mathlib.Order.Filter.AtTopBot.Archimedean`,
the latter for `tendsto_natCast_atTop_atTop`). Most statements are
Mathlib's own, with Mathlib's names: the game unlocks them one after another, the player proves
many of them first. What Mathlib does not have (the sets of sets from which the player builds the
first filters) is defined here, in `FilterGame`.
-/

open Filter Set
open scoped Topology

/-! The goals with what hovering over their parts shows (for the game's goal display: the bridge,
`server/bridge.py`, asks for them after a proof with the tactic `game_hovers`). As in the Lean Game
Server (`GameServer/CheckProof/Hovers.lean`) and VS Code's infoview: each part of a goal with its
type, its form with the implicit arguments, and the docstring of its constant. -/

namespace FilterGame.Hovers
open Lean Elab Tactic Meta Widget

/-- Constants written with notation (`+`, `=`, a numeral, …): for them the popup has no explicit form. -/
def notations : List Name :=
  [``HAdd.hAdd, ``HSub.hSub, ``HMul.hMul, ``HDiv.hDiv, ``HPow.hPow, ``Neg.neg, ``Inv.inv, ``OfNat.ofNat,
   ``Eq, ``Ne, ``LE.le, ``LT.lt, ``GE.ge, ``GT.gt, ``Iff, ``And, ``Or, ``Not, ``Membership.mem]

/-- What hovering over a part shows: its type, its form with the implicit arguments, the first
paragraph of the docstring of its constant, and the constant. -/
def popup (ti : TermInfo) : MetaM (Option Json) :=
  withLCtx ti.lctx {} do
    try
      let e ← instantiateMVars ti.expr
      let ty ← try pure (some (toString (← ppExpr (← inferType e)))) catch _ => pure none
      let c := e.getAppFn.constName?
      -- (the explicit form with `_` for instances; not for numbers and the operations with notation,
      -- whose explicit form only lists the types: `@HAdd.hAdd ℝ ℝ ℝ _ a b`)
      let plain := c.any fun n => notations.contains n || e.isRawNatLit
      let ex ← if plain then pure none else
        some <$> toString <$> withOptions (fun o => (pp.explicit.set o true).setBool `pp.instances false) (ppExpr e)
      let doc ← match c with
        | some n => pure ((← findDocString? (← getEnv) n).map fun d => (d.splitOn "\n\n").head!)
        | none => pure none
      return some (Json.mkObj [("type", toJson ty), ("expr", toJson ex), ("doc", toJson doc),
        ("name", toJson (c.map toString))])
    catch _ => return none

/-- The text of `c` as JSON (`{text}`, `{append}`, `{tag: [i, …]}`), each tag an index into the hovers. -/
partial def encode (c : CodeWithInfos) : StateT (Array Json × Std.HashMap String Nat) MetaM Json := do
  match c with
  | .text t => return Json.mkObj [("text", t)]
  | .append cs => return Json.mkObj [("append", Json.arr (← cs.mapM encode))]
  | .tag i sub =>
    let inner ← encode sub
    let some (ti : TermInfo) := (match i.info.val.info with
      | .ofTermInfo ti => some ti | .ofDelabTermInfo d => some d.toTermInfo | _ => none) | return inner
    let hover ← liftM (popup ti)
    let some h := hover | return inner
    let key := h.compress
    let (hs, keys) ← get
    let idx ← match keys[key]? with
      | some k => pure k
      | none => do set (hs.push h, keys.insert key hs.size); pure hs.size
    return Json.mkObj [("tag", Json.arr #[toJson idx, inner])]

/-- The name of a hypothesis as the goal shows it (`x✝` for an inaccessible one). -/
def shown (n : Name) : String :=
  if n.hasMacroScopes then toString n.eraseMacroScopes ++ "✝" else toString n

/-- For each goal: its case, its hypotheses (names of the same type together, as Lean prints a goal)
and its target; and the hovers. As JSON in an info message. -/
elab "game_hovers" : tactic => do
  let mut goals : Array Json := #[]
  let mut st : Array Json × Std.HashMap String Nat := (#[], {})
  for g in ← getGoals do
    let (j, st') ← g.withContext do
      -- (the names as Lean prints the goal, h✝ for a hidden h, as `ppGoal` does: else the text of the hovers
      -- was not the goal's and the game showed no hovers, the user 2026-12-28)
      let lctx : LocalContext := Id.run <| (← getLCtx).sanitizeNames.run' { options := (← getOptions) }
      let mut hyps : Array (Array String × Expr × Option Expr) := #[]
      for d in lctx do
        if d.isImplementationDetail then continue
        let ty ← instantiateMVars d.type
        let v ← d.value?.mapM instantiateMVars
        match hyps.back? with
        | some (ns, t, none) =>
          if v.isNone && t == ty then hyps := hyps.pop.push (ns.push (shown d.userName), t, none)
          else hyps := hyps.push (#[shown d.userName], ty, v)
        | _ => hyps := hyps.push (#[shown d.userName], ty, v)
      let run : StateT (Array Json × Std.HashMap String Nat) MetaM Json := do
        let mut hs : Array Json := #[]
        for (ns, t, v) in hyps do
          let tj ← encode (← liftM (ppExprTagged t))
          let vj ← v.mapM fun v => do encode (← liftM (ppExprTagged v))
          hs := hs.push (Json.mkObj [("names", toJson ns), ("type", tj), ("value", toJson vj)])
        let target ← encode (← liftM (ppExprTagged (← instantiateMVars (← g.getType))))
        let case := (← g.getTag).eraseMacroScopes
        return Json.mkObj [("case", toJson (if case.isAnonymous then none else some (toString case))),
          ("hyps", Json.arr hs), ("type", target)]
      withLCtx lctx (← getLocalInstances) (run.run st)
    goals := goals.push j
    st := st'
  logInfo m!"{(Json.mkObj [("goals", Json.arr goals), ("hovers", Json.arr st.1)]).compress}"

end FilterGame.Hovers

/-- `by_cases h : a = b`: the second case gets `h : a ≠ b`, not `h : ¬a = b` (the user, 2026-12-29: a rule with
`≠`, as `Submodule.ne_bot_iff`, then rewrites `h`; `rw` does not see `¬a = b` as `a ≠ b`). -/
macro_rules
  | `(tactic| by_cases $h:ident : $a = $b) =>
    `(tactic| open Classical in refine (dite ($a = $b) (fun $h : $a = $b => ?pos) (fun $h : $a ≠ $b => ?neg)))


namespace FilterGame

/-! ## Building filters: the sets of sets of three filters

Each is a set of subsets; the player proves the three axioms of a filter for it and then puts the
filter together. -/

section build
variable {α : Type*}

/-- The sets that contain `X`: they make the principal filter `𝓟 X`. -/
def principalSets (X : Set α) : Set (Set α) := {t | X ⊆ t}

/-- Given: what `t ∈ 𝓟ˢ X` means. -/
theorem mem_principalSets {X t : Set α} : t ∈ principalSets X ↔ X ⊆ t := Iff.rfl

theorem univ_mem_principalSets (X : Set α) : univ ∈ principalSets X := by
  rw [mem_principalSets]
  exact subset_univ X

theorem principalSets_of_superset {X U V : Set α} (hU : U ∈ principalSets X) (hUV : U ⊆ V) :
    V ∈ principalSets X := by
  rw [mem_principalSets] at hU ⊢
  exact Subset.trans hU hUV

theorem inter_mem_principalSets {X U V : Set α} (hU : U ∈ principalSets X) (hV : V ∈ principalSets X) :
    U ∩ V ∈ principalSets X := by
  rw [mem_principalSets] at hU hV ⊢
  exact subset_inter hU hV

/-- The sets whose complement is finite: they make the cofinite filter. -/
def cofiniteSets (α : Type*) : Set (Set α) := {s | sᶜ.Finite}

/-- Given: what `s ∈ cofiniteˢ α` means. -/
theorem mem_cofiniteSets {s : Set α} : s ∈ cofiniteSets α ↔ sᶜ.Finite := Iff.rfl

theorem univ_mem_cofiniteSets : (univ : Set α) ∈ cofiniteSets α := by
  rw [mem_cofiniteSets, compl_univ]
  exact finite_empty

theorem cofiniteSets_of_superset {U V : Set α} (hU : U ∈ cofiniteSets α) (hUV : U ⊆ V) :
    V ∈ cofiniteSets α := by
  rw [mem_cofiniteSets] at hU ⊢
  apply Finite.subset hU
  rw [compl_subset_compl]
  exact hUV

theorem inter_mem_cofiniteSets {U V : Set α} (hU : U ∈ cofiniteSets α) (hV : V ∈ cofiniteSets α) :
    U ∩ V ∈ cofiniteSets α := by
  rw [mem_cofiniteSets] at hU hV ⊢
  rw [compl_inter]
  exact Finite.union hU hV

end build

/-- The sets of natural numbers that contain everything from some `a` on: they make `atTop`. -/
def atTopSets : Set (Set ℕ) := {s | ∃ a, ∀ b, a ≤ b → b ∈ s}

/-- Given: what `s ∈ atTopˢ` means. -/
theorem mem_atTopSets {s : Set ℕ} : s ∈ atTopSets ↔ ∃ a, ∀ b, a ≤ b → b ∈ s := Iff.rfl

theorem univ_mem_atTopSets : univ ∈ atTopSets := by
  rw [mem_atTopSets]
  use 0
  intro b hb
  exact mem_univ b

theorem atTopSets_of_superset {U V : Set ℕ} (hU : U ∈ atTopSets) (hUV : U ⊆ V) : V ∈ atTopSets := by
  rw [mem_atTopSets] at hU ⊢
  obtain ⟨a, ha⟩ := hU
  use a
  intro b hb
  exact hUV (ha b hb)

theorem inter_mem_atTopSets {U V : Set ℕ} (hU : U ∈ atTopSets) (hV : V ∈ atTopSets) :
    U ∩ V ∈ atTopSets := by
  rw [mem_atTopSets] at hU hV ⊢
  obtain ⟨a, ha⟩ := hU
  obtain ⟨c, hc⟩ := hV
  use max a c
  intro b hb
  rw [mem_inter_iff]
  constructor
  exact ha b (le_trans (le_max_left a c) hb)
  exact hc b (le_trans (le_max_right a c) hb)

/-! The game writes the three sets of sets as Mathlib's filters with a `ˢ` ("the sets of"):
`𝓟ˢ X`, `cofiniteˢ α`, `atTopˢ`. (Mathlib's `𝓟 X`, `cofinite`, `atTop` are the finished filters.) -/
notation:max "𝓟ˢ " X:max => principalSets X
notation:max "cofiniteˢ " α:max => cofiniteSets α
notation "atTopˢ" => atTopSets

/-! ## The image of a filter, by hand (world *Map and Limit*): the sets whose preimage is in `F`;
Mathlib's `map m F` is this filter. -/

section map
variable {α β : Type*}

/-- The sets whose preimage under `m` is in `F`: they make the image filter `map m F`. -/
def mapSets (F : Filter α) (m : α → β) : Set (Set β) := {s | m ⁻¹' s ∈ F}

/-- Given: what `s ∈ mapˢ F m` means. -/
theorem mem_mapSets {F : Filter α} {m : α → β} {s : Set β} : s ∈ mapSets F m ↔ m ⁻¹' s ∈ F := Iff.rfl

theorem univ_mem_mapSets (F : Filter α) (m : α → β) : univ ∈ mapSets F m := by
  rw [mem_mapSets, preimage_univ]
  exact univ_mem

theorem mapSets_of_superset {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapSets F m) (hUV : U ⊆ V) :
    V ∈ mapSets F m := by
  rw [mem_mapSets] at hU ⊢
  exact mem_of_superset hU (preimage_mono hUV)

theorem inter_mem_mapSets {F : Filter α} {m : α → β} {U V : Set β} (hU : U ∈ mapSets F m)
    (hV : V ∈ mapSets F m) : U ∩ V ∈ mapSets F m := by
  rw [mem_mapSets] at hU hV ⊢
  rw [preimage_inter]
  exact inter_mem hU hV

end map

notation:max "mapˢ " F:max m:max => mapSets F m

/-! ## Statements a level proves that Mathlib has not (or not under the game's imports) -/

/-- The even numbers are not in `atTop`: they do not contain everything from some `N` on (world
*Eventually*). -/
theorem evens_notMem_atTop : {n : ℕ | n % 2 = 0} ∉ (atTop : Filter ℕ) := by
  intro h
  rw [mem_atTop_sets] at h
  obtain ⟨N, hN⟩ := h
  have h1 := hN (2 * N + 1) (by omega)
  rw [mem_ofPred_eq] at h1
  omega

/-- `1 / n → 0` (world *Limit Theorems*; Mathlib's, in `Mathlib.Analysis.SpecificLimits.Basic`, which
the game does not import). -/
theorem tendsto_one_div_atTop_nhds_zero_nat : Tendsto (fun n : ℕ => 1 / (n : ℝ)) atTop (𝓝 0) := by
  simp only [one_div]
  exact tendsto_inv_atTop_zero.comp tendsto_natCast_atTop_atTop

/-- `1 / (n + 1) → 0` (as the one before). -/
theorem tendsto_one_div_add_atTop_nhds_zero_nat :
    Tendsto (fun n : ℕ => 1 / ((n : ℝ) + 1)) atTop (𝓝 0) := by
  have h := tendsto_one_div_atTop_nhds_zero_nat.comp (tendsto_add_atTop_nat 1)
  simp only [Function.comp_def, Nat.cast_add, Nat.cast_one] at h
  exact h

/-! ## Continuity: the bridge between `ε`-`δ` and filters (Mathlib's `Metric.continuousAt_iff`,
with an explicit `y`) -/

/-- Given: continuity at `x` is the `ε`-`δ` statement. -/
theorem continuousAt_iff_eps_delta (f : ℝ → ℝ) (x : ℝ) :
    ContinuousAt f x ↔ ∀ ε > 0, ∃ δ > 0, ∀ y, dist y x < δ → dist (f y) (f x) < ε := by
  exact Metric.continuousAt_iff

end FilterGame

open FilterGame

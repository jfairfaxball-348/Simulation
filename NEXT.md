# Next research session

## B003 — Operation Causal Debt (priority 1)

Start with [AGENTS.md](AGENTS.md), [B001–B002](research/workstreams/buffering/2026-12-14-B001-B002.md), and the [seeded baseline](experiments/buffering/butterfly-baseline.js). Run the baseline and compare with its committed JSON. Earlier hybrid numbers are unverified.

Objective: determine whether a single unwitnessed falling-tree event can be simulated at lower total resource cost by deferring microscopic history without losing causal or observational consistency.

1. Specify a finite local acoustic model, initially a stable linear discrete wave equation with explicit initial/boundary conditions and a local impulse. State finite propagation speed, physical units or nondimensionalisation, and appropriate discrete energy invariant or balance. Use this same model for all engines; later add controlled nonlinearity/chaos.
2. Implement A (full evolution), B (exact deferred cone evaluation, plus a direct linear propagator if tractable), C (coarse background and fine conditional/reconstructed details). Ensure C respects the original propagation limit and all stored observations. Do not compare different physical laws without clearly labelling the approximation.
3. Pre-register query schedules: fallen-tree endpoint proxy; one sound sensor; delayed retrieval of a recording fixed when created; multiple correlated recordings; residual environmental proxy; remote perturbation; adaptive queries and deliberate interventions. Use a physically specified recorder and local coupling. Run identical initial states, priors and interventions. Compare exact paths separately from joint conditional/interventional distributions.
4. Measure update counts, arithmetic work, wall time, peak memory, retained state, query latency, cumulative cost and reconstruction overhead, including bookkeeping and random draws. Include repeated queries, cold/warm caches and dense observation as controls. Define causal debt operationally relative to an already resolved reference checkpoint.
5. Verify linear analytic control, causal support (no early arrival), energy balance, fixed-record consistency, query-order invariance in law, cross-sensor correlations, intervention responses and deterministic reproducibility. Use predeclared numerical tolerances, multiple seeds, uncertainty intervals and tests of joint laws; matching marginal histograms is insufficient.
6. Vary horizon, observation density, distance, coupling/nonlinearity and precision. Identify at least one break-even regime or scoped obstruction, or explain why measurements cannot yet establish it. If C fails, repair or change the representation (e.g. local boundary summaries, delayed conditional sampling, exact linear shortcuts) rather than weakening the acceptance criteria.

Deliver actual executed code, machine-readable outputs, tests and a checkpoint with equations, assumptions, evidence labels, counterexamples, limits and next best move. Commit scoped changes to the repository. Never claim universal conclusions from a toy model.

Secondary queue: exact deferred random-walk bridge and Rule 90 benchmarks; derive information lower bounds for families of recording/query policies; identify mixing conditions sufficient for approximate interventional equivalence; eventually investigate quantum-compatible models only after the classical contract is clear.

# Simulation

**An open-ended research programme into the simulation hypothesis, the computational foundations of reality, and the limits of observational knowledge.**

> Giving up is not an option. Changing approach is.

## Purpose

Could the observable universe be instantiated by an underlying computational or other generative process? If so, what could an observer inside that universe establish about its implementation? Are there physically meaningful distinctions between a simulated universe and one described by the same laws without an external substrate?

This repository exists to investigate those questions seriously, systematically and without a predetermined end date.

The simulation hypothesis is neither assumed to be true nor dismissed because it is difficult to test. The objective is to develop rigorous models, derive consequences, design discriminating tests where possible, and establish precise limits on what can be inferred where tests are impossible.

The programme is not committed to proving that we live in a simulation. It is committed to understanding the question as deeply as possible.

## Research objectives

- Formalise competing versions of the simulation hypothesis and their assumptions.
- Identify necessary conditions, mathematical consequences and possible observational signatures of particular models.
- Determine whether those signatures distinguish simulation models from ordinary physical explanations.
- Develop computational experiments, formal arguments and reproducible analysis of appropriate scientific data.
- Establish no-go results, equivalences, constraints and limits on distinguishability.
- Combine findings across disciplines into progressively stronger models and questions.

## Initial research workstreams

These are starting directions, not established findings or a closed list of permitted investigations.

| ID | Workstream | Central question |
| --- | --- | --- |
| S01 | Formal foundations and identifiability | Under what assumptions could an embedded observer distinguish an implemented universe from an observationally equivalent alternative? |
| S02 | Computational physics and emergence | What local rules or computational models reproduce particular properties of known physical laws, and where do they fail? |
| S03 | Information and resource constraints | What conditional bounds follow if an underlying implementation has finite memory, processing capacity or communication bandwidth? |
| S04 | Quantum mechanics and computation | Can particular computational architectures reproduce quantum predictions, including correlations, interference and contextuality, without introducing excluded deviations? |
| S05 | Spacetime, symmetry and cosmology | What observable consequences would specific discrete, continuous or hybrid substrate models have, and how do these compare with existing physical constraints? |
| S06 | Statistical inference and empirical testing | Which candidate signatures can be distinguished from conventional physics, noise, selection effects and instrumental artefacts using reproducible tests? |
| S07 | Observer selection and philosophy | How do anthropic reasoning, reference classes, priors and epistemic assumptions affect simulation arguments? |
| S08 | Synthesis and model construction | Can insights from independent workstreams be combined into coherent, quantitatively specified and testable models? |

The programme may draw on theoretical physics, computer science, mathematical logic, information theory, complexity theory, probability, statistics, cosmology and philosophy. New workstreams should emerge from substantive results rather than novelty alone.

## Research methodology

Every substantive investigation should follow the operating charter in [AGENTS.md](AGENTS.md).

1. **Formulate.** Define a specific question or model, its assumptions, competing explanations and success criteria.
2. **Investigate.** Perform actual mathematical, computational, empirical or philosophical work appropriate to the question.
3. **Verify.** Test the result against controls, known theory, counterexamples and independent checks.
4. **Record.** Preserve evidence, code, derivations, limitations and negative results.
5. **Synthesise.** Identify relationships with other investigations and opportunities for stronger results.
6. **Develop.** Select and pursue the most informative next step, pivoting when an approach is exhausted.

A negative result is valuable when it excludes a model, exposes an assumption, constrains a parameter or clarifies a limit. A failed implementation is not automatically a universal impossibility result. Conversely, repeated failure does not justify insulating a hypothesis from falsification.

### Standards of evidence

| Evidence type | What it can establish |
| --- | --- |
| Formal proof | A conclusion conditional on explicitly stated assumptions. |
| Computational experiment | Reproducible behaviour of a specified model, algorithm or finite test case. |
| Empirical analysis | Measured support for or against specified predictions, subject to uncertainty and alternatives. |
| Philosophical argument | Consequences of premises, including assumptions about probability, observation and ontology. |
| Speculation or analogy | Motivation for a future investigation; not evidence of simulation. |

A simulation model reproducing an observed phenomenon does not by itself show that the phenomenon is simulated. A novel physical effect, if established, would not by itself identify an external simulator. Personal experiences and coincidences are not scientific tests of this hypothesis.

Prefer predictions made before data inspection, explicit null models, appropriate uncertainty estimates, independent replication and lawful, ethically appropriate research methods. Do not infer numerical probabilities that reality is simulated without a defensible model, prior and likelihood.

## Proposed repository structure

The repository will grow as research is undertaken. The following is the intended organisation, not a claim that these directories or research artefacts already exist.

```text
Simulation/
├── README.md                 # Programme overview
├── AGENTS.md                 # Standing research and agent instructions
├── research/
│   ├── hypotheses/           # Model definitions and hypothesis register
│   ├── workstreams/          # Investigations and session checkpoints
│   ├── results/              # Verified findings and derivations
│   ├── exclusions/           # Refutations, limitations and negative results
│   └── synthesis/            # Cross-workstream developments
├── experiments/              # Reproducible computational experiments
├── data/                     # Permitted datasets or provenance manifests
├── references/               # Annotated bibliography and source records
└── NEXT.md                   # Prioritised research queue
```

Create directories and registers as they become useful. Preserve source provenance, document software dependencies and record experimental configurations. Avoid committing restricted datasets or unnecessary large files.

### Research continuity

Each investigation should have an identifier and a checkpoint containing its objective, assumptions, methods, evidence, status, limitations and next best action. Hypotheses should be tracked separately from findings, with clear distinctions between proposed, tested, constrained, refuted and unresolved models.

Agents working independently should share their results through the repository, check relevant prior work before starting and independently verify consequential claims. A new session should inherit the accumulated evidence, not restart the argument from scratch.

## Initial research direction

The active first investigation is **B001–B003: buffering, the butterfly constraint and causal debt**, spanning S01, S02, S03, S06 and S08. It compares three engines on the same grounding event: continuous evolution, exact deferred evolution, and hybrid coarse/fine evolution. See the [B001–B002 checkpoint](research/workstreams/buffering/2026-12-14-B001-B002.md), [reproducible benchmark](experiments/buffering/butterfly-baseline.js) and [next session](NEXT.md).

A complementary foundational investigation is **S01: observational distinguishability**.

Specify a class of underlying implementations, the observations available to an embedded observer, and competing models. Derive conditions under which their observable distributions coincide and conditions under which a discriminating experiment could exist. Test the framework using simple finite computational examples, then identify which additional assumptions would make a simulation model empirically vulnerable.

This complementary direction remains open. Other workstreams may proceed in parallel, and the order may change when a more informative opportunity emerges.

## Current status

**B004 completed: autonomous nonlinear boundary ledgers and causal bankruptcy.**

B001–B002 established restricted deferred histories and geometric causal-cone costs. [B003](research/workstreams/buffering/2026-12-14-B003.md) established a linear Green-function hybrid, causal-debt bounds and nonlinear superposition failure; the [Gaussian extension](research/workstreams/buffering/2026-12-14-B003-gaussian.md) demonstrated exact conditional sampling for a restricted prior. [B004](research/workstreams/buffering/2026-12-14-B004.md) establishes an exact nonlinear regional ledger under structured backgrounds, proves a boundary-information obstruction and fixed-horizon replay promotion guarantee, and tests active environmental records, a controlled chaotic-map extension and adversarial historical queries. Independent backgrounds and exhaustive historical queries can erase or reverse savings. B005 targets local causal equivalence and online liability management. No empirical detection of a simulated universe is claimed.

### Complementary workstream: Statistical Blind Spot

[SBS001 — Operation Statistical Blind Spot](research/workstreams/statistical-blind-spot/2026-12-14-SBS001.md) inverts the buffering question: can an embedded observer detect a specific omitted physical dependency? A toy rotating-coin model demonstrates controlled amplification and conditional tests that distinguish an omission-only surrogate despite equal pooled outcomes. Exact statistical kernels and consistent conditional replay are counterexamples to universal detectability. Derived transcript KL/TV bounds clarify cumulative observation budgets. SBS002 develops realistic control/noise constraints and conditional audit strategies; no real-world simulation signature has been established.

[SBS002 — Operation Conditional Audit](research/workstreams/statistical-blind-spot/2026-12-14-SBS002.md) executed hidden-parity discovery and matched context-transfer experiments. A literal-key adaptive shortcut failed under nuisance-context variation; canonical-key repair and exact effective kernels are negative controls. Information-theoretic bounds distinguish dependency identification from detection. SBS003 tests learned invariances and witness commitments; no real coin measurements or evidence of simulation.

[SBS002 calibration-rank companion](research/workstreams/statistical-blind-spot/2026-12-14-SBS002-calibration-rank.md) independently tests hidden-parity discovery, global reversal and exact calibration ambiguity; complements context transfer.

[SBS003 — Operation Context Invariance](research/workstreams/statistical-blind-spot/2026-12-15-SBS003.md) executed finite learned-alias calibration, sequential reference probes and a 2.7M-trial witness-threshold sweep. Exact alias ambiguity persists under unlimited familiar training; targeted witnesses give sharp commitment incompatibility bounds. Synthetic only; physical and resource benchmarks remain open.

## Long-term commitment

The broad simulation hypothesis may contain formulations that cannot be distinguished from alternative descriptions by any available observation. That possibility is itself a research question: establish the exact assumptions, scope and consequences of the limitation, and investigate narrower or different formulations where meaningful.

If one model fails, preserve the result and move to a better question. If a technique stalls, change the technique. If several independent lines produce partial results, seek a synthesis. If a proposition is genuinely disproved, accept the proof and build from it.

**Persistence applies to the pursuit of understanding, not to the defence of a particular belief.**

There is no predetermined completion date. Each authorised research session is finite, but the programme can continue as long as meaningful questions remain and the owner chooses to pursue them.


### Independent workstream: Empty Watch
[EW002 — Operation Causal Isolation](research/workstreams/empty-watch/2026-12-15-EW002.md) develops the EW001 information-deficit framework, finite-sample Hamming-ball leakage bound and executed hidden-channel/selection controls. No natural Watch C or empirical simulation evidence.


### Empty Watch substream: Lost Memory
[LM001 — Operation Lost Memory](research/workstreams/lost-memory/2026-12-15-LM001.md) derives conditional fragmentation capacity and fractional geometry bounds, analyses published aggregate planarian familiarity outcomes, and executes six digital memory architectures plus exact-coupled control. [Literature and data register](research/workstreams/lost-memory/literature.md). No certified biological information deficit or empirical simulation evidence.


## EW003 — Causal Object checkpoint
The [quantum-switch audit](research/workstreams/empty-watch/2026-12-15-EW003-causal-object.md) reproduces the DRF bound 1.75 and constructs a noisy conventional quantum model matching all three reported aggregate terms. Full empirical tensor audit blocked on Dryad download; model tensors and executed LP code preserved. Watch A for aggregate/ideal, B for full tensor; no natural Watch C. Existing Physical Leakage Audit remains separate.


## EW004 — NIST aggregate cross-check
[EW004](research/workstreams/empty-watch/2026-12-15-EW004.md): Dryad and event binaries inaccessible; two published aggregations of the NIST experiment audited. The largest no-signalling residual (2.59 sigma in Gill) falls to 0.37 sigma in primary Table S-II; fixed-efficiency quantum model matches stationary NS fit. No Watch C. Code and data summary in experiments/empty-watch/nist-bell/.

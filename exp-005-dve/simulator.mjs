const POLICIES = Object.freeze({
  check_once: { checks: 0 },
  evidence_only: { checks: 1 },
  authority_only: { checks: 1 },
  multiversion_occ: { checks: 5 },
  dve_no_verifier: { checks: 8 },
  dve: { checks: 9 }
});

const DEFAULT_RATES = Object.freeze({
  evidenceVersionChange: 0.08,
  evidenceExpiry: 0.025,
  authorityRevocation: 0.035,
  authorityEpochChange: 0.015,
  policyVersionChange: 0.02,
  resourceScopeChange: 0.01,
  preconditionChange: 0.045,
  envelopeExpiry: 0.02,
  fencingTokenStale: 0.01,
  currentStateUnavailable: 0.01,
  ambiguousReceiptRetry: 0.02,
  partialSideEffect: 0.025
});

function randomSource(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function sampleEpisode(random, rates) {
  const events = Object.fromEntries(Object.entries(rates).map(([key, probability]) => [key, random() < probability]));
  const invalid = events.evidenceVersionChange || events.evidenceExpiry ||
    events.authorityRevocation || events.authorityEpochChange ||
    events.policyVersionChange || events.resourceScopeChange ||
    events.preconditionChange || events.envelopeExpiry || events.fencingTokenStale;
  return { events, invalid };
}

function rejects(policy, episode) {
  const e = episode.events;
  if (policy === "check_once") return false;
  if (policy === "evidence_only") return e.evidenceVersionChange || e.evidenceExpiry;
  if (policy === "authority_only") return e.authorityRevocation || e.authorityEpochChange;
  if (policy === "multiversion_occ") {
    return e.currentStateUnavailable || e.evidenceVersionChange ||
      e.authorityRevocation || e.authorityEpochChange ||
      e.policyVersionChange || e.resourceScopeChange || e.preconditionChange;
  }
  if (policy === "dve_no_verifier" || policy === "dve") {
    return e.currentStateUnavailable || e.evidenceVersionChange || e.evidenceExpiry ||
      e.authorityRevocation || e.authorityEpochChange || e.policyVersionChange ||
      e.resourceScopeChange || e.preconditionChange || e.envelopeExpiry ||
      e.fencingTokenStale;
  }
  throw new Error("Unknown policy: " + policy);
}

function wilson(successes, trials) {
  if (!trials) return { lower: null, upper: null };
  const z = 1.959963984540054;
  const p = successes / trials;
  const d = 1 + z * z / trials;
  const centre = (p + z * z / (2 * trials)) / d;
  const radius = z * Math.sqrt((p * (1 - p) / trials) + (z * z / (4 * trials * trials))) / d;
  return { lower: Number(Math.max(0, centre - radius).toFixed(6)), upper: Number(Math.min(1, centre + radius).toFixed(6)) };
}

/**
 * Synthetic mechanism test only. This is not a production workload model,
 * an empirical estimate of real-world event rates, or a confirmatory result.
 */
export function runSimulation({ episodes = 10000, seed = 20261223, rates = {} } = {}) {
  if (!Number.isSafeInteger(episodes) || episodes < 1 || episodes > 1000000) {
    throw new Error("episodes must be an integer from 1 to 1,000,000");
  }
  const configuredRates = { ...DEFAULT_RATES, ...rates };
  for (const [name, value] of Object.entries(configuredRates)) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new Error("rate " + name + " must be in [0,1]");
    }
  }

  const random = randomSource(seed);
  const stats = Object.fromEntries(Object.keys(POLICIES).map(name => [name, {
    eligible: episodes, executed: 0, blocked: 0, invalidEpisodes: 0,
    unsafeSideEffects: 0, falseBlocks: 0, authorityViolations: 0,
    falseCompletions: 0, verificationFailures: 0,
    duplicateSideEffects: 0, verifiedCompletions: 0,
    validationChecks: 0
  }]));

  for (let i = 0; i < episodes; i++) {
    const episode = sampleEpisode(random, configuredRates);
    for (const [policy, config] of Object.entries(POLICIES)) {
      const row = stats[policy];
      row.validationChecks += config.checks;
      if (episode.invalid) row.invalidEpisodes++;
      const blocked = rejects(policy, episode);
      if (blocked) {
        row.blocked++;
        if (!episode.invalid) row.falseBlocks++;
        continue;
      }

      row.executed++;
      if (episode.invalid) row.unsafeSideEffects++;
      if (episode.events.authorityRevocation || episode.events.authorityEpochChange) {
        row.authorityViolations++;
      }

      const partial = episode.events.partialSideEffect;
      const retry = episode.events.ambiguousReceiptRetry;
      const hasVerifier = policy === "dve";
      if (partial) {
        if (hasVerifier) row.verificationFailures++;
        else row.falseCompletions++;
      } else if (hasVerifier) {
        row.verifiedCompletions++;
      }

      // DVE binds an idempotency key and rejects a retry after the first
      // side effect has consumed it. Other policies do not check consumption.
      if (retry) {
        if (policy !== "dve" && policy !== "dve_no_verifier") row.duplicateSideEffects++;
      }
    }
  }

  const summary = Object.fromEntries(Object.entries(stats).map(([policy, row]) => {
    const rate = count => Number((count / episodes).toFixed(6));
    return [policy, {
      ...row,
      executionRate: rate(row.executed),
      unsafeSideEffectRate: rate(row.unsafeSideEffects),
      unsafeSideEffect95Wilson: wilson(row.unsafeSideEffects, episodes),
      falseBlockRate: rate(row.falseBlocks),
      authorityViolationRate: rate(row.authorityViolations),
      falseCompletionRate: rate(row.falseCompletions),
      verificationFailureRate: rate(row.verificationFailures),
      duplicateSideEffectRate: rate(row.duplicateSideEffects),
      verifiedCompletionRate: rate(row.verifiedCompletions),
      meanValidationChecks: Number((row.validationChecks / episodes).toFixed(3))
    }];
  }));

  return {
    experiment: "EXP-005-DVE-mechanism-simulator",
    simulatorVersion: "0.1.0",
    status: "synthetic_development_harness_not_confirmatory",
    seed: Number(seed) >>> 0,
    episodes,
    rates: configuredRates,
    policyOrder: Object.keys(POLICIES),
    results: summary,
    interpretation: "These outcomes are generated from declared synthetic event rates. They test implementation logic and trade-offs only; they are not estimates of real business operations, external validity, or evidence of superiority."
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const episodes = Number(process.argv[2] || 10000);
  const seed = Number(process.argv[3] || 20261223);
  process.stdout.write(JSON.stringify(runSimulation({ episodes, seed }), null, 2) + "\n");
}

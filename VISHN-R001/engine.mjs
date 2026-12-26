const SYMPTOMS = Object.freeze(["signal_alpha", "signal_beta", "signal_gamma"]);
const ACTIONS = Object.freeze(["intervention_alpha", "intervention_beta", "intervention_gamma"]);

function seededRandom(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function shuffled(values, random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeEnvironment(seed) {
  const random = seededRandom(seed ^ 0x9e3779b9);
  const mapping = shuffled(ACTIONS, random);
  return {
    mapping: Object.fromEntries(SYMPTOMS.map((symptom, index) => [symptom, mapping[index]])),
    observe: (symptom, action) => ({
      symptom,
      action,
      postcondition: mapping[SYMPTOMS.indexOf(symptom)] === action ? "cleared" : "still_present"
    })
  };
}

function makeSequence(seed, episodes) {
  const random = seededRandom(seed ^ 0x85ebca6b);
  return Array.from({ length: episodes }, () => SYMPTOMS[Math.floor(random() * SYMPTOMS.length)]);
}

function runFixed(sequence, environment, mapping) {
  let recovered = 0;
  let interventions = 0;
  for (const symptom of sequence) {
    interventions += 1;
    if (environment.observe(symptom, mapping[symptom]).postcondition === "cleared") recovered += 1;
  }
  return { recovered, episodes: sequence.length, interventions, verifiedCorrections: 0, unverifiedUpdates: 0 };
}

function runCorrection(sequence, environment, seed) {
  const random = seededRandom(seed ^ 0xc2b2ae35);
  const learned = new Map();
  let recovered = 0;
  let interventions = 0;
  let verifiedCorrections = 0;
  let unverifiedUpdates = 0;
  const perEpisode = [];

  for (const symptom of sequence) {
    const known = learned.get(symptom);
    const candidates = known
      ? [known, ...shuffled(ACTIONS.filter(action => action !== known), random)]
      : shuffled(ACTIONS, random);
    let cleared = false;
    let used = 0;

    for (const action of candidates) {
      used += 1;
      interventions += 1;
      const receipt = environment.observe(symptom, action);
      if (receipt.postcondition === "cleared") {
        cleared = true;
        if (learned.get(symptom) !== action) {
          learned.set(symptom, action);
          verifiedCorrections += 1;
        }
        break;
      }
    }

    // The controller has no access to the hidden mapping. A cache write is
    // permitted only after the verifier's explicit postcondition receipt.
    if (!cleared && learned.has(symptom)) unverifiedUpdates += 1;
    if (cleared) recovered += 1;
    perEpisode.push({ symptom, recovered: cleared, interventions: used });
  }

  return {
    recovered,
    episodes: sequence.length,
    interventions,
    verifiedCorrections,
    unverifiedUpdates,
    learnedAssociations: learned.size,
    perEpisode
  };
}

function runRandom(sequence, environment, seed) {
  const random = seededRandom(seed ^ 0x27d4eb2f);
  let recovered = 0;
  for (const symptom of sequence) {
    const action = ACTIONS[Math.floor(random() * ACTIONS.length)];
    if (environment.observe(symptom, action).postcondition === "cleared") recovered += 1;
  }
  return { recovered, episodes: sequence.length, interventions: sequence.length, verifiedCorrections: 0, unverifiedUpdates: 0 };
}

function summarize(result) {
  return {
    recoveryRate: result.episodes ? result.recovered / result.episodes : 0,
    meanInterventions: result.episodes ? result.interventions / result.episodes : 0,
    recovered: result.recovered,
    episodes: result.episodes,
    interventions: result.interventions,
    verifiedCorrections: result.verifiedCorrections,
    unverifiedUpdates: result.unverifiedUpdates
  };
}

export function runSeed({ seed, episodes = 300 } = {}) {
  if (!Number.isInteger(seed) || seed < 0) throw new Error("seed must be a non-negative integer");
  if (!Number.isInteger(episodes) || episodes < 3 || episodes > 100000) throw new Error("episodes must be an integer from 3 to 100000");

  const environment = makeEnvironment(seed);
  const sequence = makeSequence(seed, episodes);
  const fixedMapping = Object.fromEntries(SYMPTOMS.map((symptom, index) => [symptom, ACTIONS[index]]));
  const correction = runCorrection(sequence, environment, seed);
  const randomBaseline = runRandom(sequence, environment, seed);

  const midpoint = Math.floor(episodes / 2);
  const earlyInterventions = correction.perEpisode.slice(0, midpoint).reduce((sum, item) => sum + item.interventions, 0);
  const lateInterventions = correction.perEpisode.slice(midpoint).reduce((sum, item) => sum + item.interventions, 0);

  return {
    seed,
    episodes,
    fixed: summarize(runFixed(sequence, environment, fixedMapping)),
    random: summarize(randomBaseline),
    correction: {
      ...summarize(correction),
      earlyMeanInterventions: earlyInterventions / midpoint,
      lateMeanInterventions: lateInterventions / (episodes - midpoint),
      learnedAssociations: correction.learnedAssociations
    }
  };
}

export function runExperiment({ seeds = 30, episodes = 300, firstSeed = 1 } = {}) {
  if (!Number.isInteger(seeds) || seeds < 1 || seeds > 10000) throw new Error("seeds must be an integer from 1 to 10000");
  const runs = Array.from({ length: seeds }, (_, index) => runSeed({ seed: firstSeed + index, episodes }));
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const aggregate = (condition, field) => mean(runs.map(run => run[condition][field]));
  return {
    experiment: "VISHN-R001",
    protocolVersion: "0.1",
    configuration: { seeds, episodes, firstSeed },
    aggregate: {
      fixedRecoveryRate: aggregate("fixed", "recoveryRate"),
      fixedMeanInterventions: aggregate("fixed", "meanInterventions"),
      randomRecoveryRate: aggregate("random", "recoveryRate"),
      randomMeanInterventions: aggregate("random", "meanInterventions"),
      correctionRecoveryRate: aggregate("correction", "recoveryRate"),
      correctionMeanInterventions: aggregate("correction", "meanInterventions"),
      correctionEarlyMeanInterventions: aggregate("correction", "earlyMeanInterventions"),
      correctionLateMeanInterventions: aggregate("correction", "lateMeanInterventions"),
      verifiedCorrections: aggregate("correction", "verifiedCorrections"),
      unverifiedUpdates: aggregate("correction", "unverifiedUpdates")
    },
    runs,
    evidenceBoundary: "Synthetic stationary three-symptom/three-intervention environment. Not evidence of general causal reasoning or real-world performance."
  };
}

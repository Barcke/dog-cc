import {
  bandFromScore,
  clampScore,
  signalDefinitionMap,
  signalDefinitions,
  totalWeight,
  verdictForBand,
  type ScoreResult,
  type SignalInput,
} from "./signals";

export function scoreSignals(inputs: SignalInput[], options: { estimate: boolean; lang: "zh" | "en" }): ScoreResult {
  const inputMap = new Map(inputs.map((item) => [item.id, item]));
  const signals = signalDefinitions.map((definition) => {
    const input = inputMap.get(definition.id);
    const measured = input?.measured ?? false;
    const score = measured ? clampScore(input?.score ?? null) : null;
    const contribution = measured && score !== null ? Math.round(definition.weight * score) : 0;

    return {
      id: definition.id,
      name: definition.name,
      weight: definition.weight,
      measured,
      value: input?.value ?? null,
      score,
      contribution,
      hit: measured && score !== null && score >= 0.25,
      evidence: input?.evidence ?? [],
    };
  });

  const measuredWeight = signals.reduce((sum, signal) => {
    const definition = signalDefinitionMap.get(signal.id);
    return signal.measured ? sum + (definition?.weight ?? 0) : sum;
  }, 0);
  const rawContribution = signals.reduce((sum, signal) => sum + signal.contribution, 0);
  const score = measuredWeight > 0 ? Math.round((rawContribution / measuredWeight) * totalWeight) : 0;
  const band = bandFromScore(score);
  const { verdict, message } = verdictForBand(band, options.lang);

  return {
    app: "dog-cc",
    estimate: options.estimate,
    lang: options.lang,
    score,
    rawContribution,
    band,
    verdict,
    message,
    coverage: {
      measuredWeight,
      totalWeight,
    },
    signals,
    note:
      options.lang === "en"
        ? "This is a risk estimate. Browser detection stays local; the API can only infer from IP geography and request headers."
        : "这是风险估算。浏览器检测只在本地运行; API 只能根据 IP 归属地与请求头估算。",
  };
}

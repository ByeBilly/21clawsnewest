import type { ModelOutput } from "./aggregator";

export function rankOutputs(outputs: ModelOutput[]): ModelOutput[] {
  return [...outputs].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

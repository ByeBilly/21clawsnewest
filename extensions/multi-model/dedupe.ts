import type { ModelOutput } from "./aggregator";

export function dedupeOutputs(outputs: ModelOutput[]): ModelOutput[] {
  const seen = new Set<string>();
  return outputs.filter((output) => {
    const key = output.text.trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

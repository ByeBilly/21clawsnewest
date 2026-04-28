export type ModelOutput = {
  provider: string;
  model: string;
  text: string;
  score?: number;
};

export function aggregateOutputs(outputs: ModelOutput[]): ModelOutput[] {
  // Starter behavior only: pass-through until ranking/dedupe policies are added.
  return outputs;
}

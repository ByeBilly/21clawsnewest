export interface ProviderRequest {
  prompt: string;
  metadata?: Record<string, unknown>;
}

export interface ProviderResponse {
  text: string;
  model?: string;
  provider: string;
}

export interface ProviderAdapter {
  name: string;
  canHandle(request: ProviderRequest): boolean;
  execute(request: ProviderRequest): Promise<ProviderResponse>;
}

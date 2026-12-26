import type { ServiceHealth } from '../src/shared/types';
import { resolveAiConfig } from './ai-provider';

export function getServiceHealth(env: NodeJS.ProcessEnv = process.env): ServiceHealth {
  const config = resolveAiConfig(env);
  if (!config) {
    return {
      ok: true,
      mode: 'demo',
      model: null,
      reason: 'missing_api_key',
    };
  }
  return {
    ok: true,
    mode: 'ai',
    model: config.model,
  };
}

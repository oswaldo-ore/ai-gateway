import type aiConfig from '#config/ai'
import type { MastraAgentAdapter } from '../adapters/mastra_agent.adapter.js'

const mastraProviderByName = {
  gemini: 'google',
  openrouter: 'openrouter',
} as const

export function resolveMastraGeneration(
  config: typeof aiConfig
): ConstructorParameters<typeof MastraAgentAdapter>[1] {
  const { provider } = config
  if (provider !== 'gemini' && provider !== 'openrouter') {
    throw new Error('Invalid environment variable "AI_PRIMARY_PROVIDER"')
  }

  const { model, apiKey: secret } = config[provider]
  const apiKey = secret?.release()
  if (provider === 'openrouter') {
    if (model?.trim().toLowerCase().startsWith('openrouter/')) {
      throw new Error('Invalid environment variable "OPENROUTER_MODEL"')
    }
    // Mastra reads this override directly when sending the OpenRouter credential.
    const { baseUrl } = config.openrouter
    if (baseUrl && baseUrl !== 'https://openrouter.ai/api/v1') {
      throw new Error('Invalid environment variable "OPENROUTER_BASE_URL"')
    }
  }

  const metadata = {
    provider,
    configuredModel: model ?? '',
    isSensitiveModelId: (modelId: string) => Boolean(apiKey && modelId.includes(apiKey)),
  }
  if (!apiKey?.trim() || !model?.trim()) {
    return {
      ...metadata,
      available: false,
      // Mastra requires a model to construct the agent even when generation is disabled.
      model: () => {
        throw new Error('AI generation is unavailable')
      },
    }
  }

  return {
    ...metadata,
    available: true,
    model: { id: `${mastraProviderByName[provider]}/${model}` as const, apiKey },
  }
}

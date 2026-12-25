import env from '#start/env'

export default {
  provider: env.get('AI_PRIMARY_PROVIDER') || 'gemini',
  gemini: {
    model: env.get('GEMINI_MODEL')?.trim() || 'gemini-3.5-flash',
    apiKey: env.get('GOOGLE_API_KEY'),
  },
  openrouter: {
    model: env.get('OPENROUTER_MODEL'),
    apiKey: env.get('OPENROUTER_API_KEY'),
    baseUrl: env.get('OPENROUTER_BASE_URL'),
  },
}

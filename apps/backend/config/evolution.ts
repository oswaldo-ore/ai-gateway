import env from '#start/env'

const evolutionConfig = {
  apiUrl: env.get('EVOLUTION_API_URL'),
  apiKey: env.get('EVOLUTION_API_KEY'),
  webhookSecret: env.get('EVOLUTION_WEBHOOK_SECRET'),
}

export default evolutionConfig

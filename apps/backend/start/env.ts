/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // App
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),

  // AI generation
  AI_PRIMARY_PROVIDER: Env.schema.string.optional(),
  GOOGLE_API_KEY: Env.schema.secret.optional(),
  GEMINI_MODEL: Env.schema.string.optional(),
  OPENROUTER_API_KEY: Env.schema.secret.optional(),
  OPENROUTER_MODEL: Env.schema.string.optional(),
  OPENROUTER_BASE_URL: Env.schema.string.optional(),

  // F05 — maximum dispatched tool calls per native agent run
  F05_MAX_TOOL_CALLS: (key, value) => {
    if (value === undefined) return undefined
    if (!/^(?:[1-9]|10)$/u.test(value)) {
      throw new Error(`${key} must be an integer between 1 and 10`)
    }
    return Number(value)
  },

  // Session
  SESSION_DRIVER: Env.schema.enum(['cookie', 'file', 'memory'] as const),

  // Database
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string(),
  DB_DATABASE: Env.schema.string(),
})

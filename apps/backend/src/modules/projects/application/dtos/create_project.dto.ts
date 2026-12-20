import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import { projectConfigFields } from './update_project_config.dto.js'

export const mcpEndpointSchema = () =>
  vine
    .string()
    .parse((value) => (typeof value === 'string' ? value.trim() || null : value))
    .regex(/^[^\p{Cc}\\]+$/u)
    .url({
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false,
      disallow_auth: true,
      allow_fragments: false,
      validate_length: false,
    })
    .optional()
    .nullable()

const identity: unique symbol = Symbol()

export const CreateProjectDto = Build.dto({
  identity,
  validator: {
    name: vine.string().trim().minLength(1).maxLength(100),
    ...projectConfigFields(),
    mcpEndpoint: mcpEndpointSchema(),
  },
  messages: {
    'systemPrompt.regex': 'The system prompt must contain non-whitespace text.',
  },
})
export type CreateProjectDto = DtoOf<typeof CreateProjectDto>

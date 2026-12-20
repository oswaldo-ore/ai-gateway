import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const projectConfigFields = () => ({
  agentName: vine.string().trim().minLength(1).maxLength(100),
  systemPrompt: vine.string().regex(/\S/u).maxLength(20_000),
  model: vine.string().trim().minLength(1).maxLength(128),
})

export const projectConfigMessages = {
  'systemPrompt.regex': 'The system prompt must contain non-whitespace text.',
}

export const UpdateProjectConfigDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    ...projectConfigFields(),
  },
  messages: projectConfigMessages,
})
export type UpdateProjectConfigDto = DtoOf<typeof UpdateProjectConfigDto>

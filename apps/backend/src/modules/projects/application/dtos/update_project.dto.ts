import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const UpdateProjectDto = Build.dto({
  identity,
  validator: {
    id: vine.string().uuid(),
    name: vine.string().trim().minLength(1).maxLength(100).optional(),
    isActive: vine.boolean({ strict: true }).optional().requiredIfMissing('name'),
  },
  messages: {
    'isActive.required': 'Supply either a project name or an active status.',
  },
})
export type UpdateProjectDto = DtoOf<typeof UpdateProjectDto>

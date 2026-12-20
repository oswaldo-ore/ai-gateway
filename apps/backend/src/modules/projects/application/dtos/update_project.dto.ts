import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import { mcpEndpointSchema } from './create_project.dto.js'
import { projectConfigFields } from './update_project_config.dto.js'

const identity: unique symbol = Symbol()

export const UpdateProjectDto = Build.dto({
  identity,
  validator: {
    id: vine.string().uuid(),
    name: vine.string().trim().minLength(1).maxLength(100).optional(),
    isActive: vine
      .boolean({ strict: true })
      .optional()
      .requiredWhen(
        (field) =>
          field.data.name == null &&
          field.data.mcpEndpoint === undefined &&
          field.data.configuration == null
      ),
    mcpEndpoint: mcpEndpointSchema(),
    configuration: vine.object(projectConfigFields()).optional(),
  },
  messages: {
    'isActive.required': 'Supply a project name, status, endpoint or configuration.',
  },
})
export type UpdateProjectDto = DtoOf<typeof UpdateProjectDto>

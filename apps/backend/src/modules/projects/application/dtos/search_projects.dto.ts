import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const SearchProjectsDto = Build.searchDto({
  identity,
  validator: {
    name: vine.string().trim().maxLength(100).optional(),
    isActive: vine.boolean().optional(),
  },
  sorts: ['id', 'name'],
  messages: {},
})
export type SearchProjectsDto = DtoOf<typeof SearchProjectsDto>

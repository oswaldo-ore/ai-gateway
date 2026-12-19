import { ProjectConfigSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Project from './project.model.js'

export default class ProjectConfig extends ProjectConfigSchema {
  static table = 'project_configs'

  @belongsTo(() => Project)
  declare project: BelongsTo<typeof Project>
}

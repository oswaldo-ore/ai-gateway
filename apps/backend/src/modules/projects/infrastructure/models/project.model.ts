import { ProjectSchema } from '#database/schema'
import { hasOne } from '@adonisjs/lucid/orm'
import type { HasOne } from '@adonisjs/lucid/types/relations'
import ProjectConfig from './project_config.model.js'

export default class Project extends ProjectSchema {
  static table = 'projects'

  @hasOne(() => ProjectConfig)
  declare config: HasOne<typeof ProjectConfig> | null
}

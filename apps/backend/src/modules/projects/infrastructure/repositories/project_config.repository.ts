import db from '@adonisjs/lucid/services/db'
import type { ProjectConfigDto } from '../../application/dtos/project_config.dto.js'
import type { UpdateProjectConfigDto } from '../../application/dtos/update_project_config.dto.js'
import ProjectConfig from '../models/project_config.model.js'

type UpdatedConfigRow = {
  agent_name: string
  system_prompt: string
  model: string
  revision: number
}

export class ProjectConfigRepository {
  async replace(dto: UpdateProjectConfigDto): Promise<ProjectConfigDto | null> {
    const [row] = await db
      .query<UpdatedConfigRow>()
      .from(ProjectConfig.table)
      .where('project_id', dto.projectId)
      .update({
        agent_name: dto.agentName,
        system_prompt: dto.systemPrompt,
        model: dto.model,
        revision: db.raw('?? + ?', ['revision', 1]),
        updated_at: db.raw('CURRENT_TIMESTAMP'),
      })
      .returning(['agent_name', 'system_prompt', 'model', 'revision'])

    if (!row) return null

    return {
      agentName: row.agent_name,
      systemPrompt: row.system_prompt,
      model: row.model,
      revision: row.revision,
    }
  }
}

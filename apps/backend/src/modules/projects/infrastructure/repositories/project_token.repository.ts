import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type { AuthenticateProjectDto } from '../../application/dtos/authenticate_project.dto.js'
import type { AuthenticatedProjectDto } from '../../application/dtos/authenticated_project.dto.js'
import type { IssueProjectTokenDto } from '../../application/dtos/issue_project_token.dto.js'
import type { ProjectTokenStatusDto } from '../../application/dtos/project_token_status.dto.js'
import type { ProjectTokenDto } from '../../application/dtos/project_token.dto.js'
import type { RevokeProjectTokenDto } from '../../application/dtos/revoke_project_token.dto.js'
import Project from '../models/project.model.js'
import ProjectToken from '../models/project_token.model.js'
import { generateProjectToken, hashProjectToken } from '../security/project_token_credentials.js'

export class ProjectTokenRepository {
  async issue(dto: IssueProjectTokenDto): Promise<ProjectTokenDto> {
    const { projectId, mode } = dto
    return db.transaction(async (trx) => {
      const project = await Project.query({ client: trx })
        .where('id', projectId)
        .forUpdate()
        .first()
      if (!project) return { status: 'notFound', projectId }

      const current = await ProjectToken.query({ client: trx })
        .where('project_id', projectId)
        .whereNull('revoked_at')
        .first()
      if (mode === 'issue' && current) return { status: 'conflict', projectId }
      if (current) {
        current.revokedAt = DateTime.utc()
        await current.save()
      }

      const secret = generateProjectToken()
      await ProjectToken.create(
        { projectId, tokenHash: hashProjectToken(secret), expiresAt: null },
        { client: trx }
      )
      return { status: 'issued', projectId, secret }
    })
  }

  async revoke(dto: RevokeProjectTokenDto): Promise<boolean> {
    return db.transaction(async (trx) => {
      const project = await Project.query({ client: trx })
        .where('id', dto.projectId)
        .forUpdate()
        .first()
      if (!project) return false

      await ProjectToken.query({ client: trx })
        .where('project_id', dto.projectId)
        .whereNull('revoked_at')
        .update({
          revoked_at: db.raw('CURRENT_TIMESTAMP'),
          updated_at: db.raw('CURRENT_TIMESTAMP'),
        })
      return true
    })
  }

  async authenticate(dto: AuthenticateProjectDto): Promise<AuthenticatedProjectDto> {
    const project = await Project.query()
      .select('projects.id', 'projects.is_active')
      .join(ProjectToken.table, 'projects.id', 'project_tokens.project_id')
      .where('project_tokens.token_hash', hashProjectToken(dto.secret))
      .whereNull('project_tokens.revoked_at')
      .where((query) => {
        query
          .whereNull('project_tokens.expires_at')
          .orWhere('project_tokens.expires_at', '>', db.raw('CURRENT_TIMESTAMP'))
      })
      .first()
    if (!project) return { status: 'unauthorized' }
    if (!project.isActive) return { status: 'forbidden' }
    return { id: project.id }
  }

  async status(projectId: string): Promise<ProjectTokenStatusDto | null> {
    const project = await Project.find(projectId)
    if (!project) return null

    const current = await ProjectToken.query()
      .select('id')
      .where('project_id', projectId)
      .whereNull('revoked_at')
      .first()
    return { projectId, name: project.name, isActive: project.isActive, hasToken: current !== null }
  }
}

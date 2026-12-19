import { inject } from '@adonisjs/core'
import { ProjectTokenRepository } from '../../infrastructure/repositories/project_token.repository.js'
import type { IssueProjectTokenDto } from '../dtos/issue_project_token.dto.js'
import type { ProjectTokenDto } from '../dtos/project_token.dto.js'

@inject()
export class IssueProjectTokenAction {
  constructor(private readonly tokens: ProjectTokenRepository) {}

  execute(dto: IssueProjectTokenDto): Promise<ProjectTokenDto> {
    return this.tokens.issue(dto)
  }
}

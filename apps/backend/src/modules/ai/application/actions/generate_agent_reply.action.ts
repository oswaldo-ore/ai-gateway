import { inject } from '@adonisjs/core'
import { createHash } from 'node:crypto'
import {
  DiscoverProjectMcpToolsAction,
  GetProjectAction,
  GetProjectDto,
} from '../../../projects/api.js'
import { AgentReplyContract } from '../contracts/agent_reply.contract.js'
import type { AgentConversationScopeDto } from '../dtos/agent_conversation_scope.dto.js'
import type { AgentReplyDto } from '../dtos/agent_reply.dto.js'
import type { GenerateAgentReplyDto } from '../dtos/generate_agent_reply.dto.js'
import { AgentConversationScopeRepository } from '../../infrastructure/repositories/agent_conversation_scope.repository.js'
import { AgentReplyStatus } from '../enums/agent_reply_status.enum.js'

@inject()
export class GenerateAgentReplyAction {
  constructor(
    private readonly projects: GetProjectAction,
    private readonly discovery: DiscoverProjectMcpToolsAction,
    private readonly agent: AgentReplyContract,
    private readonly scopes: AgentConversationScopeRepository
  ) {}

  async execute(
    input: GenerateAgentReplyDto,
    scope: AgentConversationScopeDto
  ): Promise<AgentReplyDto> {
    if (!(await this.scopes.verify(scope))) return { status: AgentReplyStatus.SCOPE_UNAVAILABLE }
    const projectInput = await GetProjectDto.from({ id: scope.projectId })
    const discovery = await this.discovery.execute(projectInput)
    if (discovery.status === 'projectNotFound' || discovery.status === 'projectInactive') {
      return { status: AgentReplyStatus.PROJECT_UNAVAILABLE }
    }
    if (discovery.status !== 'ok' && discovery.status !== 'endpointNotConfigured') {
      return { status: AgentReplyStatus.DISCOVERY_UNAVAILABLE }
    }

    const project = await this.projects.execute(projectInput)
    if (!project?.isActive) return { status: AgentReplyStatus.PROJECT_UNAVAILABLE }
    const endpointFingerprint =
      project.mcpEndpoint === null
        ? null
        : createHash('sha256').update(project.mcpEndpoint).digest('hex')
    const catalog = discovery.status === 'ok' ? discovery : null
    if (endpointFingerprint !== (catalog?.endpointFingerprint ?? null)) {
      return { status: AgentReplyStatus.DISCOVERY_UNAVAILABLE }
    }

    return this.agent.reply({ scope, config: project.config, text: input.text, catalog })
  }
}

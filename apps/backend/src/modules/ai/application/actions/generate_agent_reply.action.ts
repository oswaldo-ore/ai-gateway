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

@inject()
export class GenerateAgentReplyAction {
  constructor(
    private readonly projects: GetProjectAction,
    private readonly discovery: DiscoverProjectMcpToolsAction,
    private readonly agent: AgentReplyContract
  ) {}

  async execute(
    input: GenerateAgentReplyDto,
    scope: AgentConversationScopeDto
  ): Promise<AgentReplyDto> {
    if (!(await this.agent.verifyScope(scope))) return { status: 'scopeUnavailable' }
    const projectInput = await GetProjectDto.from({ id: scope.projectId })
    const discovery = await this.discovery.execute(projectInput)
    if (discovery.status === 'projectNotFound' || discovery.status === 'projectInactive') {
      return { status: 'projectUnavailable' }
    }
    if (discovery.status !== 'ok' && discovery.status !== 'endpointNotConfigured') {
      return { status: 'discoveryUnavailable' }
    }

    const project = await this.projects.execute(projectInput)
    if (!project?.isActive) return { status: 'projectUnavailable' }
    const endpointFingerprint =
      project.mcpEndpoint === null
        ? null
        : createHash('sha256').update(project.mcpEndpoint).digest('hex')
    const catalog = discovery.status === 'ok' ? discovery : null
    if (endpointFingerprint !== (catalog?.endpointFingerprint ?? null)) {
      return { status: 'discoveryUnavailable' }
    }

    return this.agent.reply({ scope, config: project.config, text: input.text, catalog })
  }
}

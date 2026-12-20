import type { AgentReplyDto } from '../dtos/agent_reply.dto.js'
import type { AgentApprovalTurn } from '../types/agent_approval_turn.type.js'

export abstract class ApproveAgentProposalContract {
  abstract approve(input: AgentApprovalTurn): Promise<AgentReplyDto>
}

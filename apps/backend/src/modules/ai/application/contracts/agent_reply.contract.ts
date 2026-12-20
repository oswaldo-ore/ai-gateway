import type { AgentTurnDto } from '../dtos/agent_turn.dto.js'
import type { AgentReplyDto } from '../dtos/agent_reply.dto.js'

export abstract class AgentReplyContract {
  abstract reply(input: AgentTurnDto): Promise<AgentReplyDto>
}

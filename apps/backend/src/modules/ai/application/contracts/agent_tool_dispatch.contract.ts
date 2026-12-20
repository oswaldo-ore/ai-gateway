import type {
  AgentToolDispatchInput,
  AgentToolDispatchResult,
} from '../types/agent_tool_dispatch_input.type.js'

export abstract class AgentToolDispatchContract {
  abstract runStatus(
    projectId: string,
    conversationId: string,
    runId: string
  ): Promise<'runnable' | 'limit' | 'uncertain'>

  abstract dispatch(input: AgentToolDispatchInput): Promise<AgentToolDispatchResult>
}

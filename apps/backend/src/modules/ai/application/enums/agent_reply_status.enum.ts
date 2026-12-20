export enum AgentReplyStatus {
  TEXT = 'text',
  PROPOSAL = 'proposal',
  PROJECT_UNAVAILABLE = 'projectUnavailable',
  DISCOVERY_UNAVAILABLE = 'discoveryUnavailable',
  GENERATION_UNAVAILABLE = 'generationUnavailable',
  SCOPE_UNAVAILABLE = 'scopeUnavailable',
  PENDING = 'pending',
}

export namespace AgentReplyStatus {
  const labels: Record<AgentReplyStatus, string> = {
    [AgentReplyStatus.TEXT]: 'Text',
    [AgentReplyStatus.PROPOSAL]: 'Proposal',
    [AgentReplyStatus.PROJECT_UNAVAILABLE]: 'Project unavailable',
    [AgentReplyStatus.DISCOVERY_UNAVAILABLE]: 'Discovery unavailable',
    [AgentReplyStatus.GENERATION_UNAVAILABLE]: 'Generation unavailable',
    [AgentReplyStatus.SCOPE_UNAVAILABLE]: 'Scope unavailable',
    [AgentReplyStatus.PENDING]: 'Pending',
  }

  export function label(value: AgentReplyStatus): string {
    return labels[value]
  }
}

/** Supplied by internal orchestration from the verified sender and its persisted conversation. */
export type AgentConversationScopeDto = Readonly<{
  projectId: string
  channelIdentityId: string
  conversationId: string
  threadKey: string
}>

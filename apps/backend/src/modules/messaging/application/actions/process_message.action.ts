import { inject } from '@adonisjs/core'
import {
  AgentProposalContract,
  GenerateAgentReplyAction,
  GenerateAgentReplyDto,
} from '../../../ai/api.js'
import type {
  AgentConversationScopeDto,
  AgentReplyDto,
  NativePendingToolCall,
} from '../../../ai/api.js'
import {
  CancelToolConfirmationAction,
  CancelToolConfirmationDto,
  ConfirmToolExecutionAction,
  ConfirmToolExecutionDto,
  RequestToolConfirmationAction,
  ToolExecutionProposalDto,
} from '../../../mcp/api.js'
import type { ProcessMessageDto } from '../dtos/process_message.dto.js'
import { CompleteMessageProcessingAction } from './complete_message_processing.action.js'
import { CompleteMessageProcessingDto } from '../dtos/complete_message_processing.dto.js'
import { ConfirmationReplyIntent } from '../enums/confirmation_reply_intent.enum.js'
import { InboundClaimStatus } from '../enums/inbound_claim_status.enum.js'
import { MessageConfirmationStatus } from '../enums/message_confirmation_status.enum.js'
import type { ClaimedProcessMessage } from '../types/inbound_claim.type.js'
import type { ProcessMessageOutcome } from '../types/process_message_outcome.type.js'
import { ResolveConfirmationBindingAction } from './resolve_confirmation_binding.action.js'
import { ConfirmationReplyClassifierHelper } from '../helpers/confirmation_reply_classifier.helper.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
// This coordinator keeps one inbound claim, native-proposal decision, and atomic completion ordered;
// splitting the fence across use cases risks duplicate intents. Mastra calls stay outside DB writes.
// Generation, presentation, and cancellation remain delegated to their existing cohesive Actions.
export class ProcessMessageAction {
  constructor(
    private readonly messages: MessageRepository,
    private readonly agent: GenerateAgentReplyAction,
    private readonly proposals: AgentProposalContract,
    private readonly requestConfirmation: RequestToolConfirmationAction,
    private readonly cancelConfirmation: CancelToolConfirmationAction,
    private readonly confirmToolExecution: ConfirmToolExecutionAction,
    private readonly completeMessage: CompleteMessageProcessingAction,
    private readonly resolveConfirmationBinding: ResolveConfirmationBindingAction
  ) {}

  async execute(dto: ProcessMessageDto): Promise<ProcessMessageOutcome> {
    const claim = await this.messages.claimInbound(dto)
    if (claim.status !== InboundClaimStatus.CLAIMED) return { status: claim.status }
    const scope = this.scope(dto, claim)
    const pending = await this.proposals.pending(scope)
    if (pending) return this.processPending(dto, claim, scope, pending)
    if (
      ConfirmationReplyClassifierHelper.isStaleConfirmationReply(
        claim.text,
        Boolean(dto.replyToProviderMessageId)
      )
    ) {
      return this.replyNotice(
        dto,
        claim,
        'No hay una confirmación vigente para esta respuesta. Envía de nuevo tu solicitud sin citar una confirmación anterior.',
        MessageConfirmationStatus.STALE
      )
    }
    return this.generateForClaim(dto, claim, scope)
  }

  private async processPending(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    scope: AgentConversationScopeDto,
    pending: NativePendingToolCall
  ): Promise<ProcessMessageOutcome> {
    const intent = ConfirmationReplyClassifierHelper.classify(claim.text)
    const binding = dto.replyToProviderMessageId
      ? await this.resolveConfirmationBinding.execute(dto, pending)
      : undefined
    if (binding && binding.status !== 'bound') {
      return this.bindingFailure(dto, claim, binding.status)
    }
    switch (intent) {
      case ConfirmationReplyIntent.AMBIGUOUS:
        return this.replyNotice(
          dto,
          claim,
          'Tu respuesta no es inequívoca. Para confirmar o cancelar, responde citando el mensaje de confirmación.'
        )
      case ConfirmationReplyIntent.CHANGED_INTENT: {
        const cancelled = await this.cancelPending(scope, pending)
        if (!cancelled) {
          await this.completeWithoutReply(dto, claim)
          return { status: MessageConfirmationStatus.CHANGED_INTENT_FAILED }
        }
        return this.generateForClaim(dto, claim, scope)
      }
      case ConfirmationReplyIntent.AFFIRM: {
        if (!binding) return this.bindingFailure(dto, claim, MessageConfirmationStatus.STALE)
        const confirmation = await ConfirmToolExecutionDto.from({
          threadKey: claim.threadKey,
          expectedFingerprint: binding.candidate.expectedFingerprint,
        })
        const reply = await this.confirmToolExecution.execute(
          confirmation,
          binding.candidate.proposal
        )
        if (!reply) {
          return this.replyNotice(
            dto,
            claim,
            'No pude completar esta confirmación. No iniciaré otra generación ni repetiré la ejecución automáticamente.',
            MessageConfirmationStatus.UNAVAILABLE
          )
        }
        return this.completeAgentReply(dto, claim, scope, reply)
      }
      case ConfirmationReplyIntent.REJECT: {
        if (!binding) return this.bindingFailure(dto, claim, MessageConfirmationStatus.STALE)
        const cancelled = await this.cancelPending(scope, pending)
        if (!cancelled) {
          await this.completeWithoutReply(dto, claim)
          return { status: MessageConfirmationStatus.DECLINE_FAILED }
        }
        const completed = await this.completeProcessing(
          dto,
          claim,
          'La solicitud fue cancelada. La herramienta no se ejecutó.',
          claim.recipientE164
        )
        return completed
          ? {
              status: MessageConfirmationStatus.CANCELLED,
              operationFingerprint: binding.candidate.operationFingerprint,
            }
          : { status: InboundClaimStatus.UNCERTAIN }
      }
    }
  }

  private async generateForClaim(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    scope: AgentConversationScopeDto
  ): Promise<ProcessMessageOutcome> {
    const input = await GenerateAgentReplyDto.from({ text: claim.text, scope })
    const reply = await this.agent.execute(input)
    return this.completeAgentReply(dto, claim, scope, reply)
  }

  private async completeAgentReply(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    scope: AgentConversationScopeDto,
    reply: AgentReplyDto
  ): Promise<ProcessMessageOutcome> {
    if (reply.status !== 'proposal') return this.completeReply(dto, claim, reply)
    const proposal = await ToolExecutionProposalDto.from({
      projectId: scope.projectId,
      conversationId: scope.conversationId,
      actorId: scope.channelIdentityId,
      runId: reply.runId,
      toolCallId: reply.toolCallId,
      toolName: reply.toolName,
      arguments: reply.args,
      schema: reply.inputSchema,
      endpointFingerprint: reply.endpointFingerprint,
      expiresAt: null,
    })
    return this.presentProposal(dto, claim, proposal)
  }

  private async presentProposal(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    proposal: ToolExecutionProposalDto
  ): Promise<ProcessMessageOutcome> {
    const presentation = this.requestConfirmation.execute(proposal)
    if (!presentation) {
      await this.completeWithoutReply(dto, claim)
      return { status: MessageConfirmationStatus.UNAVAILABLE }
    }
    const completed = await this.completeProcessing(
      dto,
      claim,
      presentation.text,
      claim.recipientE164,
      presentation.operationFingerprint
    )
    return completed
      ? {
          status: MessageConfirmationStatus.PRESENTED,
          operationFingerprint: presentation.operationFingerprint,
        }
      : { status: InboundClaimStatus.UNCERTAIN }
  }

  private async completeReply(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    reply: AgentReplyDto
  ): Promise<ProcessMessageOutcome> {
    let replyText: string | null = null
    switch (reply.status) {
      case 'text':
        replyText = reply.text
        break
      case 'generationUnavailable':
        replyText = 'No pude generar una respuesta en este momento.'
        break
      case 'discoveryUnavailable':
        replyText = 'No pude consultar las herramientas en este momento.'
        break
    }
    const completed = await this.completeProcessing(
      dto,
      claim,
      replyText,
      replyText === null ? null : claim.recipientE164
    )
    return completed ? reply : { status: InboundClaimStatus.UNCERTAIN }
  }

  private async replyNotice(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    text: string,
    status:
      | MessageConfirmationStatus.AMBIGUOUS
      | MessageConfirmationStatus.STALE
      | MessageConfirmationStatus.UNAVAILABLE = MessageConfirmationStatus.AMBIGUOUS
  ): Promise<ProcessMessageOutcome> {
    const completed = await this.completeProcessing(dto, claim, text, claim.recipientE164)
    return completed ? { status } : { status: InboundClaimStatus.UNCERTAIN }
  }

  private async bindingFailure(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    status:
      | MessageConfirmationStatus.STALE
      | MessageConfirmationStatus.EXPIRED
      | MessageConfirmationStatus.UNAVAILABLE
      | MessageConfirmationStatus.MISMATCH
  ): Promise<ProcessMessageOutcome> {
    const response =
      status === MessageConfirmationStatus.EXPIRED
        ? 'La confirmación venció. No se aprobó; envía de nuevo tu solicitud para obtener una presentación vigente.'
        : status === MessageConfirmationStatus.UNAVAILABLE
          ? 'No pude verificar la solicitud actual. No se aprobó ni ejecutó ninguna herramienta.'
          : status === MessageConfirmationStatus.MISMATCH
            ? 'La solicitud cambió. No se aprobó ni ejecutó ninguna herramienta.'
            : 'La referencia no corresponde a la confirmación actual. No se aprobó; cita el mensaje vigente o envía una nueva solicitud.'
    const completed = await this.completeProcessing(dto, claim, response, claim.recipientE164)
    return completed ? { status } : { status: InboundClaimStatus.UNCERTAIN }
  }

  private async cancelPending(
    scope: AgentConversationScopeDto,
    pending: NativePendingToolCall
  ): Promise<boolean> {
    const input = await CancelToolConfirmationDto.from({
      ...scope,
      runId: pending.runId,
      toolCallId: pending.toolCallId,
    })
    return this.cancelConfirmation.execute(input)
  }

  private async completeWithoutReply(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage
  ): Promise<void> {
    await this.completeProcessing(dto, claim, null, null)
  }

  private async completeProcessing(
    dto: ProcessMessageDto,
    claim: ClaimedProcessMessage,
    replyText: string | null,
    recipientE164: string | null,
    confirmationFingerprint?: string
  ): Promise<boolean> {
    const completion = await CompleteMessageProcessingDto.from({
      projectId: dto.projectId,
      messageId: dto.messageId,
      conversationId: dto.conversationId,
      claimToken: claim.claimToken,
      replyText,
      recipientE164,
      ...(confirmationFingerprint ? { confirmationFingerprint } : {}),
    })
    return this.completeMessage.execute(completion)
  }

  private scope(dto: ProcessMessageDto, claim: ClaimedProcessMessage): AgentConversationScopeDto {
    return {
      projectId: dto.projectId,
      channelIdentityId: dto.identityId,
      conversationId: dto.conversationId,
      threadKey: claim.threadKey,
    }
  }
}

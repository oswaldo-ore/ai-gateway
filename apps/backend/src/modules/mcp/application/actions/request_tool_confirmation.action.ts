import { inject } from '@adonisjs/core'
import type { ToolExecutionProposalDto } from '../dtos/tool_execution_proposal.dto.js'
import type { ToolConfirmationPresentation } from '../types/tool_confirmation_presentation.type.js'
import { ProposalFingerprintService } from '../services/proposal_fingerprint.service.js'

const maxTextLength = 4096

@inject()
export class RequestToolConfirmationAction {
  constructor(private readonly fingerprints: ProposalFingerprintService) {}

  execute(proposal: ToolExecutionProposalDto): ToolConfirmationPresentation | null {
    const operationFingerprint = this.fingerprints.operationFingerprint(proposal)
    if (!operationFingerprint || !proposal.toolName.trim()) return null

    const argumentsJson = JSON.stringify(proposal.arguments)
    const text = [
      `La herramienta ${JSON.stringify(proposal.toolName)} solicita ejecutarse con estos argumentos JSON completos:`,
      argumentsJson,
      'Para dar tu consentimiento, responde citando este mensaje con /confirmar. Para cancelar, responde citándolo con /cancelar. La herramienta aún no se ha ejecutado.',
    ].join('\n')
    if (text.length > maxTextLength) return null

    return { text, operationFingerprint }
  }
}

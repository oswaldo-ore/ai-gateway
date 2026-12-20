import type { InboundClaimStatus } from '../enums/inbound_claim_status.enum.js'

export type ProcessMessageClaimFailure = Readonly<{
  status: Exclude<InboundClaimStatus, InboundClaimStatus.CLAIMED>
}>

export type ClaimedProcessMessage = Readonly<{
  claimToken: string
  text: string
  threadKey: string
  recipientE164: string
}>

export type InboundClaim =
  | (Readonly<{ status: InboundClaimStatus.CLAIMED }> & ClaimedProcessMessage)
  | ProcessMessageClaimFailure

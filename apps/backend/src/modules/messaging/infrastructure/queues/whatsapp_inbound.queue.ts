import { fromKnex, PgBoss } from 'pg-boss'
import type { Job } from 'pg-boss'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'

export type InboundWhatsappMessageJob = Readonly<{
  projectId: string
  accountId: string
  identityId: string
  conversationId: string
  messageId: string
  replyToProviderMessageId?: string
}>

export type OutboundWhatsappMessageJob = Readonly<{
  projectId: string
  messageId: string
}>

const queueName = 'whatsapp-inbound'
const outboundQueueName = 'whatsapp-outbound'
const queueOptions = {
  retryLimit: 2,
  retryDelay: 60,
  expireInSeconds: 180,
  heartbeatSeconds: 30,
} as const

export class WhatsappInboundQueue {
  private readonly boss = new PgBoss({ db: fromKnex(db.connection().getWriteClient()) })
  private startup: Promise<void> | undefined
  private startAttempted = false

  constructor() {
    this.boss.on('error', () => {
      logger.error({ operation: 'whatsapp_inbound_queue' }, 'Inbound message queue error')
    })
  }

  async ensureReady(): Promise<void> {
    if (!this.startup) {
      const attempt = this.start()
      this.startup = attempt.catch(async (error: unknown) => {
        try {
          await this.boss.stop()
        } catch {
          logger.error(
            { operation: 'whatsapp_inbound_queue' },
            'Inbound message queue cleanup failed after startup error'
          )
        } finally {
          this.startup = undefined
        }
        throw error
      })
    }
    return this.startup
  }

  async publish(trx: TransactionClientContract, payload: InboundWhatsappMessageJob): Promise<void> {
    const jobId = await this.boss.send(queueName, payload, {
      db: fromKnex(trx.getWriteClient()),
      singletonKey: payload.conversationId,
      ...queueOptions,
    })
    if (!jobId) throw new Error('Inbound message job was not durably accepted.')
  }

  async publishOutbound(
    trx: TransactionClientContract,
    payload: OutboundWhatsappMessageJob
  ): Promise<void> {
    const jobId = await this.boss.send(outboundQueueName, payload, {
      db: fromKnex(trx.getWriteClient()),
      singletonKey: payload.messageId,
      ...queueOptions,
    })
    if (!jobId) throw new Error('Outbound delivery job was not durably accepted.')
  }

  async stop(): Promise<void> {
    if (!this.startAttempted) return
    await this.boss.stop()
  }

  private async start(): Promise<void> {
    this.startAttempted = true
    await this.boss.start()
    await this.boss.createQueue(queueName, {
      policy: 'key_strict_fifo',
      ...queueOptions,
    })
    await this.boss.createQueue(outboundQueueName, {
      policy: 'key_strict_fifo',
      ...queueOptions,
    })
    // createQueue is a no-op for existing queues; update defaults without replacing jobs or policy.
    // Existing F02 job rows retain retryLimit=2, retryDelay=0, expireInSeconds=900, and no heartbeat.
    // Their 120-second message lease still closes stale PROCESSING without replay; native failed jobs
    // remain FIFO-blocking until operator recovery.
    await this.boss.updateQueue(queueName, queueOptions)
    await this.boss.updateQueue(outboundQueueName, queueOptions)
    await this.boss.work<InboundWhatsappMessageJob, void>(
      queueName,
      { localConcurrency: 1, heartbeatRefreshSeconds: 10 },
      async (jobs: Job<InboundWhatsappMessageJob>[]): Promise<void> => {
        const { ProcessMessageJob } = await import('../jobs/process_message.job.js')
        const handler = await app.container.make(ProcessMessageJob)
        for (const job of jobs) await handler.handle(job.data)
      }
    )
    await this.boss.work<OutboundWhatsappMessageJob, void>(
      outboundQueueName,
      { localConcurrency: 1, heartbeatRefreshSeconds: 10 },
      async (jobs: Job<OutboundWhatsappMessageJob>[]): Promise<void> => {
        const { DeliverMessageJob } = await import('../jobs/deliver_message.job.js')
        const handler = await app.container.make(DeliverMessageJob)
        for (const job of jobs) await handler.handle(job.data)
      }
    )
  }
}

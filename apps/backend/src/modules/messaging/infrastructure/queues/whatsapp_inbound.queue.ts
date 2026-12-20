import { fromKnex, PgBoss } from 'pg-boss'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'

export type InboundWhatsappMessageJob = Readonly<{
  projectId: string
  accountId: string
  identityId: string
  conversationId: string
  messageId: string
}>

const queueName = 'whatsapp-inbound'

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
      retryLimit: 2,
    })
    if (!jobId) throw new Error('Inbound message job was not durably accepted.')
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
      retryLimit: 2,
    })
  }
}

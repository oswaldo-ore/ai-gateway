import db from '@adonisjs/lucid/services/db'
import WhatsappAccount from '../models/whatsapp_account.model.js'
import type { WhatsappAccountDto } from '../../application/dtos/whatsapp_account.dto.js'
import { WhatsappAccountStatus } from '../../domain/enums/whatsapp_account_status.enum.js'
import { DateTime } from 'luxon'

export class WhatsappAccountRepository {
  async create(projectId: string, instanceName: string): Promise<WhatsappAccountDto | null> {
    try {
      const row = await WhatsappAccount.create({
        projectId,
        instanceName,
        status: WhatsappAccountStatus.PROVISIONING,
        phoneE164: null,
      })
      return this.toDto(row)
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        'constraint' in error &&
        error.code === '23505' &&
        error.constraint === 'whatsapp_accounts_project_id_unique'
      )
        return null
      throw error
    }
  }

  async find(projectId: string, id?: string): Promise<WhatsappAccountDto | null> {
    const query = WhatsappAccount.query().where('project_id', projectId)
    if (id !== undefined) query.where('id', id)
    const row = await query.first()
    return row ? this.toDto(row) : null
  }

  async findBindingByInstance(
    instanceName: string
  ): Promise<Readonly<{ projectId: string; accountId: string }> | null> {
    const row = await WhatsappAccount.query().where('instance_name', instanceName).first()
    return row ? { projectId: row.projectId, accountId: row.id } : null
  }

  async updateConnection(
    projectId: string,
    accountId: string,
    status: WhatsappAccountStatus,
    phoneE164: string | null
  ): Promise<void> {
    const update: {
      status: WhatsappAccountStatus
      updated_at: string | null
      phone_e164?: string
    } = {
      status,
      updated_at: DateTime.utc().toSQL(),
    }
    if (phoneE164 !== null) update.phone_e164 = phoneE164
    await db
      .from('whatsapp_accounts')
      .where('project_id', projectId)
      .where('id', accountId)
      .update(update)
  }

  async setDisconnected(projectId: string, id: string): Promise<void> {
    await db
      .from('whatsapp_accounts')
      .where('project_id', projectId)
      .where('id', id)
      .where('status', WhatsappAccountStatus.PROVISIONING)
      .update({ status: WhatsappAccountStatus.DISCONNECTED, updated_at: DateTime.utc().toSQL() })
  }

  private toDto(row: WhatsappAccount): WhatsappAccountDto {
    return {
      id: row.id,
      status: this.status(row.status),
      phoneE164: row.phoneE164,
      instanceName: row.instanceName,
    }
  }

  private status(value: string): WhatsappAccountStatus {
    switch (value) {
      case WhatsappAccountStatus.PROVISIONING:
        return value
      case WhatsappAccountStatus.CONNECTING:
        return value
      case WhatsappAccountStatus.CONNECTED:
        return value
      case WhatsappAccountStatus.DISCONNECTED:
        return value
      default:
        throw new Error('Unknown WhatsApp account status in database.')
    }
  }
}

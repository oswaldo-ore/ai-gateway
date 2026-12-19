import { createHash, randomBytes } from 'node:crypto'

export function generateProjectToken(): string {
  return `agt_${randomBytes(32).toString('base64url')}`
}

export function hashProjectToken(secret: string): string {
  return createHash('sha256').update(secret).digest('hex')
}

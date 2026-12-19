import User from '#models/user'
import type { AdminCredentialsDto } from '../../application/dtos/admin_credentials.dto.js'

type WebLogin = { login(user: User): Promise<void> }

export class AdminWebSessionAdapter {
  async login(guard: WebLogin, dto: AdminCredentialsDto): Promise<void> {
    const user = await User.verifyCredentials(dto.email, dto.password)
    await guard.login(user)
  }
}

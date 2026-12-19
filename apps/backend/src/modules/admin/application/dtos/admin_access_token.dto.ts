import type { AdminUserDto } from './admin_user.dto.js'

export type AdminAccessTokenDto = Readonly<{
  user: AdminUserDto
  token: string
}>

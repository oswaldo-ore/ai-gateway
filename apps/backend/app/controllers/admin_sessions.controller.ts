import { errors } from '@adonisjs/auth'
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'
import { AdminCredentialsDto } from '../../src/modules/admin/application/dtos/admin_credentials.dto.js'
import { AdminWebSessionAdapter } from '../../src/modules/admin/infrastructure/adapters/admin_web_session.adapter.js'

@inject()
export default class AdminSessionsController {
  constructor(private readonly webSession: AdminWebSessionAdapter) {}

  async show({ auth, inertia, response }: HttpContext) {
    if (await auth.use('web').check()) {
      return response.redirect().toRoute('admin.dashboard')
    }

    return inertia.render('admin/login', {})
  }

  async store({ auth, request, response, session }: HttpContext) {
    try {
      const emailInput = request.input('email')
      const dto = await AdminCredentialsDto.from({
        email: typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : emailInput,
        password: request.input('password'),
      })
      await this.webSession.login(auth.use('web'), dto)
    } catch (error) {
      if (!(error instanceof ValidationError) && !(error instanceof errors.E_INVALID_CREDENTIALS)) {
        throw error
      }

      session.flashInputErrors({ email: 'Enter a valid administrator email and password.' })
      return response.redirect().status(303).toRoute('admin.login.show')
    }

    return response.redirect().status(303).toRoute('admin.dashboard')
  }

  async destroy({ auth, response, session }: HttpContext) {
    await auth.use('web').logout()
    session.clear()
    session.regenerate()
    return response.redirect().status(303).toRoute('admin.login.show')
  }
}

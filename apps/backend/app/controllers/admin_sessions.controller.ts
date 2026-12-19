import User from '#models/user'
import { loginValidator } from '#validators/user'
import { errors } from '@adonisjs/auth'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'

export default class AdminSessionsController {
  async show({ auth, inertia, response }: HttpContext) {
    if (await auth.use('web').check()) {
      return response.redirect().toRoute('admin.dashboard')
    }

    return inertia.render('admin/login', {})
  }

  async store({ auth, request, response, session }: HttpContext) {
    try {
      const emailInput = request.input('email')
      const { email, password } = await loginValidator.validate({
        email: typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : emailInput,
        password: request.input('password'),
      })
      const administrator = await User.verifyCredentials(email, password)
      await auth.use('web').login(administrator)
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

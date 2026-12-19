import { BaseCommand } from '@adonisjs/core/ace'
import User from '#models/user'

export default class CreateAdminCommand extends BaseCommand {
  static commandName = 'admin:create'
  static description = 'Create a Gateway administrator'

  async run() {
    const fullName = await this.prompt.ask('Administrator full name', {
      validate(value) {
        return value.trim().length > 0 ? true : 'Full name is required'
      },
    })
    const email = await this.prompt.ask('Administrator email', {
      validate(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? true
          : 'Enter a valid email address'
      },
      result(value) {
        return value.trim().toLowerCase()
      },
    })

    if (await User.findBy('email', email)) {
      this.logger.error('An administrator with this email already exists')
      this.exitCode = 1
      return
    }

    const password = await this.prompt.secure('Administrator password', {
      validate(value) {
        return value.length >= 8 ? true : 'Password must contain at least 8 characters'
      },
    })

    const user = await User.create({ fullName: fullName.trim(), email, password })
    this.logger.success(`Administrator created: ${user.email}`)
  }
}

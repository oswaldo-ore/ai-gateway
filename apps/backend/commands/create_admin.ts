import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { ValidationError } from '@vinejs/vine'

export default class CreateAdminCommand extends BaseCommand {
  static commandName = 'admin:create'
  static description = 'Provision an administrator from the local console'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'Administrator email' })
  declare email: string

  async run(): Promise<void> {
    if (this.parsed._.length > 0) {
      this.logger.error('Provide only the email argument. The password is requested interactively.')
      this.exitCode = 1
      return
    }

    const { default: User } = await import('#models/user')
    const { signupValidator } = await import('#validators/user')

    const password = await this.prompt.secure('Password')
    const passwordConfirmation = await this.prompt.secure('Confirm password')

    try {
      const input = await signupValidator.validate({
        fullName: null,
        email: this.email.trim().toLowerCase(),
        password,
        passwordConfirmation,
      })

      await User.create({ email: input.email, password: input.password })
    } catch (error) {
      this.exitCode = 1
      if (error instanceof ValidationError) {
        this.logger.error(
          'Check the email (it must be valid and unused) and password confirmation.'
        )
      } else if (
        error instanceof Error &&
        'code' in error &&
        error.code === '23505' &&
        'constraint' in error &&
        error.constraint === 'users_email_unique'
      ) {
        this.logger.error('An administrator with that email already exists.')
      } else {
        this.logger.error('Could not create the administrator.')
      }
      return
    }

    this.logger.success('Administrator created.')
  }
}

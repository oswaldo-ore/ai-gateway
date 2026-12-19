import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { ValidationError } from '@vinejs/vine'

export default class CreateProjectCommand extends BaseCommand {
  static commandName = 'project:create'
  static description = 'Provision a project and reveal its integration token once'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'Project name' })
  declare name: string

  async run(): Promise<void> {
    if (this.parsed._.length > 0) {
      this.exitCode = 1
      this.logger.error('Provide only the project name. Configuration is requested interactively.')
      return
    }

    try {
      const { CreateProjectDto } =
        await import('../src/modules/projects/application/dtos/create_project.dto.js')
      const { ProvisionProjectAction } =
        await import('../src/modules/projects/application/actions/provision_project.action.js')
      const dto = await CreateProjectDto.from({
        name: this.name,
        model: await this.prompt.ask('Model'),
        agentName: await this.prompt.ask('Agent name'),
        systemPrompt: await this.prompt.ask('System prompt'),
      })
      const action = await this.app.container.make(ProvisionProjectAction)
      const { secret } = await action.execute(dto)
      process.stdout.write(`${secret}\n`)
    } catch (error) {
      this.exitCode = 1
      this.logger.error(
        error instanceof ValidationError
          ? 'Invalid project configuration.'
          : 'Could not provision the project.'
      )
    }
  }
}

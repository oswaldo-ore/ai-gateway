import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { ValidationError } from '@vinejs/vine'
import { AuthenticateProjectAction } from '../../src/modules/projects/application/actions/authenticate_project.action.js'
import { AuthenticateProjectDto } from '../../src/modules/projects/application/dtos/authenticate_project.dto.js'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    integrationProject?: Readonly<{ id: string }>
  }
}

@inject()
export default class ProjectAuthMiddleware {
  constructor(private readonly authenticate: AuthenticateProjectAction) {}

  async handle(ctx: HttpContext, next: NextFn): Promise<void> {
    const { request, response } = ctx
    const match = /^Bearer +(\S+)$/i.exec(request.header('authorization') ?? '')
    let dto: AuthenticateProjectDto
    try {
      dto = await AuthenticateProjectDto.from({ secret: match?.[1] })
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error
      response.header('WWW-Authenticate', 'Bearer')
      response.unauthorized({ message: 'Invalid project credentials.' })
      return
    }

    const project = await this.authenticate.execute(dto)
    if ('status' in project) {
      if (project.status === 'forbidden') {
        response.forbidden({ message: 'Project is inactive.' })
      } else {
        response.header('WWW-Authenticate', 'Bearer')
        response.unauthorized({ message: 'Invalid project credentials.' })
      }
      return
    }

    ctx.integrationProject = { id: project.id }
    await next()
  }
}

import type { HttpContext } from '@adonisjs/core/http'

export default class ProjectIdentityController {
  show({ integrationProject, response }: HttpContext) {
    if (!integrationProject) {
      return response.unauthorized({ message: 'Invalid project credentials.' })
    }

    return { id: integrationProject.id }
  }
}

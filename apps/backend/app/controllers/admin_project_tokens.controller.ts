import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'
import { IssueProjectTokenAction } from '../../src/modules/projects/application/actions/issue_project_token.action.js'
import { ListProjectTokenAction } from '../../src/modules/projects/application/actions/list_project_token.action.js'
import { RevokeProjectTokenAction } from '../../src/modules/projects/application/actions/revoke_project_token.action.js'
import { GetProjectDto } from '../../src/modules/projects/application/dtos/get_project.dto.js'
import { IssueProjectTokenDto } from '../../src/modules/projects/application/dtos/issue_project_token.dto.js'
import { RevokeProjectTokenDto } from '../../src/modules/projects/application/dtos/revoke_project_token.dto.js'

@inject()
export default class AdminProjectTokensController {
  constructor(
    private readonly listToken: ListProjectTokenAction,
    private readonly issueToken: IssueProjectTokenAction,
    private readonly revokeToken: RevokeProjectTokenAction
  ) {}

  async show({ auth, inertia, params, response }: HttpContext) {
    const dto = await GetProjectDto.from({ id: params.id })
    const token = await this.listToken.execute(dto)
    if (!token) return response.notFound('Project not found')

    return inertia.render('admin/tokens/show', {
      administratorName: auth.getUserOrFail().fullName,
      token,
    })
  }

  async store({ auth, inertia, params, request, response, session }: HttpContext) {
    if (request.header('x-inertia') !== 'true') {
      return response.status(406).send('Issuance requires an Inertia receipt.')
    }

    const { mode } = request.body()
    const back = () =>
      response.redirect().withQs(false).status(303).toRoute('admin.tokens.show', {
        id: params.id,
      })

    try {
      const dto = await IssueProjectTokenDto.from({ projectId: params.id, mode })
      const result = await this.issueToken.execute(dto)
      if (result.status !== 'issued') {
        if (result.status === 'notFound') return response.notFound('Project not found')
        session.flashInputErrors({
          mode: 'The credential status changed. Review the current status before trying again.',
        })
        return back()
      }

      response.header('Cache-Control', 'no-store')
      inertia.flash(() => ({ projectToken: result.secret }))
      return inertia.render('admin/tokens/issued', {
        administratorName: auth.getUserOrFail().fullName,
        projectId: result.projectId,
      })
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error
      session.flashInputErrors({ mode: 'Choose whether to issue or rotate the credential.' })
      return back()
    }
  }

  async destroy({ params, response }: HttpContext) {
    const dto = await RevokeProjectTokenDto.from({ projectId: params.id })
    if (!(await this.revokeToken.execute(dto))) return response.notFound('Project not found')
    return response.redirect().withQs(false).status(303).toRoute('admin.tokens.show', {
      id: params.id,
    })
  }
}

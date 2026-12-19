import { rejectProjectWebNul } from '#validators/project_web.request'
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'
import { ProvisionProjectAction } from '../../src/modules/projects/application/actions/provision_project.action.js'
import { GetProjectAction } from '../../src/modules/projects/application/actions/get_project.action.js'
import { SearchProjectsAction } from '../../src/modules/projects/application/actions/search_projects.action.js'
import { UpdateProjectAction } from '../../src/modules/projects/application/actions/update_project.action.js'
import { UpdateProjectConfigAction } from '../../src/modules/projects/application/actions/update_project_config.action.js'
import { CreateProjectDto } from '../../src/modules/projects/application/dtos/create_project.dto.js'
import { GetProjectDto } from '../../src/modules/projects/application/dtos/get_project.dto.js'
import { SearchProjectsDto } from '../../src/modules/projects/application/dtos/search_projects.dto.js'
import { UpdateProjectDto } from '../../src/modules/projects/application/dtos/update_project.dto.js'
import { UpdateProjectConfigDto } from '../../src/modules/projects/application/dtos/update_project_config.dto.js'

const projectErrors = {
  name: 'Enter a valid project name.',
  isActive: 'Select a valid project status.',
}

const configErrors = {
  agentName: 'Enter a valid agent name.',
  systemPrompt: 'Enter a valid system prompt.',
  model: 'Enter a valid model.',
}

const projectListPaths = {
  projects: '/admin/projects',
  configuration: '/admin/agent-configuration',
  tokens: '/admin/integration-tokens',
}

@inject()
export default class AdminProjectsController {
  constructor(
    private readonly provisionProject: ProvisionProjectAction,
    private readonly getProject: GetProjectAction,
    private readonly searchProjects: SearchProjectsAction,
    private readonly updateProject: UpdateProjectAction,
    private readonly updateProjectConfig: UpdateProjectConfigAction
  ) {}

  index(ctx: HttpContext) {
    return this.list(ctx, 'projects')
  }

  configuration(ctx: HttpContext) {
    return this.list(ctx, 'configuration')
  }

  tokens(ctx: HttpContext) {
    return this.list(ctx, 'tokens')
  }

  async create({ auth, inertia }: HttpContext) {
    return inertia.render('admin/projects/create', {
      administratorName: auth.getUserOrFail().fullName,
    })
  }

  async store(ctx: HttpContext) {
    const { auth, inertia, request, response } = ctx
    const { name, agentName, systemPrompt, model } = request.body()

    try {
      const input = { name, agentName, systemPrompt, model }
      rejectProjectWebNul(input)
      const dto = await CreateProjectDto.from(input)
      const { project, secret } = await this.provisionProject.execute(dto)
      if (
        request.header('x-inertia') === 'true' &&
        request
          .header('prefer')
          ?.split(',')
          .some((preference) => preference.trim().toLowerCase() === 'return=representation')
      ) {
        response.header('Cache-Control', 'no-store')
        response.header('Preference-Applied', 'return=representation')
        inertia.flash(() => ({ projectToken: secret }))
        return inertia.render('admin/tokens/issued', {
          administratorName: auth.getUserOrFail().fullName,
          projectId: project.id,
        })
      }

      // Existing clients still receive the project redirect. Only the negotiated representation
      // delivers the credential; it is never added to session flash or the redirect.
      return response.redirect().withQs(false).status(303).toRoute('admin.projects.show', {
        id: project.id,
      })
    } catch (error) {
      return this.invalid(ctx, error, '/admin/projects/create', {
        ...projectErrors,
        ...configErrors,
      })
    }
  }

  async show({ auth, inertia, params, response }: HttpContext) {
    const dto = await GetProjectDto.from({ id: params.id })
    const project = await this.getProject.execute(dto)
    if (!project) return response.notFound('Project not found')

    return inertia.render('admin/projects/show', {
      administratorName: auth.getUserOrFail().fullName,
      project,
    })
  }

  async update(ctx: HttpContext) {
    const { params, request, response } = ctx
    const { name, isActive } = request.body()

    try {
      rejectProjectWebNul({ name })
      const dto = await UpdateProjectDto.from({ id: params.id, name, isActive })
      const project = await this.updateProject.execute(dto)
      if (!project) return response.notFound('Project not found')

      return response.redirect().withQs(false).status(303).toRoute('admin.projects.show', {
        id: project.id,
      })
    } catch (error) {
      return this.invalid(ctx, error, `/admin/projects/${params.id}`, projectErrors)
    }
  }

  async updateConfig(ctx: HttpContext) {
    const { params, request, response } = ctx
    const { agentName, systemPrompt, model } = request.body()
    const path = `/admin/projects/${params.id}#agent-configuration`

    try {
      const input = { agentName, systemPrompt, model }
      rejectProjectWebNul(input)
      const dto = await UpdateProjectConfigDto.from({ projectId: params.id, ...input })
      const config = await this.updateProjectConfig.execute(dto)
      if (!config) return response.notFound('Project not found')

      return response.redirect().withQs(false).status(303).toPath(path)
    } catch (error) {
      return this.invalid(ctx, error, path, configErrors)
    }
  }

  private async list(ctx: HttpContext, mode: keyof typeof projectListPaths) {
    const { auth, inertia, request } = ctx
    const { name, status, page, perPage, sort, direction } = request.qs()

    try {
      rejectProjectWebNul({ search: name })
      const dto = await SearchProjectsDto.from({
        filters: {
          name: name === '' ? undefined : name,
          isActive: status === '' ? undefined : status,
        },
        page,
        perPage,
        sort: sort === undefined && direction === undefined ? undefined : { key: sort, direction },
      })
      const result = await this.searchProjects.execute(dto)

      return inertia.render('admin/projects/index', {
        administratorName: auth.getUserOrFail().fullName,
        configuration: mode === 'configuration',
        tokens: mode === 'tokens',
        result: { ...result, data: [...result.data] },
        search: {
          name: dto.filters.name,
          isActive: dto.filters.isActive,
          perPage: dto.perPage,
          sort: dto.sort,
        },
      })
    } catch (error) {
      return this.invalid(ctx, error, projectListPaths[mode], {
        search: 'Check the filters, sort, or page number.',
      })
    }
  }

  private invalid(
    { session, response }: HttpContext,
    error: unknown,
    path: string,
    messages: Record<string, string>
  ): void {
    if (!(error instanceof ValidationError)) throw error

    const issues: unknown[] = Array.isArray(error.messages) ? error.messages : []
    const safeErrors: Record<string, string> = {}
    for (const issue of issues) {
      if (!issue || typeof issue !== 'object' || !('field' in issue)) continue

      if (typeof issue.field === 'string' && Object.hasOwn(messages, issue.field)) {
        safeErrors[issue.field] = messages[issue.field]
      }
    }

    session.flashInputErrors(
      Object.keys(safeErrors).length ? safeErrors : { _form: Object.values(messages)[0] }
    )
    return response.redirect().withQs(false).status(303).toPath(path)
  }
}

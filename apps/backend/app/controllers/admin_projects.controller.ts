import { rejectProjectWebNul } from '#validators/project_web.request'
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'
import { GetProjectEditorAction } from '../../src/modules/projects/application/actions/get_project_editor.action.js'
import { ProvisionProjectAction } from '../../src/modules/projects/application/actions/provision_project.action.js'
import { SearchProjectsAction } from '../../src/modules/projects/application/actions/search_projects.action.js'
import { UpdateProjectAction } from '../../src/modules/projects/application/actions/update_project.action.js'
import { CreateProjectDto } from '../../src/modules/projects/application/dtos/create_project.dto.js'
import { GetProjectDto } from '../../src/modules/projects/application/dtos/get_project.dto.js'
import { SearchProjectsDto } from '../../src/modules/projects/application/dtos/search_projects.dto.js'
import { UpdateProjectDto } from '../../src/modules/projects/application/dtos/update_project.dto.js'
import type { ProjectDto } from '../../src/modules/projects/application/dtos/project.dto.js'
import type { ProjectSummaryDto } from '../../src/modules/projects/application/dtos/project_summary.dto.js'
import type { ProjectTokenStatusDto } from '../../src/modules/projects/application/dtos/project_token_status.dto.js'
import type { SearchResultDto } from '../../src/shared/application/dtos/search_result.dto.js'

const projectErrors = {
  name: 'Enter a valid project name.',
  isActive: 'Select a valid project status.',
  agentName: 'Enter a valid agent name.',
  systemPrompt: 'Enter a valid system prompt.',
  model: 'Enter a valid model.',
  mcpEndpoint: 'Enter a valid MCP endpoint URL.',
}

const searchErrors = { search: 'Check the filters, sort, or page number.' }

type ProjectPageOptions = Readonly<{
  createOpen?: boolean
  project?: ProjectDto
  token?: ProjectTokenStatusDto
}>

@inject()
export default class AdminProjectsController {
  constructor(
    private readonly provisionProject: ProvisionProjectAction,
    private readonly getProjectEditor: GetProjectEditorAction,
    private readonly searchProjects: SearchProjectsAction,
    private readonly updateProject: UpdateProjectAction
  ) {}

  index(ctx: HttpContext) {
    return this.list(ctx)
  }

  create(ctx: HttpContext) {
    return this.list(ctx, { createOpen: true })
  }

  async store(ctx: HttpContext) {
    const { auth, inertia, request, response } = ctx
    const { name, agentName, systemPrompt, model, mcpEndpoint } = request.body()

    try {
      const input = { name, agentName, systemPrompt, model, mcpEndpoint }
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
      return this.invalid(ctx, error, '/admin/projects/create', projectErrors)
    }
  }

  async show(ctx: HttpContext) {
    const { params, response } = ctx
    const projectInput = await GetProjectDto.from({ id: params.id })

    try {
      const search = await this.searchInput(ctx.request)
      const editor = await this.getProjectEditor.execute(projectInput, search)
      if (!editor) return response.notFound('Project not found')

      return this.renderProjects(ctx, search, editor.result, {
        project: editor.project,
        token: editor.token ?? undefined,
      })
    } catch (error) {
      return this.invalid(ctx, error, '/admin/projects', searchErrors)
    }
  }

  async update(ctx: HttpContext) {
    const { params, request, response } = ctx
    const { name, isActive, mcpEndpoint, agentName, systemPrompt, model } = request.body()

    try {
      rejectProjectWebNul({ name, agentName, systemPrompt, model })
      const hasConfiguration = [agentName, systemPrompt, model].some((value) => value !== undefined)
      const configuration = hasConfiguration ? { agentName, systemPrompt, model } : undefined
      const dto = await UpdateProjectDto.from({
        id: params.id,
        name,
        isActive,
        mcpEndpoint,
        configuration,
      })
      const project = await this.updateProject.execute(dto)
      if (!project) return response.notFound('Project not found')

      return response.redirect().withQs(false).status(303).toRoute('admin.projects.show', {
        id: project.id,
      })
    } catch (error) {
      return this.invalid(ctx, error, `/admin/projects/${params.id}`, projectErrors)
    }
  }

  private async list(ctx: HttpContext, target: ProjectPageOptions = {}) {
    try {
      const search = await this.searchInput(ctx.request)
      const result = await this.searchProjects.execute(search)
      return this.renderProjects(ctx, search, result, target)
    } catch (error) {
      return this.invalid(ctx, error, '/admin/projects', searchErrors)
    }
  }

  private searchInput(request: HttpContext['request']): Promise<SearchProjectsDto> {
    const { name, status, page, perPage, sort, direction } = request.qs()
    rejectProjectWebNul({ search: name })
    return SearchProjectsDto.from({
      filters: {
        name: name === '' ? undefined : name,
        isActive: status === '' ? undefined : status,
      },
      page,
      perPage,
      sort: sort === undefined && direction === undefined ? undefined : { key: sort, direction },
    })
  }

  private renderProjects(
    { auth, inertia }: HttpContext,
    search: SearchProjectsDto,
    result: SearchResultDto<ProjectSummaryDto>,
    target: ProjectPageOptions
  ) {
    return inertia.render('admin/projects/index', {
      administratorName: auth.getUserOrFail().fullName,
      ...target,
      result: { ...result, data: [...result.data] },
      search: {
        name: search.filters.name,
        isActive: search.filters.isActive,
        perPage: search.perPage,
        sort: search.sort,
      },
    })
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

      if (typeof issue.field === 'string') {
        const field = issue.field.startsWith('configuration.')
          ? issue.field.slice('configuration.'.length)
          : issue.field
        if (Object.hasOwn(messages, field)) {
          safeErrors[field] = messages[field]
        }
      }
    }

    session.flashInputErrors(
      Object.keys(safeErrors).length ? safeErrors : { _form: Object.values(messages)[0] }
    )
    return response.redirect().withQs(false).status(303).toPath(path)
  }
}

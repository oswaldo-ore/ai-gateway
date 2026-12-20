import { randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { ProvisionProjectAction } from '../../../src/modules/projects/application/actions/provision_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { UpdateProjectDto } from '../../../src/modules/projects/application/dtos/update_project.dto.js'
import { UpdateProjectConfigDto } from '../../../src/modules/projects/application/dtos/update_project_config.dto.js'
import { ProjectConfigRepository } from '../../../src/modules/projects/infrastructure/repositories/project_config.repository.js'
import {
  ProjectRepository,
  type ProjectCreation,
} from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

const prefix = `fixture-${randomUUID()}`
const initialConfig = {
  agentName: ' Fixture agent ',
  systemPrompt: ' First instruction\n\n  Keep these spaces. \n',
  model: ' fixture-model ',
}
const projects = new ProjectRepository()
const create = new CreateProjectAction(projects)
const configs = new ProjectConfigRepository()

async function createProject(suffix: string, mcpEndpoint?: string | null): Promise<ProjectDto> {
  return create.execute(
    await CreateProjectDto.from({
      name: ` ${prefix}-${suffix} `,
      ...initialConfig,
      mcpEndpoint,
    })
  )
}

test.group('Project persistence', (group) => {
  group.each.teardown(async () => {
    await db.transaction(async (trx) => {
      const rows = await trx
        .query<{ id: string }>()
        .from('projects')
        .select('id')
        .whereLike('name', `${prefix}-%`)
      const ids = rows.map(({ id }) => id)
      await trx.from('project_configs').whereIn('project_id', ids).delete()
      await trx.from('projects').whereIn('id', ids).delete()
    })
  })

  test('creates and retrieves a project with its required configuration, and preserves false in a patch', async ({
    assert,
  }) => {
    const project = await createProject('create')
    const { id } = await GetProjectDto.from({ id: project.id })
    assert.deepEqual(await projects.get(id), {
      id,
      name: `${prefix}-create`,
      isActive: true,
      mcpEndpoint: null,
      config: {
        agentName: 'Fixture agent',
        systemPrompt: initialConfig.systemPrompt,
        model: 'fixture-model',
        revision: 1,
      },
    })

    const deactivated = await projects.update(await UpdateProjectDto.from({ id, isActive: false }))
    assert.deepEqual(deactivated, { ...project, isActive: false })
    const renamed = await projects.update(
      await UpdateProjectDto.from({ id, name: ` ${prefix}-renamed ` })
    )
    assert.deepEqual(renamed, { ...project, name: `${prefix}-renamed`, isActive: false })

    const missingId = randomUUID()
    assert.isNull(await projects.get(missingId))
    assert.isNull(
      await projects.update(await UpdateProjectDto.from({ id: missingId, isActive: false }))
    )
    assert.isNull(
      await configs.replace(
        await UpdateProjectConfigDto.from({ projectId: missingId, ...initialConfig })
      )
    )
  })

  test('rolls back project creation when PostgreSQL rejects the related config insert', async ({
    assert,
  }) => {
    const name = `${prefix}-rollback`
    // PostgreSQL text rejects NUL even when the prompt meets application length and blank rules.
    const dto = await CreateProjectDto.from({
      ...initialConfig,
      name,
      systemPrompt: 'Fixture containing \u0000',
    })
    await assert.rejects(() => create.execute(dto), /invalid byte sequence/)
    assert.isNull(await db.from('projects').where('name', name).first())
  })

  test('rolls back the project and config when PostgreSQL rejects the credential write', async ({
    assert,
  }) => {
    let createdId: string | undefined
    const repository = new (class extends ProjectRepository {
      override withCreationTransaction<T>(
        createProject: (writes: ProjectCreation) => Promise<T>
      ): Promise<T> {
        return super.withCreationTransaction((writes) =>
          createProject({
            ...writes,
            async insertInitialCredential(projectId) {
              createdId = projectId
              await writes.insertInitialCredential(projectId)
              // Fail the last step with the real one-active-credential constraint.
              return writes.insertInitialCredential(projectId)
            },
          })
        )
      }
    })()
    const provision = new ProvisionProjectAction(repository, new CreateProjectAction(repository))
    const dto = await CreateProjectDto.from({
      ...initialConfig,
      name: `${prefix}-credential-rollback`,
    })

    await assert.rejects(() => provision.execute(dto), /project_tokens_one_unrevoked_per_project/)
    if (!createdId) throw new Error('Expected provisioning to reach the credential write')
    assert.isNull(await db.from('projects').where('id', createdId).first())
    assert.isNull(await db.from('project_configs').where('project_id', createdId).first())
    assert.isNull(await db.from('project_tokens').where('project_id', createdId).first())
  })

  test('persists and clears the endpoint while combined edits atomically replace configuration', async ({
    assert,
  }) => {
    const initial = await createProject('endpoint', 'https://example.test/mcp?tenant=fixture')
    assert.equal(initial.mcpEndpoint, 'https://example.test/mcp?tenant=fixture')

    const cleared = await projects.update(
      await UpdateProjectDto.from({ id: initial.id, mcpEndpoint: null })
    )
    assert.equal(cleared?.mcpEndpoint, null)
    assert.deepEqual(cleared?.config, initial.config)

    const endpointOnly = await projects.update(
      await UpdateProjectDto.from({
        id: initial.id,
        mcpEndpoint: 'https://example.test/next?tenant=fixture',
        configuration: {
          agentName: initial.config.agentName,
          systemPrompt: initial.config.systemPrompt,
          model: initial.config.model,
        },
      })
    )
    assert.equal(endpointOnly?.mcpEndpoint, 'https://example.test/next?tenant=fixture')
    assert.deepEqual(endpointOnly?.config, initial.config)

    const edited = await projects.update(
      await UpdateProjectDto.from({
        id: initial.id,
        name: initial.name,
        mcpEndpoint: null,
        configuration: {
          agentName: 'Updated agent',
          systemPrompt: 'Updated instruction',
          model: 'updated-model',
        },
      })
    )
    assert.deepEqual(edited, {
      ...initial,
      mcpEndpoint: null,
      config: {
        agentName: 'Updated agent',
        systemPrompt: 'Updated instruction',
        model: 'updated-model',
        revision: 2,
      },
    })
    assert.equal((await projects.get(initial.id))?.mcpEndpoint, null)
  })

  test('enforces one configuration per project and the database prompt limit', async ({
    assert,
  }) => {
    const { id } = await createProject('constraints')
    await assert.rejects(
      () =>
        db.table('project_configs').insert({
          project_id: id,
          agent_name: 'Second fixture',
          system_prompt: 'This insert must fail.',
          model: 'fixture-model',
        }),
      /duplicate key/
    )
    await assert.rejects(
      () =>
        db
          .from('project_configs')
          .where('project_id', id)
          .update({
            system_prompt: 'x'.repeat(20_001),
          }),
      /project_configs_system_prompt_length/
    )
  })

  test('increments revision once per concurrent replacement and isolates configurations by project', async ({
    assert,
  }) => {
    const first = await createProject('concurrent')
    const other = await createProject('isolated')
    const replacements = await Promise.all(
      ['one', 'two'].map(async (value) =>
        configs.replace(
          await UpdateProjectConfigDto.from({
            projectId: first.id,
            agentName: ` Agent ${value} `,
            systemPrompt: `\n  Prompt ${value}  \n`,
            model: ` Model ${value} `,
          })
        )
      )
    )
    const next = replacements.find((result) => result?.revision === 2)
    const latest = replacements.find((result) => result?.revision === 3)
    assert.exists(next)
    assert.exists(latest)
    assert.deepEqual((await projects.get(first.id))?.config, latest)
    assert.deepEqual(await projects.get(other.id), other)
  })

  test('rejects invalid UUIDs, empty patches, non-boolean status, and blank or oversized prompts', async ({
    assert,
  }) => {
    const id = randomUUID()
    await assert.rejects(() => GetProjectDto.from({ id: 'not-a-uuid' }), ValidationError)
    await assert.rejects(() => UpdateProjectDto.from({ id }), ValidationError)
    await assert.rejects(() => UpdateProjectDto.from({ id, isActive: 'false' }), ValidationError)
    await assert.rejects(
      () => CreateProjectDto.from({ ...initialConfig, name: 'Test project', systemPrompt: ' \n ' }),
      ValidationError
    )
    await assert.rejects(
      () =>
        UpdateProjectConfigDto.from({
          ...initialConfig,
          projectId: id,
          systemPrompt: 'x'.repeat(20_001),
        }),
      ValidationError
    )
  })
})

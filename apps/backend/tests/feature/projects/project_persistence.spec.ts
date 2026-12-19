import { randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { UpdateProjectDto } from '../../../src/modules/projects/application/dtos/update_project.dto.js'
import { UpdateProjectConfigDto } from '../../../src/modules/projects/application/dtos/update_project_config.dto.js'
import { ProjectConfigRepository } from '../../../src/modules/projects/infrastructure/repositories/project_config.repository.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

const prefix = `fixture-${randomUUID()}`
const initialConfig = {
  agentName: ' Fixture agent ',
  systemPrompt: ' First instruction\n\n  Keep these spaces. \n',
  model: ' fixture-model ',
}
const projects = new ProjectRepository()
const configs = new ProjectConfigRepository()

async function createProject(suffix: string): Promise<ProjectDto> {
  return projects.create(
    await CreateProjectDto.from({ name: ` ${prefix}-${suffix} `, ...initialConfig })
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
    await assert.rejects(() => projects.create(dto), /invalid byte sequence/)
    assert.isNull(await db.from('projects').where('name', name).first())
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

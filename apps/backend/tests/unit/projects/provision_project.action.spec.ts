import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { ProvisionProjectAction } from '../../../src/modules/projects/application/actions/provision_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import type { ProvisionedProjectDto } from '../../../src/modules/projects/application/dtos/provisioned_project.dto.js'
import {
  ProjectRepository,
  type ProjectCreation,
} from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

test('returns the provisioned project and one-time secret only after persistence succeeds', async ({
  assert,
}) => {
  const fields = {
    name: 'Fixture',
    agentName: 'Agent',
    systemPrompt: 'Prompt',
    model: 'fixture-model',
  }
  const dto = await CreateProjectDto.from(fields)
  const provisioned: ProvisionedProjectDto = {
    project: {
      id: randomUUID(),
      name: fields.name,
      isActive: true,
      mcpEndpoint: null,
      config: {
        agentName: fields.agentName,
        systemPrompt: fields.systemPrompt,
        model: fields.model,
        revision: 1,
      },
    },
    secret: `agt_${'A'.repeat(43)}`,
  }
  const { config, ...project } = provisioned.project
  const steps: string[] = []
  let configFails = false
  const repository = new (class extends ProjectRepository {
    override withCreationTransaction<T>(
      create: (writes: ProjectCreation) => Promise<T>
    ): Promise<T> {
      return create({
        async insertProject(input) {
          assert.equal(input.name, dto.name)
          steps.push('project')
          return project
        },
        async insertConfig(projectId) {
          assert.equal(projectId, project.id)
          steps.push('config')
          if (configFails) throw new Error('Provisioning failed')
          return config
        },
        async insertInitialCredential(projectId) {
          assert.equal(projectId, project.id)
          steps.push('credential')
          return provisioned.secret
        },
      })
    }
  })()
  const action = new ProvisionProjectAction(repository, new CreateProjectAction(repository))
  assert.deepEqual(await action.execute(dto), provisioned)
  assert.deepEqual(steps, ['project', 'config', 'credential'])
  steps.length = 0
  configFails = true
  await assert.rejects(() => action.execute(dto), /Provisioning failed/)
  assert.deepEqual(steps, ['project', 'config'])
  await assert.rejects(
    () => CreateProjectDto.from({ ...fields, systemPrompt: '' }),
    ValidationError
  )
})

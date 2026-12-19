import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { ProvisionProjectAction } from '../../../src/modules/projects/application/actions/provision_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import type { ProvisionedProjectDto } from '../../../src/modules/projects/application/dtos/provisioned_project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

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
      config: {
        agentName: fields.agentName,
        systemPrompt: fields.systemPrompt,
        model: fields.model,
        revision: 1,
      },
    },
    secret: `agt_${'A'.repeat(43)}`,
  }
  const repository = new (class extends ProjectRepository {
    override async provision(input: CreateProjectDto): Promise<ProvisionedProjectDto> {
      if (input !== dto) throw new Error('Provisioning failed')
      return provisioned
    }
  })()
  const action = new ProvisionProjectAction(repository)
  assert.strictEqual(await action.execute(dto), provisioned)
  const alternate = await CreateProjectDto.from({ ...fields, name: 'Another project' })
  await assert.rejects(() => action.execute(alternate), /Provisioning failed/)
  await assert.rejects(
    () => CreateProjectDto.from({ ...fields, systemPrompt: '' }),
    ValidationError
  )
})

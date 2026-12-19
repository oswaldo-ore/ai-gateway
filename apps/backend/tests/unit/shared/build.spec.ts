import { test } from '@japa/runner'
import vine, { ValidationError } from '@vinejs/vine'
import { Build } from '../../../src/shared/application/dtos/build.js'
import type { DtoOf } from '../../../src/shared/application/dtos/dto_of.js'

const createIdentity: unique symbol = Symbol()
const renameIdentity: unique symbol = Symbol()
const searchIdentity: unique symbol = Symbol()
const searchOtherIdentity: unique symbol = Symbol()
const reservedIdentity: unique symbol = Symbol()
const fields = { name: vine.string().trim().minLength(3), description: vine.string().optional() }
const messages = { 'name.minLength': 'El nombre es demasiado corto.' }
const CreateDto = Build.dto({ identity: createIdentity, validator: fields, messages })
const RenameDto = Build.dto({ identity: renameIdentity, validator: fields, messages })
type CreateDto = DtoOf<typeof CreateDto>
type RenameDto = DtoOf<typeof RenameDto>

const searchOptions = {
  validator: {
    name: vine.string().trim().optional(),
    isActive: vine.boolean().optional(),
    rank: vine.number().withoutDecimals().optional(),
  },
  sorts: ['id', 'name'] as const,
  messages: {},
}
const SearchDto = Build.searchDto({ ...searchOptions, identity: searchIdentity })
const SearchOtherDto = Build.searchDto({ ...searchOptions, identity: searchOtherIdentity })
type SearchDto = DtoOf<typeof SearchDto>
type SearchOtherDto = DtoOf<typeof SearchOtherDto>

export function checkDtoTypes(
  create: CreateDto,
  rename: RenameDto,
  search: SearchDto,
  searchOther: SearchOtherDto
) {
  const name: string = create.name
  const description: string | undefined = create.description
  const sort: 'id' | 'name' | undefined = search.sort?.key
  const active: boolean | undefined = search.filters.isActive
  // @ts-expect-error DTO output is readonly.
  create.name = name
  // @ts-expect-error A raw shape lacks a validation brand.
  const raw: CreateDto = { name }
  // @ts-expect-error Same shape does not make distinct DTOs exchangeable.
  const replacement: CreateDto = rename
  // @ts-expect-error Same rules, including search defaults, do not make DTOs exchangeable.
  const replacementSearch: SearchDto = searchOther
  const widenedIdentity: symbol = Symbol()
  // @ts-expect-error A widened symbol cannot distinguish DTO contracts.
  Build.dto({ identity: widenedIdentity, validator: fields, messages })
  return { raw, replacement, replacementSearch, description, sort, active }
}

test('normalizes once per call and supplies DTO-specific validation messages', async ({
  assert,
}) => {
  let calls = 0
  const countRule = vine.createRule(() => {
    calls += 1
  })
  const countedIdentity: unique symbol = Symbol()
  const countedDto = Build.dto({
    identity: countedIdentity,
    validator: { name: vine.string().trim().use(countRule()) },
    messages: {},
  })

  const dto = await countedDto.from({ name: '  Fixture  ' })
  assert.equal(dto.name, 'Fixture')
  assert.isTrue(Object.isFrozen(dto))
  assert.equal(calls, 1)
  await countedDto.from({ name: 'Another fixture' })
  assert.equal(calls, 2)

  try {
    await CreateDto.from({ name: ' x ' })
    assert.fail('Expected the DTO to reject the name')
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error
    assert.deepEqual(error.messages, [
      {
        field: 'name',
        rule: 'minLength',
        message: messages['name.minLength'],
        meta: { min: 3 },
      },
    ])
  }
})

test('defaults pagination and normalizes registered filters and sorting from a query', async ({
  assert,
}) => {
  const defaults = await SearchDto.from({})
  assert.deepEqual(defaults.filters, {})
  assert.isTrue(defaults.paginate)
  assert.equal(defaults.page, 1)
  assert.equal(defaults.perPage, 20)
  assert.isUndefined(defaults.sort)

  const dto = await SearchDto.from({
    filters: { name: ' Fixture ', isActive: 'false', rank: '0' },
    paginate: 'false',
    page: '2',
    perPage: '100',
    sort: { key: 'name', direction: 'desc' },
  })
  assert.deepEqual(dto.filters, { name: 'Fixture', isActive: false, rank: 0 })
  assert.isFalse(dto.paginate)
  assert.equal(dto.page, 2)
  assert.equal(dto.perPage, 100)
  assert.deepEqual(dto.sort, { key: 'name', direction: 'desc' })

  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / 100)
  const boundary = await SearchDto.from({ page: String(maxPage), perPage: '100' })
  assert.equal(boundary.page, maxPage)
})

test('rejects invalid pagination, filters, sorting and reserved field collisions', async ({
  assert,
}) => {
  for (const input of [
    { page: '0' },
    { page: '1.5' },
    { page: 1e40 },
    { page: '1e40' },
    { page: Math.floor(Number.MAX_SAFE_INTEGER / 100) + 1 },
    { perPage: '101' },
    { paginate: 'maybe' },
    { filters: { isActive: 'maybe' } },
    { filters: { unregistered: 'value' } },
    { sort: { key: 'unregistered', direction: 'asc' } },
    { sort: { key: 'name', direction: 'sideways' } },
  ]) {
    await assert.rejects(() => SearchDto.from(input), ValidationError)
  }
  assert.throws(() => {
    Build.searchDto({
      identity: reservedIdentity,
      validator: { page: vine.number() },
      sorts: ['id'],
      messages: {},
    })
  }, /Reserved search filter: page/)
})

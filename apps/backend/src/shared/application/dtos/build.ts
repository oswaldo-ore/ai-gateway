import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import type { Infer, SchemaTypes } from '@vinejs/vine/types'

const brand = Symbol('validated DTO')
const reservedSearchFields = ['filters', 'paginate', 'page', 'perPage', 'sort']
const maxPerPage = 100
// Lucid computes the offset as (page - 1) * perPage using JS numbers.
const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / maxPerPage)
const onlyRegisteredFilters = vine.createRule(
  (value: unknown, allowed: ReadonlySet<string>, field) => {
    if (typeof value !== 'object' || value === null) return
    for (const key of Object.keys(value)) {
      if (!allowed.has(key)) {
        field.report('Unknown search filter: {{ filter }}.', 'unknownFilter', field, {
          filter: key,
        })
      }
    }
  }
)

type Fields = Record<string, SchemaTypes>
type DtoOptions<Validator extends Fields, Identity extends symbol> = {
  validator: Validator
  messages: Record<string, string>
  identity: Identity & (symbol extends Identity ? never : Identity)
}
type DtoFactory<Output, Identity extends symbol> = {
  from(input: unknown): Promise<Readonly<Output & { [brand]: Identity }>>
}

export const Build = {
  dto<Validator extends Fields, const Identity extends symbol>(
    options: DtoOptions<Validator, Identity>
  ): DtoFactory<Infer<ReturnType<typeof vine.object<Validator>>>, Identity> {
    const compiled = vine.create(vine.object(options.validator))
    const messagesProvider = new SimpleMessagesProvider(options.messages)
    const identity: Identity = options.identity

    return {
      async from(input: unknown) {
        const output = await compiled.validate(input, { messagesProvider })
        return Object.freeze(Object.assign(output, { [brand]: identity }))
      },
    }
  },

  searchDto<
    Validator extends Fields,
    const SortKeys extends readonly [string, ...string[]],
    const Identity extends symbol,
  >(options: DtoOptions<Validator, Identity> & { sorts: SortKeys }) {
    for (const key of reservedSearchFields) {
      if (Object.hasOwn(options.validator, key)) throw new Error(`Reserved search filter: ${key}`)
    }

    const validator = {
      filters: vine
        .object(options.validator)
        .parse((value) => (value === undefined ? {} : value))
        .use(onlyRegisteredFilters(new Set(Object.keys(options.validator)))),
      paginate: vine.boolean().parse((value) => (value === undefined ? true : value)),
      page: vine
        .number()
        .withoutDecimals()
        .min(1)
        .max(maxPage)
        .parse((value) => (value === undefined ? 1 : value)),
      perPage: vine
        .number()
        .withoutDecimals()
        .min(1)
        .max(maxPerPage)
        .parse((value) => (value === undefined ? 20 : value)),
      sort: vine
        .object({
          key: vine.enum(options.sorts),
          direction: vine.enum(['asc', 'desc']),
        })
        .optional(),
    }
    return Build.dto<typeof validator, Identity>({
      validator,
      identity: options.identity,
      messages: options.messages,
    })
  },
}

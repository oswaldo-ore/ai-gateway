import type { McpJsonValue } from '../../../projects/api.js'

export class JsonHelper {
  private constructor() {}

  static isJsonValue(
    value: unknown,
    maxDepth = Number.POSITIVE_INFINITY,
    maxKeyLength = Number.POSITIVE_INFINITY
  ): value is McpJsonValue {
    const ancestors = new WeakSet<object>()
    const pending: Array<
      | Readonly<{ kind: 'visit'; value: unknown; depth: number }>
      | Readonly<{ kind: 'leave'; value: object }>
    > = [{ kind: 'visit', value, depth: 0 }]

    while (pending.length > 0) {
      const frame = pending.pop()
      if (!frame) continue
      if (frame.kind === 'leave') {
        ancestors.delete(frame.value)
        continue
      }
      if (frame.depth > maxDepth) return false
      const current = frame.value
      if (current === null || typeof current === 'string' || typeof current === 'boolean') continue
      if (typeof current === 'number') {
        if (!Number.isFinite(current)) return false
        continue
      }
      if (typeof current !== 'object' || ancestors.has(current)) {
        return false
      }
      if (!Array.isArray(current) && Object.getPrototypeOf(current) !== Object.prototype) {
        return false
      }

      ancestors.add(current)
      pending.push({ kind: 'leave', value: current })
      if (Array.isArray(current)) {
        const entries = Array.from(current)
        for (let index = entries.length - 1; index >= 0; index -= 1) {
          pending.push({ kind: 'visit', value: entries[index], depth: frame.depth + 1 })
        }
      } else {
        const entries = Object.entries(current)
        for (let index = entries.length - 1; index >= 0; index -= 1) {
          const entry = entries[index]
          if (!entry || entry[0].length > maxKeyLength) return false
          pending.push({ kind: 'visit', value: entry[1], depth: frame.depth + 1 })
        }
      }
    }
    return true
  }

  static canonical(value: McpJsonValue): string {
    if (Array.isArray(value)) return `[${value.map((entry) => this.canonical(entry)).join(',')}]`
    if (value !== null && typeof value === 'object') {
      return `{${Object.entries(value)
        .sort(([left], [right]) => this.compareCodePoints(left, right))
        .map(([key, entry]) => `${JSON.stringify(key)}:${this.canonical(entry)}`)
        .join(',')}}`
    }
    return JSON.stringify(value)
  }

  private static compareCodePoints(left: string, right: string): number {
    const leftPoints = Array.from(left, (character) => character.codePointAt(0) ?? 0)
    const rightPoints = Array.from(right, (character) => character.codePointAt(0) ?? 0)
    const sharedLength = Math.min(leftPoints.length, rightPoints.length)
    for (let index = 0; index < sharedLength; index += 1) {
      const difference = leftPoints[index]! - rightPoints[index]!
      if (difference !== 0) return difference
    }
    return leftPoints.length - rightPoints.length
  }
}

/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'auth.access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.access_tokens.store']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"logout"]],
    types: placeholder as Registry['profile.access_tokens.destroy']['types'],
  },
  'integration.project.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/integration/project',
    tokens: [[0,"api"],[0,"v1"],[0,"integration"],[0,"project"]],
    types: placeholder as Registry['integration.project.show']['types'],
  },
  'admin.login.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/login',
    tokens: [[0,"admin"],[0,"login"]],
    types: placeholder as Registry['admin.login.show']['types'],
  },
  'admin.login.store': {
    methods: ["POST"],
    pattern: '/admin/login',
    tokens: [[0,"admin"],[0,"login"]],
    types: placeholder as Registry['admin.login.store']['types'],
  },
  'admin.dashboard': {
    methods: ["GET","HEAD"],
    pattern: '/admin',
    tokens: [[0,"admin"]],
    types: placeholder as Registry['admin.dashboard']['types'],
  },
  'admin.logout': {
    methods: ["POST"],
    pattern: '/admin/logout',
    tokens: [[0,"admin"],[0,"logout"]],
    types: placeholder as Registry['admin.logout']['types'],
  },
  'admin.projects.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/projects',
    tokens: [[0,"admin"],[0,"projects"]],
    types: placeholder as Registry['admin.projects.index']['types'],
  },
  'admin.projects.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/projects/create',
    tokens: [[0,"admin"],[0,"projects"],[0,"create"]],
    types: placeholder as Registry['admin.projects.create']['types'],
  },
  'admin.projects.store': {
    methods: ["POST"],
    pattern: '/admin/projects',
    tokens: [[0,"admin"],[0,"projects"]],
    types: placeholder as Registry['admin.projects.store']['types'],
  },
  'admin.projects.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/projects/:id',
    tokens: [[0,"admin"],[0,"projects"],[1,"id"]],
    types: placeholder as Registry['admin.projects.show']['types'],
  },
  'admin.projects.update': {
    methods: ["PATCH"],
    pattern: '/admin/projects/:id',
    tokens: [[0,"admin"],[0,"projects"],[1,"id"]],
    types: placeholder as Registry['admin.projects.update']['types'],
  },
  'admin.projects.config.update': {
    methods: ["PUT"],
    pattern: '/admin/projects/:id/config',
    tokens: [[0,"admin"],[0,"projects"],[1,"id"],[0,"config"]],
    types: placeholder as Registry['admin.projects.config.update']['types'],
  },
  'admin.agent_configuration': {
    methods: ["GET","HEAD"],
    pattern: '/admin/agent-configuration',
    tokens: [[0,"admin"],[0,"agent-configuration"]],
    types: placeholder as Registry['admin.agent_configuration']['types'],
  },
  'admin.tokens.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/integration-tokens',
    tokens: [[0,"admin"],[0,"integration-tokens"]],
    types: placeholder as Registry['admin.tokens.index']['types'],
  },
  'admin.tokens.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/integration-tokens/:id',
    tokens: [[0,"admin"],[0,"integration-tokens"],[1,"id"]],
    types: placeholder as Registry['admin.tokens.show']['types'],
  },
  'admin.tokens.store': {
    methods: ["POST"],
    pattern: '/admin/integration-tokens/:id',
    tokens: [[0,"admin"],[0,"integration-tokens"],[1,"id"]],
    types: placeholder as Registry['admin.tokens.store']['types'],
  },
  'admin.tokens.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/integration-tokens/:id',
    tokens: [[0,"admin"],[0,"integration-tokens"],[1,"id"]],
    types: placeholder as Registry['admin.tokens.destroy']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}

/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse, Method, PathWithRegistry, PatternsByMethod, RouteWithRegistry } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'
import type { routes } from './index.ts'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'auth.access_tokens.store': {
    methods: ["POST"]
    pattern: '/api/v1/auth/login'
    types: {
      body: ExtractBody<Pick<import('../../../src/modules/admin/application/dtos/admin_credentials.dto.js').AdminCredentialsDto, 'email' | 'password'>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<Pick<import('../../../src/modules/admin/application/dtos/admin_credentials.dto.js').AdminCredentialsDto, 'email' | 'password'>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'profile.profile.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/account/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/profile.controller').default['show']>>>
    }
  }
  'profile.access_tokens.destroy': {
    methods: ["POST"]
    pattern: '/api/v1/account/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens.controller').default['destroy']>>>
    }
  }
  'integration.project.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/integration/project'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/project_identity.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/project_identity.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/project_identity.controller').default['show']>>>
    }
  }
  'integration.evolution_webhooks.store': {
    methods: ["POST"]
    pattern: '/api/v1/webhooks/evolution'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/evolution_webhooks.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/evolution_webhooks.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/evolution_webhooks.controller').default['store']>>>
    }
  }
  'integration.whatsapp.accounts.store': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/accounts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['store']>>>
    }
  }
  'integration.whatsapp.accounts.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/accounts/:accountId'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
    }
  }
  'integration.whatsapp.accounts.qr': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/qr'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
    }
  }
  'integration.whatsapp.accounts.status': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
    }
  }
  'integration.whatsapp.accounts.disconnect': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/disconnect'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
    }
  }
  'integration.whatsapp.accounts.reconnect': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/reconnect'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
    }
  }
  'integration.whatsapp.accounts.messages.store': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/messages'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { accountId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
    }
  }
  'integration.whatsapp.accounts.messages.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/accounts/:accountId/messages/:messageId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { accountId: ParamValue; messageId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
    }
  }
  'integration.whatsapp.account.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/account'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['show']>>>
    }
  }
  'integration.whatsapp.account.qr': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/account/qr'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['qr']>>>
    }
  }
  'integration.whatsapp.account.status': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/account/status'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['status']>>>
    }
  }
  'integration.whatsapp.account.disconnect': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/account/disconnect'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['disconnect']>>>
    }
  }
  'integration.whatsapp.account.reconnect': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/account/reconnect'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_accounts.controller').default['reconnect']>>>
    }
  }
  'integration.whatsapp.account.messages.store': {
    methods: ["POST"]
    pattern: '/api/v1/whatsapp/account/messages'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['store']>>>
    }
  }
  'integration.whatsapp.account.messages.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/whatsapp/account/messages/:messageId'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { messageId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/whatsapp_messages.controller').default['show']>>>
    }
  }
  'admin.login.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/login'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['show']>>>
    }
  }
  'admin.login.store': {
    methods: ["POST"]
    pattern: '/admin/login'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['store']>>>
    }
  }
  'admin.dashboard': {
    methods: ["GET","HEAD"]
    pattern: '/admin'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'admin.logout': {
    methods: ["POST"]
    pattern: '/admin/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_sessions.controller').default['destroy']>>>
    }
  }
  'admin.projects.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/projects'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['index']>>>
    }
  }
  'admin.projects.create': {
    methods: ["GET","HEAD"]
    pattern: '/admin/projects/create'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['create']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['create']>>>
    }
  }
  'admin.projects.store': {
    methods: ["POST"]
    pattern: '/admin/projects'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['store']>>>
    }
  }
  'admin.projects.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/projects/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['show']>>>
    }
  }
  'admin.projects.update': {
    methods: ["PATCH"]
    pattern: '/admin/projects/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['update']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['update']>>>
    }
  }
  'admin.projects.config.update': {
    methods: ["PUT"]
    pattern: '/admin/projects/:id/config'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['updateConfig']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['updateConfig']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['updateConfig']>>>
    }
  }
  'admin.agent_configuration': {
    methods: ["GET","HEAD"]
    pattern: '/admin/agent-configuration'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['configuration']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['configuration']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['configuration']>>>
    }
  }
  'admin.tokens.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/integration-tokens'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['tokens']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['tokens']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_projects.controller').default['tokens']>>>
    }
  }
  'admin.tokens.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/integration-tokens/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['show']>>>
    }
  }
  'admin.tokens.store': {
    methods: ["POST"]
    pattern: '/admin/integration-tokens/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['store']>>>
    }
  }
  'admin.tokens.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/integration-tokens/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_project_tokens.controller').default['destroy']>>>
    }
  }
}

export namespace Route {
  export type Request<Name extends keyof typeof routes> = RouteWithRegistry.Request<typeof routes, Name>
  export type Response<Name extends keyof typeof routes> = RouteWithRegistry.Response<typeof routes, Name>
  export type Params<Name extends keyof typeof routes> = RouteWithRegistry.Params<typeof routes, Name>
  export type Body<Name extends keyof typeof routes> = RouteWithRegistry.Body<typeof routes, Name>
  export type Query<Name extends keyof typeof routes> = RouteWithRegistry.Query<typeof routes, Name>
  export type Error<Name extends keyof typeof routes> = RouteWithRegistry.Error<typeof routes, Name>
}

export namespace Path {
  export type Request<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Request<typeof routes, M, P>
  export type Response<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Response<typeof routes, M, P>
  export type Params<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Params<typeof routes, M, P>
  export type Body<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Body<typeof routes, M, P>
  export type Query<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Query<typeof routes, M, P>
  export type Error<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Error<typeof routes, M, P>
}

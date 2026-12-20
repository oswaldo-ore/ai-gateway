import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'integration.project.show': { paramsTuple?: []; params?: {} }
    'integration.evolution_webhooks.store': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.store': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.show': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.qr': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.status': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.disconnect': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.reconnect': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.messages.store': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.messages.show': { paramsTuple: [ParamValue,ParamValue]; params: {'accountId': ParamValue,'messageId': ParamValue} }
    'integration.whatsapp.account.show': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.qr': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.status': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.disconnect': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.reconnect': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.messages.store': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.messages.show': { paramsTuple: [ParamValue]; params: {'messageId': ParamValue} }
    'admin.login.show': { paramsTuple?: []; params?: {} }
    'admin.login.store': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.logout': { paramsTuple?: []; params?: {} }
    'admin.projects.index': { paramsTuple?: []; params?: {} }
    'admin.projects.create': { paramsTuple?: []; params?: {} }
    'admin.projects.store': { paramsTuple?: []; params?: {} }
    'admin.projects.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.projects.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.projects.config.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.agent_configuration': { paramsTuple?: []; params?: {} }
    'admin.tokens.index': { paramsTuple?: []; params?: {} }
    'admin.tokens.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.tokens.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.tokens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'integration.project.show': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.show': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.qr': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.status': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.messages.show': { paramsTuple: [ParamValue,ParamValue]; params: {'accountId': ParamValue,'messageId': ParamValue} }
    'integration.whatsapp.account.show': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.qr': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.status': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.messages.show': { paramsTuple: [ParamValue]; params: {'messageId': ParamValue} }
    'admin.login.show': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.projects.index': { paramsTuple?: []; params?: {} }
    'admin.projects.create': { paramsTuple?: []; params?: {} }
    'admin.projects.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.agent_configuration': { paramsTuple?: []; params?: {} }
    'admin.tokens.index': { paramsTuple?: []; params?: {} }
    'admin.tokens.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'integration.project.show': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.show': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.qr': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.status': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.messages.show': { paramsTuple: [ParamValue,ParamValue]; params: {'accountId': ParamValue,'messageId': ParamValue} }
    'integration.whatsapp.account.show': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.qr': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.status': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.messages.show': { paramsTuple: [ParamValue]; params: {'messageId': ParamValue} }
    'admin.login.show': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.projects.index': { paramsTuple?: []; params?: {} }
    'admin.projects.create': { paramsTuple?: []; params?: {} }
    'admin.projects.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.agent_configuration': { paramsTuple?: []; params?: {} }
    'admin.tokens.index': { paramsTuple?: []; params?: {} }
    'admin.tokens.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'integration.evolution_webhooks.store': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.store': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.accounts.disconnect': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.reconnect': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.accounts.messages.store': { paramsTuple: [ParamValue]; params: {'accountId': ParamValue} }
    'integration.whatsapp.account.disconnect': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.reconnect': { paramsTuple?: []; params?: {} }
    'integration.whatsapp.account.messages.store': { paramsTuple?: []; params?: {} }
    'admin.login.store': { paramsTuple?: []; params?: {} }
    'admin.logout': { paramsTuple?: []; params?: {} }
    'admin.projects.store': { paramsTuple?: []; params?: {} }
    'admin.tokens.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'admin.projects.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'admin.projects.config.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'admin.tokens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}
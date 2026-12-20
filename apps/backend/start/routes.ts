/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import db from '@adonisjs/lucid/services/db'

const AccessTokens = () => import('#controllers/access_tokens.controller')
const Profile = () => import('#controllers/profile.controller')

router.get('/', () => {
  return { hello: 'world' }
})

router.get('/health', async ({ response }) => {
  try {
    await db.rawQuery('select 1')
  } catch {
    return response.status(503).send({ status: 'unavailable' })
  }

  return response.status(200).send({ status: 'ok' })
})

router
  .group(() => {
    router
      .group(() => {
        router.post('login', [AccessTokens, 'store']).as('access_tokens.store')
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('profile', [Profile, 'show']).as('profile.show')
        router.post('logout', [AccessTokens, 'destroy']).as('access_tokens.destroy')
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())
  })
  .prefix('/api/v1')

router
  .get('/api/v1/integration/project', [
    () => import('#controllers/project_identity.controller'),
    'show',
  ])
  .as('integration.project.show')
  .use(middleware.projectAuth())

router
  .post('/api/v1/webhooks/evolution', [
    () => import('#controllers/evolution_webhooks.controller'),
    'store',
  ])
  .as('integration.evolution_webhooks.store')

router
  .group(() => {
    const WhatsappAccounts = () => import('#controllers/whatsapp_accounts.controller')
    router.post('/', [WhatsappAccounts, 'store']).as('store')
    router
      .get('/:accountId', [WhatsappAccounts, 'show'])
      .as('show')
      .where('accountId', router.matchers.uuid())
    router
      .get('/:accountId/qr', [WhatsappAccounts, 'qr'])
      .as('qr')
      .where('accountId', router.matchers.uuid())
    router
      .get('/:accountId/status', [WhatsappAccounts, 'status'])
      .as('status')
      .where('accountId', router.matchers.uuid())
    router
      .post('/:accountId/disconnect', [WhatsappAccounts, 'disconnect'])
      .as('disconnect')
      .where('accountId', router.matchers.uuid())
    router
      .post('/:accountId/reconnect', [WhatsappAccounts, 'reconnect'])
      .as('reconnect')
      .where('accountId', router.matchers.uuid())
    const WhatsappMessages = () => import('#controllers/whatsapp_messages.controller')
    router
      .post('/:accountId/messages', [WhatsappMessages, 'store'])
      .as('messages.store')
      .where('accountId', router.matchers.uuid())
    router
      .get('/:accountId/messages/:messageId', [WhatsappMessages, 'show'])
      .as('messages.show')
      .where('accountId', router.matchers.uuid())
      .where('messageId', router.matchers.uuid())
  })
  .prefix('/api/v1/whatsapp/accounts')
  .as('integration.whatsapp.accounts')
  .use(middleware.projectAuth())

router
  .group(() => {
    const WhatsappAccounts = () => import('#controllers/whatsapp_accounts.controller')
    const WhatsappMessages = () => import('#controllers/whatsapp_messages.controller')

    router.get('/', [WhatsappAccounts, 'show']).as('show')
    router.get('/qr', [WhatsappAccounts, 'qr']).as('qr')
    router.get('/status', [WhatsappAccounts, 'status']).as('status')
    router.post('/disconnect', [WhatsappAccounts, 'disconnect']).as('disconnect')
    router.post('/reconnect', [WhatsappAccounts, 'reconnect']).as('reconnect')
    router.post('/messages', [WhatsappMessages, 'store']).as('messages.store')
    router
      .get('/messages/:messageId', [WhatsappMessages, 'show'])
      .as('messages.show')
      .where('messageId', router.matchers.uuid())
  })
  .prefix('/api/v1/whatsapp/account')
  .as('integration.whatsapp.account')
  .use(middleware.projectAuth())

router
  .group(() => {
    const AdminSessions = () => import('#controllers/admin_sessions.controller')
    const AdminProjects = () => import('#controllers/admin_projects.controller')
    const AdminProjectTokens = () => import('#controllers/admin_project_tokens.controller')
    router.get('/login', [AdminSessions, 'show']).as('login.show')
    router.post('/login', [AdminSessions, 'store']).as('login.store')

    router
      .group(() => {
        router
          .get('/', ({ auth, inertia }) => {
            const administrator = auth.getUserOrFail()
            return inertia.render('admin/dashboard', { name: administrator.fullName })
          })
          .as('dashboard')
        router.post('/logout', [AdminSessions, 'destroy']).as('logout')
        router.get('/projects', [AdminProjects, 'index']).as('projects.index')
        router.get('/projects/create', [AdminProjects, 'create']).as('projects.create')
        router.post('/projects', [AdminProjects, 'store']).as('projects.store')
        router
          .group(() => {
            router.get('/:id', [AdminProjects, 'show']).as('show')
            router.patch('/:id', [AdminProjects, 'update']).as('update')
            router.put('/:id/config', [AdminProjects, 'updateConfig']).as('config.update')
          })
          .prefix('/projects')
          .as('projects')
          .where('id', router.matchers.uuid())
        router
          .get('/agent-configuration', [AdminProjects, 'configuration'])
          .as('agent_configuration')
        router.get('/integration-tokens', [AdminProjects, 'tokens']).as('tokens.index')
        router
          .group(() => {
            router.get('/:id', [AdminProjectTokens, 'show']).as('show')
            router.post('/:id', [AdminProjectTokens, 'store']).as('store')
            router.delete('/:id', [AdminProjectTokens, 'destroy']).as('destroy')
          })
          .prefix('/integration-tokens')
          .as('tokens')
          .where('id', router.matchers.uuid())
      })
      .use(middleware.auth({ guards: ['web'], loginRoute: '/admin/login' }))
  })
  .prefix('/admin')
  .as('admin')
  .use(middleware.adminInertia())

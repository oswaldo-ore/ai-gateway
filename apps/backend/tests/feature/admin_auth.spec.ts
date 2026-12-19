import { test } from '@japa/runner'
import User from '#models/user'

test('public signup cannot provision an account', async ({ assert, client }) => {
  const email = 'untrusted@example.test'
  const response = await client.post('/api/v1/auth/signup').json({
    fullName: 'Untrusted User',
    email,
    password: 'StrongPassword123',
    passwordConfirmation: 'StrongPassword123',
  })

  response.assertStatus(404)
  assert.isNull(await User.findBy('email', email))
})

test('administrator can log in, access profile and revoke the token', async ({ client }) => {
  const email = 'admin@example.test'
  const password = 'StrongPassword123'
  await User.create({ fullName: 'Gateway Admin', email, password })

  const login = await client.post('/api/v1/auth/login').json({ email, password })
  login.assertStatus(200)
  const { token } = login.body().data

  const profile = await client.get('/api/v1/account/profile').bearerToken(token)
  profile.assertStatus(200)
  profile.assertBodyContains({ data: { email } })

  const logout = await client.post('/api/v1/account/logout').bearerToken(token)
  logout.assertStatus(200)

  const revokedProfile = await client.get('/api/v1/account/profile').bearerToken(token)
  revokedProfile.assertStatus(401)
})

test('protected account endpoints reject requests without a token', async ({ client }) => {
  const response = await client.get('/api/v1/account/profile')
  response.assertStatus(401)
})

import { test } from '@japa/runner'
import User from '#models/user'

test('public signup is unavailable', async ({ client }) => {
  const response = await client.post('/api/v1/auth/signup').json({
    fullName: 'Untrusted User',
    email: 'untrusted@example.test',
    password: 'StrongPassword123',
    passwordConfirmation: 'StrongPassword123',
  })

  response.assertStatus(404)
})

test('administrator can log in, access profile and revoke the token', async ({ client }) => {
  const email = 'admin@example.test'
  const password = 'StrongPassword123'
  await User.create({ fullName: 'Gateway Admin', email, password })

  const login = await client.post('/api/v1/auth/login').json({ email, password })
  login.assertStatus(200)
  const token = login.body().token as string

  const profile = await client.get('/api/v1/account/profile').bearerToken(token)
  profile.assertStatus(200)
  profile.assertBodyContains({ email })

  const logout = await client.post('/api/v1/account/logout').bearerToken(token)
  logout.assertStatus(200)

  const revokedProfile = await client.get('/api/v1/account/profile').bearerToken(token)
  revokedProfile.assertStatus(401)
})

test('protected account endpoints reject requests without a token', async ({ client }) => {
  const response = await client.get('/api/v1/account/profile')
  response.assertStatus(401)
})

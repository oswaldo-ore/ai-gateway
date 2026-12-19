import User from '#models/user'
import { Kernel } from '@adonisjs/core/ace'
import app from '@adonisjs/core/services/app'
import hash from '@adonisjs/core/services/hash'
import { test } from '@japa/runner'
import CreateAdminCommand from '../../../commands/create_admin.js'

const password = 'Synthetic-test-admin-148'
const otherPassword = 'Synthetic-test-admin-296'

async function prepareCommand(email: string, secret: string, confirmation = secret) {
  const command = await new Kernel(app).create(CreateAdminCommand, [email])
  command.prompt.trap('Password').replyWith(secret)
  command.prompt.trap('Confirm password').replyWith(confirmation)
  return command
}

test('provisions a normalized email with a scrypt password and preserves it on duplicate', async ({
  assert,
}) => {
  const email = 'bootstrap@example.test'
  const created = await prepareCommand('  Bootstrap@Example.Test  ', password)
  await created.exec()
  created.assertExitCode(0)

  const original = await User.findByOrFail('email', email)
  assert.isTrue(original.password.startsWith('$scrypt$'))
  assert.isTrue(await hash.use('scrypt').verify(original.password, password))
  assert.equal((await User.verifyCredentials(email, password)).id, original.id)

  const duplicate = await prepareCommand('BOOTSTRAP@example.test', otherPassword)
  await duplicate.exec()
  duplicate.assertExitCode(1)
  const accounts = await User.query().where('email', email)
  assert.lengthOf(accounts, 1)
  assert.equal(accounts[0].id, original.id)
  assert.isTrue(accounts[0].password === original.password)
})

test('rejects concurrent provisioning of the same normalized email', async ({ assert }) => {
  const email = 'bootstrap-race@example.test'
  const first = await prepareCommand(email, password)
  const second = await prepareCommand('Bootstrap-Race@Example.Test', otherPassword)
  await Promise.all([first.exec(), second.exec()])

  assert.sameMembers([first.exitCode, second.exitCode], [0, 1])
  const accounts = await User.query().where('email', email)
  assert.lengthOf(accounts, 1)
  const winningPassword = first.exitCode === 0 ? password : otherPassword
  assert.isTrue(await hash.use('scrypt').verify(accounts[0].password, winningPassword))
})

test('rejects an invalid email or mismatched password confirmation', async ({ assert }) => {
  const email = 'bootstrap-mismatch@example.test'
  const invalid = await prepareCommand('not-an-email', password)
  const mismatch = await prepareCommand(email, password, otherPassword)
  await invalid.exec()
  await mismatch.exec()

  invalid.assertExitCode(1)
  mismatch.assertExitCode(1)
  assert.isNull(await User.findBy('email', 'not-an-email'))
  assert.isNull(await User.findBy('email', email))
})

test('rejects a password passed on the command line', async ({ assert }) => {
  const email = 'bootstrap-argument@example.test'
  const command = await new Kernel(app).create(CreateAdminCommand, [email, password])
  command.prompt.trap('Password').replyWith(password)
  command.prompt.trap('Confirm password').replyWith(password)
  await command.exec()

  command.assertExitCode(1)
  assert.isNull(await User.findBy('email', email))
})

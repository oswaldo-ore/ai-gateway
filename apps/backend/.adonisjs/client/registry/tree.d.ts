/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
  }
  integration: {
    project: {
      show: typeof routes['integration.project.show']
    }
  }
  admin: {
    login: {
      show: typeof routes['admin.login.show']
      store: typeof routes['admin.login.store']
    }
    dashboard: typeof routes['admin.dashboard']
    logout: typeof routes['admin.logout']
    projects: {
      index: typeof routes['admin.projects.index']
      create: typeof routes['admin.projects.create']
      store: typeof routes['admin.projects.store']
      show: typeof routes['admin.projects.show']
      update: typeof routes['admin.projects.update']
      config: {
        update: typeof routes['admin.projects.config.update']
      }
    }
    agentConfiguration: typeof routes['admin.agent_configuration']
    tokens: {
      index: typeof routes['admin.tokens.index']
      show: typeof routes['admin.tokens.show']
      store: typeof routes['admin.tokens.store']
      destroy: typeof routes['admin.tokens.destroy']
    }
  }
}

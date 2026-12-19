import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware'

export default class AdminInertiaMiddleware extends BaseInertiaMiddleware {
  async handle(ctx: HttpContext, next: NextFn): Promise<void> {
    await this.init(ctx)
    await next()
    this.dispose(ctx)
  }

  share(ctx: HttpContext) {
    return {
      csrfToken: ctx.request.csrfToken,
      errors: this.getValidationErrors(ctx),
    }
  }
}

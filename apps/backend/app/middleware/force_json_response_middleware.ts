import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class ForceJsonResponseMiddleware {
  handle(ctx: HttpContext, next: NextFn) {
    const path = ctx.request.url()
    if (path !== '/admin' && !path.startsWith('/admin/')) {
      ctx.request.request.headers.accept = 'application/json'
    }
    return next()
  }
}

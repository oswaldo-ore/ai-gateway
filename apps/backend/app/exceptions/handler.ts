import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import { errors } from '@adonisjs/shield'

export default class HttpExceptionHandler extends ExceptionHandler {
  /**
   * In debug mode, the exception handler will display verbose errors
   * with pretty printed stack traces.
   */
  protected debug = !app.inProduction

  /**
   * The method is used for handling errors and returning
   * response to the client
   */
  async handle(error: unknown, ctx: HttpContext) {
    if (error instanceof errors.E_BAD_CSRF_TOKEN && ctx.route?.name?.startsWith('admin.')) {
      // Shield's default response can flash arbitrary form fields on non-Inertia requests.
      return ctx.response.redirect().withQs(false).status(302).toPath(this.adminBackPath(ctx))
    }

    return super.handle(error, ctx)
  }

  private adminBackPath({ request }: HttpContext): string {
    const fallback = request.url() === '/admin/login' ? '/admin/login' : '/admin'
    const origin = URL.parse(request.completeUrl())?.origin
    const referer = request.header('referer')
    if (!origin || !referer) return fallback

    const previous = URL.parse(referer, origin)
    if (
      previous?.origin === origin &&
      (previous.pathname === '/admin' || previous.pathname.startsWith('/admin/'))
    ) {
      return previous.pathname
    }

    return fallback
  }

  /**
   * The method is used to report error to the logging service or
   * the a third party error monitoring service.
   *
   * @note You should not attempt to send a response from this method.
   */
  async report(error: unknown, ctx: HttpContext) {
    return super.report(error, ctx)
  }
}

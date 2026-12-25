import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './theme-provider.js'
import './app.css'

const pages = import.meta.glob<ResolvedComponent>('./pages/**/*.tsx', { import: 'default' })

void createInertiaApp({
  resolve(name) {
    const page = pages[`./pages/${name}.tsx`]
    if (!page) throw new Error(`Unknown Inertia page: ${name}`)
    return page()
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <ThemeProvider>
        <App {...props} />
      </ThemeProvider>
    )
  },
})

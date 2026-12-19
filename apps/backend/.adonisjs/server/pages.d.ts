import '@adonisjs/inertia/types'

import type React from 'react'
import type { Prettify } from '@adonisjs/core/types/common'

type ExtractProps<T> =
  T extends React.FC<infer Props>
    ? Prettify<Omit<Props, 'children'>>
    : T extends React.Component<infer Props>
      ? Prettify<Omit<Props, 'children'>>
      : never

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'admin/dashboard': ExtractProps<(typeof import('../../inertia/pages/admin/dashboard.tsx'))['default']>
    'admin/login': ExtractProps<(typeof import('../../inertia/pages/admin/login.tsx'))['default']>
    'admin/projects/create': ExtractProps<(typeof import('../../inertia/pages/admin/projects/create.tsx'))['default']>
    'admin/projects/index': ExtractProps<(typeof import('../../inertia/pages/admin/projects/index.tsx'))['default']>
    'admin/projects/show': ExtractProps<(typeof import('../../inertia/pages/admin/projects/show.tsx'))['default']>
    'admin/tokens/issued': ExtractProps<(typeof import('../../inertia/pages/admin/tokens/issued.tsx'))['default']>
    'admin/tokens/show': ExtractProps<(typeof import('../../inertia/pages/admin/tokens/show.tsx'))['default']>
  }
}

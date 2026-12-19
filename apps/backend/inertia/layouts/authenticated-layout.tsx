import type { ReactNode } from 'react'
import { AppSidebar } from '../components/layout/app-sidebar.js'
import { Header } from '../components/layout/header.js'
import { Main } from '../components/layout/main.js'
import { SkipToMain } from '../components/skip-to-main.js'
import { SidebarInset, SidebarProvider } from '../components/ui/sidebar.js'

export function AuthenticatedLayout({
  name,
  title,
  children,
}: {
  name: string | null
  title: string
  children: ReactNode
}) {
  return (
    <SidebarProvider>
      <SkipToMain />
      <AppSidebar name={name} />
      <SidebarInset>
        <Header>{title}</Header>
        <Main>{children}</Main>
      </SidebarInset>
    </SidebarProvider>
  )
}

import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/sidebar/Sidebar'
import { DashboardHeader } from '@/layouts/DashboardHeader'
import { DocumentPreview } from '@/components/DocumentPreview'
import { ChatPanel } from '@/chat/ChatPanel'
import { ChatInput } from '@/chat/ChatInput'
import { CursorGlow } from '@/motion/CursorGlow'
import { useDocuments } from '@/hooks/useDocuments'
import { useAppStore } from '@/store/appStore'

export function DashboardLayout() {
  useDocuments()
  const sidebarOpen = useAppStore((s) => s.sidebarOpen)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <CursorGlow />
      <Sidebar isOpen={sidebarOpen} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />
        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <ChatPanel />
            <ChatInput />
          </div>
          <DocumentPreview />
        </div>
      </div>

      <Outlet />
    </div>
  )
}

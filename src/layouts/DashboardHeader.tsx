import { RagifyLogo } from '@/branding/RagifyLogo'
import { PreviewToggle } from '@/components/DocumentPreview'
import { useAppStore } from '@/store/appStore'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PanelLeft, ArrowLeft } from 'lucide-react'
import { motion } from 'framer-motion'

interface DashboardHeaderProps {
  title?: string
}

export function DashboardHeader({ title = 'Chat' }: DashboardHeaderProps) {
  const tokenUsage = useAppStore((s) => s.tokenUsage)
  const sidebarOpen = useAppStore((s) => s.sidebarOpen)
  const toggleSidebar = useAppStore((s) => s.toggleSidebar)

  return (
    <header className="relative z-50 flex h-14 shrink-0 items-center justify-between border-b border-white/5 bg-background/80 px-3 backdrop-blur-xl sm:px-4">
      <div className="flex items-center gap-2">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={sidebarOpen}
          >
            <PanelLeft className="h-5 w-5" />
          </Button>
        </motion.div>

        <Link to="/welcome">
          <Button variant="ghost" size="icon" className="h-8 w-8 hidden sm:flex" aria-label="Home">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>

        <RagifyLogo size="sm" variant="icon" />
        <span className="hidden text-sm font-medium sm:block">{title}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
          <span>
            Pages: {tokenUsage.pagesUsed}/{tokenUsage.pageLimit}
          </span>
          <span className="text-white/20">|</span>
          <span>Tokens: {(tokenUsage.tokensUsed / 1000).toFixed(1)}k</span>
        </div>
        <PreviewToggle />
      </div>
    </header>
  )
}

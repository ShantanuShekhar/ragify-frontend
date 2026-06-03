import { useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Moon, Sun, MessageSquare } from 'lucide-react'
import { RagifyLogo } from '@/branding/RagifyLogo'
import { Button } from '@/components/ui/button'
import { useAppStore, useIsEmptyActiveChat } from '@/store/appStore'
import { useTheme } from '@/hooks/useTheme'
import { truncate } from '@/lib/utils'
import { cn } from '@/lib/utils'

const SIDEBAR_WIDTH = 260

interface SidebarProps {
  isOpen: boolean
}

export function Sidebar({ isOpen }: SidebarProps) {
  const sessions = useAppStore((s) => s.sessions)
  const activeSessionId = useAppStore((s) => s.activeSessionId)
  const setActiveSession = useAppStore((s) => s.setActiveSession)
  const startNewChat = useAppStore((s) => s.startNewChat)
  const deleteSession = useAppStore((s) => s.deleteSession)
  const tokenUsage = useAppStore((s) => s.tokenUsage)
  const isEmptyActiveChat = useIsEmptyActiveChat()
  const { theme, toggleTheme } = useTheme()

  const newChatLockRef = useRef(false)
  const lastNewChatRef = useRef(0)

  const handleNewChat = useCallback(() => {
    const now = Date.now()
    if (newChatLockRef.current || now - lastNewChatRef.current < 500) return
    if (isEmptyActiveChat) return

    newChatLockRef.current = true
    lastNewChatRef.current = now

    startNewChat()

    window.setTimeout(() => {
      newChatLockRef.current = false
    }, 500)
  }, [startNewChat, isEmptyActiveChat])

  return (
    <>
      {/* Mobile overlay */}
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none' }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
        onClick={() => useAppStore.getState().setSidebarOpen(false)}
        aria-hidden={!isOpen}
      />

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={cn(
          'relative z-40 flex h-full shrink-0 flex-col overflow-hidden',
          'border-r border-white/5 bg-background/95 backdrop-blur-xl',
          'max-lg:fixed max-lg:left-0 max-lg:top-14 max-lg:h-[calc(100vh-3.5rem)] max-lg:shadow-2xl'
        )}
        aria-hidden={!isOpen}
      >
        <div
          className="flex h-full w-[260px] flex-col"
          style={{ minWidth: SIDEBAR_WIDTH }}
        >
          <div className="flex items-center border-b border-white/5 px-4 py-4">
            <RagifyLogo size="sm" variant="full" />
          </div>

          <div className="p-3">
            <Button
              variant="glow"
              className="w-full"
              onClick={handleNewChat}
              disabled={isEmptyActiveChat}
            >
              <Plus className="h-4 w-4" />
              {isEmptyActiveChat ? 'New chat' : 'New Chat'}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-2">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Recent chats
            </p>

            {sessions.length === 0 ? (
              <div className="px-3 py-10 text-center">
                <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground/25" />
                <p className="text-xs text-muted-foreground">No chats yet</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={cn(
                      'group flex items-center rounded-lg',
                      activeSessionId === session.id
                        ? 'bg-ragify-purple/15 ring-1 ring-ragify-purple/25'
                        : 'hover:bg-white/5'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveSession(session.id)}
                      className={cn(
                        'flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-sm',
                        activeSessionId === session.id
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                      )}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-50" />
                      <span className="truncate">{truncate(session.title, 28)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSession(session.id)}
                      className="mr-1 shrink-0 rounded-md p-2 opacity-0 transition-opacity hover:bg-white/10 group-hover:opacity-100"
                      aria-label="Delete chat"
                    >
                      <Trash2 className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-white/5 p-3">
            <div className="rounded-xl bg-white/5 px-3 py-2.5">
              <div className="mb-1.5 flex justify-between text-[10px] text-muted-foreground">
                <span>Token usage</span>
                <span>
                  {tokenUsage.tokensUsed.toLocaleString()} /{' '}
                  {tokenUsage.tokenLimit.toLocaleString()}
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full bg-ai-gradient"
                  initial={false}
                  animate={{
                    width: `${Math.min((tokenUsage.tokensUsed / tokenUsage.tokenLimit) * 100, 100)}%`,
                  }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-xs text-muted-foreground"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

export { SIDEBAR_WIDTH }

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ChatMessage, ChatSession, Document, TokenUsage, UploadPhase } from '@/types'
import { generateId } from '@/lib/utils'

const EMPTY_CHAT_TITLE = 'New chat'

export function isSessionEmpty(session: ChatSession | undefined | null): boolean {
  return !!session && session.messages.length === 0
}

interface AppState {
  theme: 'dark' | 'light'
  setTheme: (theme: 'dark' | 'light') => void
  toggleTheme: () => void

  documents: Document[]
  activeDocumentIds: string[]
  uploadPhase: UploadPhase
  setUploadPhase: (phase: UploadPhase) => void
  addDocument: (doc: Document) => void
  updateDocument: (id: string, updates: Partial<Document>) => void
  removeDocument: (id: string) => void
  setDocuments: (docs: Document[]) => void
  clearAttachments: () => void

  sessions: ChatSession[]
  activeSessionId: string | null
  isGenerating: boolean
  setIsGenerating: (val: boolean) => void
  createSession: (documentIds: string[]) => string
  /** Full reset: new chat, clear attachments, stop generation */
  startNewChat: () => string
  setActiveSession: (id: string | null) => void
  addMessage: (sessionId: string, message: ChatMessage) => void
  updateMessage: (sessionId: string, messageId: string, updates: Partial<ChatMessage>) => void
  deleteSession: (id: string) => void

  sidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  previewOpen: boolean
  setPreviewOpen: (open: boolean) => void
  splashDone: boolean
  setSplashDone: (done: boolean) => void

  tokenUsage: TokenUsage
  setTokenUsage: (usage: Partial<TokenUsage>) => void
}

const attachmentReset = {
  activeDocumentIds: [] as string[],
  uploadPhase: 'idle' as UploadPhase,
  previewOpen: false,
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      documents: [],
      activeDocumentIds: [],
      uploadPhase: 'idle',
      setUploadPhase: (phase) => set({ uploadPhase: phase }),

      addDocument: (doc) =>
        set((s) => ({ documents: [doc, ...s.documents] })),
      updateDocument: (id, updates) =>
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === id ? { ...d, ...updates } : d
          ),
        })),
      removeDocument: (id) =>
        set((s) => {
          const activeDocumentIds = s.activeDocumentIds.filter((d) => d !== id)
          return {
            documents: s.documents.filter((d) => d.id !== id),
            activeDocumentIds,
            uploadPhase: activeDocumentIds.length === 0 ? 'idle' : s.uploadPhase,
          }
        }),
      setDocuments: (docs) => set({ documents: docs }),
      clearAttachments: () => set({ ...attachmentReset }),

      sessions: [],
      activeSessionId: null,
      isGenerating: false,
      setIsGenerating: (val) => set({ isGenerating: val }),

      createSession: (documentIds) => {
        let createdId = ''
        set((state) => {
          const active = state.sessions.find(
            (s) => s.id === state.activeSessionId
          )
          if (isSessionEmpty(active)) {
            createdId = active!.id
            return state
          }
          const id = generateId()
          createdId = id
          const session: ChatSession = {
            id,
            documentIds,
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            title: EMPTY_CHAT_TITLE,
          }
          return {
            sessions: [session, ...state.sessions],
            activeSessionId: id,
          }
        })
        return createdId || get().activeSessionId || ''
      },

      startNewChat: () => {
        let resultId = ''
        set((state) => {
          const active = state.sessions.find(
            (s) => s.id === state.activeSessionId
          )
          const hasMessages = !!active?.messages.length
          const hasAttachments = state.activeDocumentIds.length > 0
          const isBusy = state.isGenerating || state.uploadPhase === 'uploading'

          if (
            isSessionEmpty(active) &&
            !hasAttachments &&
            state.uploadPhase === 'idle' &&
            !isBusy
          ) {
            resultId = active?.id ?? ''
            return state
          }

          const resetCore = {
            ...attachmentReset,
            isGenerating: false,
          }

          if (active && !hasMessages) {
            resultId = active.id
            return {
              ...resetCore,
              activeSessionId: active.id,
              sessions: state.sessions.map((s) =>
                s.id === active.id
                  ? {
                      ...s,
                      documentIds: [],
                      updatedAt: new Date().toISOString(),
                    }
                  : s
              ),
            }
          }

          const id = generateId()
          resultId = id
          const session: ChatSession = {
            id,
            documentIds: [],
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            title: EMPTY_CHAT_TITLE,
          }
          return {
            ...resetCore,
            sessions: [session, ...state.sessions],
            activeSessionId: id,
          }
        })
        return resultId || get().activeSessionId || ''
      },

      setActiveSession: (id) => set({ activeSessionId: id }),
      addMessage: (sessionId, message) =>
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  messages: [...sess.messages, message],
                  updatedAt: new Date().toISOString(),
                  title:
                    sess.messages.length === 0 && message.role === 'user'
                      ? message.content.slice(0, 50)
                      : sess.title,
                }
              : sess
          ),
        })),
      updateMessage: (sessionId, messageId, updates) =>
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  messages: sess.messages.map((m) =>
                    m.id === messageId ? { ...m, ...updates } : m
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : sess
          ),
        })),
      deleteSession: (id) =>
        set((s) => {
          const remaining = s.sessions.filter((sess) => sess.id !== id)
          const nextActive =
            s.activeSessionId === id
              ? remaining[0]?.id ?? null
              : s.activeSessionId
          return { sessions: remaining, activeSessionId: nextActive }
        }),

      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      previewOpen: false,
      setPreviewOpen: (open) => set({ previewOpen: open }),
      splashDone: false,
      setSplashDone: (done) => set({ splashDone: done }),

      tokenUsage: {
        tokensUsed: 0,
        tokenLimit: 100000,
        pagesUsed: 0,
        pageLimit: 500,
      },
      setTokenUsage: (usage) =>
        set((s) => ({ tokenUsage: { ...s.tokenUsage, ...usage } })),
    }),
    {
      name: 'ragify-store',
      partialize: (state) => ({
        theme: state.theme,
        documents: state.documents,
        sessions: state.sessions,
        activeSessionId: state.activeSessionId,
        tokenUsage: state.tokenUsage,
        splashDone: state.splashDone,
        sidebarOpen: state.sidebarOpen,
        // Do NOT persist activeDocumentIds or uploadPhase — fresh on reload
      }),
    }
  )
)

export const useActiveSession = () => {
  const sessions = useAppStore((s) => s.sessions)
  const activeSessionId = useAppStore((s) => s.activeSessionId)
  return sessions.find((s) => s.id === activeSessionId) ?? null
}

export const useActiveDocuments = () => {
  const documents = useAppStore((s) => s.documents)
  const activeDocumentIds = useAppStore((s) => s.activeDocumentIds)
  return documents.filter((d) => activeDocumentIds.includes(d.id))
}

export const useIsEmptyActiveChat = () => {
  const session = useActiveSession()
  const hasAttachments = useAppStore((s) => s.activeDocumentIds.length > 0)
  return isSessionEmpty(session) && !hasAttachments
}

export const useShowUploadButton = () => {
  const uploadPhase = useAppStore((s) => s.uploadPhase)
  const activeDocumentIds = useAppStore((s) => s.activeDocumentIds)
  return uploadPhase === 'idle' && activeDocumentIds.length === 0
}

export const useDocumentReady = () => {
  const uploadPhase = useAppStore((s) => s.uploadPhase)
  const activeDocumentIds = useAppStore((s) => s.activeDocumentIds)
  return uploadPhase === 'ready' && activeDocumentIds.length > 0
}

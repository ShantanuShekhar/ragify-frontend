import { useCallback } from 'react'
import { useAppStore, useActiveSession } from '@/store/appStore'
import { sendChatMessage, streamChatMessage, getErrorMessage } from '@/api/client'
import { toast } from '@/hooks/useToast'
import { generateId } from '@/lib/utils'
import type { ChatMessage } from '@/types'

export function useChat() {
  const activeSession = useActiveSession()
  const activeDocumentIds = useAppStore((s) => s.activeDocumentIds)
  const isGenerating = useAppStore((s) => s.isGenerating)
  const setIsGenerating = useAppStore((s) => s.setIsGenerating)
  const addMessage = useAppStore((s) => s.addMessage)
  const updateMessage = useAppStore((s) => s.updateMessage)
  const createSession = useAppStore((s) => s.createSession)
  const activeSessionId = useAppStore((s) => s.activeSessionId)
  const setTokenUsage = useAppStore((s) => s.setTokenUsage)

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isGenerating) return

      if (activeDocumentIds.length === 0) {
        toast({
          title: 'No documents selected',
          description: 'Please upload or select a PDF document first',
          variant: 'destructive',
        })
        return
      }

      let sessionId = activeSessionId
      if (!sessionId) {
        sessionId = createSession(activeDocumentIds)
      }

      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: content.trim(),
        timestamp: new Date().toISOString(),
      }
      addMessage(sessionId, userMessage)

      const assistantId = generateId()
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        isStreaming: true,
      }
      addMessage(sessionId, assistantMessage)
      setIsGenerating(true)

      try {
        let fullContent = ''
        let citations = undefined

        const stream = streamChatMessage({
          message: content.trim(),
          documentIds: activeDocumentIds,
          sessionId,
        })

        for await (const chunk of stream) {
          if (typeof chunk === 'string') {
            fullContent += chunk
            updateMessage(sessionId, assistantId, { content: fullContent })
          }
        }

        if (!fullContent) {
          const response = await sendChatMessage({
            message: content.trim(),
            documentIds: activeDocumentIds,
            sessionId,
          })
          fullContent = response.message
          citations = response.citations
          if (response.tokensUsed) {
            setTokenUsage({ tokensUsed: response.tokensUsed })
          }
          updateMessage(sessionId, assistantId, { content: fullContent })
        }

        updateMessage(sessionId, assistantId, {
          content: fullContent,
          citations,
          isStreaming: false,
        })
      } catch (err) {
        updateMessage(sessionId, assistantId, {
          content: `Sorry, I encountered an error: ${getErrorMessage(err)}`,
          isStreaming: false,
        })
        toast({
          title: 'Chat error',
          description: getErrorMessage(err),
          variant: 'destructive',
        })
      } finally {
        setIsGenerating(false)
      }
    },
    [
      isGenerating,
      activeDocumentIds,
      activeSessionId,
      createSession,
      addMessage,
      updateMessage,
      setIsGenerating,
      setTokenUsage,
    ]
  )

  return {
    sendMessage,
    isGenerating,
    messages: activeSession?.messages ?? [],
    sessionId: activeSessionId,
  }
}

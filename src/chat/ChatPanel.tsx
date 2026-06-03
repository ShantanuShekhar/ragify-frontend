import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Sparkles } from 'lucide-react'
import { ChatMessageBubble } from '@/chat/ChatMessage'
import { GeminiThinking } from '@/motion/GeminiThinking'
import { useChat } from '@/hooks/useChat'
import { useAppStore } from '@/store/appStore'
import { fadeInUp } from '@/animations/variants'

export function ChatPanel() {
  const { messages, isGenerating } = useChat()
  const activeDocumentIds = useAppStore((s) => s.activeDocumentIds)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isGenerating])

  if (activeDocumentIds.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md"
        >
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ai-gradient">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mb-2 text-xl font-semibold">Upload a PDF to begin</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Tap the <span className="text-ragify-purple font-medium">+</span> button in the chat box below to attach your document, then ask anything about it.
          </p>
        </motion.div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <motion.div
        {...fadeInUp}
        className="flex flex-1 flex-col items-center justify-center p-8 text-center"
      >
        <MessageSquare className="mb-4 h-12 w-12 text-ragify-purple/50" />
        <h2 className="mb-2 text-lg font-medium">Ready to chat</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Ask questions about your documents. Answers are generated from your uploaded PDFs.
        </p>
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={scrollRef}
      className="flex-1 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="mx-auto max-w-3xl py-4">
        {messages.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}
        {isGenerating && messages[messages.length - 1]?.role === 'assistant' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-3"
          >
            <GeminiThinking label="Thinking" size="sm" />
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

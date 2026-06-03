import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { User, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { messageVariants } from '@/animations/variants'
import { GeminiThinking, StreamingCursor } from '@/chat/TypingIndicator'
import type { ChatMessage } from '@/types'

interface ChatMessageBubbleProps {
  message: ChatMessage
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const isUser = message.role === 'user'
  const isStreaming = message.isStreaming && !message.content

  return (
    <motion.div
      variants={messageVariants}
      initial="initial"
      animate="animate"
      className={cn(
        'flex gap-3 px-4 py-3',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
          isUser
            ? 'bg-ragify-purple/20 text-ragify-purple'
            : 'bg-ai-gradient text-white'
        )}
      >
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
      </div>

      <div className={cn('flex max-w-[85%] flex-col', isUser && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3',
            isUser
              ? 'bg-ragify-purple/20 text-foreground rounded-tr-sm'
              : 'glass rounded-tl-sm'
          )}
        >
          {isStreaming ? (
            <GeminiThinking size="sm" label="Thinking" showLabel={false} />
          ) : isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
              {message.isStreaming && <StreamingCursor />}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

import { motion } from 'framer-motion'
import { GeminiThinking } from '@/motion/GeminiThinking'

interface TypingIndicatorProps {
  className?: string
}

/** @deprecated Use GeminiThinking directly */
export function TypingIndicator({ className }: TypingIndicatorProps) {
  return <GeminiThinking size="sm" showLabel={false} className={className} />
}

export { GeminiThinking }

export function StreamingCursor() {
  return (
    <motion.span
      className="inline-block w-0.5 h-4 bg-ragify-purple ml-0.5 align-middle"
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 0.8, repeat: Infinity }}
    />
  )
}

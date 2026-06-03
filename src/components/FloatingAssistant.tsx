import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export function FloatingAssistant() {
  return (
    <motion.div
      className="fixed bottom-24 right-6 z-20 hidden lg:block"
      initial={{ opacity: 0, scale: 0, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 2, type: 'spring', stiffness: 200 }}
    >
      <motion.div
        className="relative"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="absolute inset-0 rounded-full bg-ragify-purple/30 blur-xl animate-pulse-glow" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-ai-gradient neon-glow cursor-default">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
      </motion.div>
    </motion.div>
  )
}

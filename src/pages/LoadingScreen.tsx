import { motion } from 'framer-motion'
import { RagifyLogo } from '@/branding/RagifyLogo'
import { NeuralBackground } from '@/motion/NeuralBackground'

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ragify-black">
      <NeuralBackground />
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <RagifyLogo size="lg" variant="loading" showText={false} />
        <motion.p
          className="mt-6 text-sm text-muted-foreground"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Loading Ragify...
        </motion.p>
      </motion.div>
    </div>
  )
}

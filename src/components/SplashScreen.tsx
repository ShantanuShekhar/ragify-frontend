import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { RagifyLogo } from '@/branding/RagifyLogo'
import { useAppStore } from '@/store/appStore'
import { Button } from '@/components/ui/button'

const SPLASH_DURATION_MS = 2400

export function SplashScreen() {
  const splashDone = useAppStore((s) => s.splashDone)
  const setSplashDone = useAppStore((s) => s.setSplashDone)
  const [visible, setVisible] = useState(!splashDone)
  const [loadingComplete, setLoadingComplete] = useState(false)
  const navigate = useNavigate()

  const finishSplash = () => {
    setLoadingComplete(true)
    setTimeout(() => {
      setVisible(false)
      setSplashDone(true)
      navigate('/', { replace: true })
    }, 600)
  }

  useEffect(() => {
    if (splashDone) {
      setVisible(false)
      return
    }

    const timer = window.setTimeout(finishSplash, SPLASH_DURATION_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [splashDone])

  if (splashDone || !visible) return null

  return (
    <AnimatePresence>
      <motion.div
        key="splash"
        className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ragify-black"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="min-h-[120px] flex items-center justify-center"
        >
          <RagifyLogo
            size="xl"
            variant="splash"
            showText={false}
            loadingComplete={loadingComplete}
          />
        </motion.div>

        <motion.div
          className="mt-6 min-h-[40px]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <RagifyLogo size="lg" variant="full" animated={!loadingComplete} loadingComplete={loadingComplete} />
        </motion.div>

        <motion.p
          className="mt-3 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          AI-powered PDF intelligence
        </motion.p>

        <motion.div
          className="mt-8 h-0.5 w-36 overflow-hidden rounded-full bg-white/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <motion.div
            className="h-full bg-ai-gradient"
            initial={{ width: '0%' }}
            animate={{ width: loadingComplete ? '100%' : '85%' }}
            transition={{ duration: loadingComplete ? 0.4 : 1.8, ease: 'easeInOut' }}
          />
        </motion.div>

        <Button
          variant="ghost"
          size="sm"
          className="mt-8 text-muted-foreground"
          onClick={finishSplash}
        >
          Skip to chat →
        </Button>
      </motion.div>
    </AnimatePresence>
  )
}

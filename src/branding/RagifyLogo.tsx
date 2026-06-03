import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ParticleLogo } from '@/branding/ParticleLogo'

export interface RagifyLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'full' | 'icon' | 'loading' | 'splash'
  showText?: boolean
  className?: string
  animated?: boolean
  loadingComplete?: boolean
}

const sizes = {
  xs: { box: 28, text: 'text-sm', particles: 32 },
  sm: { box: 36, text: 'text-base', particles: 40 },
  md: { box: 44, text: 'text-lg', particles: 48 },
  lg: { box: 56, text: 'text-2xl', particles: 56 },
  xl: { box: 88, text: 'text-4xl', particles: 72 },
}

function LogoMark({
  box,
  particles,
  animated,
  loadingComplete,
  variant,
}: {
  box: number
  particles: number
  animated: boolean
  loadingComplete?: boolean
  variant: RagifyLogoProps['variant']
}) {
  const isLoading = variant === 'loading' || variant === 'splash'

  return (
    <div className="relative gpu-accelerated" style={{ width: box, height: box }}>
      {animated && (
        <motion.div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(59,130,246,0.1) 55%, transparent 75%)',
            filter: 'blur(14px)',
          }}
          animate={
            isLoading && !loadingComplete
              ? { opacity: [0.4, 0.85, 0.4], scale: [0.92, 1.1, 0.92] }
              : { opacity: 0.55, scale: 1 }
          }
          transition={
            isLoading && !loadingComplete
              ? { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
          }
        />
      )}

      <motion.div
        className="relative h-full w-full"
        animate={isLoading && !loadingComplete ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isLoading && !loadingComplete
            ? { duration: 8, repeat: Infinity, ease: 'linear' }
            : { duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }
        }
      >
        <ParticleLogo
          size={box}
          particleCount={particles}
          interactive={animated}
          className="absolute inset-0"
        />
      </motion.div>

      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden
      >
        <div
          className="rounded-full bg-ai-gradient opacity-90 shadow-[0_0_20px_rgba(139,92,246,0.5)]"
          style={{ width: box * 0.22, height: box * 0.22 }}
        />
      </div>
    </div>
  )
}

export function RagifyLogo({
  size = 'md',
  variant = 'full',
  showText = true,
  className,
  animated = true,
  loadingComplete,
}: RagifyLogoProps) {
  const { box, text, particles } = sizes[size]
  const displayText = variant !== 'icon' && showText

  const mark = (
    <LogoMark
      box={box}
      particles={particles}
      animated={animated}
      loadingComplete={loadingComplete}
      variant={variant}
    />
  )

  if (!displayText) {
    return <div className={cn('inline-flex', className)}>{mark}</div>
  }

  if (!animated) {
    return (
      <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
        {mark}
        <span className={cn('font-bold tracking-tight', text)}>
          <span className="neon-text">Ragify</span>
        </span>
      </div>
    )
  }

  return (
    <motion.div
      className={cn('inline-flex items-center gap-2.5 select-none', className)}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      {mark}
      <span className={cn('font-bold tracking-tight', text)}>
        <span className="neon-text">Ragify</span>
      </span>
    </motion.div>
  )
}

export default RagifyLogo

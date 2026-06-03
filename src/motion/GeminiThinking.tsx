import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GeminiThinkingProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  label?: string
  showLabel?: boolean
}

const sizeMap = {
  sm: { orb: 6, ring: 28, gap: 4 },
  md: { orb: 8, ring: 36, gap: 6 },
  lg: { orb: 10, ring: 48, gap: 8 },
}

export function GeminiThinking({
  className,
  size = 'md',
  label = 'Thinking',
  showLabel = true,
}: GeminiThinkingProps) {
  const { orb, ring } = sizeMap[size]

  return (
    <motion.div
      className={cn('inline-flex items-center gap-3', className)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <motion.div
        className="relative flex items-center justify-center"
        style={{ width: ring, height: ring }}
      >
        {/* Outer glow */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(59,130,246,0.15) 50%, transparent 70%)',
            filter: 'blur(8px)',
          }}
          animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Orbiting ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-ragify-purple/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />

        {/* Flowing dots on orbit */}
        {[0, 120, 240].map((deg, i) => (
          <motion.span
            key={deg}
            className="absolute rounded-full bg-gradient-to-br from-violet-400 to-cyan-400 shadow-[0_0_8px_rgba(139,92,246,0.8)]"
            style={{
              width: orb,
              height: orb,
              top: '50%',
              left: '50%',
              marginTop: -orb / 2,
              marginLeft: -orb / 2,
              transformOrigin: `${ring / 2}px 0px`,
            }}
            animate={{
              rotate: [deg, deg + 360],
              scale: [0.85, 1.15, 0.85],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              rotate: { duration: 2.2, repeat: Infinity, ease: 'linear', delay: i * 0.2 },
              scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 },
              opacity: { duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 },
            }}
          />
        ))}

        {/* Center core */}
        <motion.div
          className="relative rounded-full bg-ai-gradient"
          style={{ width: orb * 1.4, height: orb * 1.4 }}
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {showLabel && (
        <motion.span
          className="text-sm text-muted-foreground"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {label}
          <motion.span
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            …
          </motion.span>
        </motion.span>
      )}
    </motion.div>
  )
}

/** Inline row variant for chat / upload banners */
export function GeminiThinkingRow({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex min-h-[52px] items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3',
        className
      )}
    >
      <GeminiThinking size="sm" showLabel={false} label={label} />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

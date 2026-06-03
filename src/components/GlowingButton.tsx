import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GlowingButtonProps {
  children: ReactNode
  className?: string
  glow?: boolean
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}

export function GlowingButton({
  children,
  className,
  glow = true,
  onClick,
  type = 'button',
  disabled,
}: GlowingButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-white overflow-hidden',
        'bg-ai-gradient transition-all duration-300',
        glow && 'neon-glow',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
    >
      <motion.span
        className="absolute inset-0 bg-white/20"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.5 }}
      />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  )
}

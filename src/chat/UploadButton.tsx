import { useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Plus, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UploadButtonProps {
  onClick: () => void
  isUploading?: boolean
  disabled?: boolean
}

export function UploadButton({ onClick, isUploading, disabled }: UploadButtonProps) {
  const lastClickRef = useRef(0)

  const handleClick = useCallback(() => {
    const now = Date.now()
    if (now - lastClickRef.current < 300) return
    lastClickRef.current = now
    onClick()
  }, [onClick])

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled || isUploading}
      whileHover={{ scale: disabled ? 1 : 1.08 }}
      whileTap={{ scale: disabled ? 1 : 0.92 }}
      className={cn(
        'relative z-10 flex h-10 w-10 items-center justify-center rounded-xl',
        'bg-ai-gradient text-white',
        'shadow-lg shadow-ragify-purple/40',
        'transition-all duration-200',
        'hover:shadow-ragify-purple/60 hover:scale-[1.03]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ragify-purple/50',
        'disabled:pointer-events-none disabled:opacity-40',
        isUploading && 'opacity-90'
      )}
      aria-label="Upload PDF"
      title="Upload PDF"
    >
      {isUploading ? (
        <Loader2 className="relative z-10 h-4 w-4 animate-spin" />
      ) : (
        <Plus className="relative z-10 h-5 w-5 stroke-[2.5]" />
      )}
    </motion.button>
  )
}

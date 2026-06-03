import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'
import type { Citation } from '@/types'

interface CitationBadgeProps {
  citation: Citation
  index: number
}

export function CitationBadge({ citation, index }: CitationBadgeProps) {
  return (
    <motion.button
      className="inline-flex items-center gap-1 rounded-lg border border-ragify-purple/30 bg-ragify-purple/10 px-2 py-1 text-xs text-ragify-purple hover:bg-ragify-purple/20 transition-colors"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={citation.text}
    >
      <FileText className="h-3 w-3" />
      <span>Page {citation.page}</span>
      <span className="text-ragify-purple/60">[{index}]</span>
    </motion.button>
  )
}

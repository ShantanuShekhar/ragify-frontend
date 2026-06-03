import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { cn, formatFileSize } from '@/lib/utils'
import { useUpload } from '@/hooks/useUpload'
import { useAppStore } from '@/store/appStore'

export function UploadZone() {
  const [isDragging, setIsDragging] = useState(false)
  const { uploadMultiple, isUploading } = useUpload()
  const documents = useAppStore((s) => s.documents)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const files = e.dataTransfer.files
      if (files.length > 0) await uploadMultiple(files)
    },
    [uploadMultiple]
  )

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) await uploadMultiple(files)
      e.target.value = ''
    },
    [uploadMultiple]
  )

  const uploadingDocs = documents.filter((d) => d.status === 'uploading')

  return (
    <div className="space-y-3">
      <motion.label
        htmlFor="pdf-upload"
        className={cn(
          'relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all duration-300',
          isDragging
            ? 'border-ragify-purple bg-ragify-purple/10 scale-[1.02]'
            : 'border-white/10 hover:border-ragify-purple/50 hover:bg-white/5'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          id="pdf-upload"
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="sr-only"
          onChange={handleFileSelect}
          disabled={isUploading}
        />

        <motion.div
          animate={isDragging ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-ragify-purple/20"
        >
          <Upload className="h-6 w-6 text-ragify-purple" />
        </motion.div>

        <p className="text-sm font-medium">
          {isDragging ? 'Drop PDF here' : 'Drop PDF or click to upload'}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">PDF up to 50MB</p>
      </motion.label>

      <AnimatePresence>
        {uploadingDocs.map((doc) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
              <Loader2 className="h-4 w-4 animate-spin text-ragify-purple" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium">{doc.name}</p>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full bg-ai-gradient"
                    initial={{ width: 0 }}
                    animate={{ width: `${doc.progress || 0}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{doc.progress || 0}%</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

interface DocumentItemProps {
  id: string
  name: string
  size: number
  status: string
  isActive: boolean
  onToggle: () => void
  onRemove: () => void
}

export function DocumentItem({
  name,
  size,
  status,
  isActive,
  onToggle,
  onRemove,
}: DocumentItemProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className={cn(
        'group flex items-center gap-2 rounded-lg p-2 cursor-pointer transition-all',
        isActive ? 'bg-ragify-purple/20 border border-ragify-purple/30' : 'hover:bg-white/5'
      )}
      onClick={onToggle}
    >
      <div className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
        isActive ? 'bg-ragify-purple/30' : 'bg-white/5'
      )}>
        <FileText className="h-4 w-4 text-ragify-purple" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="truncate text-xs font-medium">{name}</p>
        <p className="text-[10px] text-muted-foreground">{formatFileSize(size)}</p>
      </div>

      {status === 'ready' && isActive && (
        <CheckCircle2 className="h-3.5 w-3.5 text-green-400 shrink-0" />
      )}
      {status === 'error' && (
        <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
      )}

      <button
        onClick={(e) => { e.stopPropagation(); onRemove() }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 transition-all"
        aria-label={`Remove ${name}`}
      >
        <X className="h-3 w-3" />
      </button>
    </motion.div>
  )
}

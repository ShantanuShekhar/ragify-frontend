import { motion } from 'framer-motion'
import { FileText, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore, useActiveDocuments } from '@/store/appStore'
import { formatFileSize } from '@/lib/utils'
import { slideInRight } from '@/animations/variants'

export function DocumentPreview() {
  const previewOpen = useAppStore((s) => s.previewOpen)
  const setPreviewOpen = useAppStore((s) => s.setPreviewOpen)
  const activeDocuments = useActiveDocuments()

  if (!previewOpen) return null

  return (
    <motion.aside
      {...slideInRight}
      className="hidden xl:flex w-80 flex-col border-l border-white/5 bg-background/95 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/5 p-4">
        <h3 className="text-sm font-medium">Document Preview</h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setPreviewOpen(false)}
          aria-label="Close preview"
        >
          <EyeOff className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <FileText className="h-10 w-10 mb-3 opacity-30" />
            <p className="text-sm">Select documents to preview</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeDocuments.map((doc) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ragify-purple/20">
                    <FileText className="h-5 w-5 text-ragify-purple" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{doc.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatFileSize(doc.size)}
                      {doc.pages && ` · ${doc.pages} pages`}
                    </p>
                  </div>
                </div>
                <div className="mt-4 aspect-[3/4] rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
                  <div className="text-center p-4">
                    <Eye className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                    <p className="text-xs text-muted-foreground">
                      PDF preview available when backend provides document URL
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.aside>
  )
}

export function PreviewToggle() {
  const previewOpen = useAppStore((s) => s.previewOpen)
  const setPreviewOpen = useAppStore((s) => s.setPreviewOpen)

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-9 w-9 hidden xl:flex"
      onClick={() => setPreviewOpen(!previewOpen)}
      aria-label={previewOpen ? 'Hide preview' : 'Show preview'}
    >
      {previewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </Button>
  )
}

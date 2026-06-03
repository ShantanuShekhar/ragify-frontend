import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, MicOff, Square, CheckCircle2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { UploadButton } from '@/chat/UploadButton'
import { useChat } from '@/hooks/useChat'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { useUpload } from '@/hooks/useUpload'
import {
  useAppStore,
  useActiveDocuments,
  useShowUploadButton,
  useDocumentReady,
} from '@/store/appStore'
import { GeminiThinkingRow } from '@/motion/GeminiThinking'
import { toast } from '@/hooks/useToast'
import { cn, truncate } from '@/lib/utils'

export function ChatInput() {
  const [input, setInput] = useState('')
  const [voiceBase, setVoiceBase] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { sendMessage, isGenerating } = useChat()
  const { uploadMultiple, isUploading } = useUpload()

  const showUploadButton = useShowUploadButton()
  const documentReady = useDocumentReady()
  const uploadPhase = useAppStore((s) => s.uploadPhase)
  const activeSessionId = useAppStore((s) => s.activeSessionId)
  const activeDocuments = useActiveDocuments()
  const clearAttachments = useAppStore((s) => s.clearAttachments)
  const removeDocument = useAppStore((s) => s.removeDocument)

  const isBusyUpload =
    uploadPhase === 'uploading' || uploadPhase === 'processing' || isUploading

  const { isListening, isSupported, toggleListening, stopListening } =
    useSpeechRecognition({
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setVoiceBase((base) => {
            const combined = base ? `${base} ${transcript}` : transcript
            setInput(combined)
            return combined
          })
        } else {
          setInput(voiceBase ? `${voiceBase} ${transcript}` : transcript)
        }
      },
      onError: (message) => {
        toast({ title: 'Voice input', description: message, variant: 'destructive' })
        stopListening()
      },
    })

  const handleRemoveFile = useCallback(() => {
    activeDocuments.forEach((d) => removeDocument(d.id))
    clearAttachments()
  }, [activeDocuments, removeDocument, clearAttachments])

  const handleSubmit = useCallback(async () => {
    if (!input.trim() || isGenerating) return
    if (!documentReady) {
      toast({
        title: 'Upload a PDF first',
        description: 'Tap + to attach a document before chatting.',
        variant: 'destructive',
      })
      return
    }
    stopListening()
    const message = input.trim()
    setInput('')
    setVoiceBase('')
    await sendMessage(message)
  }, [input, isGenerating, sendMessage, documentReady, stopListening])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) await uploadMultiple(files)
    e.target.value = ''
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  useEffect(() => {
    if (isListening) setVoiceBase(input)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening])

  useEffect(() => {
    setInput('')
    setVoiceBase('')
    stopListening()
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [activeSessionId, stopListening])

  const uploadLabel =
    uploadPhase === 'uploading'
      ? 'Uploading your PDF…'
      : 'Indexing document for AI search…'

  return (
    <div className="shrink-0 border-t border-white/5 bg-background/80 backdrop-blur-xl p-4">
      <motion.div className="mx-auto max-w-3xl space-y-2" layout>
        {/* Upload / ready status banner — fixed min-height prevents layout shift */}
        <motion.div className="min-h-[0px]" layout>
          <AnimatePresence mode="wait">
            {isBusyUpload && (
              <motion.div
                key="uploading"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                <GeminiThinkingRow label={uploadLabel} />
              </motion.div>
            )}

            {documentReady && !isBusyUpload && (
              <motion.div
                key="ready"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="flex items-start gap-3 rounded-xl border border-green-500/25 bg-green-500/10 px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-green-300">
                      Document uploaded successfully
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      I&apos;m ready now — ask questions about your PDF
                      {activeDocuments[0] && (
                        <span className="text-foreground/70">
                          {' '}
                          ({truncate(activeDocuments[0].name, 30)})
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground transition-colors"
                    aria-label="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={handleFileSelect}
            disabled={isBusyUpload || isGenerating}
          />

          <AnimatePresence>
            {showUploadButton && (
              <motion.div
                key="upload-btn"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="shrink-0 pb-0.5"
              >
                <UploadButton
                  onClick={() => fileInputRef.current?.click()}
                  isUploading={false}
                  disabled={isGenerating}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-20 min-w-0 flex-1 rounded-2xl gradient-border bg-card/30 shadow-lg shadow-black/20">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                if (!isListening) setVoiceBase(e.target.value)
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                documentReady
                  ? 'Ask anything about your PDF…'
                  : 'Upload a PDF with + then ask anything…'
              }
              disabled={isGenerating || isBusyUpload}
              rows={1}
              className="min-h-[56px] max-h-[200px] border-0 bg-transparent pl-4 pr-[5.5rem] py-3.5 focus-visible:ring-0 resize-none text-sm"
              aria-label="Chat message input"
            />

            <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleListening}
                disabled={isGenerating || !isSupported || isBusyUpload}
                className={cn(
                  'h-9 w-9 rounded-xl',
                  isListening && 'bg-red-500/20 text-red-400 border border-red-500/30'
                )}
                aria-label={isListening ? 'Stop listening' : 'Voice input'}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
            </motion.div>

            {isGenerating ? (
              <Button variant="ghost" size="icon" disabled className="h-9 w-9 rounded-xl">
                <Square className="h-4 w-4 animate-pulse" />
              </Button>
            ) : (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={handleSubmit}
                  disabled={!input.trim() || !documentReady}
                  size="icon"
                  variant="glow"
                  className="h-9 w-9 rounded-xl"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isListening && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 text-center text-xs text-red-400"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
              Listening… speak now
            </motion.p>
          )}
        </AnimatePresence>

        {!documentReady && !isBusyUpload && (
          <p className="text-center text-[11px] text-muted-foreground">
            <span className="font-medium text-ragify-purple/90">+</span> attach PDF to start
          </p>
        )}
      </motion.div>
    </div>
  )
}

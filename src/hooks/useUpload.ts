import { useCallback, useState } from 'react'
import { useAppStore } from '@/store/appStore'
import { uploadDocument, getErrorMessage } from '@/api/client'
import { toast } from '@/hooks/useToast'
import { generateId } from '@/lib/utils'

const MAX_FILE_SIZE = 50 * 1024 * 1024
const ACCEPTED_TYPES = ['application/pdf']

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false)
  const addDocument = useAppStore((s) => s.addDocument)
  const updateDocument = useAppStore((s) => s.updateDocument)
  const removeDocument = useAppStore((s) => s.removeDocument)
  const setUploadPhase = useAppStore((s) => s.setUploadPhase)

  const validateFile = useCallback((file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
      return 'Only PDF files are supported'
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size must be under 50MB'
    }
    return null
  }, [])

  const upload = useCallback(
    async (file: File) => {
      const error = validateFile(file)
      if (error) {
        toast({ title: 'Upload failed', description: error, variant: 'destructive' })
        return null
      }

      const tempId = generateId()
      setUploadPhase('uploading')
      addDocument({
        id: tempId,
        name: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString(),
        status: 'uploading',
        progress: 0,
      })

      setIsUploading(true)

      try {
        const response = await uploadDocument(file, (progress) => {
          updateDocument(tempId, { progress })
        })

        setUploadPhase('processing')
        updateDocument(tempId, { status: 'processing', progress: 100 })

        const docId = response.id || tempId

        // Brief indexing simulation for premium UX
        await new Promise((r) => setTimeout(r, 600))

        useAppStore.setState((s) => {
          const withoutTemp = s.documents.filter((d) => d.id !== tempId)
          const updatedDoc = {
            id: docId,
            name: file.name,
            size: file.size,
            uploadedAt: new Date().toISOString(),
            status: 'ready' as const,
            progress: 100,
            pages: response.pages,
          }
          return {
            documents: [updatedDoc, ...withoutTemp.filter((d) => d.id !== docId)],
            activeDocumentIds: [docId],
            uploadPhase: 'ready' as const,
          }
        })

        return docId
      } catch (err) {
        removeDocument(tempId)
        setUploadPhase('idle')
        toast({
          title: 'Upload failed',
          description: getErrorMessage(err),
          variant: 'destructive',
        })
        return null
      } finally {
        setIsUploading(false)
      }
    },
    [validateFile, addDocument, updateDocument, removeDocument, setUploadPhase]
  )

  const uploadMultiple = useCallback(
    async (files: FileList | File[]) => {
      const file = Array.from(files)[0]
      if (!file) return []
      const result = await upload(file)
      return result ? [result] : []
    },
    [upload]
  )

  return { upload, uploadMultiple, isUploading, validateFile }
}

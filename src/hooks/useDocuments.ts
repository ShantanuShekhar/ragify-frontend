import { useEffect } from 'react'
import { useAppStore } from '@/store/appStore'
import { fetchDocuments } from '@/api/client'

export function useDocuments() {
  const documents = useAppStore((s) => s.documents)
  const setDocuments = useAppStore((s) => s.setDocuments)

  useEffect(() => {
    fetchDocuments().then((docs) => {
      if (docs.length > 0) {
        setDocuments(docs.map((d) => ({ ...d, status: d.status || 'ready' })))
      }
    })
  }, [setDocuments])

  return documents
}

import axios, { AxiosError } from 'axios'
import type {
  ChatRequest,
  ChatResponse,
  Document,
  UploadResponse,
} from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || 'An unexpected error occurred'
  }
  if (error instanceof Error) return error.message
  return 'An unexpected error occurred'
}

export async function uploadDocument(
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await api.post<UploadResponse>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded * 100) / event.total))
      }
    },
  })
  return data
}

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>('/chat', request)
  return data
}

export async function* streamChatMessage(
  request: ChatRequest
): AsyncGenerator<string, ChatResponse | undefined> {
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ ...request, stream: true }),
    })

    if (!response.ok) {
      throw new Error(`Chat request failed: ${response.statusText}`)
    }

    const contentType = response.headers.get('content-type') || ''

    if (contentType.includes('text/event-stream') && response.body) {
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') return
            try {
              const parsed = JSON.parse(data)
              if (parsed.token) yield parsed.token
              if (parsed.done) return parsed
            } catch {
              if (data.trim()) yield data
            }
          }
        }
      }
    } else {
      const data: ChatResponse = await response.json()
      yield data.message
      return data
    }
  } catch {
    const data = await sendChatMessage(request)
    yield data.message
    return data
  }
}

export async function fetchDocuments(): Promise<Document[]> {
  try {
    const { data } = await api.get<Document[]>('/documents')
    return data
  } catch {
    return []
  }
}

export async function fetchChatHistory(sessionId?: string): Promise<unknown[]> {
  try {
    const { data } = await api.get('/history', { params: { sessionId } })
    return data
  } catch {
    return []
  }
}

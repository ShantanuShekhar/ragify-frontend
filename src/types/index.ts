export type UploadPhase = 'idle' | 'uploading' | 'processing' | 'ready'

export interface Document {
  id: string
  name: string
  size: number
  pages?: number
  uploadedAt: string
  status: 'uploading' | 'processing' | 'ready' | 'error'
  progress?: number
}

export interface Citation {
  page: number
  text: string
  documentId?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  citations?: Citation[]
  timestamp: string
  isStreaming?: boolean
}

export interface ChatSession {
  id: string
  documentIds: string[]
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
  title: string
}

export interface UploadResponse {
  id: string
  name: string
  size: number
  pages?: number
  message?: string
}

export interface ChatRequest {
  message: string
  documentIds: string[]
  sessionId?: string
}

export interface ChatResponse {
  message: string
  citations?: Citation[]
  sessionId?: string
  tokensUsed?: number
  pagesUsed?: number
}

export interface ApiError {
  message: string
  code?: string
}

export interface TokenUsage {
  tokensUsed: number
  tokenLimit: number
  pagesUsed: number
  pageLimit: number
}

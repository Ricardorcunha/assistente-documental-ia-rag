export type DocumentStatus = 'uploading' | 'processing' | 'completed' | 'error'

export interface Document {
  id: string
  user_id: string
  name: string
  type: string
  size: number
  status: DocumentStatus
  error_message?: string | null
  chunk_count?: number
  created_at: string
  updated_at: string
}

export interface DocumentChunk {
  id: string
  document_id: string
  user_id: string
  content: string
  chunk_index: number
  embedding?: number[]
  metadata?: Record<string, unknown>
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
  message_count?: number
}

export interface Message {
  id: string
  conversation_id: string
  user_id: string
  role: 'user' | 'assistant'
  content: string
  sources?: MessageSource[]
  created_at: string
}

export interface MessageSource {
  document_id: string
  document_name: string
  chunk_content: string
  similarity: number
}

export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  total_documents: number
  completed_documents: number
  error_documents: number
  total_conversations: number
  total_messages: number
  total_chunks: number
}

export interface SearchResult {
  chunk_id: string
  document_id: string
  document_name: string
  content: string
  similarity: number
}

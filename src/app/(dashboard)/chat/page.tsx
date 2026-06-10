'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  MessageSquare, Send, Plus, Trash2, Bot, User,
  Loader2, BookOpen, ChevronRight, Sparkles
} from 'lucide-react'
import { Conversation, Message, MessageSource } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingConvs, setLoadingConvs] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages, streamingText, scrollToBottom])

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/chat')
      const data = await res.json()
      if (data.conversations) setConversations(data.conversations)
    } catch {
      toast.error('Erro ao carregar conversas')
    } finally {
      setLoadingConvs(false)
    }
  }, [])

  useEffect(() => { loadConversations() }, [loadConversations])

  async function loadMessages(convId: string) {
    setLoadingMsgs(true)
    setMessages([])
    try {
      const res = await fetch(`/api/chat?conversationId=${convId}`)
      const data = await res.json()
      if (data.messages) setMessages(data.messages)
    } catch {
      toast.error('Erro ao carregar mensagens')
    } finally {
      setLoadingMsgs(false)
    }
  }

  function selectConversation(id: string) {
    setActiveConvId(id)
    loadMessages(id)
  }

  function newConversation() {
    setActiveConvId(null)
    setMessages([])
    setQuestion('')
  }

  async function deleteConversation(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    if (!confirm('Excluir esta conversa?')) return
    try {
      await fetch(`/api/chat?id=${id}`, { method: 'DELETE' })
      if (activeConvId === id) newConversation()
      setConversations(prev => prev.filter(c => c.id !== id))
      toast.success('Conversa excluída')
    } catch {
      toast.error('Erro ao excluir conversa')
    }
  }

  async function sendMessage() {
    if (!question.trim() || sending) return

    const q = question.trim()
    setQuestion('')
    setSending(true)
    setStreamingText('')

    // Optimistic user message
    const tempMsg: Message = {
      id: 'temp-' + Date.now(),
      conversation_id: activeConvId ?? '',
      user_id: '',
      role: 'user',
      content: q,
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, tempMsg])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, conversationId: activeConvId }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Erro ao enviar pergunta')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let full = ''
      let metaStr = ''

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        full += chunk

        // Extract meta
        const metaIdx = full.indexOf('\n__META__')
        if (metaIdx !== -1) {
          metaStr = full.slice(metaIdx)
          full = full.slice(0, metaIdx)
        }

        setStreamingText(full)
      }

      // Parse meta
      let newConvId = activeConvId
      let sources: MessageSource[] = []
      if (metaStr) {
        const match = metaStr.match(/__META__(.+?)__END__/)
        if (match) {
          try {
            const meta = JSON.parse(match[1])
            newConvId = meta.conversationId
          } catch {}
        }
      }

      // Update conversation id if new
      if (!activeConvId && newConvId) {
        setActiveConvId(newConvId)
        await loadConversations()
      }

      // Add final AI message
      setMessages(prev => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          conversation_id: newConvId ?? '',
          user_id: '',
          role: 'assistant',
          content: full,
          sources,
          created_at: new Date().toISOString(),
        },
      ])
      setStreamingText('')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro desconhecido'
      toast.error(msg)
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-full">
      {/* Conversation sidebar */}
      <div className="w-64 flex-shrink-0 bg-[#13112a] border-r border-white/[0.06] flex flex-col">
        <div className="p-4 border-b border-white/[0.06]">
          <button
            onClick={newConversation}
            className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Conversa
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loadingConvs ? (
            <div className="flex justify-center pt-8">
              <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center pt-8 px-3">
              <MessageSquare className="w-6 h-6 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Nenhuma conversa ainda</p>
            </div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.id}
                onClick={() => selectConversation(conv.id)}
                className={cn(
                  'group flex items-center gap-2 p-3 rounded-xl cursor-pointer transition-all mb-1',
                  activeConvId === conv.id
                    ? 'bg-indigo-600/20 border border-indigo-500/30 text-white'
                    : 'hover:bg-white/5 text-slate-400 hover:text-white'
                )}
              >
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-indigo-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{conv.title}</p>
                  <p className="text-[10px] text-slate-600 mt-0.5">
                    {formatDate(conv.updated_at)}
                  </p>
                </div>
                <button
                  onClick={(e) => deleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 p-0.5 transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600/20 rounded-lg flex items-center justify-center">
            <Bot className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Assistente Documental</p>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Responde com base nos seus documentos
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!activeConvId && messages.length === 0 && !sending && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Olá! Como posso ajudar?</h3>
              <p className="text-slate-400 text-sm max-w-sm">
                Faça upload de documentos e me pergunte qualquer coisa sobre eles.
                Vou responder apenas com base no conteúdo dos seus arquivos.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-sm">
                {[
                  'Qual é o assunto principal do documento?',
                  'Faça um resumo do documento enviado',
                  'Quais são os pontos mais importantes?',
                ].map(suggestion => (
                  <button
                    key={suggestion}
                    onClick={() => setQuestion(suggestion)}
                    className="text-left text-sm text-slate-400 hover:text-white bg-white/[0.04]
                               hover:bg-white/[0.08] border border-white/[0.08] rounded-xl px-4 py-2.5
                               transition-all flex items-center gap-2"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loadingMsgs ? (
            <div className="flex justify-center pt-8">
              <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}>
                {/* Avatar */}
                <div className={cn(
                  'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-1',
                  msg.role === 'user' ? 'bg-indigo-600' : 'bg-white/10'
                )}>
                  {msg.role === 'user'
                    ? <User className="w-4 h-4 text-white" />
                    : <Bot className="w-4 h-4 text-indigo-400" />
                  }
                </div>

                <div className={cn('max-w-[75%] space-y-1', msg.role === 'user' && 'items-end flex flex-col')}>
                  <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                    {msg.role === 'user' ? (
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="text-sm prose prose-invert prose-sm max-w-none
                                      prose-p:my-1.5 prose-headings:text-white prose-headings:font-semibold
                                      prose-code:bg-white/10 prose-code:px-1 prose-code:rounded
                                      prose-pre:bg-white/5 prose-pre:border prose-pre:border-white/10">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {/* Sources */}
                  {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.sources.map((src, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-[10px] bg-indigo-500/10
                                     text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded-full"
                          title={`Similaridade: ${(src.similarity * 100).toFixed(0)}%`}
                        >
                          <BookOpen className="w-2.5 h-2.5" />
                          {src.document_name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Streaming message */}
          {streamingText && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="chat-bubble-ai max-w-[75%]">
                <div className="text-sm prose prose-invert prose-sm max-w-none
                                prose-p:my-1.5 prose-headings:text-white prose-headings:font-semibold
                                prose-code:bg-white/10 prose-code:px-1 prose-code:rounded">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                </div>
                <span className="inline-block w-1.5 h-4 bg-indigo-400 animate-pulse ml-1 rounded-sm align-middle" />
              </div>
            </div>
          )}

          {sending && !streamingText && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="chat-bubble-ai">
                <div className="flex gap-1 items-center h-5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-6 pb-6 pt-3 border-t border-white/[0.06]">
          <div className="flex gap-3 items-end">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pergunte algo sobre seus documentos... (Enter para enviar)"
              rows={1}
              className="flex-1 input-field resize-none max-h-32 py-3 text-sm"
              style={{ minHeight: '48px' }}
              onInput={e => {
                const t = e.target as HTMLTextAreaElement
                t.style.height = 'auto'
                t.style.height = Math.min(t.scrollHeight, 128) + 'px'
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!question.trim() || sending}
              className="btn-primary h-12 w-12 flex items-center justify-center p-0 flex-shrink-0"
            >
              {sending
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Send className="w-4 h-4" />
              }
            </button>
          </div>
          <p className="text-[10px] text-slate-600 mt-2 text-center">
            O assistente responde apenas com informações dos seus documentos
          </p>
        </div>
      </div>
    </div>
  )
}

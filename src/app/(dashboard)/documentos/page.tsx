'use client'

import { useState, useEffect, useCallback } from 'react'
import DocumentUploader from '@/components/documents/DocumentUploader'
import {
  FileText, Trash2, RefreshCw, AlertCircle, CheckCircle2,
  Loader2, Clock, Layers, Search, Upload
} from 'lucide-react'
import { Document } from '@/types'
import { formatDate, formatFileSize, cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  uploading:  { label: 'Enviando',     icon: Loader2,       className: 'text-blue-400 bg-blue-500/10'    },
  processing: { label: 'Processando',  icon: Loader2,       className: 'text-amber-400 bg-amber-500/10'  },
  completed:  { label: 'Concluído',    icon: CheckCircle2,  className: 'text-emerald-400 bg-emerald-500/10' },
  error:      { label: 'Erro',         icon: AlertCircle,   className: 'text-red-400 bg-red-500/10'      },
}

const typeEmoji: Record<string, string> = { pdf: '📄', docx: '📝', txt: '📃' }

export default function DocumentosPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch('/api/upload')
      const data = await res.json()
      if (data.documents) setDocuments(data.documents)
    } catch {
      toast.error('Erro ao carregar documentos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Excluir "${name}"? Esta ação não pode ser desfeita.`)) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setDocuments(prev => prev.filter(d => d.id !== id))
      toast.success('Documento excluído')
    } catch {
      toast.error('Erro ao excluir documento')
    } finally {
      setDeleting(null)
    }
  }

  const filtered = documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Documentos</h1>
        <p className="text-slate-400 text-sm">Gerencie seus arquivos e acompanhe o processamento</p>
      </div>

      {/* Upload panel */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6 mb-6">
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Upload className="w-4 h-4 text-indigo-400" />
          Enviar Documentos
        </h2>
        <DocumentUploader onUploaded={fetchDocuments} />
      </div>

      {/* Documents list */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Meus Documentos
            <span className="text-xs bg-white/10 text-slate-400 px-2 py-0.5 rounded-full">
              {documents.length}
            </span>
          </h2>
          <button
            onClick={fetchDocuments}
            className="text-slate-400 hover:text-white p-1.5 hover:bg-white/5 rounded-lg transition-all"
            title="Atualizar"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        {documents.length > 3 && (
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar documentos..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">
              {search ? 'Nenhum documento encontrado' : 'Nenhum documento enviado'}
            </p>
            {!search && (
              <p className="text-slate-600 text-sm mt-1">
                Faça o upload acima para começar
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(doc => {
              const status = statusConfig[doc.status] ?? statusConfig.error
              const StatusIcon = status.icon
              const isLoading = doc.status === 'processing' || doc.status === 'uploading'

              return (
                <div
                  key={doc.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] transition-all group"
                >
                  <span className="text-2xl flex-shrink-0">{typeEmoji[doc.type] ?? '📄'}</span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-white truncate max-w-xs">{doc.name}</p>
                      <span className={cn('status-badge', status.className)}>
                        <StatusIcon className={cn('w-3 h-3', isLoading && 'animate-spin')} />
                        {status.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-slate-500">{formatFileSize(doc.size)}</span>
                      <span className="text-xs text-slate-600">•</span>
                      <span className="text-xs text-slate-500 uppercase">{doc.type}</span>
                      {doc.chunk_count != null && doc.chunk_count > 0 && (
                        <>
                          <span className="text-xs text-slate-600">•</span>
                          <span className="text-xs text-slate-500">{doc.chunk_count} chunks</span>
                        </>
                      )}
                      <span className="text-xs text-slate-600">•</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(doc.created_at)}
                      </span>
                    </div>
                    {doc.status === 'error' && doc.error_message && (
                      <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        {doc.error_message}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(doc.id, doc.name)}
                    disabled={deleting === doc.id}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400
                               p-1.5 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-50"
                  >
                    {deleting === doc.id
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Trash2 className="w-4 h-4" />
                    }
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

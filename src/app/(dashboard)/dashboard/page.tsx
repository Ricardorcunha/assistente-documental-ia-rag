import { createClient } from '@/lib/supabase/server'
import {
  FileText, MessageSquare, CheckCircle2, AlertCircle,
  Layers, TrendingUp, Upload, ArrowRight, Zap
} from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

async function getStats(userId: string) {
  const supabase = createClient()
  const [docsRes, convsRes, chunksRes, messagesRes] = await Promise.all([
    supabase.from('documents').select('status').eq('user_id', userId),
    supabase.from('conversations').select('id').eq('user_id', userId),
    supabase.from('document_chunks').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('user_id', userId),
  ])

  const docs = docsRes.data ?? []
  return {
    total: docs.length,
    completed: docs.filter(d => d.status === 'completed').length,
    processing: docs.filter(d => d.status === 'processing' || d.status === 'uploading').length,
    error: docs.filter(d => d.status === 'error').length,
    conversations: convsRes.data?.length ?? 0,
    chunks: chunksRes.count ?? 0,
    messages: messagesRes.count ?? 0,
  }
}

async function getRecentDocs(userId: string) {
  const supabase = createClient()
  const { data } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(5)
  return data ?? []
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [stats, recentDocs] = await Promise.all([
    getStats(user.id),
    getRecentDocs(user.id),
  ])

  const statCards = [
    {
      label: 'Documentos Enviados',
      value: stats.total,
      icon: FileText,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
    },
    {
      label: 'Processados com Sucesso',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Conversas Iniciadas',
      value: stats.conversations,
      icon: MessageSquare,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
    },
    {
      label: 'Chunks Vetorizados',
      value: stats.chunks,
      icon: Layers,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ]

  const statusColors: Record<string, string> = {
    completed: 'text-emerald-400 bg-emerald-500/10',
    processing: 'text-amber-400 bg-amber-500/10',
    uploading: 'text-blue-400 bg-blue-500/10',
    error: 'text-red-400 bg-red-500/10',
  }

  const statusLabels: Record<string, string> = {
    completed: 'Concluído', processing: 'Processando', uploading: 'Enviando', error: 'Erro',
  }

  const typeIcons: Record<string, string> = { pdf: '📄', docx: '📝', txt: '📃' }

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-slate-400 text-sm">Visão geral do seu assistente documental</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(card => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5">
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold text-white">{card.value.toLocaleString('pt-BR')}</p>
              <p className="text-xs text-slate-400 mt-0.5">{card.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent docs */}
        <div className="lg:col-span-2 bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Documentos Recentes
            </h2>
            <Link
              href="/documentos"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentDocs.length === 0 ? (
            <div className="text-center py-8">
              <Upload className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">Nenhum documento ainda</p>
              <Link href="/documentos" className="text-indigo-400 text-xs hover:text-indigo-300 mt-1 inline-block">
                Fazer upload →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentDocs.map(doc => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <span className="text-xl">{typeIcons[doc.type] ?? '📄'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-slate-500">{formatDate(doc.created_at)}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[doc.status]}`}>
                    {statusLabels[doc.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 rounded-2xl p-5">
            <Zap className="w-6 h-6 text-indigo-400 mb-3" />
            <h3 className="font-semibold text-white mb-1">Ações Rápidas</h3>
            <p className="text-xs text-slate-400 mb-4">Comece a usar o assistente agora</p>
            <div className="space-y-2">
              <Link
                href="/documentos"
                className="flex items-center gap-2 text-sm text-slate-200 hover:text-white
                           bg-white/5 hover:bg-white/10 rounded-xl px-3 py-2.5 transition-all"
              >
                <Upload className="w-4 h-4 text-indigo-400" />
                Enviar documento
              </Link>
              <Link
                href="/chat"
                className="flex items-center gap-2 text-sm text-slate-200 hover:text-white
                           bg-white/5 hover:bg-white/10 rounded-xl px-3 py-2.5 transition-all"
              >
                <MessageSquare className="w-4 h-4 text-violet-400" />
                Nova conversa
              </Link>
            </div>
          </div>

          {stats.error > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
              <AlertCircle className="w-5 h-5 text-red-400 mb-2" />
              <p className="text-sm font-medium text-white">
                {stats.error} documento{stats.error > 1 ? 's' : ''} com erro
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Verifique na página de documentos
              </p>
            </div>
          )}

          <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Uso do sistema</h3>
            <div className="space-y-2.5">
              {[
                { label: 'Mensagens trocadas', value: stats.messages },
                { label: 'Docs em processo', value: stats.processing },
                { label: 'Docs com erro', value: stats.error },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">{item.label}</span>
                  <span className="text-xs font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

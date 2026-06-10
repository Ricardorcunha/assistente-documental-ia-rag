import Link from 'next/link'
import {
  Brain, Upload, Search, MessageSquare, Shield, Zap,
  ArrowRight, CheckCircle2, Database, Sparkles, Code2
} from 'lucide-react'

const features = [
  {
    icon: Upload,
    title: 'Upload Inteligente',
    desc: 'Envie PDFs, DOCX e TXT com drag & drop. Processamento automático com feedback em tempo real.',
    color: 'text-blue-400', bg: 'bg-blue-500/10',
  },
  {
    icon: Database,
    title: 'Banco Vetorial',
    desc: 'Embeddings armazenados no PostgreSQL com pgvector e índice HNSW para busca ultrarrápida.',
    color: 'text-violet-400', bg: 'bg-violet-500/10',
  },
  {
    icon: Search,
    title: 'Busca Semântica',
    desc: 'Busca por similaridade coseno encontra os trechos mais relevantes, mesmo sem correspondência exata.',
    color: 'text-amber-400', bg: 'bg-amber-500/10',
  },
  {
    icon: MessageSquare,
    title: 'Chat com RAG',
    desc: 'GPT-4o mini responde apenas com base nos seus documentos, com streaming e citação de fontes.',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10',
  },
  {
    icon: Shield,
    title: 'Segurança RLS',
    desc: 'Row Level Security no Supabase garante que cada usuário acessa apenas seus próprios dados.',
    color: 'text-rose-400', bg: 'bg-rose-500/10',
  },
  {
    icon: Zap,
    title: 'Deploy na Vercel',
    desc: 'Projeto pronto para deploy com variáveis de ambiente configuradas para produção.',
    color: 'text-indigo-400', bg: 'bg-indigo-500/10',
  },
]

const steps = [
  { n: '1', text: 'Crie sua conta gratuitamente' },
  { n: '2', text: 'Faça upload dos seus documentos' },
  { n: '3', text: 'Converse com a IA sobre o conteúdo' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0e17] text-white overflow-x-hidden">
      {/* Nav */}
      <nav className="border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white">DocIA</span>
              <div className="flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
                <span className="text-[10px] text-indigo-400">RAG Powered</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm px-4 py-2">
              Entrar
            </Link>
            <Link href="/cadastro" className="btn-primary text-sm px-4 py-2">
              Começar grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-6 pt-24 pb-20 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/15 rounded-full blur-3xl" />
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs text-indigo-300 font-medium">
              IA Generativa + RAG + pgvector
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Converse com seus{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              documentos
            </span>{' '}
            com IA
          </h1>

          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Faça upload de PDFs, Word e textos. A IA lê, vetoriza e responde suas perguntas
            usando apenas o conteúdo dos seus arquivos. Respostas precisas, sem invenções.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/cadastro"
              className="btn-primary inline-flex items-center justify-center gap-2 text-base px-8 py-3.5"
            >
              Começar agora grátis
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="btn-secondary inline-flex items-center justify-center gap-2 text-base px-8 py-3.5"
            >
              Já tenho conta
            </Link>
          </div>

          {/* Steps */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
            {steps.map((s, i) => (
              <div key={s.n} className="flex items-center gap-2 text-sm text-slate-400">
                <span className="w-6 h-6 bg-indigo-600/30 text-indigo-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {s.n}
                </span>
                {s.text}
                {i < steps.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-slate-600 hidden sm:block ml-2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 bg-white/[0.02] border-y border-white/[0.06]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-white mb-3">Tecnologia RAG completa</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">
              Implementação end-to-end de Retrieval-Augmented Generation com banco vetorial,
              embeddings e geração de linguagem natural.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(feat => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="p-5 bg-white/[0.04] border border-white/[0.08] rounded-2xl hover:border-white/[0.14] transition-all"
                >
                  <div className={`w-10 h-10 ${feat.bg} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${feat.color}`} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Tech badges */}
      <section className="px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs text-slate-600 uppercase tracking-widest mb-6 font-medium">
            Stack Tecnológico
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              'Next.js 14', 'TypeScript', 'Tailwind CSS',
              'Supabase', 'PostgreSQL', 'pgvector',
              'OpenAI API', 'GPT-4o mini', 'text-embedding-3-small',
              'Supabase Auth', 'RLS', 'Vercel',
            ].map(tech => (
              <span
                key={tech}
                className="text-xs bg-white/[0.05] border border-white/[0.08] text-slate-300 px-3 py-1.5 rounded-full"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16">
        <div className="max-w-2xl mx-auto text-center bg-gradient-to-r from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 rounded-3xl p-10">
          <Brain className="w-10 h-10 text-indigo-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-3">
            Pronto para começar?
          </h2>
          <p className="text-slate-400 mb-6 text-sm">
            Crie sua conta gratuita e comece a conversar com seus documentos em minutos.
          </p>
          <Link
            href="/cadastro"
            className="btn-primary inline-flex items-center gap-2"
          >
            Criar conta grátis
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-6 py-6 text-center">
        <p className="text-xs text-slate-600">
          Projeto de portfólio · Desenvolvido com Next.js, Supabase e OpenAI
        </p>
      </footer>
    </div>
  )
}

import {
  Brain, Database, Search, MessageSquare, Shield, Zap,
  GitBranch, Layers, Code2, Globe, CheckCircle2, ArrowRight
} from 'lucide-react'
import Link from 'next/link'

const techStack = [
  { name: 'Next.js 14', desc: 'Framework React com App Router e Server Components', color: 'text-white' },
  { name: 'TypeScript', desc: 'Tipagem estática para maior segurança e produtividade', color: 'text-blue-400' },
  { name: 'Tailwind CSS', desc: 'Estilização utilitária com design system consistente', color: 'text-cyan-400' },
  { name: 'Supabase', desc: 'Backend-as-a-Service com PostgreSQL e autenticação', color: 'text-emerald-400' },
  { name: 'pgvector', desc: 'Extensão PostgreSQL para armazenamento de embeddings', color: 'text-violet-400' },
  { name: 'OpenAI API', desc: 'GPT-4o mini para respostas + text-embedding-3-small', color: 'text-amber-400' },
  { name: 'pdf-parse', desc: 'Extração de texto de arquivos PDF', color: 'text-red-400' },
  { name: 'mammoth', desc: 'Leitura e extração de arquivos DOCX', color: 'text-indigo-400' },
]

const ragSteps = [
  { step: '01', title: 'Upload do Documento', desc: 'O usuário envia PDF, DOCX ou TXT pelo drag & drop', icon: '📤' },
  { step: '02', title: 'Extração de Texto', desc: 'O conteúdo é extraído do arquivo usando pdf-parse ou mammoth', icon: '📝' },
  { step: '03', title: 'Chunking', desc: 'O texto é dividido em blocos de ~1000 caracteres com overlap de 200', icon: '✂️' },
  { step: '04', title: 'Embeddings', desc: 'Cada chunk vira um vetor de 1536 dimensões via text-embedding-3-small', icon: '🔢' },
  { step: '05', title: 'Banco Vetorial', desc: 'Os vetores são salvos no PostgreSQL com pgvector + índice HNSW', icon: '🗄️' },
  { step: '06', title: 'Busca Semântica', desc: 'A pergunta do usuário vira embedding e busca os chunks mais similares', icon: '🔍' },
  { step: '07', title: 'Contexto + Prompt', desc: 'Os top-5 chunks relevantes são passados como contexto para o GPT', icon: '🧠' },
  { step: '08', title: 'Resposta RAG', desc: 'O GPT responde baseado apenas nos documentos, com streaming', icon: '💬' },
]

const features = [
  'Upload com drag & drop para PDF, DOCX e TXT',
  'Extração automática de texto com tratamento de erros',
  'Divisão inteligente em chunks com overlap',
  'Embeddings com text-embedding-3-small (1536 dims)',
  'Banco vetorial PostgreSQL + pgvector com índice HNSW',
  'Busca semântica por similaridade coseno',
  'Respostas com GPT-4o mini via streaming',
  'Citação das fontes em cada resposta',
  'Histórico persistente de conversas',
  'Autenticação completa com Supabase Auth',
  'Isolamento de dados por usuário via RLS',
  'Dashboard com métricas de uso em tempo real',
]

export default function SobrePage() {
  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in pb-16">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Brain className="w-8 h-8 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">
          Assistente Documental com IA e RAG
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Projeto full-stack de portfólio demonstrando a implementação completa de
          Retrieval-Augmented Generation (RAG) com banco vetorial, embeddings e IA generativa.
        </p>
      </div>

      {/* RAG Pipeline */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-indigo-400" />
          Pipeline RAG
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ragSteps.map(step => (
            <div
              key={step.step}
              className="flex gap-4 p-4 bg-white/[0.04] border border-white/[0.08] rounded-xl"
            >
              <div className="flex-shrink-0">
                <span className="text-2xl">{step.icon}</span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                    {step.step}
                  </span>
                  <span className="text-sm font-semibold text-white">{step.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-400" />
          Stack Tecnológico
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {techStack.map(tech => (
            <div
              key={tech.name}
              className="flex items-start gap-3 p-3 bg-white/[0.04] border border-white/[0.08] rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className={`text-sm font-semibold ${tech.color}`}>{tech.name}</span>
                <p className="text-xs text-slate-500 mt-0.5">{tech.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-400" />
          Funcionalidades Implementadas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {features.map(feat => (
            <div key={feat} className="flex items-start gap-2 text-sm text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              {feat}
            </div>
          ))}
        </div>
      </section>

      {/* Architecture highlights */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          Destaques Técnicos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: Database,
              title: 'pgvector + HNSW',
              desc: 'Índice de grafos hierárquico para busca vetorial de alta performance em PostgreSQL',
              color: 'text-violet-400',
              bg: 'bg-violet-500/10',
            },
            {
              icon: Shield,
              title: 'RLS Supabase',
              desc: 'Row Level Security garante isolamento total de dados entre usuários',
              color: 'text-emerald-400',
              bg: 'bg-emerald-500/10',
            },
            {
              icon: MessageSquare,
              title: 'Streaming SSE',
              desc: 'Respostas enviadas em tempo real via ReadableStream para melhor experiência',
              color: 'text-indigo-400',
              bg: 'bg-indigo-500/10',
            },
          ].map(item => {
            const Icon = item.icon
            return (
              <div key={item.title} className="p-5 bg-white/[0.04] border border-white/[0.08] rounded-2xl">
                <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <h3 className="font-semibold text-white text-sm mb-1">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <div className="bg-gradient-to-r from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 rounded-2xl p-6 text-center">
        <Globe className="w-8 h-8 text-indigo-400 mx-auto mb-3" />
        <h3 className="font-bold text-white mb-2">Pronto para usar</h3>
        <p className="text-slate-400 text-sm mb-4">
          Faça upload dos seus documentos e comece a conversar com sua IA pessoal
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/documentos" className="btn-primary inline-flex items-center gap-2 text-sm">
            Enviar Documentos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <a
            href="https://github.com/SEU-USUARIO/assistente-documental-ia-rag"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center gap-2 text-sm"
          >
            <Code2 className="w-3.5 h-3.5" />
            Ver no GitHub
          </a>
        </div>
      </div>
    </div>
  )
}

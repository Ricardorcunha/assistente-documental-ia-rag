import Link from 'next/link'
import { Brain, ArrowLeft, FileSearch } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f0e17] flex items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative text-center max-w-md">
        <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <FileSearch className="w-8 h-8 text-indigo-400" />
        </div>

        <p className="text-indigo-400 text-sm font-semibold tracking-widest uppercase mb-3">
          Erro 404
        </p>
        <h1 className="text-3xl font-bold text-white mb-3">
          Página não encontrada
        </h1>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
          A página que você está procurando não existe ou foi movida.
          Que tal voltar para o início?
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="btn-primary inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao início
          </Link>
          <Link
            href="/dashboard"
            className="btn-secondary inline-flex items-center justify-center gap-2"
          >
            <Brain className="w-4 h-4" />
            Ir para o Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

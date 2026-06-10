import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DocIA — Assistente Documental com IA e RAG',
  description:
    'Faça upload de documentos e converse com uma IA que responde apenas com base nos seus arquivos. Tecnologia RAG com embeddings vetoriais.',
  keywords: ['RAG', 'IA', 'documentos', 'embeddings', 'pgvector', 'Supabase', 'OpenAI'],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'DocIA — Assistente Documental com IA e RAG',
    description: 'Faça upload de documentos e converse com uma IA que responde apenas com base nos seus arquivos.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e1b4b',
              color: '#e0e7ff',
              border: '1px solid #4338ca',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </body>
    </html>
  )
}

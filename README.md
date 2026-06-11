# 🧠 DocIA — Assistente Documental com IA e RAG

> **Projeto de portfólio full-stack** demonstrando implementação completa de Retrieval-Augmented Generation (RAG) com banco vetorial, embeddings e IA generativa.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-emerald?style=flat-square&logo=supabase)](https://supabase.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o_mini-amber?style=flat-square&logo=openai)](https://openai.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com)

---

## 📌 Sobre o Projeto

O **DocIA** é uma aplicação SaaS onde o usuário faz upload de documentos e conversa com uma IA que responde **exclusivamente com base no conteúdo dos seus arquivos**. O sistema implementa o padrão RAG (Retrieval-Augmented Generation) de ponta a ponta:

1. O documento é enviado, processado e dividido em chunks
2. Cada chunk vira um vetor de embeddings (1536 dimensões)
3. Os vetores são salvos no PostgreSQL com pgvector
4. Quando o usuário pergunta, a pergunta também vira embedding
5. O sistema busca os chunks mais similares (similaridade coseno)
6. O GPT-4o mini recebe esses chunks como contexto e responde

---

## 🚀 Funcionalidades

- **Landing page** profissional com apresentação do projeto
- **Autenticação completa** com Supabase Auth (login + cadastro)
- **Upload com drag & drop** para PDF, DOCX e TXT (máx. 10MB)
- **Extração automática** de texto com pdf-parse e mammoth
- **Chunking inteligente** com overlap para preservar contexto
- **Embeddings vetoriais** com `text-embedding-3-small` (OpenAI)
- **Banco vetorial** PostgreSQL + pgvector com índice HNSW
- **Busca semântica** por similaridade coseno via função SQL
- **Chat com streaming** de respostas em tempo real
- **Citação de fontes** em cada resposta da IA
- **Histórico de conversas** salvo por usuário
- **Dashboard** com métricas de uso
- **RLS (Row Level Security)** — dados isolados por usuário
- **Responsivo** para desktop e mobile

---

## 🏗️ Arquitetura RAG

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PIPELINE DE UPLOAD                           │
│                                                                     │
│  [Arquivo] → [Extração de Texto] → [Chunking] → [Embedding]        │
│                                                        ↓            │
│                                               [pgvector / Supabase] │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        PIPELINE DE CHAT                             │
│                                                                     │
│  [Pergunta] → [Embedding da Pergunta] → [Busca Semântica]          │
│                                                ↓                   │
│                                        [Top-5 Chunks]              │
│                                                ↓                   │
│                                   [Contexto + Prompt → GPT-4o]     │
│                                                ↓                   │
│                               [Resposta via Streaming + Fontes]    │
└─────────────────────────────────────────────────────────────────────┘
```

### Banco de Dados

| Tabela | Descrição |
|---|---|
| `profiles` | Dados do usuário (criado automaticamente via trigger) |
| `documents` | Metadados dos arquivos enviados + status de processamento |
| `document_chunks` | Trechos do texto com embedding vetorial (vector(1536)) |
| `conversations` | Histórico de conversas por usuário |
| `messages` | Mensagens com role (user/assistant) e fontes citadas |

---

## 🛠️ Stack Tecnológico

| Categoria | Tecnologia |
|---|---|
| **Frontend** | Next.js 14, React, TypeScript, Tailwind CSS |
| **Backend** | Next.js API Routes (Node.js) |
| **Banco de Dados** | PostgreSQL (Supabase) + pgvector |
| **Autenticação** | Supabase Auth |
| **IA — Chat** | OpenAI GPT-4o mini |
| **IA — Embeddings** | OpenAI text-embedding-3-small (1536 dims) |
| **Processamento PDF** | pdf-parse |
| **Processamento DOCX** | mammoth |
| **Deploy** | Vercel |
| **UI** | Lucide Icons, react-hot-toast, react-markdown, react-dropzone |

---

## ⚙️ Como Rodar Localmente

### Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com)
- Chave de API da [OpenAI](https://platform.openai.com)

### 1. Clonar o repositório

```bash
git clone https://github.com/SEU-USUARIO/assistente-documental-ia-rag.git
cd assistente-documental-ia-rag
```

> Substitua `SEU-USUARIO` pelo seu usuário do GitHub.

### 2. Instalar dependências

```bash
npm install
```

> Isso também gera o `package-lock.json`. Faça o commit desse arquivo junto com o restante do projeto para garantir builds reproduzíveis.

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha o `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
OPENAI_API_KEY=sk-sua-chave-openai
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Configurar o banco de dados

No [Supabase SQL Editor](https://app.supabase.com), execute o arquivo:

```
supabase/schema.sql
```

Isso criará todas as tabelas, índices, funções e políticas RLS.

### 5. Rodar em desenvolvimento

```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

---

## 🔐 Variáveis de Ambiente

| Variável | Descrição | Obrigatória |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública do Supabase | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privada (server-side) | ✅ |
| `OPENAI_API_KEY` | Chave da API OpenAI | ✅ |
| `NEXT_PUBLIC_APP_URL` | URL da aplicação | ✅ |

> ⚠️ **Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` e `OPENAI_API_KEY` no frontend.**

---

## 🚢 Deploy na Vercel

1. Faça fork do repositório
2. Crie um projeto no [Vercel](https://vercel.com)
3. Conecte ao repositório
4. Adicione todas as variáveis de ambiente
5. Clique em Deploy

---

## 📂 Estrutura do Projeto

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Página de login
│   │   └── cadastro/page.tsx       # Página de cadastro
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx      # Dashboard com métricas
│   │   ├── documentos/page.tsx     # Upload e listagem
│   │   ├── chat/page.tsx           # Chat com RAG
│   │   └── sobre/page.tsx          # Sobre o projeto
│   ├── api/
│   │   ├── upload/route.ts         # Upload + extração + embeddings
│   │   ├── chat/route.ts           # Chat com busca semântica + RAG
│   │   ├── documents/[id]/route.ts # CRUD de documentos
│   │   └── stats/route.ts          # Estatísticas do usuário
│   ├── layout.tsx
│   ├── page.tsx                    # Landing page
│   └── globals.css
├── components/
│   ├── layout/Sidebar.tsx          # Sidebar de navegação
│   └── documents/DocumentUploader.tsx  # Drag & drop upload
├── lib/
│   ├── supabase/                   # Clients (browser, server, service)
│   ├── openai.ts                   # Embeddings + chat
│   ├── document-processor.ts      # Extração + chunking
│   └── utils.ts                   # Utilitários gerais
├── types/index.ts                  # TypeScript types
└── middleware.ts                   # Proteção de rotas
supabase/
└── schema.sql                      # Schema completo
```

---

## 🔬 Detalhes Técnicos

### Chunking Strategy
- Tamanho do chunk: **1000 caracteres**
- Overlap entre chunks: **200 caracteres** (preserva contexto entre blocos)
- Chunks mínimos: **50 caracteres** (filtra fragmentos inúteis)

### Embeddings
- Modelo: `text-embedding-3-small`
- Dimensões: **1536**
- Processamento em batches de 20 para otimizar rate limits

### Busca Semântica
- Algoritmo: **Similaridade Coseno** via pgvector
- Índice: **HNSW** (Hierarchical Navigable Small World) — O(log n)
- Threshold: **0.45** (descarta resultados irrelevantes)
- Top-K: **5 chunks** por consulta

### Segurança
- **RLS ativo** em todas as tabelas
- **Service Role Key** usada apenas server-side
- **Validação** de tipo e tamanho de arquivo
- **Verificação de ownership** antes de qualquer operação

---

## 🚀 Melhorias Futuras

- [ ] OCR para PDFs escaneados (Tesseract.js)
- [ ] Suporte a imagens nos documentos
- [ ] Re-ranker com cross-encoder para melhor precisão
- [ ] Múltiplas bases de conhecimento por usuário
- [ ] Export de conversas em PDF/Markdown
- [ ] API pública com rate limiting
- [ ] Análise de documentos em tempo real (WebSockets)
- [ ] Suporte a URLs (scraping de páginas web)
- [ ] Fine-tuning com dados do usuário

---

## 💼 Diferencial para Portfólio

Este projeto demonstra proficiência em:

| Área | Competência |
|---|---|
| **IA Generativa** | RAG, embeddings, prompt engineering |
| **Banco Vetorial** | pgvector, HNSW, similaridade coseno |
| **Full-Stack** | Next.js 14 App Router, TypeScript, API Routes |
| **Backend** | Processamento de arquivos, streams, async pipeline |
| **Banco de Dados** | Schema design, funções SQL, triggers, índices |
| **Segurança** | RLS, autenticação, proteção de rotas, secrets |
| **UX/UI** | Design system, responsividade, feedback visual |
| **DevOps** | Deploy Vercel, variáveis de ambiente, CI/CD |

---

## 📄 Licença

MIT — livre para uso em portfólio e projetos pessoais.

---

<p align="center">
  Feito com ❤️ usando Next.js, Supabase e OpenAI
</p>


## 👤 Autor

**Ricardo Cunha**
- 📧 ricardorcunha96@gmail.com
- 💼 https://www.linkedin.com/in/ricardo-rodrigues-201442378/
- 🐙 https://github.com/Ricardorcunha

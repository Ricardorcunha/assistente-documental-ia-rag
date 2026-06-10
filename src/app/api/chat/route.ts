import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createEmbedding, openai, CHAT_MODEL } from '@/lib/openai'
import { SearchResult } from '@/types'

const SIMILARITY_THRESHOLD = 0.45
const TOP_K = 5
const MAX_CONTEXT_CHARS = 6000

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { question, conversationId } = body as {
      question: string
      conversationId?: string
    }

    if (!question?.trim()) {
      return NextResponse.json({ error: 'Pergunta inválida' }, { status: 400 })
    }

    const service = createServiceClient()

    // 1. Create or get conversation
    let convId = conversationId
    if (!convId) {
      const title = question.slice(0, 60) + (question.length > 60 ? '...' : '')
      const { data: newConv, error: convErr } = await service
        .from('conversations')
        .insert({ user_id: user.id, title })
        .select()
        .single()
      if (convErr) throw convErr
      convId = newConv.id
    } else {
      // Verify ownership
      const { data: conv } = await service
        .from('conversations')
        .select('id, user_id')
        .eq('id', convId)
        .single()
      if (!conv || conv.user_id !== user.id) {
        return NextResponse.json({ error: 'Conversa não encontrada' }, { status: 404 })
      }
    }

    // 2. Save user message
    await service.from('messages').insert({
      conversation_id: convId,
      user_id: user.id,
      role: 'user',
      content: question,
    })

    // 3. Generate embedding for the question
    const queryEmbedding = await createEmbedding(question)

    // 4. Semantic search
    const { data: results, error: searchErr } = await service.rpc('match_document_chunks', {
      query_embedding: queryEmbedding,
      match_threshold: SIMILARITY_THRESHOLD,
      match_count: TOP_K,
      filter_user_id: user.id,
    })

    if (searchErr) {
      console.error('[chat] Semantic search failed:', searchErr)
      // Continue with empty sources — IA will inform user no context was found
    }

    const sources: SearchResult[] = results || []

    // 5. Build context
    let contextText = ''
    const usedSources: SearchResult[] = []

    if (sources.length > 0) {
      let charCount = 0
      for (const src of sources) {
        if (charCount + src.content.length > MAX_CONTEXT_CHARS) break
        contextText += `\n\n[Fonte: ${src.document_name}]\n${src.content}`
        charCount += src.content.length
        usedSources.push(src)
      }
    }

    // 6. Build prompt
    const systemPrompt = contextText
      ? `Você é um assistente especializado em analisar documentos. Responda APENAS com base nas informações fornecidas nos documentos abaixo. Seja preciso e cite a fonte quando relevante. Se a resposta não estiver nos documentos, diga claramente que não encontrou essa informação nos documentos enviados.

DOCUMENTOS DISPONÍVEIS:
${contextText}

REGRAS:
- Responda em português
- Seja claro e objetivo
- Cite o nome do documento fonte quando possível
- Não invente informações que não estão nos documentos
- Se não souber, diga: "Não encontrei essa informação nos documentos enviados."`
      : `Você é um assistente de documentos. O usuário ainda não enviou documentos ou não há trechos relevantes para essa pergunta. Informe educadamente que não encontrou informações nos documentos enviados e sugira que o usuário faça o upload de documentos relevantes.`

    // 7. Stream response
    const stream = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question },
      ],
      max_tokens: 1024,
      temperature: 0.3,
      stream: true,
    })

    // Collect full response while streaming
    let fullResponse = ''
    const encoder = new TextEncoder()

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content || ''
            if (delta) {
              fullResponse += delta
              controller.enqueue(encoder.encode(delta))
            }
          }

          // Save assistant message after streaming
          const sourcesPayload = usedSources.map(s => ({
            document_id: s.document_id,
            document_name: s.document_name,
            chunk_content: s.content.slice(0, 200),
            similarity: s.similarity,
          }))

          await service.from('messages').insert({
            conversation_id: convId,
            user_id: user.id,
            role: 'assistant',
            content: fullResponse,
            sources: sourcesPayload,
          })

          // Update conversation updated_at
          await service
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', convId)

          // Send conversation ID at the end
          const meta = JSON.stringify({ conversationId: convId, sourceCount: usedSources.length })
          controller.enqueue(encoder.encode(`\n__META__${meta}__END__`))
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'X-Conversation-Id': convId,
      },
    })
  } catch (err: unknown) {
    console.error('[chat] Error:', err)
    return NextResponse.json({ error: 'Erro interno no chat' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const url = new URL(request.url)
    const conversationId = url.searchParams.get('conversationId')

    if (conversationId) {
      // Get messages for specific conversation
      const { data: messages, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (error) throw error
      return NextResponse.json({ messages })
    }

    // Get all conversations
    const { data: conversations, error } = await supabase
      .from('conversations')
      .select(`*, messages(count)`)
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ conversations })
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar conversas' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const url = new URL(request.url)
    const conversationId = url.searchParams.get('id')
    if (!conversationId) {
      return NextResponse.json({ error: 'ID da conversa necessário' }, { status: 400 })
    }

    const service = createServiceClient()

    // Verify ownership
    const { data: conv } = await service
      .from('conversations')
      .select('user_id')
      .eq('id', conversationId)
      .single()

    if (!conv || conv.user_id !== user.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    await service.from('messages').delete().eq('conversation_id', conversationId)
    await service.from('conversations').delete().eq('id', conversationId)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erro ao excluir conversa' }, { status: 500 })
  }
}

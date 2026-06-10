import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { extractTextFromBuffer, splitIntoChunks } from '@/lib/document-processor'
import { createEmbeddingsBatch } from '@/lib/openai'
import { getFileExtension, isValidFileType, isValidFileSize } from '@/lib/utils'

// Extend Vercel function timeout for document processing
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }

    // Validate size
    if (!isValidFileSize(file.size, 10)) {
      return NextResponse.json(
        { error: `Arquivo muito grande. Máximo: 10MB (atual: ${(file.size / 1024 / 1024).toFixed(1)}MB)` },
        { status: 400 }
      )
    }

    // Validate type
    const ext = getFileExtension(file.name)
    if (!isValidFileType(file.name)) {
      return NextResponse.json(
        { error: `Tipo não suportado: .${ext}. Use PDF, DOCX ou TXT.` },
        { status: 400 }
      )
    }

    const service = createServiceClient()

    // Create document record
    const { data: doc, error: docError } = await service
      .from('documents')
      .insert({
        user_id: user.id,
        name: file.name,
        type: ext,
        size: file.size,
        status: 'processing',
      })
      .select()
      .single()

    if (docError) throw docError

    try {
      // 1. Extract text
      const buffer = Buffer.from(await file.arrayBuffer())
      const rawText = await extractTextFromBuffer(buffer, ext, file.name)

      // 2. Split into chunks
      const chunks = splitIntoChunks(rawText)
      if (chunks.length === 0) {
        throw new Error('Nenhum conteúdo de texto encontrado no documento')
      }

      // 3. Generate embeddings (batches of 20)
      const BATCH_SIZE = 20
      const allEmbeddings: number[][] = []
      for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
        const batch = chunks.slice(i, i + BATCH_SIZE)
        const embeddings = await createEmbeddingsBatch(batch)
        allEmbeddings.push(...embeddings)
      }

      // 4. Insert chunks with embeddings
      const chunkRows = chunks.map((content, idx) => ({
        document_id: doc.id,
        user_id: user.id,
        content,
        chunk_index: idx,
        embedding: JSON.stringify(allEmbeddings[idx]),
      }))

      const { error: chunksError } = await service
        .from('document_chunks')
        .insert(chunkRows)

      if (chunksError) throw chunksError

      // 5. Mark as completed
      const { data: finalDoc, error: updateError } = await service
        .from('documents')
        .update({ status: 'completed', chunk_count: chunks.length })
        .eq('id', doc.id)
        .select()
        .single()

      if (updateError) throw updateError

      return NextResponse.json({ document: finalDoc }, { status: 201 })
    } catch (processErr: unknown) {
      // Mark as error
      const msg = processErr instanceof Error ? processErr.message : 'Erro no processamento'
      await service
        .from('documents')
        .update({ status: 'error', error_message: msg })
        .eq('id', doc.id)

      return NextResponse.json(
        { error: msg, document: { ...doc, status: 'error', error_message: msg } },
        { status: 422 }
      )
    }
  } catch (err: unknown) {
    console.error('[upload] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Erro interno ao processar o arquivo' },
      { status: 500 }
    )
  }
}

export async function GET(_request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { data: documents, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({ documents })
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar documentos' }, { status: 500 })
  }
}

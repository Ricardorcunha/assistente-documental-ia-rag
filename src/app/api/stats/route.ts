import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { data, error } = await supabase.rpc('get_user_stats')
    if (error) throw error

    const stats = data?.[0] ?? {
      total_documents: 0,
      completed_documents: 0,
      error_documents: 0,
      total_conversations: 0,
      total_messages: 0,
      total_chunks: 0,
    }

    return NextResponse.json({ stats })
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar estatísticas' }, { status: 500 })
  }
}

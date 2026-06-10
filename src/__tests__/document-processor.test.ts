import { cleanText, splitIntoChunks } from '@/lib/document-processor'

// ─── cleanText ────────────────────────────────────────────────────────────────

describe('cleanText', () => {
  it('normaliza quebras de linha Windows (\\r\\n) para Unix (\\n)', () => {
    expect(cleanText('linha1\r\nlinha2')).toBe('linha1\nlinha2')
  })

  it('remove múltiplas linhas em branco consecutivas', () => {
    const input = 'parágrafo 1\n\n\n\nparágrafo 2'
    const result = cleanText(input)
    expect(result).not.toMatch(/\n{3,}/)
    expect(result).toContain('parágrafo 1')
    expect(result).toContain('parágrafo 2')
  })

  it('colapsa múltiplos espaços em um único', () => {
    expect(cleanText('texto   com    espaços')).toBe('texto com espaços')
  })

  it('remove espaços no início e fim', () => {
    expect(cleanText('  texto com espaços  ')).toBe('texto com espaços')
  })

  it('preserva conteúdo real', () => {
    const input = 'Este é um documento importante.'
    expect(cleanText(input)).toBe(input)
  })
})

// ─── splitIntoChunks ──────────────────────────────────────────────────────────

describe('splitIntoChunks', () => {
  it('retorna array vazio para texto vazio', () => {
    expect(splitIntoChunks('')).toEqual([])
  })

  it('retorna array vazio para texto apenas com espaços', () => {
    expect(splitIntoChunks('   \n\n   ')).toEqual([])
  })

  it('retorna um chunk para texto curto', () => {
    const texto = 'Este é um texto de teste com conteúdo suficiente para ser um chunk válido.'
    const chunks = splitIntoChunks(texto)
    expect(chunks).toHaveLength(1)
  })

  it('divide texto longo em múltiplos chunks', () => {
    // Gera ~3000 caracteres de texto
    const texto = 'Este é um parágrafo de exemplo com bastante conteúdo. '.repeat(60)
    const chunks = splitIntoChunks(texto)
    expect(chunks.length).toBeGreaterThan(1)
  })

  it('nenhum chunk é menor que 50 caracteres', () => {
    const texto = 'Conteúdo relevante para teste. '.repeat(100)
    const chunks = splitIntoChunks(texto)
    chunks.forEach(chunk => {
      expect(chunk.length).toBeGreaterThanOrEqual(50)
    })
  })

  it('todos os chunks são strings não vazias', () => {
    const texto = 'Parágrafo de teste com informações relevantes. '.repeat(50)
    const chunks = splitIntoChunks(texto)
    chunks.forEach(chunk => {
      expect(typeof chunk).toBe('string')
      expect(chunk.trim().length).toBeGreaterThan(0)
    })
  })
})

import {
  formatFileSize,
  formatDate,
  truncateText,
  getFileExtension,
  isValidFileType,
  isValidFileSize,
  chunkText,
} from '@/lib/utils'

// ─── formatFileSize ───────────────────────────────────────────────────────────

describe('formatFileSize', () => {
  it('retorna "0 Bytes" para tamanho zero', () => {
    expect(formatFileSize(0)).toBe('0 Bytes')
  })

  it('formata bytes corretamente', () => {
    expect(formatFileSize(512)).toBe('512 Bytes')
  })

  it('formata kilobytes corretamente', () => {
    expect(formatFileSize(1024)).toBe('1 KB')
  })

  it('formata megabytes corretamente', () => {
    expect(formatFileSize(1024 * 1024)).toBe('1 MB')
  })

  it('formata gigabytes corretamente', () => {
    expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
  })
})

// ─── truncateText ─────────────────────────────────────────────────────────────

describe('truncateText', () => {
  it('não trunca texto menor que o limite', () => {
    expect(truncateText('Olá mundo', 20)).toBe('Olá mundo')
  })

  it('não trunca texto exatamente no limite', () => {
    expect(truncateText('12345', 5)).toBe('12345')
  })

  it('trunca e adiciona reticências quando excede o limite', () => {
    expect(truncateText('Texto muito longo aqui', 10)).toBe('Texto muit...')
  })
})

// ─── getFileExtension ─────────────────────────────────────────────────────────

describe('getFileExtension', () => {
  it('extrai extensão de arquivo simples', () => {
    expect(getFileExtension('documento.pdf')).toBe('pdf')
  })

  it('retorna extensão em minúsculas', () => {
    expect(getFileExtension('RELATORIO.PDF')).toBe('pdf')
  })

  it('lida com arquivos com múltiplos pontos', () => {
    expect(getFileExtension('meu.arquivo.docx')).toBe('docx')
  })

  it('retorna string vazia para arquivo sem extensão', () => {
    expect(getFileExtension('arquivo')).toBe('')
  })
})

// ─── isValidFileType ──────────────────────────────────────────────────────────

describe('isValidFileType', () => {
  it('aceita PDF', () => {
    expect(isValidFileType('documento.pdf')).toBe(true)
  })

  it('aceita DOCX', () => {
    expect(isValidFileType('relatorio.docx')).toBe(true)
  })

  it('aceita TXT', () => {
    expect(isValidFileType('notas.txt')).toBe(true)
  })

  it('rejeita extensões não suportadas', () => {
    expect(isValidFileType('imagem.png')).toBe(false)
    expect(isValidFileType('planilha.xlsx')).toBe(false)
    expect(isValidFileType('video.mp4')).toBe(false)
  })

  it('é case-insensitive', () => {
    expect(isValidFileType('ARQUIVO.PDF')).toBe(true)
  })
})

// ─── isValidFileSize ──────────────────────────────────────────────────────────

describe('isValidFileSize', () => {
  it('aceita arquivo dentro do limite padrão (10MB)', () => {
    const fiveMB = 5 * 1024 * 1024
    expect(isValidFileSize(fiveMB)).toBe(true)
  })

  it('aceita arquivo exatamente no limite', () => {
    const tenMB = 10 * 1024 * 1024
    expect(isValidFileSize(tenMB)).toBe(true)
  })

  it('rejeita arquivo maior que o limite', () => {
    const elevenMB = 11 * 1024 * 1024
    expect(isValidFileSize(elevenMB)).toBe(false)
  })

  it('respeita limite customizado', () => {
    const twoMB = 2 * 1024 * 1024
    expect(isValidFileSize(twoMB, 1)).toBe(false)
    expect(isValidFileSize(twoMB, 3)).toBe(true)
  })
})

// ─── chunkText ────────────────────────────────────────────────────────────────

describe('chunkText', () => {
  it('retorna array vazio para texto em branco', () => {
    expect(chunkText('')).toEqual([])
  })

  it('retorna um único chunk para texto menor que chunkSize', () => {
    const texto = 'Este é um texto de teste com conteúdo suficiente para passar no filtro mínimo de cinquenta caracteres.'
    const chunks = chunkText(texto, 1000, 200)
    expect(chunks).toHaveLength(1)
    expect(chunks[0]).toBe(texto)
  })

  it('divide texto longo em múltiplos chunks', () => {
    const texto = 'a'.repeat(2500)
    const chunks = chunkText(texto, 1000, 200)
    expect(chunks.length).toBeGreaterThan(1)
  })

  it('cada chunk respeita o tamanho máximo', () => {
    const texto = 'palavra '.repeat(500)
    const chunks = chunkText(texto, 200, 50)
    chunks.forEach(chunk => {
      expect(chunk.length).toBeLessThanOrEqual(200)
    })
  })

  it('filtra chunks muito pequenos (menos de 50 chars)', () => {
    const texto = 'Texto curto.' + ' '.repeat(1000) + 'Outro texto curto.'
    const chunks = chunkText(texto, 1000, 0)
    chunks.forEach(chunk => {
      expect(chunk.length).toBeGreaterThan(50)
    })
  })
})

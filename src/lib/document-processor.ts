import { chunkText } from './utils'

export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: string,
  fileName: string
): Promise<string> {
  switch (fileType) {
    case 'pdf':
      return extractFromPDF(buffer)
    case 'docx':
      return extractFromDOCX(buffer)
    case 'txt':
      return buffer.toString('utf-8')
    default:
      throw new Error(`Tipo de arquivo não suportado: ${fileType}`)
  }
}

async function extractFromPDF(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import to avoid edge runtime issues
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    if (!data.text || data.text.trim().length === 0) {
      throw new Error('PDF sem texto extraível. Pode ser um arquivo escaneado.')
    }
    return data.text
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('escaneado')) throw err
    throw new Error('Não foi possível ler o PDF. Verifique se o arquivo não está corrompido.')
  }
}

async function extractFromDOCX(buffer: Buffer): Promise<string> {
  try {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    if (!result.value || result.value.trim().length === 0) {
      throw new Error('Documento Word sem conteúdo de texto.')
    }
    return result.value
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('texto')) throw err
    throw new Error('Não foi possível ler o arquivo Word.')
  }
}

export function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/^\s+|\s+$/gm, '')
    .trim()
}

export function splitIntoChunks(text: string): string[] {
  const cleaned = cleanText(text)
  return chunkText(cleaned, 1000, 200).filter(chunk => chunk.length >= 50)
}

export function estimateTokens(text: string): number {
  // rough estimate: ~4 chars per token
  return Math.ceil(text.length / 4)
}

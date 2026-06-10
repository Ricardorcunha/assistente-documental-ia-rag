'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { cn, formatFileSize, isValidFileType, isValidFileSize } from '@/lib/utils'
import toast from 'react-hot-toast'

interface UploadFile {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'done' | 'error'
  error?: string
}

interface DocumentUploaderProps {
  onUploaded: () => void
}

export default function DocumentUploader({ onUploaded }: DocumentUploaderProps) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback((accepted: File[], rejected: File[]) => {
    const newFiles: UploadFile[] = []

    for (const file of accepted) {
      if (!isValidFileType(file.name)) {
        toast.error(`${file.name}: tipo não suportado`)
        continue
      }
      if (!isValidFileSize(file.size, 10)) {
        toast.error(`${file.name}: arquivo muito grande (máx. 10MB)`)
        continue
      }
      newFiles.push({
        id: Math.random().toString(36).slice(2),
        file,
        status: 'pending',
      })
    }

    if (rejected.length > 0) {
      toast.error(`${rejected.length} arquivo(s) rejeitado(s)`)
    }

    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: true,
  })

  function removeFile(id: string) {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  async function uploadAll() {
    const pending = files.filter(f => f.status === 'pending')
    if (pending.length === 0) return

    setUploading(true)

    for (const item of pending) {
      setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'uploading' } : f))

      try {
        const formData = new FormData()
        formData.append('file', item.file)

        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const data = await res.json()

        if (!res.ok) throw new Error(data.error || 'Erro ao enviar')

        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'done' } : f))
        toast.success(`${item.file.name} processado com sucesso!`)
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Erro desconhecido'
        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'error', error: msg } : f))
        toast.error(`Erro ao enviar ${item.file.name}`)
      }
    }

    setUploading(false)
    onUploaded()

    // Clean done after delay
    setTimeout(() => {
      setFiles(prev => prev.filter(f => f.status !== 'done'))
    }, 3000)
  }

  const pendingCount = files.filter(f => f.status === 'pending').length

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200',
          isDragActive
            ? 'border-indigo-500 bg-indigo-500/10'
            : 'border-white/[0.12] hover:border-indigo-500/50 hover:bg-white/[0.02]'
        )}
      >
        <input {...getInputProps()} />
        <div className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors',
          isDragActive ? 'bg-indigo-500/20' : 'bg-white/5'
        )}>
          <Upload className={cn('w-7 h-7', isDragActive ? 'text-indigo-400' : 'text-slate-500')} />
        </div>
        {isDragActive ? (
          <p className="text-indigo-400 font-medium">Solte os arquivos aqui</p>
        ) : (
          <>
            <p className="text-white font-medium mb-1">
              Arraste arquivos ou <span className="text-indigo-400">clique para selecionar</span>
            </p>
            <p className="text-slate-500 text-sm">PDF, DOCX e TXT • Máximo 10MB por arquivo</p>
          </>
        )}
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-3 bg-white/[0.04] border border-white/[0.08] rounded-xl p-3"
            >
              <FileText className="w-5 h-5 text-indigo-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{item.file.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(item.file.size)}</p>
              </div>
              <div className="flex items-center gap-2">
                {item.status === 'pending' && (
                  <button
                    onClick={() => removeFile(item.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {item.status === 'uploading' && (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                )}
                {item.status === 'done' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
                {item.status === 'error' && (
                  <AlertCircle className="w-4 h-4 text-red-400" title={item.error} />
                )}
              </div>
            </div>
          ))}

          {pendingCount > 0 && (
            <button
              onClick={uploadAll}
              disabled={uploading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Enviar {pendingCount} arquivo{pendingCount > 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

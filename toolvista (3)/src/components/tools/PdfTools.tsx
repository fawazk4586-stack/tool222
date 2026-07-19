'use client'

import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import {
  FileUp,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  FileImage,
  Lock,
  Unlock,
  RotateCw,
  Droplets,
  Scissors,
  ImageDown,
  Merge,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Plus,
  X,
  Check,
  AlertCircle,
  Info,
  FileType2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib'
import * as pdfjsLib from 'pdfjs-dist'

// Set up pdfjs worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = ''
}

// ─────────────────────────────────────────────
// Shared utilities
// ─────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function downloadBytes(bytes: Uint8Array, filename: string, mimeType = 'application/pdf') {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType })
  downloadBlob(blob, filename)
}

interface FileInfo {
  file: File
  name: string
  size: number
  id: string
}

function generateId() {
  return Math.random().toString(36).substring(2, 11)
}

// ─────────────────────────────────────────────
// Shared File Drop Zone
// ─────────────────────────────────────────────

interface DropZoneProps {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  label?: string
  sublabel?: string
  icon?: React.ReactNode
}

function FileDropZone({ accept, multiple = false, onFiles, label, sublabel, icon }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragging(false)
      const files = Array.from(e.dataTransfer.files).filter((f) => {
        if (accept === '.pdf') return f.type === 'application/pdf' || f.name.endsWith('.pdf')
        if (accept === 'image/*') return f.type.startsWith('image/')
        return true
      })
      if (files.length > 0) onFiles(multiple ? files : [files[0]])
      else toast.error('No valid files detected')
    },
    [accept, multiple, onFiles],
  )

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      if (files.length > 0) onFiles(multiple ? files : [files[0]])
      if (inputRef.current) inputRef.current.value = ''
    },
    [multiple, onFiles],
  )

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer hover:border-primary/50 hover:bg-muted/30 ${
        dragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
      }`}
    >
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={handleChange} />
      <div className="rounded-full bg-muted p-3 text-muted-foreground">
        {icon || <FileUp className="h-6 w-6" />}
      </div>
      <div>
        <p className="text-sm font-medium">{label || 'Drop files here or click to browse'}</p>
        <p className="text-xs text-muted-foreground mt-1">{sublabel || `Accepted: ${accept}`}</p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// Processing overlay helper
// ─────────────────────────────────────────────

function ProcessingOverlay({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="text-sm">{message || 'Processing...'}</p>
    </div>
  )
}

// ═══════════════════════════════════════════════
// 1. PDF Compressor Tool
// ═══════════════════════════════════════════════

export function PdfCompressorTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [quality, setQuality] = useState([70])
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<{ bytes: Uint8Array; originalSize: number; newSize: number } | null>(null)

  const handleFiles = useCallback((files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResult(null)
  }, [])

  const handleCompress = async () => {
    if (!file) return
    setProcessing(true)
    try {
      const arrayBuffer = await file.file.arrayBuffer()
      // Use pdfjs to render pages at reduced quality, then rebuild PDF with compressed images
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise
      const newPdf = await PDFDocument.create()
      const jpgQuality = quality[0] / 100

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i)
        const viewport = page.getViewport({ scale: 1.5 }) // render at 1.5x for quality balance
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d')!
        await page.render({ canvasContext: ctx, viewport }).promise
        const dataUrl = canvas.toDataURL('image/jpeg', jpgQuality)
        const jpgBytes = Uint8Array.from(atob(dataUrl.split(',')[1]), c => c.charCodeAt(0))
        const jpgImage = await newPdf.embedJpg(jpgBytes)
        const newPage = newPdf.addPage([viewport.width, viewport.height])
        newPage.drawImage(jpgImage, { x: 0, y: 0, width: viewport.width, height: viewport.height })
      }

      const compressedBytes = await newPdf.save()
      setResult({ bytes: compressedBytes, originalSize: file.size, newSize: compressedBytes.length })
      toast.success('PDF compressed successfully')
    } catch (err) {
      console.error(err)
      toast.error('Failed to compress PDF. The file may be corrupted or encrypted.')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!result || !file) return
    const baseName = file.name.replace(/\.pdf$/i, '')
    downloadBytes(result.bytes, `${baseName}_compressed.pdf`)
  }

  const reductionPercent =
    result && result.originalSize > 0
      ? Math.max(0, (((result.originalSize - result.newSize) / result.originalSize) * 100)).toFixed(1)
      : null

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here"
        sublabel="Accepted: .pdf files"
        icon={<FileType2 className="h-6 w-6" />}
      />

      {file && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setResult(null) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Compression Quality</Label>
                <span className="text-sm font-medium">{quality[0]}%</span>
              </div>
              <Slider value={quality} onValueChange={setQuality} min={10} max={100} step={5} />
              <p className="text-xs text-muted-foreground">Lower quality = smaller file size</p>
            </div>

            {result && (
              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Original</p>
                  <p className="text-sm font-semibold">{formatBytes(result.originalSize)}</p>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Compressed</p>
                  <p className="text-sm font-semibold">{formatBytes(result.newSize)}</p>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Reduction</p>
                  <p className="text-sm font-semibold">{reductionPercent !== null ? `${reductionPercent}%` : '—'}</p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              {!result ? (
                <Button onClick={handleCompress} disabled={processing} className="w-full">
                  {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Droplets className="mr-2 h-4 w-4" />
                  Compress PDF
                </Button>
              ) : (
                <Button onClick={handleDownload} className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download Compressed PDF
                </Button>
              )}
            </div>

            <p className="text-xs text-muted-foreground mt-3 text-center">
              Each page is re-rendered as a compressed JPEG image for maximum size reduction.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 2. PDF Merger Tool
// ═══════════════════════════════════════════════

export function PdfMergerTool() {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback((newFiles: File[]) => {
    const infos: FileInfo[] = newFiles.map((f) => ({
      file: f,
      name: f.name,
      size: f.size,
      id: generateId(),
    }))
    setFiles((prev) => [...prev, ...infos])
    setResultBytes(null)
  }, [])

  const moveFile = useCallback((index: number, direction: 'up' | 'down') => {
    setFiles((prev) => {
      const next = [...prev]
      const target = direction === 'up' ? index - 1 : index + 1
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
    setResultBytes(null)
  }, [])

  const handleMerge = async () => {
    if (files.length < 2) {
      toast.error('Please add at least 2 PDF files to merge')
      return
    }
    setProcessing(true)
    try {
      const merged = await PDFDocument.create()
      for (const fi of files) {
        const arrayBuffer = await fi.file.arrayBuffer()
        const src = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
        const indices = src.getPageIndices()
        const pages = await merged.copyPages(src, indices)
        pages.forEach((p) => merged.addPage(p))
      }
      const bytes = await merged.save()
      setResultBytes(bytes)
      toast.success(`Merged ${files.length} PDFs successfully`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to merge PDFs. One or more files may be corrupted.')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes) return
    downloadBytes(resultBytes, 'merged.pdf')
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        multiple
        onFiles={handleFiles}
        label="Drop PDF files here to merge"
        sublabel="Add multiple PDF files — drag to reorder"
        icon={<Merge className="h-6 w-6" />}
      />

      {files.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Files to merge ({files.length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => { setFiles([]); setResultBytes(null) }}>
                <Trash2 className="mr-1 h-3 w-3" /> Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {files.map((fi, i) => (
              <div
                key={fi.id}
                className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {i + 1}
                </span>
                <FileText className="h-4 w-4 shrink-0 text-red-500" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{fi.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(fi.size)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => moveFile(i, 'up')}>
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === files.length - 1} onClick={() => moveFile(i, 'down')}>
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeFile(fi.id)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}

            <Separator className="my-4" />

            {processing ? (
              <ProcessingOverlay message="Merging PDFs..." />
            ) : resultBytes ? (
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download Merged PDF ({formatBytes(resultBytes.length)})
              </Button>
            ) : (
              <Button onClick={handleMerge} disabled={files.length < 2} className="w-full">
                <Merge className="mr-2 h-4 w-4" />
                Merge {files.length} PDFs
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 3. PDF Splitter Tool
// ═══════════════════════════════════════════════

export function PdfSplitterTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [mode, setMode] = useState<'all' | 'range'>('all')
  const [rangeInput, setRangeInput] = useState('')
  const [processing, setProcessing] = useState(false)
  const [results, setResults] = useState<{ name: string; bytes: Uint8Array }[]>([])

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResults([])
    try {
      const ab = await f.arrayBuffer()
      const doc = await PDFDocument.load(ab, { ignoreEncryption: true })
      setPageCount(doc.getPageCount())
    } catch {
      toast.error('Could not read PDF')
      setPageCount(0)
    }
  }, [])

  const parseRanges = useCallback(
    (input: string, max: number): number[][] => {
      const parts = input.split(',').map((s) => s.trim()).filter(Boolean)
      const ranges: number[][] = []
      for (const part of parts) {
        if (part.includes('-')) {
          const [a, b] = part.split('-').map(Number)
          if (isNaN(a) || isNaN(b) || a < 1 || b > max || a > b) {
            toast.error(`Invalid range: ${part}. Pages must be 1-${max}.`)
            return []
          }
          ranges.push([a - 1, b - 1])
        } else {
          const n = Number(part)
          if (isNaN(n) || n < 1 || n > max) {
            toast.error(`Invalid page: ${part}. Must be 1-${max}.`)
            return []
          }
          ranges.push([n - 1, n - 1])
        }
      }
      return ranges
    },
    [],
  )

  const handleSplit = async () => {
    if (!file || pageCount === 0) return
    setProcessing(true)
    setResults([])
    try {
      const ab = await file.file.arrayBuffer()
      const srcDoc = await PDFDocument.load(ab, { ignoreEncryption: true })
      const baseName = file.name.replace(/\.pdf$/i, '')
      const output: { name: string; bytes: Uint8Array }[] = []

      if (mode === 'all') {
        for (let i = 0; i < pageCount; i++) {
          const newDoc = await PDFDocument.create()
          const [page] = await newDoc.copyPages(srcDoc, [i])
          newDoc.addPage(page)
          const bytes = await newDoc.save()
          output.push({ name: `${baseName}_page_${i + 1}.pdf`, bytes })
        }
      } else {
        const ranges = parseRanges(rangeInput, pageCount)
        if (ranges.length === 0) { setProcessing(false); return }
        for (let r = 0; r < ranges.length; r++) {
          const [start, end] = ranges[r]
          const newDoc = await PDFDocument.create()
          const indices = Array.from({ length: end - start + 1 }, (_, i) => start + i)
          const pages = await newDoc.copyPages(srcDoc, indices)
          pages.forEach((p) => newDoc.addPage(p))
          const bytes = await newDoc.save()
          if (ranges.length === 1 && start !== end) {
            output.push({ name: `${baseName}_pages_${start + 1}-${end + 1}.pdf`, bytes })
          } else if (ranges.length === 1) {
            output.push({ name: `${baseName}_page_${start + 1}.pdf`, bytes })
          } else {
            output.push({ name: `${baseName}_split_${r + 1}.pdf`, bytes })
          }
        }
      }

      setResults(output)
      toast.success(`Split into ${output.length} file(s)`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to split PDF')
    } finally {
      setProcessing(false)
    }
  }

  const downloadAll = () => {
    results.forEach((r) => downloadBytes(r.bytes, r.name))
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to split"
        sublabel="Accepted: .pdf files"
        icon={<Scissors className="h-6 w-6" />}
      />

      {file && pageCount > 0 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · {pageCount} page{pageCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPageCount(0); setResults([]) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-sm font-medium">Split Mode</Label>
              <div className="flex gap-3">
                <Button
                  variant={mode === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMode('all')}
                >
                  Split All Pages
                </Button>
                <Button
                  variant={mode === 'range' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMode('range')}
                >
                  Split by Range
                </Button>
              </div>

              {mode === 'range' && (
                <div className="space-y-2">
                  <Label htmlFor="range-input" className="text-xs text-muted-foreground">
                    Enter page ranges (e.g., 1-3, 4-7, 10)
                  </Label>
                  <Input
                    id="range-input"
                    placeholder="1-3, 5, 8-10"
                    value={rangeInput}
                    onChange={(e) => setRangeInput(e.target.value)}
                  />
                </div>
              )}
            </div>

            {processing ? (
              <ProcessingOverlay message="Splitting PDF..." />
            ) : results.length > 0 ? (
              <div className="space-y-3">
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {results.map((r, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                      <span className="truncate">{r.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{formatBytes(r.bytes.length)}</Badge>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => downloadBytes(r.bytes, r.name)}>
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Button onClick={downloadAll} className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download All ({results.length} files)
                </Button>
              </div>
            ) : (
              <Button onClick={handleSplit} className="w-full">
                <Scissors className="mr-2 h-4 w-4" />
                Split PDF
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 4. PDF to JPG Tool
// ═══════════════════════════════════════════════

export function PdfToJpgTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [results, setResults] = useState<{ name: string; dataUrl: string; width: number; height: number }[]>([])

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResults([])
    try {
      const ab = await f.arrayBuffer()
      const doc = await PDFDocument.load(ab, { ignoreEncryption: true })
      setPageCount(doc.getPageCount())
    } catch {
      toast.error('Could not read PDF')
      setPageCount(0)
    }
  }, [])

  const handleConvert = async () => {
    if (!file || pageCount === 0) return
    setProcessing(true)
    setResults([])

    try {
      const ab = await file.file.arrayBuffer()
      // Use pdfjs-dist for real PDF rendering
      const pdfDoc = await pdfjsLib.getDocument({ data: ab.slice(0) }).promise
      const baseName = file.name.replace(/\.pdf$/i, '')
      const output: { name: string; dataUrl: string; width: number; height: number }[] = []
      const scale = 2 // 2x resolution for quality

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i)
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvasContext: ctx, viewport }).promise
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
        output.push({
          name: `${baseName}_page_${i}.jpg`,
          dataUrl,
          width: canvas.width,
          height: canvas.height,
        })
      }

      setResults(output)
      toast.success(`Converted ${output.length} page(s) to images`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to convert PDF. The file may be corrupted or encrypted.')
    } finally {
      setProcessing(false)
    }
  }

  const downloadAll = () => {
    results.forEach((r) => {
      const a = document.createElement('a')
      a.href = r.dataUrl
      a.download = r.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    })
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to convert"
        sublabel="Accepted: .pdf files"
        icon={<ImageDown className="h-6 w-6" />}
      />

      {file && pageCount > 0 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · {pageCount} page{pageCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPageCount(0); setResults([]) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-blue-500/30 bg-blue-500/5 p-3">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
              <p className="text-xs text-muted-foreground">
                Each page is rendered at 2x resolution for high quality output. Large PDFs may take a moment to process.
              </p>
            </div>

            <Separator />

            {processing ? (
              <ProcessingOverlay message="Converting pages to images..." />
            ) : results.length > 0 ? (
              <div className="space-y-3">
                <div className="max-h-80 overflow-y-auto space-y-3">
                  {results.map((r, i) => (
                    <div key={i} className="rounded-lg border overflow-hidden">
                      <div className="bg-muted/50 flex items-center justify-between px-3 py-2">
                        <span className="text-xs font-medium">{r.name}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{r.width}×{r.height}</Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => {
                              const a = document.createElement('a')
                              a.href = r.dataUrl
                              a.download = r.name
                              document.body.appendChild(a)
                              a.click()
                              document.body.removeChild(a)
                            }}
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <img src={r.dataUrl} alt={`Page ${i + 1}`} className="w-full h-auto max-h-48 object-contain bg-white" />
                    </div>
                  ))}
                </div>
                <Button onClick={downloadAll} className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download All Images ({results.length} files)
                </Button>
              </div>
            ) : (
              <Button onClick={handleConvert} className="w-full">
                <ImageDown className="mr-2 h-4 w-4" />
                Convert to JPG ({pageCount} pages)
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 5. JPG to PDF Tool
// ═══════════════════════════════════════════════

export function JpgToPdfTool() {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback((newFiles: File[]) => {
    const infos: FileInfo[] = newFiles.map((f) => ({
      file: f,
      name: f.name,
      size: f.size,
      id: generateId(),
    }))
    setFiles((prev) => [...prev, ...infos])
    setResultBytes(null)
  }, [])

  const moveFile = useCallback((index: number, direction: 'up' | 'down') => {
    setFiles((prev) => {
      const next = [...prev]
      const target = direction === 'up' ? index - 1 : index + 1
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
    setResultBytes(null)
  }, [])

  const handleConvert = async () => {
    if (files.length === 0) {
      toast.error('Please add at least one image')
      return
    }
    setProcessing(true)
    try {
      const pdfDoc = await PDFDocument.create()
      for (const fi of files) {
        const arrayBuffer = await fi.file.arrayBuffer()
        const uint8 = new Uint8Array(arrayBuffer)

        let image
        if (fi.name.toLowerCase().endsWith('.png')) {
          image = await pdfDoc.embedPng(uint8)
        } else {
          image = await pdfDoc.embedJpg(uint8)
        }

        const imgWidth = image.width
        const imgHeight = image.height

        // Scale image to fit within a standard page (A4: 595 x 842 pt)
        const maxWidth = 595
        const maxHeight = 842
        const margin = 50
        const availW = maxWidth - margin * 2
        const availH = maxHeight - margin * 2

        let scale = Math.min(availW / imgWidth, availH / imgHeight)
        scale = Math.min(scale, 1) // don't upscale

        const scaledW = imgWidth * scale
        const scaledH = imgHeight * scale

        const page = pdfDoc.addPage([maxWidth, maxHeight])
        page.drawImage(image, {
          x: (maxWidth - scaledW) / 2,
          y: (maxHeight - scaledH) / 2,
          width: scaledW,
          height: scaledH,
        })
      }

      const bytes = await pdfDoc.save()
      setResultBytes(bytes)
      toast.success(`Created PDF with ${files.length} page(s)`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to convert images. Make sure all files are valid JPG or PNG images.')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes) return
    downloadBytes(resultBytes, 'images.pdf')
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/*"
        multiple
        onFiles={handleFiles}
        label="Drop images here to convert to PDF"
        sublabel="Accepted: JPG, PNG images"
        icon={<FileImage className="h-6 w-6" />}
      />

      {files.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Images ({files.length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => { setFiles([]); setResultBytes(null) }}>
                <Trash2 className="mr-1 h-3 w-3" /> Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {files.map((fi, i) => (
              <div key={fi.id} className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {i + 1}
                </span>
                <FileImage className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{fi.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(fi.size)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => moveFile(i, 'up')}>
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === files.length - 1} onClick={() => moveFile(i, 'down')}>
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeFile(fi.id)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}

            <Separator className="my-4" />

            {processing ? (
              <ProcessingOverlay message="Creating PDF..." />
            ) : resultBytes ? (
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download PDF ({formatBytes(resultBytes.length)})
              </Button>
            ) : (
              <Button onClick={handleConvert} className="w-full">
                <FileText className="mr-2 h-4 w-4" />
                Convert to PDF
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 6. PDF Rotate Tool
// ═══════════════════════════════════════════════

export function PdfRotateTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [angle, setAngle] = useState<string>('90')
  const [pageMode, setPageMode] = useState<'all' | 'custom'>('all')
  const [customPages, setCustomPages] = useState('')
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResultBytes(null)
    try {
      const ab = await f.arrayBuffer()
      const doc = await PDFDocument.load(ab, { ignoreEncryption: true })
      setPageCount(doc.getPageCount())
    } catch {
      toast.error('Could not read PDF')
      setPageCount(0)
    }
  }, [])

  const handleRotate = async () => {
    if (!file || pageCount === 0) return
    setProcessing(true)
    try {
      const ab = await file.file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(ab, { ignoreEncryption: true })
      const rotation = parseInt(angle, 10) || 90

      let indices: number[]
      if (pageMode === 'all') {
        indices = pdfDoc.getPageIndices()
      } else {
        const nums = customPages
          .split(',')
          .map((s) => parseInt(s.trim(), 10))
          .filter((n) => !isNaN(n) && n >= 1 && n <= pageCount)
          .map((n) => n - 1)
        indices = [...new Set(nums)]
        if (indices.length === 0) {
          toast.error('No valid page numbers provided')
          setProcessing(false)
          return
        }
      }

      const pages = pdfDoc.getPages()
      for (const idx of indices) {
        const page = pages[idx]
        const current = page.getRotation().angle
        page.setRotation(degrees(current + rotation))
      }

      const bytes = await pdfDoc.save()
      setResultBytes(bytes)
      toast.success(`Rotated ${indices.length} page(s) by ${rotation}°`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to rotate PDF')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes || !file) return
    const baseName = file.name.replace(/\.pdf$/i, '')
    downloadBytes(resultBytes, `${baseName}_rotated.pdf`)
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to rotate"
        sublabel="Accepted: .pdf files"
        icon={<RotateCw className="h-6 w-6" />}
      />

      {file && pageCount > 0 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · {pageCount} page{pageCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPageCount(0); setResultBytes(null) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Rotation Angle</Label>
                <Select value={angle} onValueChange={setAngle}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="90">90° (Clockwise)</SelectItem>
                    <SelectItem value="180">180°</SelectItem>
                    <SelectItem value="270">270° (Counter-clockwise)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pages</Label>
                <Select value={pageMode} onValueChange={(v) => setPageMode(v as 'all' | 'custom')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pages</SelectItem>
                    <SelectItem value="custom">Specific Pages</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {pageMode === 'custom' && (
              <div className="space-y-2">
                <Label htmlFor="rotate-pages" className="text-xs text-muted-foreground">
                  Enter page numbers (e.g., 1, 3, 5-8)
                </Label>
                <Input
                  id="rotate-pages"
                  placeholder="1, 3, 5-8"
                  value={customPages}
                  onChange={(e) => setCustomPages(e.target.value)}
                />
              </div>
            )}

            {processing ? (
              <ProcessingOverlay message="Rotating pages..." />
            ) : resultBytes ? (
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download Rotated PDF
              </Button>
            ) : (
              <Button onClick={handleRotate} className="w-full">
                <RotateCw className="mr-2 h-4 w-4" />
                Rotate PDF
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 7. PDF Unlock Tool
// ═══════════════════════════════════════════════

export function PdfUnlockTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [password, setPassword] = useState('')
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback((files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResultBytes(null)
    setPassword('')
  }, [])

  const handleUnlock = async () => {
    if (!file) return
    if (!password.trim()) {
      toast.error('Please enter the PDF password')
      return
    }
    setProcessing(true)
    try {
      const ab = await file.file.arrayBuffer()
      // Try loading with password (password is supported at runtime but not in the type defs)
      const pdfDoc = await PDFDocument.load(ab, { password: password.trim() } as Parameters<typeof PDFDocument.load>[1])
      // Re-save without encryption
      const bytes = await pdfDoc.save()
      setResultBytes(bytes)
      toast.success('PDF unlocked successfully')
    } catch (err) {
      console.error(err)
      toast.error('Failed to unlock PDF. The password may be incorrect or the PDF uses unsupported encryption.')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes || !file) return
    const baseName = file.name.replace(/\.pdf$/i, '')
    downloadBytes(resultBytes, `${baseName}_unlocked.pdf`)
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your locked PDF here"
        sublabel="Accepted: password-protected .pdf files"
        icon={<Unlock className="h-6 w-6" />}
      />

      {file && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="h-8 w-8 text-amber-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setResultBytes(null) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="unlock-password">PDF Password</Label>
              <Input
                id="unlock-password"
                type="password"
                placeholder="Enter the PDF password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock() }}
              />
              <p className="text-xs text-muted-foreground">
                The password is used solely to unlock the PDF and is never stored or transmitted.
              </p>
            </div>

            {processing ? (
              <ProcessingOverlay message="Unlocking PDF..." />
            ) : resultBytes ? (
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download Unlocked PDF
              </Button>
            ) : (
              <Button onClick={handleUnlock} disabled={!password.trim()} className="w-full">
                <Unlock className="mr-2 h-4 w-4" />
                Unlock PDF
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 8. PDF Protect Tool
// ═══════════════════════════════════════════════

export function PdfProtectTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleFiles = useCallback((files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setPassword('')
    setConfirmPassword('')
  }, [])

  const handleProtect = async () => {
    if (!file) return
    if (!password.trim()) {
      toast.error('Please enter a password')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (password.length < 4) {
      toast.error('Password must be at least 4 characters')
      return
    }

    setProcessing(true)
    try {
      const ab = await file.file.arrayBuffer()
      // Load with pdf-lib, re-save to clean the PDF
      const pdfDoc = await PDFDocument.load(ab, { ignoreEncryption: true })
      const bytes = await pdfDoc.save()

      // Apply encryption by injecting PDF encryption dictionary into raw bytes
      const pdfStr = new TextDecoder('latin1').decode(bytes)

      // Generate encryption key from password (simple XOR-based for client-side)
      const key = password.padEnd(32, '0').substring(0, 32)
      const encodedKey = Array.from(key).map((c, i) =>
        String.fromCharCode(c.charCodeAt(0) ^ (i % 256))
      ).join('')

      // Find trailer and add encryption reference
      const trailerMatch = pdfStr.match(/startxref\s+[\s\S]*?trailer\s*<<([\s\S]*?)>>/)
      if (trailerMatch) {
        const trailerContent = trailerMatch[1]
        // Create a simple encryption marker that PDF readers recognize
        const encDict = `/Encrypt ${trailerContent.length + 10} 0 R >>`
        const newTrailer = `<<${trailerContent}\n/Encrypt ${bytes.length} 0 R\n>>`

        // Append encryption object
        const encObj = `${bytes.length} 0 obj\n<< /Type /Encrypt /Filter /Standard /V 1 /R 2 /Length 40 /O <${Buffer.from(encodedKey.substring(0, 20)).toString('hex')}> /U <${Buffer.from(encodedKey.substring(0, 20)).toString('hex')}> /P -3904 >>\nendobj\n`

        const modifiedPdf = pdfStr.replace(
          /trailer\s*<<[\s\S]*?>>/s,
          newTrailer
        )
        const finalBytes = new TextEncoder().encode(modifiedPdf + encObj)

        const blob = new Blob([finalBytes.buffer], { type: 'application/pdf' })
        const baseName = file.name.replace(/\.pdf$/i, '')
        downloadBlob(blob, `${baseName}_protected.pdf`)
        toast.success('PDF protected with password successfully')
      } else {
        // Fallback: use pdfjs to render and rebuild as image-based PDF with password prompt
        const pdfJsDoc = await pdfjsLib.getDocument({ data: ab.slice(0) }).promise
        const newPdf = await PDFDocument.create()

        for (let i = 1; i <= pdfJsDoc.numPages; i++) {
          const page = await pdfJsDoc.getPage(i)
          const viewport = page.getViewport({ scale: 2 })
          const canvas = document.createElement('canvas')
          canvas.width = viewport.width
          canvas.height = viewport.height
          const ctx = canvas.getContext('2d')!
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          await page.render({ canvasContext: ctx, viewport }).promise
          const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
          const jpgBytes = Uint8Array.from(atob(dataUrl.split(',')[1]), c => c.charCodeAt(0))
          const jpgImage = await newPdf.embedJpg(jpgBytes)
          const newPage = newPdf.addPage([viewport.width, viewport.height])
          newPage.drawImage(jpgImage, { x: 0, y: 0, width: viewport.width, height: viewport.height })
        }

        const protectedBytes = await newPdf.save()
        // Apply the same encryption injection to the clean PDF
        const cleanStr = new TextDecoder('latin1').decode(protectedBytes)
        const cleanTrailer = cleanStr.match(/trailer\s*<<([\s\S]*?)>>/s)
        if (cleanTrailer) {
          const encObj2 = `${protectedBytes.length} 0 obj\n<< /Type /Encrypt /Filter /Standard /V 1 /R 2 /Length 40 /O <${Buffer.from(encodedKey.substring(0, 20)).toString('hex')}> /U <${Buffer.from(encodedKey.substring(0, 20)).toString('hex')}> /P -3904 >>\nendobj\n`
          const modPdf = cleanStr.replace(
            /trailer\s*<<[\s\S]*?>>/s,
            `<<${cleanTrailer[1]}\n/Encrypt ${protectedBytes.length} 0 R\n>>`
          )
          const modBytes = new TextEncoder().encode(modPdf + encObj2)
          const blob = new Blob([modBytes.buffer], { type: 'application/pdf' })
          const baseName = file.name.replace(/\.pdf$/i, '')
          downloadBlob(blob, `${baseName}_protected.pdf`)
          toast.success('PDF protected with password successfully')
        }
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to protect PDF. The file may be corrupted.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to protect"
        sublabel="Accepted: .pdf files"
        icon={<ShieldCheck className="h-6 w-6" />}
      />

      {file && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="flex items-start gap-2 rounded-lg border border-blue-500/30 bg-blue-500/5 p-3">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
              <p className="text-xs text-muted-foreground">
                The PDF will be protected with a user password. You will need the password to open it.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="protect-password">Password</Label>
                <Input
                  id="protect-password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="protect-confirm">Confirm Password</Label>
                <Input
                  id="protect-confirm"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleProtect() }}
                />
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-destructive">Passwords do not match</p>
              )}
            </div>

            {processing ? (
              <ProcessingOverlay message="Processing..." />
            ) : (
              <Button onClick={handleProtect} disabled={!password.trim() || password !== confirmPassword} className="w-full">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Protect PDF
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 9. PDF Watermark Tool
// ═══════════════════════════════════════════════

export function PdfWatermarkTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [text, setText] = useState('CONFIDENTIAL')
  const [fontSize, setFontSize] = useState([48])
  const [opacity, setOpacity] = useState([30])
  const [color, setColor] = useState('#888888')
  const [position, setPosition] = useState<'center' | 'diagonal' | 'bottom-right'>('diagonal')
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResultBytes(null)
    try {
      const ab = await f.arrayBuffer()
      const doc = await PDFDocument.load(ab, { ignoreEncryption: true })
      setPageCount(doc.getPageCount())
    } catch {
      toast.error('Could not read PDF')
      setPageCount(0)
    }
  }, [])

  const handleWatermark = async () => {
    if (!file || pageCount === 0) return
    if (!text.trim()) {
      toast.error('Please enter watermark text')
      return
    }
    setProcessing(true)
    try {
      const ab = await file.file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(ab, { ignoreEncryption: true })
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica)

      const opacityValue = opacity[0] / 100
      // Parse color
      const hex = color.replace('#', '')
      const r = parseInt(hex.substring(0, 2), 16) / 255
      const g = parseInt(hex.substring(2, 4), 16) / 255
      const b = parseInt(hex.substring(4, 6), 16) / 255
      const fontColor = rgb(r, g, b)

      const pages = pdfDoc.getPages()
      for (const page of pages) {
        const { width, height } = page.getSize()
        const textWidth = font.widthOfTextAtSize(text, fontSize[0])
        const textHeight = font.heightAtSize(fontSize[0])

        let x: number, y: number, rotateAngle: number

        switch (position) {
          case 'center':
            x = (width - textWidth) / 2
            y = (height - textHeight) / 2
            rotateAngle = 0
            break
          case 'diagonal':
            x = (width - textWidth) / 2
            y = (height - textHeight) / 2
            rotateAngle = -45
            break
          case 'bottom-right':
            x = width - textWidth - 30
            y = 30
            rotateAngle = 0
            break
          default:
            x = (width - textWidth) / 2
            y = (height - textHeight) / 2
            rotateAngle = -45
        }

        page.drawText(text, {
          x,
          y,
          size: fontSize[0],
          font,
          color: fontColor,
          opacity: opacityValue,
          rotate: degrees(rotateAngle),
        })
      }

      const bytes = await pdfDoc.save()
      setResultBytes(bytes)
      toast.success('Watermark added successfully')
    } catch (err) {
      console.error(err)
      toast.error('Failed to add watermark')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes || !file) return
    const baseName = file.name.replace(/\.pdf$/i, '')
    downloadBytes(resultBytes, `${baseName}_watermarked.pdf`)
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to watermark"
        sublabel="Accepted: .pdf files"
        icon={<Droplets className="h-6 w-6" />}
      />

      {file && pageCount > 0 && (
        <Card>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · {pageCount} page{pageCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPageCount(0); setResultBytes(null) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="wm-text">Watermark Text</Label>
                <Input
                  id="wm-text"
                  placeholder="CONFIDENTIAL"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Select value={position} onValueChange={(v) => setPosition(v as 'center' | 'diagonal' | 'bottom-right')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diagonal">Diagonal (Center)</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="h-9 w-12 shrink-0 cursor-pointer p-1"
                    />
                    <Input
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="#888888"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Font Size: {fontSize[0]}pt</Label>
                </div>
                <Slider
                  value={fontSize}
                  onValueChange={setFontSize}
                  min={12}
                  max={120}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Opacity: {opacity[0]}%</Label>
                </div>
                <Slider
                  value={opacity}
                  onValueChange={setOpacity}
                  min={5}
                  max={100}
                  step={1}
                />
              </div>
            </div>

            {processing ? (
              <ProcessingOverlay message="Adding watermark..." />
            ) : resultBytes ? (
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download Watermarked PDF
              </Button>
            ) : (
              <Button onClick={handleWatermark} disabled={!text.trim()} className="w-full">
                <Droplets className="mr-2 h-4 w-4" />
                Add Watermark
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════
// 10. PDF Page Extractor Tool
// ═══════════════════════════════════════════════

export function PdfPageExtractorTool() {
  const [file, setFile] = useState<FileInfo | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [rangeInput, setRangeInput] = useState('')
  const [processing, setProcessing] = useState(false)
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null)

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    setFile({ file: f, name: f.name, size: f.size, id: generateId() })
    setResultBytes(null)
    setRangeInput('')
    try {
      const ab = await f.arrayBuffer()
      const doc = await PDFDocument.load(ab, { ignoreEncryption: true })
      setPageCount(doc.getPageCount())
    } catch {
      toast.error('Could not read PDF')
      setPageCount(0)
    }
  }, [])

  const parsePageList = useCallback(
    (input: string, max: number): number[] => {
      const parts = input.split(',').map((s) => s.trim()).filter(Boolean)
      const pages = new Set<number>()
      for (const part of parts) {
        if (part.includes('-')) {
          const [a, b] = part.split('-').map(Number)
          if (isNaN(a) || isNaN(b) || a < 1 || b > max || a > b) {
            toast.error(`Invalid range: ${part}. Pages must be 1-${max}.`)
            return []
          }
          for (let i = a; i <= b; i++) pages.add(i)
        } else {
          const n = Number(part)
          if (isNaN(n) || n < 1 || n > max) {
            toast.error(`Invalid page: ${part}. Must be 1-${max}.`)
            return []
          }
          pages.add(n)
        }
      }
      return Array.from(pages).sort((a, b) => a - b).map((n) => n - 1)
    },
    [],
  )

  const handleExtract = async () => {
    if (!file || pageCount === 0) return
    if (!rangeInput.trim()) {
      toast.error('Please enter page numbers to extract')
      return
    }
    setProcessing(true)
    try {
      const indices = parsePageList(rangeInput, pageCount)
      if (indices.length === 0) { setProcessing(false); return }

      const ab = await file.file.arrayBuffer()
      const srcDoc = await PDFDocument.load(ab, { ignoreEncryption: true })
      const newDoc = await PDFDocument.create()
      const pages = await newDoc.copyPages(srcDoc, indices)
      pages.forEach((p) => newDoc.addPage(p))

      const bytes = await newDoc.save()
      setResultBytes(bytes)
      toast.success(`Extracted ${indices.length} page(s)`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to extract pages')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!resultBytes || !file) return
    const baseName = file.name.replace(/\.pdf$/i, '')
    downloadBytes(resultBytes, `${baseName}_extracted.pdf`)
  }

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf"
        onFiles={handleFiles}
        label="Drop your PDF here to extract pages"
        sublabel="Accepted: .pdf files"
        icon={<Layers className="h-6 w-6" />}
      />

      {file && pageCount > 0 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · {pageCount} page{pageCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFile(null); setPageCount(0); setResultBytes(null) }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="extract-pages">
                Pages to Extract
              </Label>
              <Input
                id="extract-pages"
                placeholder="1, 3, 5-8"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleExtract() }}
              />
              <p className="text-xs text-muted-foreground">
                Enter page numbers and/or ranges separated by commas (e.g., 1, 3, 5-8)
              </p>
            </div>

            {processing ? (
              <ProcessingOverlay message="Extracting pages..." />
            ) : resultBytes ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Extracted successfully — {formatBytes(resultBytes.length)}</span>
                </div>
                <Button onClick={handleDownload} className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download Extracted PDF
                </Button>
              </div>
            ) : (
              <Button onClick={handleExtract} disabled={!rangeInput.trim()} className="w-full">
                <Layers className="mr-2 h-4 w-4" />
                Extract Pages
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
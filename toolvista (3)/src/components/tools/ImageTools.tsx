'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { PDFDocument } from 'pdf-lib'
import {
  Upload,
  Download,
  Copy,
  RotateCcw,
  Image as ImageIcon,
  Scissors,
  FileImage,
  ArrowRightLeft,
  Palette,
  Eraser,
  FileText,
  Check,
  Trash2,
  MousePointerClick,
  Plus,
  X,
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'

// ─────────────────────────────────────────────
// Shared Utilities
// ─────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png', quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Canvas to Blob failed'))
      },
      type,
      quality
    )
  })
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0, s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')
}

// ─────────────────────────────────────────────
// Shared Dropzone Component
// ─────────────────────────────────────────────

function Dropzone({
  onFile,
  accept = 'image/*',
  multiple = false,
}: {
  onFile: (file: File | File[]) => void
  accept?: string
  multiple?: boolean
}) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith('image/')
      )
      if (files.length === 0) {
        toast.error('Please drop a valid image file')
        return
      }
      if (multiple) {
        onFile(files)
      } else {
        onFile(files[0])
      }
    },
    [onFile, multiple]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      if (files.length === 0) return
      if (multiple) {
        onFile(files)
      } else {
        onFile(files[0])
      }
      if (inputRef.current) inputRef.current.value = ''
    },
    [onFile, multiple]
  )

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
        dragOver
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 hover:border-primary/50'
      }`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
      <Upload className="size-10 text-muted-foreground mb-3" />
      <p className="text-sm font-medium">Drop an image here or click to browse</p>
      <p className="text-xs text-muted-foreground mt-1">
        Supports JPEG, PNG, WebP{multiple ? ' (multiple files)' : ''}
      </p>
    </div>
  )
}

// ─────────────────────────────────────────────
// 1. Image Compressor Tool
// ─────────────────────────────────────────────

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [imgDim, setImgDim] = useState({ w: 0, h: 0 })
  const [quality, setQuality] = useState(75)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback(async (f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    setPreview(URL.createObjectURL(file))
    const img = await loadImage(file)
    setImgDim({ w: img.naturalWidth, h: img.naturalHeight })
    setOutputBlob(null)
    setOutputUrl(null)
  }, [])

  const handleCompress = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/jpeg', quality / 100)
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Image compressed successfully')
    } catch {
      toast.error('Failed to compress image')
    } finally {
      setProcessing(false)
    }
  }, [file, quality, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    const name = file.name.replace(/\.[^.]+$/, '') + '_compressed.jpg'
    downloadBlob(outputBlob, name)
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputBlob(null)
    setOutputUrl(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} accept="image/jpeg,image/png,image/webp" />}
      {file && preview && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Original</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {file.name} &middot; {imgDim.w || '—'}&times;{imgDim.h || '—'} &middot;{' '}
                  {formatBytes(file.size)}
                </p>
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Compressed</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={outputUrl}
                    alt="Compressed"
                    className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    JPEG &middot; {formatBytes(outputBlob?.size || 0)}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Quality: {quality}%</Label>
              {outputBlob && file && (
                <Badge variant={outputBlob.size < file.size ? 'default' : 'destructive'}>
                  {outputBlob.size < file.size
                    ? `${Math.round((1 - outputBlob.size / file.size) * 100)}% smaller`
                    : `${Math.round((outputBlob.size / file.size - 1) * 100)}% larger`}
                </Badge>
              )}
            </div>
            <Slider
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
              min={1}
              max={100}
              step={1}
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleCompress} disabled={processing}>
              {processing ? 'Compressing…' : 'Compress'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 2. Image Resizer Tool
// ─────────────────────────────────────────────

const SIZE_PRESETS = [
  { label: '640 × 480', w: 640, h: 480 },
  { label: '1280 × 720', w: 1280, h: 720 },
  { label: '1920 × 1080', w: 1920, h: 1080 },
  { label: '800 × 600', w: 800, h: 600 },
  { label: 'Custom', w: 0, h: 0 },
]

export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [origW, setOrigW] = useState(0)
  const [origH, setOrigH] = useState(0)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [maintain, setMaintain] = useState(true)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [processing, setProcessing] = useState(false)

  const aspectRef = useRef(1)

  const handleFile = useCallback(async (f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    setPreview(URL.createObjectURL(file))
    const img = await loadImage(file)
    setOrigW(img.naturalWidth)
    setOrigH(img.naturalHeight)
    setWidth(img.naturalWidth)
    setHeight(img.naturalHeight)
    aspectRef.current = img.naturalWidth / img.naturalHeight
    setOutputUrl(null)
    setOutputBlob(null)
  }, [])

  const handleWidthChange = useCallback(
    (v: string) => {
      const w = parseInt(v) || 0
      setWidth(w)
      if (maintain) setHeight(Math.round(w / aspectRef.current))
    },
    [maintain]
  )

  const handleHeightChange = useCallback(
    (v: string) => {
      const h = parseInt(v) || 0
      setHeight(h)
      if (maintain) setWidth(Math.round(h * aspectRef.current))
    },
    [maintain]
  )

  const handlePreset = useCallback(
    (preset: (typeof SIZE_PRESETS)[number]) => {
      if (preset.w === 0) return
      setWidth(preset.w)
      setHeight(preset.h)
      if (maintain) {
        aspectRef.current = preset.w / preset.h
      }
    },
    [maintain]
  )

  const handleResize = useCallback(async () => {
    if (!file || !width || !height) {
      toast.error('Please set valid dimensions')
      return
    }
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      const blob = await canvasToBlob(canvas, file.type || 'image/png')
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Image resized successfully')
    } catch {
      toast.error('Failed to resize image')
    } finally {
      setProcessing(false)
    }
  }, [file, width, height, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    const ext = outputBlob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + `_resized.${ext}`)
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputUrl(null)
    setOutputBlob(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} />}
      {file && preview && (
        <>
          <img
            src={preview}
            alt="Original"
            className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
          />
          <p className="text-xs text-muted-foreground">
            Original: {origW} × {origH} &middot; {formatBytes(file.size)}
          </p>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Preset Sizes</Label>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((p) => (
                <Button
                  key={p.label}
                  variant="outline"
                  size="sm"
                  onClick={() => handlePreset(p)}
                  disabled={p.w === 0}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="resize-w">Width (px)</Label>
              <Input
                id="resize-w"
                type="number"
                min={1}
                value={width}
                onChange={(e) => handleWidthChange(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resize-h">Height (px)</Label>
              <Input
                id="resize-h"
                type="number"
                min={1}
                value={height}
                onChange={(e) => handleHeightChange(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="maintain-ratio"
              checked={maintain}
              onCheckedChange={(v) => setMaintain(!!v)}
            />
            <Label htmlFor="maintain-ratio" className="text-sm cursor-pointer">
              Maintain aspect ratio
            </Label>
          </div>

          {outputUrl && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={outputUrl}
                  alt="Resized"
                  className="w-full h-auto max-h-48 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {width} × {height} &middot; {formatBytes(outputBlob?.size || 0)}
                </p>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button onClick={handleResize} disabled={processing || !width || !height}>
              {processing ? 'Resizing…' : 'Resize'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 3. Image Cropper Tool
// ─────────────────────────────────────────────

const ASPECT_PRESETS = [
  { label: 'Free', ratio: 0 },
  { label: '1:1', ratio: 1 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '16:9', ratio: 16 / 9 },
  { label: '3:2', ratio: 3 / 2 },
]

export function ImageCropperTool() {
  const [file, setFile] = useState<File | null>(null)
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null)
  const [cropRect, setCropRect] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [aspectRatio, setAspectRatio] = useState(0)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  const handleFile = useCallback(async (f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    const img = await loadImage(file)
    setImgEl(img)
    setCropRect({ x: 0, y: 0, w: 0, h: 0 })
    setOutputUrl(null)
    setOutputBlob(null)
  }, [])

  // Draw image + crop overlay on canvas
  useEffect(() => {
    if (!imgEl || !canvasRef.current || !containerRef.current) return
    const container = containerRef.current
    const canvas = canvasRef.current
    const maxW = container.clientWidth
    const s = Math.min(maxW / imgEl.naturalWidth, 400 / imgEl.naturalHeight, 1)
    setScale(s)
    canvas.width = imgEl.naturalWidth * s
    canvas.height = imgEl.naturalHeight * s
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height)

    // Draw crop rectangle
    if (cropRect.w > 0 && cropRect.h > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      // Clear the crop area
      ctx.clearRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h)
      ctx.drawImage(imgEl, cropRect.x / s, cropRect.y / s, cropRect.w / s, cropRect.h / s, cropRect.x, cropRect.y, cropRect.w, cropRect.h)
      // Draw border
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 4])
      ctx.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h)
      ctx.setLineDash([])
    }
  }, [imgEl, cropRect, scale])

  const getCanvasPos = useCallback(
    (e: React.MouseEvent): { x: number; y: number } => {
      const canvas = canvasRef.current!
      const rect = canvas.getBoundingClientRect()
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    },
    []
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const pos = getCanvasPos(e)
      setIsDragging(true)
      setDragStart(pos)
      setCropRect({ x: pos.x, y: pos.y, w: 0, h: 0 })
    },
    [getCanvasPos]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return
      const pos = getCanvasPos(e)
      let w = pos.x - dragStart.x
      let h = pos.y - dragStart.y
      if (aspectRatio > 0) {
        h = Math.abs(w) / aspectRatio
        if (pos.y < dragStart.y) h = -h
      }
      setCropRect({ x: dragStart.x, y: dragStart.y, w, h })
    },
    [isDragging, dragStart, aspectRatio, getCanvasPos]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleCrop = useCallback(async () => {
    if (!imgEl || cropRect.w === 0 || cropRect.h === 0) {
      toast.error('Please draw a crop area on the image')
      return
    }
    try {
      const canvas = document.createElement('canvas')
      const s = scale
      const sx = Math.min(cropRect.x, cropRect.x + cropRect.w) / s
      const sy = Math.min(cropRect.y, cropRect.y + cropRect.h) / s
      const sw = Math.abs(cropRect.w) / s
      const sh = Math.abs(cropRect.h) / s
      canvas.width = sw
      canvas.height = sh
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh)
      const blob = await canvasToBlob(canvas, file?.type || 'image/png')
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Image cropped successfully')
    } catch {
      toast.error('Failed to crop image')
    }
  }, [imgEl, cropRect, scale, file, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    const ext = outputBlob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + `_cropped.${ext}`)
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setImgEl(null)
    setCropRect({ x: 0, y: 0, w: 0, h: 0 })
    setOutputUrl(null)
    setOutputBlob(null)
  }, [outputUrl])

  const realW = Math.round(Math.abs(cropRect.w) / scale)
  const realH = Math.round(Math.abs(cropRect.h) / scale)

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} />}
      {file && (
        <>
          <div className="flex flex-wrap gap-2">
            {ASPECT_PRESETS.map((p) => (
              <Button
                key={p.label}
                variant={aspectRatio === p.ratio ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAspectRatio(p.ratio)}
              >
                {p.label}
              </Button>
            ))}
          </div>

          <div ref={containerRef}>
            <canvas
              ref={canvasRef}
              className="w-full cursor-crosshair rounded-md border"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
          </div>

          {cropRect.w !== 0 && cropRect.h !== 0 && (
            <p className="text-sm text-muted-foreground">
              Crop area: {realW} × {realH} px
            </p>
          )}

          {outputUrl && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Cropped Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={outputUrl}
                  alt="Cropped"
                  className="w-full h-auto max-h-48 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {realW} × {realH} &middot; {formatBytes(outputBlob?.size || 0)}
                </p>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button onClick={handleCrop} disabled={cropRect.w === 0}>
              <Scissors className="mr-1.5 size-4" />
              Crop &amp; Download
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 4. Image Converter Tool
// ─────────────────────────────────────────────

const OUTPUT_FORMATS = [
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
  { value: 'image/bmp', label: 'BMP', ext: 'bmp' },
  { value: 'image/gif', label: 'GIF', ext: 'gif' },
]

export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [format, setFormat] = useState('image/png')
  const [quality, setQuality] = useState(92)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const showQuality = format === 'image/jpeg' || format === 'image/webp'

  const handleFile = useCallback((f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    setPreview(URL.createObjectURL(file))
    setOutputBlob(null)
    setOutputUrl(null)
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      // For JPEG/BMP/GIF, fill white background (no transparency support)
      if (['image/jpeg', 'image/bmp', 'image/gif'].includes(format)) {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(
        canvas,
        format,
        showQuality ? quality / 100 : undefined
      )
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Image converted successfully')
    } catch {
      toast.error('Failed to convert image')
    } finally {
      setProcessing(false)
    }
  }, [file, format, quality, showQuality, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    const fmt = OUTPUT_FORMATS.find((f) => f.value === format)!
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + `_converted.${fmt.ext}`)
    toast.success('Download started')
  }, [outputBlob, file, format])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputBlob(null)
    setOutputUrl(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} />}
      {file && preview && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Original</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {file.type} &middot; {formatBytes(file.size)}
                </p>
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Converted</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={outputUrl}
                    alt="Converted"
                    className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {format} &middot; {formatBytes(outputBlob?.size || 0)}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <Label>Output Format</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OUTPUT_FORMATS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {showQuality && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Quality: {quality}%</Label>
              </div>
              <Slider
                value={[quality]}
                onValueChange={([v]) => setQuality(v)}
                min={1}
                max={100}
                step={1}
              />
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 5. JPG to PNG Tool
// ─────────────────────────────────────────────

export function JpgToPngTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback((f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    if (!file.type.includes('jpeg') && !file.type.includes('jpg')) {
      toast.error('Please upload a JPG/JPEG file')
      return
    }
    setFile(file)
    setPreview(URL.createObjectURL(file))
    setOutputBlob(null)
    setOutputUrl(null)
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Converted to PNG')
    } catch {
      toast.error('Conversion failed')
    } finally {
      setProcessing(false)
    }
  }, [file, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + '.png')
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputBlob(null)
    setOutputUrl(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} accept="image/jpeg" />}
      {file && preview && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">JPG (Before)</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {formatBytes(file.size)}
                </p>
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">PNG (After)</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={outputUrl}
                    alt="Converted"
                    className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatBytes(outputBlob?.size || 0)}
                    {outputBlob && file && (
                      <Badge variant="secondary" className="ml-2">
                        {outputBlob.size > file.size ? '+' : '-'}
                        {Math.abs(Math.round(((outputBlob.size - file.size) / file.size) * 100))}%
                      </Badge>
                    )}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert to PNG'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download PNG
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 6. PNG to JPG Tool
// ─────────────────────────────────────────────

export function PngToJpgTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [quality, setQuality] = useState(92)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback((f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    if (!file.type.includes('png')) {
      toast.error('Please upload a PNG file')
      return
    }
    setFile(file)
    setPreview(URL.createObjectURL(file))
    setOutputBlob(null)
    setOutputUrl(null)
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      // Fill white background (transparent PNG → white JPG)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/jpeg', quality / 100)
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Converted to JPG')
    } catch {
      toast.error('Conversion failed')
    } finally {
      setProcessing(false)
    }
  }, [file, quality, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + '.jpg')
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputBlob(null)
    setOutputUrl(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} accept="image/png" />}
      {file && preview && (
        <>
          <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
            ℹ️ Transparent areas in the PNG will become white in the JPG output.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">PNG (Before)</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">{formatBytes(file.size)}</p>
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">JPG (After)</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={outputUrl}
                    alt="Converted"
                    className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatBytes(outputBlob?.size || 0)}
                    {outputBlob && file && (
                      <Badge variant="secondary" className="ml-2">
                        {outputBlob.size > file.size ? '+' : '-'}
                        {Math.abs(Math.round(((outputBlob.size - file.size) / file.size) * 100))}%
                      </Badge>
                    )}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Quality: {quality}%</Label>
            </div>
            <Slider
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
              min={1}
              max={100}
              step={1}
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert to JPG'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download JPG
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 7. WebP Converter Tool
// ─────────────────────────────────────────────

export function WebpConverterTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [quality, setQuality] = useState(80)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback((f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    setPreview(URL.createObjectURL(file))
    setOutputBlob(null)
    setOutputUrl(null)
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/webp', quality / 100)
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Converted to WebP')
    } catch {
      toast.error('Conversion failed — your browser may not support WebP encoding')
    } finally {
      setProcessing(false)
    }
  }, [file, quality, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + '.webp')
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputBlob(null)
    setOutputUrl(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} />}
      {file && preview && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Original</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {file.type.split('/')[1]?.toUpperCase()} &middot; {formatBytes(file.size)}
                </p>
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">WebP</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={outputUrl}
                    alt="WebP"
                    className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    WebP &middot; {formatBytes(outputBlob?.size || 0)}
                    {outputBlob && file && (
                      <Badge
                        variant={outputBlob.size < file.size ? 'default' : 'destructive'}
                        className="ml-2"
                      >
                        {outputBlob.size < file.size ? '-' : '+'}
                        {Math.abs(Math.round(((outputBlob.size - file.size) / file.size) * 100))}%
                      </Badge>
                    )}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Quality: {quality}%</Label>
              {outputBlob && file && (
                <span className="text-sm text-muted-foreground">
                  Saved {formatBytes(Math.max(0, file.size - outputBlob.size))}
                </span>
              )}
            </div>
            <Slider
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
              min={1}
              max={100}
              step={1}
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert to WebP'}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download WebP
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 8. Image to PDF Tool
// ─────────────────────────────────────────────

const PAGE_SIZES: Record<string, { w: number; h: number }> = {
  A4: { w: 595.28, h: 841.89 },
  Letter: { w: 612, h: 792 },
  Custom: { w: 612, h: 792 },
}

export function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [pageSize, setPageSize] = useState('A4')
  const [margin, setMargin] = useState(40)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback((f: File | File[]) => {
    const arr = Array.isArray(f) ? f : [f]
    setFiles(arr)
    setPreviews(arr.map((fi) => URL.createObjectURL(fi)))
  }, [])

  const handleConvert = useCallback(async () => {
    if (files.length === 0) {
      toast.error('Please upload at least one image')
      return
    }
    setProcessing(true)
    try {
      const pdfDoc = await PDFDocument.create()
      const ps = PAGE_SIZES[pageSize] || PAGE_SIZES.A4

      for (const file of files) {
        const imgBytes = await file.arrayBuffer()
        let image
        if (file.type === 'image/png') {
          image = await pdfDoc.embedPng(imgBytes)
        } else {
          // Convert to PNG via canvas for non-PNG formats
          const img = await loadImage(file)
          const canvas = document.createElement('canvas')
          canvas.width = img.naturalWidth
          canvas.height = img.naturalHeight
          const ctx = canvas.getContext('2d')!
          ctx.drawImage(img, 0, 0)
          const blob = await canvasToBlob(canvas, 'image/png')
          const pngBytes = await blob.arrayBuffer()
          image = await pdfDoc.embedPng(pngBytes)
        }

        const page = pdfDoc.addPage([ps.w, ps.h])
        const { width: imgW, height: imgH } = image.scale(1)
        const availW = ps.w - margin * 2
        const availH = ps.h - margin * 2
        const scale = Math.min(availW / imgW, availH / imgH)
        const drawW = imgW * scale
        const drawH = imgH * scale
        page.drawImage(image, {
          x: (ps.w - drawW) / 2,
          y: (ps.h - drawH) / 2,
          width: drawW,
          height: drawH,
        })
      }

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' })
      downloadBlob(blob, 'images.pdf')
      toast.success(`PDF created with ${files.length} page(s)`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to create PDF')
    } finally {
      setProcessing(false)
    }
  }, [files, pageSize, margin])

  const removeFile = useCallback(
    (index: number) => {
      URL.revokeObjectURL(previews[index])
      setFiles((prev) => prev.filter((_, i) => i !== index))
      setPreviews((prev) => prev.filter((_, i) => i !== index))
    },
    [previews]
  )

  const reset = useCallback(() => {
    previews.forEach((p) => URL.revokeObjectURL(p))
    setFiles([])
    setPreviews([])
  }, [previews])

  return (
    <div className="space-y-6">
      {files.length === 0 && (
        <Dropzone onFile={handleFile} multiple />
      )}
      {files.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {previews.map((p, i) => (
              <div key={i} className="relative group">
                <img
                  src={p}
                  alt={files[i].name}
                  className="w-full h-32 object-cover rounded-md border bg-muted/50"
                />
                <button
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 size-6 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="size-3" />
                </button>
                <p className="text-xs text-muted-foreground mt-1 truncate">{files[i].name}</p>
              </div>
            ))}
            <div
              className="flex items-center justify-center h-32 rounded-md border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 cursor-pointer transition-colors"
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = 'image/*'
                input.multiple = true
                input.onchange = (e) => {
                  const newFiles = Array.from((e.target as HTMLInputElement).files || [])
                  if (newFiles.length > 0) {
                    setFiles((prev) => [...prev, ...newFiles])
                    setPreviews((prev) => [
                      ...prev,
                      ...newFiles.map((f) => URL.createObjectURL(f)),
                    ])
                  }
                }
                input.click()
              }}
            >
              <Plus className="size-6 text-muted-foreground" />
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Page Size</Label>
              <Select value={pageSize} onValueChange={setPageSize}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A4">A4</SelectItem>
                  <SelectItem value="Letter">Letter</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Margin: {margin}px</Label>
              <Slider
                value={[margin]}
                onValueChange={([v]) => setMargin(v)}
                min={0}
                max={100}
                step={5}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? 'Creating PDF…' : (
                <>
                  <FileText className="mr-1.5 size-4" />
                  Download PDF
                </>
              )}
            </Button>
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 9. Image Background Remover Tool
// ─────────────────────────────────────────────

export function ImageBackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [threshold, setThreshold] = useState(30)
  const [processing, setProcessing] = useState(false)

  const handleFile = useCallback((f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    setPreview(URL.createObjectURL(file))
    setOutputUrl(null)
    setOutputBlob(null)
  }, [])

  const handleRemove = useCallback(async () => {
    if (!file) return
    setProcessing(true)
    try {
      const img = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Sample corners to detect background color
      const w = canvas.width
      const h = canvas.height
      const sampleSize = Math.max(1, Math.min(5, Math.floor(Math.min(w, h) * 0.02)))
      const samples: number[][] = []

      const sampleRegion = (sx: number, sy: number) => {
        const colors: number[] = [0, 0, 0]
        let count = 0
        for (let dy = 0; dy < sampleSize; dy++) {
          for (let dx = 0; dx < sampleSize; dx++) {
            const px = sx + dx
            const py = sy + dy
            if (px >= 0 && px < w && py >= 0 && py < h) {
              const idx = (py * w + px) * 4
              colors[0] += data[idx]
              colors[1] += data[idx + 1]
              colors[2] += data[idx + 2]
              count++
            }
          }
        }
        if (count > 0) {
          samples.push([colors[0] / count, colors[1] / count, colors[2] / count])
        }
      }

      // Sample all four corners
      for (let y = 0; y < sampleSize; y++) {
        for (let x = 0; x < sampleSize; x++) {
          sampleRegion(x, y)
          sampleRegion(w - sampleSize + x, y)
          sampleRegion(x, h - sampleSize + y)
          sampleRegion(w - sampleSize + x, h - sampleSize + y)
        }
      }

      // Average the sampled background colors
      const bgR = samples.reduce((s, c) => s + c[0], 0) / samples.length
      const bgG = samples.reduce((s, c) => s + c[1], 0) / samples.length
      const bgB = samples.reduce((s, c) => s + c[2], 0) / samples.length
      const thr = threshold * 3

      // Remove pixels similar to background
      for (let i = 0; i < data.length; i += 4) {
        const dr = data[i] - bgR
        const dg = data[i + 1] - bgG
        const db = data[i + 2] - bgB
        const dist = Math.sqrt(dr * dr + dg * dg + db * db)
        if (dist < thr) {
          data[i + 3] = 0 // Make transparent
        }
      }

      ctx.putImageData(imageData, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      setOutputBlob(blob)
      if (outputUrl) URL.revokeObjectURL(outputUrl)
      setOutputUrl(URL.createObjectURL(blob))
      toast.success('Background removed')
    } catch {
      toast.error('Failed to process image')
    } finally {
      setProcessing(false)
    }
  }, [file, threshold, outputUrl])

  const handleDownload = useCallback(() => {
    if (!outputBlob || !file) return
    downloadBlob(outputBlob, file.name.replace(/\.[^.]+$/, '') + '_no-bg.png')
    toast.success('Download started')
  }, [outputBlob, file])

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview)
    if (outputUrl) URL.revokeObjectURL(outputUrl)
    setFile(null)
    setPreview(null)
    setOutputUrl(null)
    setOutputBlob(null)
  }, [preview, outputUrl])

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
        ⚠️ For best results, use images with solid or near-solid backgrounds. This tool detects
        and removes the dominant background color sampled from the image corners.
      </p>
      {!file && <Dropzone onFile={handleFile} />}
      {file && preview && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Original</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={preview}
                  alt="Original"
                  className="w-full h-auto max-h-64 object-contain rounded-md bg-muted/50"
                />
              </CardContent>
            </Card>
            {outputUrl && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Background Removed</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Checkered background to show transparency */}
                  <div
                    className="w-full max-h-64 rounded-md overflow-hidden"
                    style={{
                      backgroundImage:
                        'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
                      backgroundSize: '16px 16px',
                      backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                    }}
                  >
                    <img
                      src={outputUrl}
                      alt="No Background"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Color Threshold: {threshold}</Label>
              <span className="text-xs text-muted-foreground">
                Lower = more precise, Higher = more aggressive
              </span>
            </div>
            <Slider
              value={[threshold]}
              onValueChange={([v]) => setThreshold(v)}
              min={5}
              max={100}
              step={1}
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleRemove} disabled={processing}>
              {processing ? 'Processing…' : (
                <>
                  <Eraser className="mr-1.5 size-4" />
                  Remove Background
                </>
              )}
            </Button>
            {outputBlob && (
              <Button variant="outline" onClick={handleDownload}>
                <Download className="mr-1.5 size-4" />
                Download PNG
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 10. Image Color Picker Tool
// ─────────────────────────────────────────────

interface PickedColor {
  hex: string
  rgb: string
  hsl: string
  r: number
  g: number
  b: number
}

export function ImageColorPickerTool() {
  const [file, setFile] = useState<File | null>(null)
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null)
  const [currentColor, setCurrentColor] = useState<PickedColor | null>(null)
  const [history, setHistory] = useState<PickedColor[]>([])
  const [scale, setScale] = useState(1)
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleFile = useCallback(async (f: File | File[]) => {
    const file = Array.isArray(f) ? f[0] : f
    setFile(file)
    const img = await loadImage(file)
    setImgEl(img)
    setCurrentColor(null)
    setHistory([])
  }, [])

  // Draw image on canvas
  useEffect(() => {
    if (!imgEl || !canvasRef.current || !containerRef.current) return
    const container = containerRef.current
    const canvas = canvasRef.current
    const maxW = container.clientWidth
    const s = Math.min(maxW / imgEl.naturalWidth, 400 / imgEl.naturalHeight, 1)
    setScale(s)
    canvas.width = imgEl.naturalWidth * s
    canvas.height = imgEl.naturalHeight * s
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height)
  }, [imgEl])

  const pickColor = useCallback(
    (e: React.MouseEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const ctx = canvas.getContext('2d')!
      const pixel = ctx.getImageData(x, y, 1, 1).data
      const r = pixel[0]
      const g = pixel[1]
      const b = pixel[2]
      const hex = rgbToHex(r, g, b)
      const hsl = rgbToHsl(r, g, b)
      const color: PickedColor = {
        hex,
        rgb: `rgb(${r}, ${g}, ${b})`,
        hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
        r,
        g,
        b,
      }
      setCurrentColor(color)
      setHistory((prev) => [color, ...prev.slice(0, 9)])
      setCursorPos({ x, y })
    },
    []
  )

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`Copied: ${text}`)
    })
  }, [])

  const reset = useCallback(() => {
    setFile(null)
    setImgEl(null)
    setCurrentColor(null)
    setHistory([])
    setCursorPos(null)
  }, [])

  return (
    <div className="space-y-6">
      {!file && <Dropzone onFile={handleFile} />}
      {file && (
        <>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <MousePointerClick className="size-4" />
            Click anywhere on the image to pick a color
          </p>

          <div ref={containerRef} className="relative">
            <canvas
              ref={canvasRef}
              className="w-full cursor-crosshair rounded-md border"
              onClick={pickColor}
              onMouseMove={(e) => {
                const rect = canvasRef.current?.getBoundingClientRect()
                if (rect) {
                  setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
                }
              }}
            />
            {/* Magnifier cursor indicator */}
            {cursorPos && (
              <div
                className="pointer-events-none absolute size-8 rounded-full border-2 border-white shadow-lg"
                style={{
                  left: cursorPos.x - 16,
                  top: cursorPos.y - 16,
                  backgroundColor: currentColor?.hex || 'transparent',
                  mixBlendMode: 'difference',
                }}
              />
            )}
          </div>

          {currentColor && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Picked Color</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className="size-20 rounded-lg border shadow-md shrink-0"
                    style={{ backgroundColor: currentColor.hex }}
                  />
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm font-mono bg-muted px-3 py-1.5 rounded">
                        {currentColor.hex}
                      </code>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(currentColor.hex)}>
                        <Copy className="size-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm font-mono bg-muted px-3 py-1.5 rounded">
                        {currentColor.rgb}
                      </code>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(currentColor.rgb)}>
                        <Copy className="size-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm font-mono bg-muted px-3 py-1.5 rounded">
                        {currentColor.hsl}
                      </code>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(currentColor.hsl)}>
                        <Copy className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {history.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Color History (last 10)</Label>
              <div className="flex flex-wrap gap-2">
                {history.map((color, i) => (
                  <button
                    key={`${color.hex}-${i}`}
                    className="group relative flex flex-col items-center gap-1"
                    onClick={() => copyToClipboard(color.hex)}
                  >
                    <div
                      className="size-10 rounded-lg border shadow-sm transition-transform group-hover:scale-110"
                      style={{ backgroundColor: color.hex }}
                      title={color.hex}
                    />
                    <span className="text-xs text-muted-foreground font-mono">
                      {color.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button variant="ghost" onClick={reset}>
            <RotateCcw className="mr-1.5 size-4" />
            Reset
          </Button>
        </>
      )}
    </div>
  )
}
'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import {
  QrCode,
  Barcode,
  Dices,
  ArrowLeftRight,
  DollarSign,
  Clock,
  Palette,
  Copy,
  Download,
  RotateCcw,
  Shuffle,
  RefreshCw,
  ArrowRightLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'

// ============================================================
// 1. QR Code Generator Tool
// ============================================================
export function QrCodeGeneratorTool() {
  const [text, setText] = useState('')
  const [size, setSize] = useState(256)
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M')
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [qrSvg, setQrSvg] = useState<string | null>(null)

  const generate = useCallback(async () => {
    if (!text.trim()) {
      toast.error('Please enter text or URL')
      return
    }
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      })
      setQrDataUrl(dataUrl)

      const svgStr = await QRCode.toString(text, {
        type: 'svg',
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      })
      setQrSvg(svgStr)
      toast.success('QR Code generated!')
    } catch {
      toast.error('Failed to generate QR Code')
    }
  }, [text, size, fgColor, bgColor, errorLevel])

  const downloadPng = () => {
    if (!qrDataUrl) return
    const link = document.createElement('a')
    link.download = 'qrcode.png'
    link.href = qrDataUrl
    link.click()
    toast.success('PNG downloaded')
  }

  const downloadSvg = () => {
    if (!qrSvg) return
    const blob = new Blob([qrSvg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = 'qrcode.svg'
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
    toast.success('SVG downloaded')
  }

  const reset = () => {
    setText('')
    setSize(256)
    setFgColor('#000000')
    setBgColor('#ffffff')
    setErrorLevel('M')
    setQrDataUrl(null)
    setQrSvg(null)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="qr-text">URL or Text</Label>
          <Textarea
            id="qr-text"
            placeholder="Enter URL or text to encode..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Foreground Color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-9 w-14 cursor-pointer rounded border border-input bg-transparent p-1"
              />
              <Input value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="flex-1" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Background Color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-14 cursor-pointer rounded border border-input bg-transparent p-1"
              />
              <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Size: {size}px</Label>
          </div>
          <Slider
            min={128}
            max={512}
            step={16}
            value={[size]}
            onValueChange={([v]) => setSize(v)}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>128px</span>
            <span>512px</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Error Correction Level</Label>
          <Select value={errorLevel} onValueChange={(v) => setErrorLevel(v as 'L' | 'M' | 'Q' | 'H')}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="L">Low (L) - 7% recovery</SelectItem>
              <SelectItem value="M">Medium (M) - 15% recovery</SelectItem>
              <SelectItem value="Q">Quartile (Q) - 25% recovery</SelectItem>
              <SelectItem value="H">High (H) - 30% recovery</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={generate} className="flex-1">
            <QrCode className="mr-2 h-4 w-4" />
            Generate QR Code
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {qrDataUrl && (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <div
              className="rounded-lg border border-border p-4 inline-block"
              style={{ backgroundColor: bgColor }}
            >
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="max-w-full"
                style={{ width: Math.min(size, 320), height: Math.min(size, 320) }}
              />
            </div>
            <div className="flex gap-2 flex-wrap justify-center">
              <Button variant="outline" onClick={downloadPng}>
                <Download className="mr-2 h-4 w-4" />
                Download PNG
              </Button>
              <Button variant="outline" onClick={downloadSvg}>
                <Download className="mr-2 h-4 w-4" />
                Download SVG
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// 2. Barcode Generator Tool (CODE128 Canvas Renderer)
// ============================================================
// CODE128 encoding patterns (value -> bar pattern, each digit is bar width alternating)
const CODE128_PATTERNS: Record<string, string> = {
  '0': '212222', '1': '222122', '2': '222221', '3': '121223', '4': '121322',
  '5': '131222', '6': '122213', '7': '122312', '8': '132212', '9': '221213',
  '10': '221312', '11': '231212', 'A': '112232', 'B': '122132', 'C': '122231',
  'D': '113222', 'E': '123122', 'F': '123221', 'G': '223211', 'H': '221132',
  'I': '221231', 'J': '213212', 'K': '223112', 'L': '312131', 'M': '311222',
  'N': '321122', 'O': '321221', 'P': '312212', 'Q': '322112', 'R': '322211',
  'S': '212123', 'T': '212321', 'U': '232121', 'V': '111323', 'W': '131123',
  'X': '131321', 'Y': '112313', 'Z': '132113', '-': '221113', '.': '111133',
  ' ': '311313', 'BS': '321311', 'HT': '312313', 'LF': '332111', 'CR': '314111',
  'SUB': '221411', 'FNC3': '431111', 'FNC2': '111224', 'SHIFT': '111422',
  'MODA': '121124', 'MODB': '121421', 'MODC': '141122', 'FNC4': '141221',
  'MODA2': '112214', 'MODB2': '112412', 'FNC1': '211214', 'STARTA': '211412',
  'STARTB': '211232', 'STARTC': '2331112',
}

// For simplicity, use a lookup that maps ASCII chars to CODE128B values
function charToCode128B(ch: string): string | null {
  const code = ch.charCodeAt(0)
  if (code === 32) return '0'
  if (code >= 33 && code <= 127) return String(code - 32)
  return null
}

function generateCode128Bars(data: string): number[] {
  // Use CODE128B encoding
  const bars: number[] = []
  // Start code B pattern: 211232
  bars.push(2, 1, 1, 2, 3, 2)
  let checksum = 104 // Start B value
  let pos = 1

  for (let i = 0; i < data.length; i++) {
    const val = charToCode128B(data[i])
    if (!val) continue
    const v = parseInt(val)
    checksum += v * pos
    pos++
    const pattern = CODE128_PATTERNS[val] || '212222'
    for (const c of pattern) {
      bars.push(parseInt(c))
    }
  }

  // Modulo 103 checksum
  checksum = checksum % 103
  const checkVal = String(checksum)
  const checkPattern = CODE128_PATTERNS[checkVal] || '212222'
  for (const c of checkPattern) {
    bars.push(parseInt(c))
  }

  // Stop pattern: 2331112
  bars.push(2, 3, 3, 1, 1, 1, 2)

  return bars
}

export function BarcodeGeneratorTool() {
  const [data, setData] = useState('')
  const [format, setFormat] = useState('CODE128')
  const [barWidth, setBarWidth] = useState(2)
  const [barHeight, setBarHeight] = useState(100)
  const [generated, setGenerated] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const generate = useCallback(() => {
    if (!data.trim()) {
      toast.error('Please enter data to encode')
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return

    // Filter to printable ASCII for CODE128
    const filtered = data.replace(/[^\x20-\x7E]/g, '')
    if (!filtered) {
      toast.error('No valid characters to encode')
      return
    }

    const bars = generateCode128Bars(filtered)
    const quietZone = 10
    const totalWidth = bars.reduce((a, b) => a + b, 0) * barWidth + quietZone * 2
    const totalHeight = barHeight + 30 // extra for text

    canvas.width = totalWidth
    canvas.height = totalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, totalWidth, totalHeight)

    // Draw bars
    let x = quietZone
    let isBar = true
    for (const w of bars) {
      if (isBar) {
        ctx.fillStyle = '#000000'
        ctx.fillRect(x, 0, w * barWidth, barHeight)
      }
      x += w * barWidth
      isBar = !isBar
    }

    // Draw text below
    ctx.fillStyle = '#000000'
    ctx.font = '14px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(filtered, totalWidth / 2, barHeight + 20)

    setGenerated(true)
    toast.success('Barcode generated!')
  }, [data, barWidth, barHeight])

  const downloadPng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'barcode.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
    toast.success('PNG downloaded')
  }

  const reset = () => {
    setData('')
    setFormat('CODE128')
    setBarWidth(2)
    setBarHeight(100)
    setGenerated(false)
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="barcode-data">Data / Text</Label>
          <Input
            id="barcode-data"
            placeholder="Enter text to encode..."
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Format</Label>
          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CODE128">CODE128 (Recommended)</SelectItem>
              <SelectItem value="CODE39">CODE39</SelectItem>
              <SelectItem value="EAN13">EAN-13</SelectItem>
              <SelectItem value="UPC">UPC-A</SelectItem>
            </SelectContent>
          </Select>
          {format !== 'CODE128' && (
            <p className="text-xs text-muted-foreground">
              Note: CODE128 is the only fully implemented format. Other formats will use CODE128 encoding as a visual representation.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Bar Width: {barWidth}px</Label>
            <Slider min={1} max={4} step={0.5} value={[barWidth]} onValueChange={([v]) => setBarWidth(v)} />
          </div>
          <div className="space-y-2">
            <Label>Bar Height: {barHeight}px</Label>
            <Slider min={50} max={200} step={10} value={[barHeight]} onValueChange={([v]) => setBarHeight(v)} />
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={generate} className="flex-1">
            <Barcode className="mr-2 h-4 w-4" />
            Generate Barcode
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {generated && (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <div className="overflow-x-auto max-w-full">
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <Button variant="outline" onClick={downloadPng}>
              <Download className="mr-2 h-4 w-4" />
              Download PNG
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// 3. Random Number Generator Tool
// ============================================================
export function RandomNumberGeneratorTool() {
  const [min, setMin] = useState('1')
  const [max, setMax] = useState('100')
  const [quantity, setQuantity] = useState('10')
  const [uniqueOnly, setUniqueOnly] = useState(true)
  const [sortResults, setSortResults] = useState(false)
  const [results, setResults] = useState<number[]>([])

  const generate = () => {
    const minVal = parseInt(min)
    const maxVal = parseInt(max)
    const qty = parseInt(quantity)

    if (isNaN(minVal) || isNaN(maxVal) || isNaN(qty)) {
      toast.error('Please enter valid numbers')
      return
    }
    if (minVal > maxVal) {
      toast.error('Minimum must be less than or equal to maximum')
      return
    }
    if (qty < 1 || qty > 1000) {
      toast.error('Quantity must be between 1 and 1000')
      return
    }

    if (uniqueOnly) {
      const range = maxVal - minVal + 1
      if (qty > range) {
        toast.error(`Cannot generate ${qty} unique numbers in range ${minVal}-${maxVal} (range size: ${range})`)
        return
      }
    }

    const nums: number[] = []
    const usedSet = new Set<number>()

    while (nums.length < qty) {
      const n = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal
      if (uniqueOnly && usedSet.has(n)) continue
      usedSet.add(n)
      nums.push(n)
    }

    if (sortResults) {
      nums.sort((a, b) => a - b)
    }

    setResults(nums)
    toast.success(`Generated ${qty} random number${qty > 1 ? 's' : ''}!`)
  }

  const copyAll = () => {
    if (results.length === 0) return
    navigator.clipboard.writeText(results.join(', '))
    toast.success('Copied all numbers to clipboard!')
  }

  const reset = () => {
    setMin('1')
    setMax('100')
    setQuantity('10')
    setUniqueOnly(true)
    setSortResults(false)
    setResults([])
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="rng-min">Minimum</Label>
            <Input id="rng-min" type="number" value={min} onChange={(e) => setMin(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rng-max">Maximum</Label>
            <Input id="rng-max" type="number" value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rng-qty">Quantity (1-1000)</Label>
            <Input id="rng-qty" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <Checkbox id="rng-unique" checked={uniqueOnly} onCheckedChange={(v) => setUniqueOnly(!!v)} />
            <Label htmlFor="rng-unique" className="cursor-pointer">Unique numbers only</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="rng-sort" checked={sortResults} onCheckedChange={(v) => setSortResults(!!v)} />
            <Label htmlFor="rng-sort" className="cursor-pointer">Sort results</Label>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={generate} className="flex-1">
            <Dices className="mr-2 h-4 w-4" />
            Generate
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {results.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-medium">
              Results ({results.length} number{results.length > 1 ? 's' : ''})
            </CardTitle>
            <Button variant="outline" size="sm" onClick={copyAll}>
              <Copy className="mr-1 h-3 w-3" />
              Copy All
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
              {results.map((n, i) => (
                <Badge key={i} variant="secondary" className="font-mono text-sm px-3 py-1">
                  {n}
                </Badge>
              ))}
            </div>
            {results.length <= 50 && (
              <p className="mt-3 text-sm text-muted-foreground font-mono break-all">
                {results.join(', ')}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// 4. Unit Converter Tool
// ============================================================
type UnitCategory = 'Length' | 'Weight' | 'Temperature' | 'Volume' | 'Speed' | 'Area'

const unitData: Record<UnitCategory, { name: string; units: string[]; toBase: Record<string, (v: number) => number> }> = {
  Length: {
    name: 'Length',
    units: ['mm', 'cm', 'm', 'km', 'inch', 'foot', 'yard', 'mile'],
    toBase: {
      mm: (v) => v / 1000,
      cm: (v) => v / 100,
      m: (v) => v,
      km: (v) => v * 1000,
      inch: (v) => v * 0.0254,
      foot: (v) => v * 0.3048,
      yard: (v) => v * 0.9144,
      mile: (v) => v * 1609.344,
    },
  },
  Weight: {
    name: 'Weight',
    units: ['mg', 'g', 'kg', 'pound', 'ounce', 'ton'],
    toBase: {
      mg: (v) => v / 1e6,
      g: (v) => v / 1000,
      kg: (v) => v,
      pound: (v) => v * 0.453592,
      ounce: (v) => v * 0.0283495,
      ton: (v) => v * 1000,
    },
  },
  Temperature: {
    name: 'Temperature',
    units: ['Celsius', 'Fahrenheit', 'Kelvin'],
    toBase: {
      Celsius: (v) => v,
      Fahrenheit: (v) => (v - 32) * (5 / 9),
      Kelvin: (v) => v - 273.15,
    },
  },
  Volume: {
    name: 'Volume',
    units: ['ml', 'liter', 'gallon(US)', 'cup', 'tablespoon', 'teaspoon'],
    toBase: {
      ml: (v) => v / 1000,
      liter: (v) => v,
      'gallon(US)': (v) => v * 3.78541,
      cup: (v) => v * 0.236588,
      tablespoon: (v) => v * 0.0147868,
      teaspoon: (v) => v * 0.00492892,
    },
  },
  Speed: {
    name: 'Speed',
    units: ['m/s', 'km/h', 'mph', 'knots'],
    toBase: {
      'm/s': (v) => v,
      'km/h': (v) => v / 3.6,
      mph: (v) => v * 0.44704,
      knots: (v) => v * 0.514444,
    },
  },
  Area: {
    name: 'Area',
    units: ['mm²', 'cm²', 'm²', 'km²', 'inch²', 'foot²', 'acre', 'hectare'],
    toBase: {
      'mm²': (v) => v / 1e6,
      'cm²': (v) => v / 1e4,
      'm²': (v) => v,
      'km²': (v) => v * 1e6,
      'inch²': (v) => v * 0.00064516,
      'foot²': (v) => v * 0.092903,
      acre: (v) => v * 4046.86,
      hectare: (v) => v * 10000,
    },
  },
}

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>('Length')
  const [fromUnit, setFromUnit] = useState('m')
  const [toUnit, setToUnit] = useState('km')
  const [value, setValue] = useState('1')
  const [localCat, setLocalCat] = useState<UnitCategory | null>(null)

  const currentCategory = unitData[category]

  if (category !== localCat) {
    setLocalCat(category)
    setFromUnit(currentCategory.units[0])
    setToUnit(currentCategory.units[1])
    setValue('1')
  }

  const result = useMemo(() => {
    const num = parseFloat(value)
    if (isNaN(num) || !fromUnit || !toUnit) {
      return ''
    }

    const toBaseFn = currentCategory.toBase[fromUnit]
    const toTargetFn = currentCategory.toBase[toUnit]
    if (!toBaseFn || !toTargetFn) return

    let baseValue: number
    let convertedValue: number

    if (category === 'Temperature') {
      // Temperature: convert to Celsius first, then to target
      baseValue = toBaseFn(num)
      // Now convert from Celsius to target
      if (toUnit === 'Celsius') {
        convertedValue = baseValue
      } else if (toUnit === 'Fahrenheit') {
        convertedValue = baseValue * (9 / 5) + 32
      } else {
        convertedValue = baseValue + 273.15
      }
    } else {
      baseValue = toBaseFn(num)
      // Invert the toBase function for the target unit
      // toBase converts FROM unit TO base, so we need to go FROM base TO unit
      // For non-temperature, we can use: baseValue / toBase(1)
      const targetOneInBase = toTargetFn(1)
      convertedValue = baseValue / targetOneInBase
    }

    // Smart formatting
    if (Math.abs(convertedValue) < 0.000001 && convertedValue !== 0) {
      return convertedValue.toExponential(6)
    } else if (Math.abs(convertedValue) >= 1e9) {
      return convertedValue.toExponential(6)
    } else {
      return convertedValue.toPrecision(10).replace(/\.?0+$/, '')
    }
  }, [value, fromUnit, toUnit, category, currentCategory])

  const swapUnits = () => {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as UnitCategory)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(unitData).map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
          <div className="space-y-2">
            <Label>From</Label>
            <Select value={fromUnit} onValueChange={setFromUnit}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currentCategory.units.map((u) => (
                  <SelectItem key={u} value={u}>{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" size="icon" onClick={swapUnits} className="mb-0.5">
            <ArrowRightLeft className="h-4 w-4" />
          </Button>

          <div className="space-y-2">
            <Label>To</Label>
            <Select value={toUnit} onValueChange={setToUnit}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currentCategory.units.map((u) => (
                  <SelectItem key={u} value={u}>{u}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="unit-value">Value</Label>
          <Input
            id="unit-value"
            type="number"
            placeholder="Enter value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </div>

      {result && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                {value} {fromUnit} =
              </p>
              <p className="text-3xl font-bold tracking-tight">
                {result}
              </p>
              <p className="text-sm text-muted-foreground">{toUnit}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// 5. Currency Converter Tool
// ============================================================
const exchangeRates: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.12,
  PKR: 278.5,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.53,
  CHF: 0.88,
  CNY: 7.24,
  AED: 3.67,
  SAR: 3.75,
  BRL: 4.97,
  KRW: 1320.0,
  MXN: 17.15,
}

const currencyNames: Record<string, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  INR: 'Indian Rupee',
  PKR: 'Pakistani Rupee',
  JPY: 'Japanese Yen',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  CHF: 'Swiss Franc',
  CNY: 'Chinese Yuan',
  AED: 'UAE Dirham',
  SAR: 'Saudi Riyal',
  BRL: 'Brazilian Real',
  KRW: 'South Korean Won',
  MXN: 'Mexican Peso',
}

export function CurrencyConverterTool() {
  const [amount, setAmount] = useState('1')
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState('EUR')

  const converted = (() => {
    const num = parseFloat(amount)
    if (isNaN(num)) return ''
    const inUsd = num / exchangeRates[fromCurrency]
    const result = inUsd * exchangeRates[toCurrency]
    return result.toFixed(result < 1 ? 6 : 2)
  })()

  const swap = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currency-amount">Amount</Label>
          <Input
            id="currency-amount"
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
          <div className="space-y-2">
            <Label>From</Label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(exchangeRates).map((c) => (
                  <SelectItem key={c} value={c}>{c} - {currencyNames[c]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" size="icon" onClick={swap} className="mb-0.5">
            <ArrowRightLeft className="h-4 w-4" />
          </Button>

          <div className="space-y-2">
            <Label>To</Label>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(exchangeRates).map((c) => (
                  <SelectItem key={c} value={c}>{c} - {currencyNames[c]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {converted && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                {amount} {fromCurrency} =
              </p>
              <p className="text-3xl font-bold tracking-tight">
                {converted} {toCurrency}
              </p>
              <p className="text-xs text-muted-foreground">
                1 {fromCurrency} = {(exchangeRates[toCurrency] / exchangeRates[fromCurrency]).toFixed(6)} {toCurrency}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
        <p className="text-xs text-amber-600 dark:text-amber-400">
          <strong>Note:</strong> Exchange rates are approximate and for reference only. They are not live rates and should not be used for financial transactions.
        </p>
      </div>
    </div>
  )
}

// ============================================================
// 6. Timezone Converter Tool
// ============================================================
const timezones: Record<string, { label: string; offset: string; utcOffsetMin: number }> = {
  UTC:    { label: 'UTC',                  offset: 'UTC+0',   utcOffsetMin: 0 },
  EST:    { label: 'Eastern Standard Time', offset: 'UTC-5',   utcOffsetMin: -300 },
  CST:    { label: 'Central Standard Time', offset: 'UTC-6',   utcOffsetMin: -360 },
  MST:    { label: 'Mountain Standard Time', offset: 'UTC-7',  utcOffsetMin: -420 },
  PST:    { label: 'Pacific Standard Time',  offset: 'UTC-8',  utcOffsetMin: -480 },
  GMT:    { label: 'Greenwich Mean Time',    offset: 'UTC+0',  utcOffsetMin: 0 },
  CET:    { label: 'Central European Time',  offset: 'UTC+1',  utcOffsetMin: 60 },
  IST:    { label: 'India Standard Time',    offset: 'UTC+5:30', utcOffsetMin: 330 },
  JST:    { label: 'Japan Standard Time',    offset: 'UTC+9',  utcOffsetMin: 540 },
  AEST:   { label: 'Australian Eastern Std', offset: 'UTC+10', utcOffsetMin: 600 },
  HKT:    { label: 'Hong Kong Time',         offset: 'UTC+8',  utcOffsetMin: 480 },
  GST:    { label: 'Gulf Standard Time',     offset: 'UTC+4',  utcOffsetMin: 240 },
  SGT:    { label: 'Singapore Time',         offset: 'UTC+8',  utcOffsetMin: 480 },
  NZST:   { label: 'New Zealand Std Time',   offset: 'UTC+12', utcOffsetMin: 720 },
  BRT:    { label: 'Brasilia Time',          offset: 'UTC-3',  utcOffsetMin: -180 },
}

function minutesToTime(totalMin: number): { hours: number; minutes: number } {
  const h = ((Math.floor(totalMin / 60) % 24) + 24) % 24
  const m = Math.round(totalMin % 60)
  return { hours: h, minutes: m }
}

function formatTime(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function formatDateAtTimezone(utcMs: number, tz: string): string {
  const offset = timezones[tz]?.utcOffsetMin ?? 0
  const local = new Date(utcMs + offset * 60000)
  return local.toISOString().split('T')[0]
}

export function TimeZoneConverterTool() {
  const [hours, setHours] = useState('12')
  const [minutes, setMinutes] = useState('00')
  const [fromTz, setFromTz] = useState('UTC')
  const [toTz, setToTz] = useState('EST')
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const fromOffset = timezones[fromTz]?.utcOffsetMin ?? 0
  const toOffset = timezones[toTz]?.utcOffsetMin ?? 0

  const inputH = parseInt(hours) || 0
  const inputM = parseInt(minutes) || 0
  const inputTotalMin = inputH * 60 + inputM
  const utcTotalMin = inputTotalMin - fromOffset
  const outputTotalMin = utcTotalMin + toOffset
  const { hours: outH, minutes: outM } = minutesToTime(outputTotalMin)

  // Current time in both zones
  const nowUtcMin = now.getUTCHours() * 60 + now.getUTCMinutes()
  const currentFrom = minutesToTime(nowUtcMin + fromOffset)
  const currentTo = minutesToTime(nowUtcMin + toOffset)

  // Date at output timezone
  const dummyUtc = new Date(Date.UTC(2024, 0, 1, 0, 0, 0)).getTime()
  const outputDate = formatDateAtTimezone(dummyUtc, toTz)

  const swap = () => {
    setFromTz(toTz)
    setToTz(fromTz)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Time</Label>
          <div className="flex gap-2 items-center">
            <Input
              type="number"
              min={0}
              max={23}
              placeholder="HH"
              value={hours}
              onChange={(e) => {
                const v = Math.max(0, Math.min(23, parseInt(e.target.value) || 0))
                setHours(String(v))
              }}
              className="w-24 text-center"
            />
            <span className="text-2xl font-bold">:</span>
            <Input
              type="number"
              min={0}
              max={59}
              placeholder="MM"
              value={minutes}
              onChange={(e) => {
                const v = Math.max(0, Math.min(59, parseInt(e.target.value) || 0))
                setMinutes(String(v))
              }}
              className="w-24 text-center"
            />
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
          <div className="space-y-2">
            <Label>From</Label>
            <Select value={fromTz} onValueChange={setFromTz}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(timezones).map(([key, tz]) => (
                  <SelectItem key={key} value={key}>
                    {key} ({tz.offset})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" size="icon" onClick={swap} className="mb-0.5">
            <ArrowRightLeft className="h-4 w-4" />
          </Button>

          <div className="space-y-2">
            <Label>To</Label>
            <Select value={toTz} onValueChange={setToTz}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(timezones).map(([key, tz]) => (
                  <SelectItem key={key} value={key}>
                    {key} ({tz.offset})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="text-center space-y-1">
            <p className="text-sm text-muted-foreground">
              {formatTime(inputH, inputM)} {fromTz} ({timezones[fromTz]?.offset}) =
            </p>
            <p className="text-3xl font-bold tracking-tight">
              {formatTime(outH, outM)}
            </p>
            <p className="text-sm text-muted-foreground">{toTz} ({timezones[toTz]?.offset})</p>
          </div>

          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium">Current Time</p>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">{fromTz}</p>
                <p className="text-lg font-mono font-bold">
                  {formatTime(currentFrom.hours, currentFrom.minutes)}
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">{toTz}</p>
                <p className="text-lg font-mono font-bold">
                  {formatTime(currentTo.hours, currentTo.minutes)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// 7. Color Converter Tool
// ============================================================
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
  if (!m) return null
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) }
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')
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
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360; s /= 100; l /= 100
  let r: number, g: number, b: number
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

function getComplementaryColor(hex: string): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return '#000000'
  return rgbToHex(255 - rgb.r, 255 - rgb.g, 255 - rgb.b)
}

export function ColorConverterTool() {
  const [hex, setHex] = useState('#3b82f6')
  const [r, setR] = useState(59)
  const [g, setG] = useState(130)
  const [b, setB] = useState(246)

  const [h, s, l] = (() => {
    const hsl = rgbToHsl(r, g, b)
    return [hsl.h, hsl.s, hsl.l]
  })()

  const [hslH, setHslH] = useState(h)
  const [hslS, setHslS] = useState(s)
  const [hslL, setHslL] = useState(l)

  const [activeInput, setActiveInput] = useState<'hex' | 'rgb' | 'hsl'>('hex')

  const updateFromHex = (newHex: string) => {
    setHex(newHex)
    setActiveInput('hex')
    const rgb = hexToRgb(newHex)
    if (rgb) {
      setR(rgb.r)
      setG(rgb.g)
      setB(rgb.b)
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
      setHslH(hsl.h)
      setHslS(hsl.s)
      setHslL(hsl.l)
    }
  }

  const updateFromRgb = (newR: number, newG: number, newB: number) => {
    setR(newR)
    setG(newG)
    setB(newB)
    setActiveInput('rgb')
    setHex(rgbToHex(newR, newG, newB))
    const hsl = rgbToHsl(newR, newG, newB)
    setHslH(hsl.h)
    setHslS(hsl.s)
    setHslL(hsl.l)
  }

  const updateFromHsl = (newH: number, newS: number, newL: number) => {
    setHslH(newH)
    setHslS(newS)
    setHslL(newL)
    setActiveInput('hsl')
    const rgb = hslToRgb(newH, newS, newL)
    setR(rgb.r)
    setG(rgb.g)
    setB(rgb.b)
    setHex(rgbToHex(rgb.r, rgb.g, rgb.b))
  }

  const handleHexInput = (val: string) => {
    let v = val.startsWith('#') ? val : '#' + val
    setHex(v)
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      updateFromHex(v)
    }
  }

  const complementary = getComplementaryColor(hex)
  const isValidHex = /^#[0-9a-fA-F]{6}$/.test(hex)

  const copyColor = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`Copied: ${text}`)
  }

  const reset = () => {
    updateFromHex('#3b82f6')
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="hex" onValueChange={(v) => setActiveInput(v as 'hex' | 'rgb' | 'hsl')}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hex">HEX</TabsTrigger>
          <TabsTrigger value="rgb">RGB</TabsTrigger>
          <TabsTrigger value="hsl">HSL</TabsTrigger>
        </TabsList>

        <TabsContent value="hex" className="space-y-4">
          <div className="space-y-2">
            <Label>HEX Color</Label>
            <div className="flex gap-2">
              <Input
                value={hex}
                onChange={(e) => handleHexInput(e.target.value)}
                placeholder="#000000"
                className="flex-1 font-mono"
              />
              <input
                type="color"
                value={isValidHex ? hex : '#000000'}
                onChange={(e) => updateFromHex(e.target.value)}
                className="h-9 w-14 cursor-pointer rounded border border-input bg-transparent p-1"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="rgb" className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>R (Red)</Label>
                <span className="text-muted-foreground font-mono">{r}</span>
              </div>
              <Slider min={0} max={255} step={1} value={[r]} onValueChange={([v]) => updateFromRgb(v, g, b)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>G (Green)</Label>
                <span className="text-muted-foreground font-mono">{g}</span>
              </div>
              <Slider min={0} max={255} step={1} value={[g]} onValueChange={([v]) => updateFromRgb(r, v, b)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>B (Blue)</Label>
                <span className="text-muted-foreground font-mono">{b}</span>
              </div>
              <Slider min={0} max={255} step={1} value={[b]} onValueChange={([v]) => updateFromRgb(r, g, v)} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="hsl" className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>H (Hue)</Label>
                <span className="text-muted-foreground font-mono">{hslH}°</span>
              </div>
              <Slider min={0} max={360} step={1} value={[hslH]} onValueChange={([v]) => updateFromHsl(v, hslS, hslL)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>S (Saturation)</Label>
                <span className="text-muted-foreground font-mono">{hslS}%</span>
              </div>
              <Slider min={0} max={100} step={1} value={[hslS]} onValueChange={([v]) => updateFromHsl(hslH, v, hslL)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <Label>L (Lightness)</Label>
                <span className="text-muted-foreground font-mono">{hslL}%</span>
              </div>
              <Slider min={0} max={100} step={1} value={[hslL]} onValueChange={([v]) => updateFromHsl(hslH, hslS, v)} />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Color Preview */}
      <div className="space-y-4">
        <div
          className="w-full h-32 rounded-xl border border-border shadow-inner"
          style={{ backgroundColor: isValidHex ? hex : '#000000' }}
        />

        {/* All formats display */}
        <div className="grid grid-cols-1 gap-2">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-xs text-muted-foreground">HEX</p>
              <p className="font-mono text-sm font-medium">{hex.toUpperCase()}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => copyColor(hex.toUpperCase())}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-xs text-muted-foreground">RGB</p>
              <p className="font-mono text-sm font-medium">rgb({r}, {g}, {b})</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => copyColor(`rgb(${r}, ${g}, ${b})`)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-xs text-muted-foreground">HSL</p>
              <p className="font-mono text-sm font-medium">hsl({hslH}, {hslS}%, {hslL}%)</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => copyColor(`hsl(${hslH}, ${hslS}%, ${hslL}%)`)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Complementary Color */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Complementary Color</p>
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <div
              className="h-10 w-10 rounded-md border border-border shrink-0"
              style={{ backgroundColor: complementary }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm">{complementary.toUpperCase()}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => copyColor(complementary.toUpperCase())}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Main UtilityTools Container with Tab Navigation
// ============================================================
export function UtilityTools() {
  const tools = [
    { id: 'qrcode', label: 'QR Code', icon: QrCode, component: QrCodeGeneratorTool },
    { id: 'barcode', label: 'Barcode', icon: Barcode, component: BarcodeGeneratorTool },
    { id: 'random', label: 'Random Num', icon: Dices, component: RandomNumberGeneratorTool },
    { id: 'unit', label: 'Unit Conv', icon: ArrowLeftRight, component: UnitConverterTool },
    { id: 'currency', label: 'Currency', icon: DollarSign, component: CurrencyConverterTool },
    { id: 'timezone', label: 'Timezone', icon: Clock, component: TimeZoneConverterTool },
    { id: 'color', label: 'Color', icon: Palette, component: ColorConverterTool },
  ]

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Tabs defaultValue="qrcode" className="w-full">
        <TabsList className="grid w-full grid-cols-4 sm:grid-cols-7 mb-6">
          {tools.map((tool) => (
            <TabsTrigger key={tool.id} value={tool.id} className="text-xs sm:text-sm gap-1.5">
              <tool.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="hidden sm:inline">{tool.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {tools.map((tool) => (
          <TabsContent key={tool.id} value={tool.id}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <tool.icon className="h-5 w-5" />
                  {tool.label === 'Random Num' ? 'Random Number Generator' :
                   tool.label === 'Unit Conv' ? 'Unit Converter' :
                   tool.label === 'QR Code' ? 'QR Code Generator' :
                   tool.label === 'Currency' ? 'Currency Converter' :
                   tool.label === 'Timezone' ? 'Timezone Converter' :
                   tool.label === 'Color' ? 'Color Converter' :
                   'Barcode Generator'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <tool.component />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
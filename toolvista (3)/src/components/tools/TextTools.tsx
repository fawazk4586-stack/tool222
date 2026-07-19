'use client'

import { useState, useMemo, useCallback } from 'react'
import { toast } from 'sonner'
import {
  Copy,
  RotateCcw,
  Type,
  Hash,
  AlignLeft,
  ArrowRightLeft,
  Trash2,
  ShieldCheck,
  FileText,
  RefreshCw,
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
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'

// ─────────────────────────────────────────────
// 1. Word Counter Tool
// ─────────────────────────────────────────────
export function WordCounterTool() {
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    if (!text.trim()) {
      return {
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTime: '0 min',
        speakingTime: '0 min',
      }
    }

    const words = text.trim().split(/\s+/).filter(Boolean).length
    const characters = text.length
    const charactersNoSpaces = text.replace(/\s/g, '').length
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || (text.trim() ? 1 : 0)
    const readingMinutes = Math.ceil(words / 200)
    const speakingMinutes = Math.ceil(words / 130)

    return {
      words,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTime: `${readingMinutes} min`,
      speakingTime: `${speakingMinutes} min`,
    }
  }, [text])

  const statCards = [
    { label: 'Words', value: stats.words, icon: Type },
    { label: 'Characters', value: stats.characters, icon: Hash },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces, icon: Hash },
    { label: 'Sentences', value: stats.sentences, icon: AlignLeft },
    { label: 'Paragraphs', value: stats.paragraphs, icon: FileText },
    { label: 'Reading Time', value: stats.readingTime, icon: RefreshCw },
    { label: 'Speaking Time', value: stats.speakingTime, icon: RefreshCw },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Label htmlFor="word-counter-input" className="text-base font-medium">
          Enter or paste your text
        </Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setText('')
            toast.success('Text cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Clear
        </Button>
      </div>
      <Textarea
        id="word-counter-input"
        placeholder="Start typing or paste your text here..."
        className="min-h-[200px] text-base"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="gap-3 py-4">
            <CardContent className="flex items-center gap-3 px-4">
              <stat.icon className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// 2. Character Counter Tool
// ─────────────────────────────────────────────
export function CharacterCounterTool() {
  const [text, setText] = useState('')

  const counts = useMemo(() => {
    const withSpaces = text.length
    const withoutSpaces = text.replace(/\s/g, '').length
    return { withSpaces, withoutSpaces }
  }, [text])

  const platforms = [
    { name: 'Twitter / X', limit: 280, icon: '𝕏' },
    { name: 'Instagram Caption', limit: 2200, icon: '📷' },
    { name: 'Meta Description', limit: 160, icon: '🔍' },
  ]

  const getProgressColor = (current: number, limit: number) => {
    const pct = (current / limit) * 100
    if (pct > 100) return 'text-red-500'
    if (pct > 80) return 'text-yellow-500'
    return 'text-green-500'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Label htmlFor="char-counter-input" className="text-base font-medium">
          Enter your text
        </Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setText('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Clear
        </Button>
      </div>
      <Textarea
        id="char-counter-input"
        placeholder="Type or paste text here..."
        className="min-h-[150px] text-base"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card className="gap-2 py-4">
          <CardContent className="px-4">
            <p className="text-xs text-muted-foreground">Characters (with spaces)</p>
            <p className="text-2xl font-bold">{counts.withSpaces}</p>
          </CardContent>
        </Card>
        <Card className="gap-2 py-4">
          <CardContent className="px-4">
            <p className="text-xs text-muted-foreground">Characters (without spaces)</p>
            <p className="text-2xl font-bold">{counts.withoutSpaces}</p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-sm font-medium">Platform Limits</h3>
        {platforms.map((platform) => {
          const pct = Math.min((counts.withSpaces / platform.limit) * 100, 100)
          const over = counts.withSpaces > platform.limit
          return (
            <Card key={platform.name} className="gap-3 py-4">
              <CardContent className="space-y-2 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{platform.icon}</span>
                    <span className="text-sm font-medium">{platform.name}</span>
                  </div>
                  <span className={`text-sm font-medium ${getProgressColor(counts.withSpaces, platform.limit)}`}>
                    {counts.withSpaces} / {platform.limit}
                    {over && <Badge variant="destructive" className="ml-2 text-xs">Over</Badge>}
                  </span>
                </div>
                <Progress value={pct} className="h-2" />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// 3. Case Converter Tool
// ─────────────────────────────────────────────
export function CaseConverterTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  const toUpperCase = (t: string) => t.toUpperCase()
  const toLowerCase = (t: string) => t.toLowerCase()
  const toTitleCase = (t: string) =>
    t.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
  const toSentenceCase = (t: string) =>
    t
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())
  const toCamelCase = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
  const toSnakeCase = (t: string) =>
    t
      .replace(/([A-Z])/g, '_$1')
      .replace(/[\s\-]+/g, '_')
      .replace(/^_/, '')
      .toLowerCase()
  const toKebabCase = (t: string) =>
    t
      .replace(/([A-Z])/g, '-$1')
      .replace(/[\s_]+/g, '-')
      .replace(/^-/, '')
      .toLowerCase()
  const toConstantCase = (t: string) =>
    t
      .replace(/([A-Z])/g, '_$1')
      .replace(/[\s\-]+/g, '_')
      .replace(/^_/, '')
      .toUpperCase()

  const conversions = [
    { label: 'UPPERCASE', fn: toUpperCase },
    { label: 'lowercase', fn: toLowerCase },
    { label: 'Title Case', fn: toTitleCase },
    { label: 'Sentence case', fn: toSentenceCase },
    { label: 'camelCase', fn: toCamelCase },
    { label: 'snake_case', fn: toSnakeCase },
    { label: 'kebab-case', fn: toKebabCase },
    { label: 'CONSTANT_CASE', fn: toConstantCase },
  ]

  const handleConvert = (fn: (t: string) => string) => {
    if (!input.trim()) {
      toast.error('Please enter some text first')
      return
    }
    setOutput(fn(input))
  }

  const handleCopy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="case-input" className="text-base font-medium">
              Input
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setInput('')
                setOutput('')
                toast.success('Cleared')
              }}
            >
              <RotateCcw className="mr-1.5 size-4" />
              Reset
            </Button>
          </div>
          <Textarea
            id="case-input"
            placeholder="Enter text to convert..."
            className="min-h-[200px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Output</Label>
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!output}>
              <Copy className="mr-1.5 size-4" />
              Copy
            </Button>
          </div>
          <Textarea
            placeholder="Converted text will appear here..."
            className="min-h-[200px]"
            value={output}
            readOnly
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <Label className="text-sm font-medium">Conversions</Label>
        <div className="flex flex-wrap gap-2">
          {conversions.map((c) => (
            <Button key={c.label} variant="outline" size="sm" onClick={() => handleConvert(c.fn)}>
              <ArrowRightLeft className="mr-1.5 size-3.5" />
              {c.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// 4. Text Cleaner Tool
// ─────────────────────────────────────────────
export function TextCleanerTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [removeExtraSpaces, setRemoveExtraSpaces] = useState(true)
  const [removeBlankLines, setRemoveBlankLines] = useState(true)
  const [removeSpecialChars, setRemoveSpecialChars] = useState(false)
  const [trimEachLine, setTrimEachLine] = useState(true)
  const [removeHtmlTags, setRemoveHtmlTags] = useState(false)

  const handleClean = () => {
    if (!input.trim()) {
      toast.error('Please enter some text first')
      return
    }

    let result = input

    if (removeHtmlTags) {
      result = result.replace(/<[^>]*>/g, '')
    }

    if (trimEachLine) {
      result = result
        .split('\n')
        .map((line) => line.trim())
        .join('\n')
    }

    if (removeExtraSpaces) {
      result = result.replace(/[ \t]+/g, ' ')
    }

    if (removeBlankLines) {
      result = result
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .join('\n')
    }

    if (removeSpecialChars) {
      result = result.replace(/[^a-zA-Z0-9\s.,!?;:'"()\-\n]/g, '')
    }

    setOutput(result)
    toast.success('Text cleaned successfully')
  }

  const handleCopy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="cleaner-input" className="text-base font-medium">
          Input Text
        </Label>
        <Textarea
          id="cleaner-input"
          placeholder="Paste your messy text here..."
          className="min-h-[160px]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <Label className="text-sm font-medium">Cleaning Options</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="opt-spaces"
              checked={removeExtraSpaces}
              onCheckedChange={(v) => setRemoveExtraSpaces(v === true)}
            />
            <Label htmlFor="opt-spaces" className="cursor-pointer text-sm font-normal">
              Remove extra spaces
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="opt-blank"
              checked={removeBlankLines}
              onCheckedChange={(v) => setRemoveBlankLines(v === true)}
            />
            <Label htmlFor="opt-blank" className="cursor-pointer text-sm font-normal">
              Remove blank lines
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="opt-special"
              checked={removeSpecialChars}
              onCheckedChange={(v) => setRemoveSpecialChars(v === true)}
            />
            <Label htmlFor="opt-special" className="cursor-pointer text-sm font-normal">
              Remove special characters
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="opt-trim"
              checked={trimEachLine}
              onCheckedChange={(v) => setTrimEachLine(v === true)}
            />
            <Label htmlFor="opt-trim" className="cursor-pointer text-sm font-normal">
              Trim each line
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="opt-html"
              checked={removeHtmlTags}
              onCheckedChange={(v) => setRemoveHtmlTags(v === true)}
            />
            <Label htmlFor="opt-html" className="cursor-pointer text-sm font-normal">
              Remove HTML tags
            </Label>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleClean}>
          <Trash2 className="mr-1.5 size-4" />
          Clean Text
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setInput('')
            setOutput('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Cleaned Output</Label>
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              <Copy className="mr-1.5 size-4" />
              Copy
            </Button>
          </div>
          <Textarea
            className="min-h-[160px]"
            value={output}
            readOnly
          />
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 5. Duplicate Remover Tool
// ─────────────────────────────────────────────
export function DuplicateRemoverTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [caseSensitive, setCaseSensitive] = useState(true)
  const [sortOutput, setSortOutput] = useState(false)
  const [duplicateCount, setDuplicateCount] = useState(0)

  const handleRemove = () => {
    if (!input.trim()) {
      toast.error('Please enter some text first')
      return
    }

    const lines = input.split('\n')
    const seen = new Set<string>()
    const unique: string[] = []
    let dups = 0

    for (const line of lines) {
      const key = caseSensitive ? line : line.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(line)
      } else {
        dups++
      }
    }

    const result = sortOutput ? [...unique].sort() : unique
    setOutput(result.join('\n'))
    setDuplicateCount(dups)
    toast.success(`Removed ${dups} duplicate${dups !== 1 ? 's' : ''}`)
  }

  const handleCopy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="dup-input" className="text-base font-medium">
            Input (one item per line)
          </Label>
          <Textarea
            id="dup-input"
            placeholder="Paste text with duplicate lines..."
            className="min-h-[200px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Output</Label>
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!output}>
              <Copy className="mr-1.5 size-4" />
              Copy
            </Button>
          </div>
          <Textarea
            placeholder="Unique lines will appear here..."
            className="min-h-[200px]"
            value={output}
            readOnly
          />
        </div>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <Label className="text-sm font-medium">Options</Label>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="dup-case"
              checked={caseSensitive}
              onCheckedChange={(v) => setCaseSensitive(v === true)}
            />
            <Label htmlFor="dup-case" className="cursor-pointer text-sm font-normal">
              Case-sensitive
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="dup-sort"
              checked={sortOutput}
              onCheckedChange={(v) => setSortOutput(v === true)}
            />
            <Label htmlFor="dup-sort" className="cursor-pointer text-sm font-normal">
              Sort output
            </Label>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleRemove}>
          <Trash2 className="mr-1.5 size-4" />
          Remove Duplicates
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setInput('')
            setOutput('')
            setDuplicateCount(0)
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
        {duplicateCount > 0 && (
          <Badge variant="secondary" className="ml-auto">
            {duplicateCount} duplicate{duplicateCount !== 1 ? 's' : ''} found
          </Badge>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// 6. Text Reverser Tool
// ─────────────────────────────────────────────
const upsideDownMap: Record<string, string> = {
  a: '\u0250', b: 'q', c: '\u0254', d: 'p', e: '\u01DD', f: '\u025F',
  g: '\u0253', h: '\u0265', i: '\u0131', j: '\u027E', k: '\u029E',
  l: 'l', m: '\u026F', n: 'u', o: 'o', p: 'd', q: 'b', r: '\u0279',
  s: 's', t: '\u0287', u: 'n', v: '\u028C', w: '\u028D', x: 'x',
  y: '\u028E', z: 'z',
  A: '\u2200', B: '\u15FA', C: '\u0186', D: '\u15E1', E: '\u018E',
  F: '\u2132', G: '\u2141', H: 'H', I: 'I', J: '\u017F', K: '\u22CA',
  L: '\u2142', M: 'W', N: 'N', O: 'O', P: '\u0500', Q: '\u038C',
  R: '\u1D1A', S: 'S', T: '\u22A5', U: '\u2229', V: '\u039B',
  W: 'M', X: 'X', Y: '\u2144', Z: 'Z',
  '1': '\u0196', '2': '\u1105', '3': '\u0190', '4': '\u3123',
  '5': '\u03DB', '6': '9', '7': '\u3125', '8': '8', '9': '6',
  '0': '0', '.': '\u02D9', ',': '\'', '\'': ',', '"': ',,',
  '`': ',', '?': '\u00BF', '!': '\u00A1', '(': ')', ')': '(',
  '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
  '&': '\u214B', '_': '\u203E', ' ': ' ',
}

function toUpsideDown(text: string): string {
  return text
    .split('')
    .map((ch) => upsideDownMap[ch] ?? ch)
    .reverse()
    .join('')
}

export function TextReverserTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  const handleReverse = useCallback(
    (mode: string) => {
      if (!input.trim()) {
        toast.error('Please enter some text first')
        return
      }

      let result = ''
      switch (mode) {
        case 'characters':
          result = input.split('').reverse().join('')
          break
        case 'words':
          result = input.split(/\s+/).reverse().join(' ')
          break
        case 'lines':
          result = input.split('\n').reverse().join('\n')
          break
        case 'upsidedown':
          result = toUpsideDown(input)
          break
        default:
          result = input
      }

      setOutput(result)
      toast.success('Text reversed')
    },
    [input]
  )

  const handleCopy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="reverse-input" className="text-base font-medium">
              Input
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setInput('')
                setOutput('')
                toast.success('Cleared')
              }}
            >
              <RotateCcw className="mr-1.5 size-4" />
              Clear
            </Button>
          </div>
          <Textarea
            id="reverse-input"
            placeholder="Enter text to reverse..."
            className="min-h-[200px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Output</Label>
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!output}>
              <Copy className="mr-1.5 size-4" />
              Copy
            </Button>
          </div>
          <Textarea
            placeholder="Reversed text will appear here..."
            className="min-h-[200px]"
            value={output}
            readOnly
          />
        </div>
      </div>

      <Separator />

      <Tabs defaultValue="characters" onValueChange={(v) => handleReverse(v)}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="characters">Reverse Characters</TabsTrigger>
          <TabsTrigger value="words">Reverse Words</TabsTrigger>
          <TabsTrigger value="lines">Reverse Lines</TabsTrigger>
          <TabsTrigger value="upsidedown">Upside Down</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}

// ─────────────────────────────────────────────
// 7. Lorem Ipsum Generator Tool
// ─────────────────────────────────────────────
const LOREM_PARAGRAPHS = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper.',
  'Aenean ultricies mi vitae est. Mauris placerat eleifend leo. Quisque sit amet est et sapien ullamcorper pharetra. Vestibulum erat wisi, condimentum sed, commodo vitae, ornare sit amet, wisi.',
  'Curabitur blandit tempus porttitor. Nullam quis risus eget urna mollis ornare vel eu leo. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus.',
  'Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Aenean lacinia bibendum nulla sed consectetur.',
  'Maecenas sed diam eget risus varius blandit sit amet non magna. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.',
  'Etiam porta sem malesuada magna mollis euismod. Cras mattis consectetur purus sit amet fermentum. Donec ullamcorper nulla non metus auctor fringilla. Fusce dapibus, tellus ac cursus commodo.',
]

const LOREM_WORDS = LOREM_PARAGRAPHS.join(' ').split(/\s+/)

const LOREM_SENTENCES = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.',
  'Pellentesque habitant morbi tristique senectus et netus et malesuada fames.',
  'Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet.',
  'Aenean ultricies mi vitae est, mauris placerat eleifend leo.',
  'Curabitur blandit tempus porttitor, nullam quis risus eget urna mollis.',
  'Praesent commodo cursus magna, vel scelerisque nisl consectetur et.',
  'Maecenas sed diam eget risus varius blandit sit amet non magna.',
  'Etiam porta sem malesuada magna mollis euismod.',
  'Integer posuere erat a ante venenatis dapibus posuere velit aliquet.',
  'Morbi leo risus, porta ac consectetur ac, vestibulum at eros.',
  'Donec ullamcorper nulla non metus auctor fringilla.',
]

export function LoremIpsumGeneratorTool() {
  const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs')
  const [count, setCount] = useState(3)
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [output, setOutput] = useState('')

  const handleGenerate = () => {
    let result = ''

    if (type === 'paragraphs') {
      const paras: string[] = []
      for (let i = 0; i < count; i++) {
        paras.push(LOREM_PARAGRAPHS[i % LOREM_PARAGRAPHS.length])
      }
      result = paras.join('\n\n')
    } else if (type === 'sentences') {
      const sents: string[] = []
      for (let i = 0; i < count; i++) {
        sents.push(LOREM_SENTENCES[i % LOREM_SENTENCES.length])
      }
      result = sents.join(' ')
    } else {
      const words: string[] = []
      for (let i = 0; i < count; i++) {
        words.push(LOREM_WORDS[i % LOREM_WORDS.length])
      }
      result = words.join(' ')
    }

    if (!startWithLorem) {
      // Remove the first "Lorem ipsum dolor sit amet," or "Lorem ipsum" words
      result = result.replace(/^Lorem ipsum[\w,]*/i, '').trim()
      result = result.charAt(0).toUpperCase() + result.slice(1)
    }

    setOutput(result)
    toast.success(`Generated ${count} ${type}`)
  }

  const handleCopy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as 'paragraphs' | 'sentences' | 'words')}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paragraphs">Paragraphs</SelectItem>
              <SelectItem value="sentences">Sentences</SelectItem>
              <SelectItem value="words">Words</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Count (1-50)</Label>
          <Input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value))))}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <Checkbox
            id="lorem-start"
            checked={startWithLorem}
            onCheckedChange={(v) => setStartWithLorem(v === true)}
          />
          <Label htmlFor="lorem-start" className="cursor-pointer text-sm font-normal">
            Start with &quot;Lorem ipsum...&quot;
          </Label>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleGenerate}>
          <FileText className="mr-1.5 size-4" />
          Generate
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setOutput('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Clear
        </Button>
      </div>

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Generated Text</Label>
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              <Copy className="mr-1.5 size-4" />
              Copy
            </Button>
          </div>
          <Textarea className="min-h-[200px]" value={output} readOnly />
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 8. Password Generator Tool
// ─────────────────────────────────────────────
const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
}

function getStrengthLabel(length: number, options: { uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean }): { label: string; color: string; percent: number } {
  const diversity = [options.uppercase, options.lowercase, options.numbers, options.symbols].filter(Boolean).length

  if (length < 8 || diversity <= 1) return { label: 'Weak', color: 'bg-red-500', percent: 25 }
  if (length < 12 || diversity <= 2) return { label: 'Medium', color: 'bg-yellow-500', percent: 50 }
  if (length < 16 || diversity <= 3) return { label: 'Strong', color: 'bg-green-500', percent: 75 }
  return { label: 'Very Strong', color: 'bg-emerald-600', percent: 100 }
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16)
  const [uppercase, setUppercase] = useState(true)
  const [lowercase, setLowercase] = useState(true)
  const [numbers, setNumbers] = useState(true)
  const [symbols, setSymbols] = useState(false)
  const [password, setPassword] = useState('')

  const handleGenerate = () => {
    if (!uppercase && !lowercase && !numbers && !symbols) {
      toast.error('Select at least one character type')
      return
    }

    let charset = ''
    if (uppercase) charset += CHAR_SETS.uppercase
    if (lowercase) charset += CHAR_SETS.lowercase
    if (numbers) charset += CHAR_SETS.numbers
    if (symbols) charset += CHAR_SETS.symbols

    const array = new Uint32Array(length)
    crypto.getRandomValues(array)
    const result = Array.from(array, (v) => charset[v % charset.length]).join('')
    setPassword(result)
    toast.success('Password generated')
  }

  const handleCopy = () => {
    if (!password) return
    navigator.clipboard.writeText(password)
    toast.success('Password copied to clipboard')
  }

  const strength = getStrengthLabel(length, { uppercase, lowercase, numbers, symbols })

  return (
    <div className="space-y-6">
      {/* Password display */}
      <div className="space-y-2">
        <Label className="text-base font-medium">Generated Password</Label>
        <div className="flex gap-2">
          <Input
            className="font-mono text-lg tracking-wider"
            value={password}
            readOnly
            placeholder="Click Generate to create a password"
          />
          <Button variant="outline" size="icon" onClick={handleCopy} disabled={!password}>
            <Copy className="size-4" />
          </Button>
        </div>
      </div>

      {/* Strength indicator */}
      {password && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Strength</span>
            <Badge
              variant="secondary"
              className={`${strength.color} text-white border-0`}
            >
              {strength.label}
            </Badge>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all ${strength.color}`}
              style={{ width: `${strength.percent}%` }}
            />
          </div>
        </div>
      )}

      <Separator />

      {/* Length slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Password Length: {length}</Label>
        </div>
        <Slider
          value={[length]}
          onValueChange={(v) => setLength(v[0])}
          min={4}
          max={128}
          step={1}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>4</span>
          <span>128</span>
        </div>
      </div>

      {/* Character options */}
      <div className="space-y-3 rounded-lg border p-4">
        <Label className="text-sm font-medium">Character Types</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="pw-upper"
              checked={uppercase}
              onCheckedChange={(v) => setUppercase(v === true)}
            />
            <Label htmlFor="pw-upper" className="cursor-pointer text-sm font-normal">
              Uppercase (A-Z)
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="pw-lower"
              checked={lowercase}
              onCheckedChange={(v) => setLowercase(v === true)}
            />
            <Label htmlFor="pw-lower" className="cursor-pointer text-sm font-normal">
              Lowercase (a-z)
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="pw-numbers"
              checked={numbers}
              onCheckedChange={(v) => setNumbers(v === true)}
            />
            <Label htmlFor="pw-numbers" className="cursor-pointer text-sm font-normal">
              Numbers (0-9)
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="pw-symbols"
              checked={symbols}
              onCheckedChange={(v) => setSymbols(v === true)}
            />
            <Label htmlFor="pw-symbols" className="cursor-pointer text-sm font-normal">
              Symbols (!@#$%...)
            </Label>
          </div>
        </div>
      </div>

      <Button onClick={handleGenerate} className="w-full sm:w-auto">
        <ShieldCheck className="mr-1.5 size-4" />
        Generate Password
      </Button>
    </div>
  )
}
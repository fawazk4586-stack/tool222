'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import {
  Copy,
  Trash2,
  Braces,
  ShieldCheck,
  FileCode,
  Palette,
  FileJson,
  Minimize2,
  Type,
  ArrowRightLeft,
  Link,
  Unlock,
  Hash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function copyText(text: string) {
  navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
}

function clearFields(setter: (v: string) => void, ...rest: ((v: string) => void)[]) {
  setter('');
  rest.forEach((s) => s(''));
  toast.info('Cleared');
}

async function computeHash(algorithm: string, message: string): Promise<string> {
  if (algorithm === 'MD5') {
    return md5(message);
  }
  const algo = algorithm.replace('-', '').toLowerCase() as 'sha1' | 'sha256' | 'sha512';
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest(algo, msgBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* Simple MD5 implementation (no external lib) */
function md5(input: string): string {
  function safeAdd(x: number, y: number) {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  }
  function bitRotateLeft(num: number, cnt: number) {
    return (num << cnt) | (num >>> (32 - cnt));
  }
  function md5cmn(q: number, a: number, b: number, x: number, s: number, t: number) {
    return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
  }
  function md5ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function md5gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function md5hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function md5ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn(c ^ (b | ~d), a, b, x, s, t);
  }

  function binlMD5(x: number[], len: number) {
    x[len >> 5] |= 0x80 << len % 32;
    x[(((len + 64) >>> 9) << 4) + 14] = len;
    let a = 1732584193;
    let b = -271733879;
    let c = -1732584194;
    let d = 271733878;
    for (let i = 0; i < x.length; i += 16) {
      const olda = a, oldb = b, oldc = c, oldd = d;
      a = md5ff(a, b, c, d, x[i] || 0, 7, -680876936);
      d = md5ff(d, a, b, c, x[i + 1] || 0, 12, -389564586);
      c = md5ff(c, d, a, b, x[i + 2] || 0, 17, 606105819);
      b = md5ff(b, c, d, a, x[i + 3] || 0, 22, -1044525330);
      a = md5ff(a, b, c, d, x[i + 4] || 0, 7, -176418897);
      d = md5ff(d, a, b, c, x[i + 5] || 0, 12, 1200080426);
      c = md5ff(c, d, a, b, x[i + 6] || 0, 17, -1473231341);
      b = md5ff(b, c, d, a, x[i + 7] || 0, 22, -45705983);
      a = md5ff(a, b, c, d, x[i + 8] || 0, 7, 1770035416);
      d = md5ff(d, a, b, c, x[i + 9] || 0, 12, -1958414417);
      c = md5ff(c, d, a, b, x[i + 10] || 0, 17, -42063);
      b = md5ff(b, c, d, a, x[i + 11] || 0, 22, -1990404162);
      a = md5ff(a, b, c, d, x[i + 12] || 0, 7, 1804603682);
      d = md5ff(d, a, b, c, x[i + 13] || 0, 12, -40341101);
      c = md5ff(c, d, a, b, x[i + 14] || 0, 17, -1502002290);
      b = md5ff(b, c, d, a, x[i + 15] || 0, 22, 1236535329);
      a = md5gg(a, b, c, d, x[i + 1] || 0, 5, -165796510);
      d = md5gg(d, a, b, c, x[i + 6] || 0, 9, -1069501632);
      c = md5gg(c, d, a, b, x[i + 11] || 0, 14, 643717713);
      b = md5gg(b, c, d, a, x[i + 0] || 0, 20, -373897302);
      a = md5gg(a, b, c, d, x[i + 5] || 0, 5, -701558691);
      d = md5gg(d, a, b, c, x[i + 10] || 0, 9, 38016083);
      c = md5gg(c, d, a, b, x[i + 15] || 0, 14, -660478335);
      b = md5gg(b, c, d, a, x[i + 4] || 0, 20, -405537848);
      a = md5gg(a, b, c, d, x[i + 9] || 0, 5, 568446438);
      d = md5gg(d, a, b, c, x[i + 14] || 0, 9, -1019803690);
      c = md5gg(c, d, a, b, x[i + 3] || 0, 14, -187363961);
      b = md5gg(b, c, d, a, x[i + 8] || 0, 20, 1163531501);
      a = md5gg(a, b, c, d, x[i + 13] || 0, 5, -1444681467);
      d = md5gg(d, a, b, c, x[i + 2] || 0, 9, -51403784);
      c = md5gg(c, d, a, b, x[i + 7] || 0, 14, 1735328473);
      b = md5gg(b, c, d, a, x[i + 12] || 0, 20, -1926607734);
      a = md5hh(a, b, c, d, x[i + 5] || 0, 4, -378558);
      d = md5hh(d, a, b, c, x[i + 8] || 0, 11, -2022574463);
      c = md5hh(c, d, a, b, x[i + 11] || 0, 16, 1839030562);
      b = md5hh(b, c, d, a, x[i + 14] || 0, 23, -35309556);
      a = md5hh(a, b, c, d, x[i + 1] || 0, 4, -1530992060);
      d = md5hh(d, a, b, c, x[i + 4] || 0, 11, 1272893353);
      c = md5hh(c, d, a, b, x[i + 7] || 0, 16, -155497632);
      b = md5hh(b, c, d, a, x[i + 10] || 0, 23, -1094730640);
      a = md5hh(a, b, c, d, x[i + 13] || 0, 4, 681279174);
      d = md5hh(d, a, b, c, x[i + 0] || 0, 11, -358537222);
      c = md5hh(c, d, a, b, x[i + 3] || 0, 16, -722521979);
      b = md5hh(b, c, d, a, x[i + 6] || 0, 23, 76029189);
      a = md5hh(a, b, c, d, x[i + 9] || 0, 4, -640364487);
      d = md5hh(d, a, b, c, x[i + 12] || 0, 11, -421815835);
      c = md5hh(c, d, a, b, x[i + 15] || 0, 16, 530742520);
      b = md5hh(b, c, d, a, x[i + 2] || 0, 23, -995338651);
      a = md5ii(a, b, c, d, x[i] || 0, 6, -198630844);
      d = md5ii(d, a, b, c, x[i + 7] || 0, 10, 1126891415);
      c = md5ii(c, d, a, b, x[i + 14] || 0, 15, -1416354905);
      b = md5ii(b, c, d, a, x[i + 5] || 0, 21, -57434055);
      a = md5ii(a, b, c, d, x[i + 12] || 0, 6, 1700485571);
      d = md5ii(d, a, b, c, x[i + 3] || 0, 10, -1894986606);
      c = md5ii(c, d, a, b, x[i + 10] || 0, 15, -1051523);
      b = md5ii(b, c, d, a, x[i + 1] || 0, 21, -2054922799);
      a = md5ii(a, b, c, d, x[i + 8] || 0, 6, 1873313359);
      d = md5ii(d, a, b, c, x[i + 15] || 0, 10, -30611744);
      c = md5ii(c, d, a, b, x[i + 6] || 0, 15, -1560198380);
      b = md5ii(b, c, d, a, x[i + 13] || 0, 21, 1309151649);
      a = md5ii(a, b, c, d, x[i + 4] || 0, 6, -145523070);
      d = md5ii(d, a, b, c, x[i + 11] || 0, 10, -1120210379);
      c = md5ii(c, d, a, b, x[i + 2] || 0, 15, 718787259);
      b = md5ii(b, c, d, a, x[i + 9] || 0, 21, -343485551);
      a = safeAdd(a, olda);
      b = safeAdd(b, oldb);
      c = safeAdd(c, oldc);
      d = safeAdd(d, oldd);
    }
    return [a, b, c, d];
  }

  function str2binl(str: string): number[] {
    const bin: number[] = [];
    const mask = (1 << 8) - 1;
    for (let i = 0; i < str.length * 8; i += 8) {
      bin[i >> 5] |= (str.charCodeAt(i / 8) & mask) << i % 32;
    }
    return bin;
  }

  function binl2hex(binarray: number[]): string {
    const hexTab = '0123456789abcdef';
    let str = '';
    for (let i = 0; i < binarray.length * 4; i++) {
      str +=
        hexTab.charAt((binarray[i >> 2] >> ((i % 4) * 8 + 4)) & 0xf) +
        hexTab.charAt((binarray[i >> 2] >> ((i % 4) * 8)) & 0xf);
    }
    return str;
  }

  // Encode to UTF-8
  const utf8 = unescape(encodeURIComponent(input));
  return binl2hex(binlMD5(str2binl(utf8), utf8.length * 8));
}

/* ------------------------------------------------------------------ */
/*  Tool wrapper styles                                                */
/* ------------------------------------------------------------------ */

function ToolCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

function ActionRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

/* ------------------------------------------------------------------ */
/*  1. JSON Formatter Tool                                             */
/* ------------------------------------------------------------------ */

export function JsonFormatterTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
      toast.success('JSON formatted successfully');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Invalid JSON';
      setError(msg);
      setOutput('');
      toast.error('Invalid JSON');
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError('');
      toast.success('JSON minified successfully');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Invalid JSON';
      setError(msg);
      setOutput('');
      toast.error('Invalid JSON');
    }
  };

  return (
    <ToolCard title="JSON Formatter" icon={Braces}>
      <div className="space-y-2">
        <Label>Input JSON</Label>
        <Textarea
          placeholder='{"key": "value"}'
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={format}>Format</Button>
        <Button variant="outline" onClick={minify}>
          Minify
        </Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput, setError)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => copyText(output)}
          >
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  2. JSON Validator Tool                                             */
/* ------------------------------------------------------------------ */

export function JsonValidatorTool() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [errorPos, setErrorPos] = useState('');

  const validate = () => {
    if (!input.trim()) {
      toast.error('Please enter JSON to validate');
      return;
    }
    try {
      JSON.parse(input);
      setResult('valid');
      setErrorMsg('');
      setErrorPos('');
      toast.success('JSON is valid!');
    } catch (e: unknown) {
      const err = e instanceof Error ? e.message : 'Invalid JSON';
      setResult('invalid');
      setErrorMsg(err);
      const match = err.match(/position\s+(\d+)/i);
      setErrorPos(match ? `Near position ${match[1]}` : '');
      toast.error('JSON is invalid');
    }
  };

  return (
    <ToolCard title="JSON Validator" icon={ShieldCheck}>
      <div className="space-y-2">
        <Label>Input JSON</Label>
        <Textarea
          placeholder='{"key": "value"}'
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={validate}>Validate</Button>
        <Button variant="outline" onClick={() => { clearFields(setInput); setResult('idle'); }}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {result === 'valid' && (
        <div className="flex items-center gap-2 rounded-md border border-green-500/50 bg-green-500/10 p-4">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span className="font-medium text-green-600 dark:text-green-400">
            Valid JSON
          </span>
        </div>
      )}
      {result === 'invalid' && (
        <div className="space-y-2 rounded-md border border-destructive/50 bg-destructive/10 p-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="font-medium text-destructive">Invalid JSON</span>
          </div>
          <p className="text-sm text-destructive/80">{errorMsg}</p>
          {errorPos && (
            <p className="text-xs text-muted-foreground">{errorPos}</p>
          )}
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  3. HTML Formatter Tool                                             */
/* ------------------------------------------------------------------ */

function formatHtml(html: string): string {
  let formatted = '';
  let indent = 0;
  const tab = '  ';

  // Remove existing whitespace between tags
  const cleaned = html.replace(/>\s+</g, '><').trim();

  // Split by tags
  const tokens = cleaned.match(/(<[^>]+>|[^<]+)/g) || [];

  const selfClosing = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);

  for (const token of tokens) {
    if (token.match(/^<\/\w/)) {
      // Closing tag
      indent = Math.max(0, indent - 1);
      formatted += tab.repeat(indent) + token + '\n';
    } else if (token.match(/^<\w[^>]*\/>/)) {
      // Self-closing tag
      formatted += tab.repeat(indent) + token + '\n';
    } else if (token.match(/^<\w/)) {
      // Opening tag
      const tagName = (token.match(/^<(\w+)/) || [])[1] || '';
      formatted += tab.repeat(indent) + token + '\n';
      if (!selfClosing.has(tagName.toLowerCase()) && !token.endsWith('/>')) {
        indent++;
      }
    } else {
      // Text content
      const trimmed = token.trim();
      if (trimmed) {
        formatted += tab.repeat(indent) + trimmed + '\n';
      }
    }
  }

  return formatted.trim();
}

export function HtmlFormatterTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const format = () => {
    setOutput(formatHtml(input));
    toast.success('HTML formatted successfully');
  };

  return (
    <ToolCard title="HTML Formatter" icon={FileCode}>
      <div className="space-y-2">
        <Label>Input HTML</Label>
        <Textarea
          placeholder="<div><p>Hello</p></div>"
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={format}>Format</Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  4. CSS Formatter Tool                                              */
/* ------------------------------------------------------------------ */

function formatCss(css: string): string {
  let formatted = '';
  let indent = 0;
  const tab = '  ';

  // Remove extra whitespace
  const cleaned = css.replace(/\s+/g, ' ').trim();

  let i = 0;
  while (i < cleaned.length) {
    if (cleaned[i] === '{') {
      formatted += ' {\n';
      indent++;
      i++;
      // Skip whitespace after {
      while (i < cleaned.length && cleaned[i] === ' ') i++;
    } else if (cleaned[i] === '}') {
      indent = Math.max(0, indent - 1);
      formatted += tab.repeat(indent) + '}\n';
      i++;
      while (i < cleaned.length && cleaned[i] === ' ') i++;
    } else if (cleaned[i] === ';') {
      formatted += ';\n' + tab.repeat(indent);
      i++;
      while (i < cleaned.length && cleaned[i] === ' ') i++;
    } else {
      formatted += cleaned[i];
      i++;
    }
  }

  return formatted.trim();
}

export function CssFormatterTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const format = () => {
    setOutput(formatCss(input));
    toast.success('CSS formatted successfully');
  };

  return (
    <ToolCard title="CSS Formatter" icon={Palette}>
      <div className="space-y-2">
        <Label>Input CSS</Label>
        <Textarea
          placeholder=".class{color:red;font-size:16px}"
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={format}>Format</Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  5. JS Formatter Tool                                               */
/* ------------------------------------------------------------------ */

function formatJs(code: string): string {
  let formatted = '';
  let indent = 0;
  const tab = '  ';
  const lines = code.split('\n');

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    let line = lines[lineIdx].trim();
    if (!line) {
      formatted += '\n';
      continue;
    }

    // Count opening braces
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;

    // If line starts with }, decrease indent first
    if (line.startsWith('}')) {
      indent = Math.max(0, indent - 1);
    }

    formatted += tab.repeat(indent) + line + '\n';

    // Increase indent for opening braces (net after closing)
    const netOpen = opens - closes;
    if (netOpen > 0) {
      indent += netOpen;
    }
  }

  return formatted.trim();
}

export function JsFormatterTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const format = () => {
    setOutput(formatJs(input));
    toast.success('JS formatted successfully');
  };

  return (
    <ToolCard title="JavaScript Formatter" icon={FileJson}>
      <div className="space-y-2">
        <Label>Input JavaScript</Label>
        <Textarea
          placeholder="function hello(){console.log('hi');}"
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={format}>Format</Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  6. HTML Minifier Tool                                              */
/* ------------------------------------------------------------------ */

function minifyHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')     // Remove comments
    .replace(/>\s+</g, '><')             // Remove whitespace between tags
    .replace(/\s{2,}/g, ' ')            // Collapse whitespace
    .replace(/^\s+|\s+$/gm, '')          // Trim lines
    .replace(/\n/g, '')                  // Remove newlines
    .trim();
}

export function HtmlMinifierTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [savings, setSavings] = useState('');

  const minify = () => {
    const result = minifyHtml(input);
    setOutput(result);
    const origSize = new Blob([input]).size;
    const newSize = new Blob([result]).size;
    if (origSize > 0) {
      const pct = ((1 - newSize / origSize) * 100).toFixed(1);
      setSavings(`Size reduced by ${pct}% (${origSize} → ${newSize} bytes)`);
    }
    toast.success('HTML minified successfully');
  };

  return (
    <ToolCard title="HTML Minifier" icon={Minimize2}>
      <div className="space-y-2">
        <Label>Input HTML</Label>
        <Textarea
          placeholder="<div>  <p>Hello  World</p>  </div>"
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={minify}>Minify</Button>
        <Button variant="outline" onClick={() => { clearFields(setInput, setOutput); setSavings(''); }}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {savings && (
        <Badge variant="secondary" className="text-xs">
          {savings}
        </Badge>
      )}
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  7. CSS Minifier Tool                                               */
/* ------------------------------------------------------------------ */

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')    // Remove comments
    .replace(/\s*([{}:;,])\s*/g, '$1')   // Remove spaces around special chars
    .replace(/;\s*}/g, '}')              // Remove last semicolons
    .replace(/\s+/g, ' ')                // Collapse whitespace
    .trim();
}

export function CssMinifierTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [savings, setSavings] = useState('');

  const minify = () => {
    const result = minifyCss(input);
    setOutput(result);
    const origSize = new Blob([input]).size;
    const newSize = new Blob([result]).size;
    if (origSize > 0) {
      const pct = ((1 - newSize / origSize) * 100).toFixed(1);
      setSavings(`Size reduced by ${pct}% (${origSize} → ${newSize} bytes)`);
    }
    toast.success('CSS minified successfully');
  };

  return (
    <ToolCard title="CSS Minifier" icon={Minimize2}>
      <div className="space-y-2">
        <Label>Input CSS</Label>
        <Textarea
          placeholder=".class { color: red; font-size: 16px; }"
          className="min-h-[150px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={minify}>Minify</Button>
        <Button variant="outline" onClick={() => { clearFields(setInput, setOutput); setSavings(''); }}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {savings && (
        <Badge variant="secondary" className="text-xs">
          {savings}
        </Badge>
      )}
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[150px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  8. Base64 Encoder Tool                                             */
/* ------------------------------------------------------------------ */

export function Base64EncoderTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const encode = () => {
    try {
      const result = btoa(unescape(encodeURIComponent(input)));
      setOutput(result);
      toast.success('Encoded to Base64');
    } catch {
      toast.error('Failed to encode input');
    }
  };

  const decode = () => {
    try {
      const result = decodeURIComponent(escape(atob(input)));
      setOutput(result);
      toast.success('Decoded from Base64');
    } catch {
      toast.error('Invalid Base64 string');
    }
  };

  return (
    <ToolCard title="Base64 Encoder" icon={Type}>
      <div className="space-y-2">
        <Label>Input Text</Label>
        <Textarea
          placeholder="Enter text to encode/decode..."
          className="min-h-[120px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={encode}>Encode</Button>
        <Button variant="outline" onClick={decode}>
          Decode
        </Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[120px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  9. Base64 Decoder Tool                                             */
/* ------------------------------------------------------------------ */

export function Base64DecoderTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const decode = () => {
    try {
      // Handle URL-safe Base64
      let cleaned = input.replace(/-/g, '+').replace(/_/g, '/');
      // Add padding if needed
      const pad = cleaned.length % 4;
      if (pad) {
        cleaned += '='.repeat(4 - pad);
      }
      const result = decodeURIComponent(escape(atob(cleaned)));
      setOutput(result);
      setError('');
      toast.success('Decoded from Base64');
    } catch {
      setError('Invalid Base64 string. Please check your input.');
      setOutput('');
      toast.error('Failed to decode Base64');
    }
  };

  const encode = () => {
    try {
      const result = btoa(unescape(encodeURIComponent(input)));
      setOutput(result);
      setError('');
      toast.success('Encoded to Base64');
    } catch {
      setError('Failed to encode input');
      setOutput('');
      toast.error('Failed to encode');
    }
  };

  return (
    <ToolCard title="Base64 Decoder" icon={ArrowRightLeft}>
      <div className="space-y-2">
        <Label htmlFor="b64-input">Input Base64</Label>
        <Textarea
          id="b64-input"
          placeholder="SGVsbG8gV29ybGQ="
          className="min-h-[120px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Supports both standard and URL-safe Base64
        </p>
      </div>
      <ActionRow>
        <Button onClick={decode}>Decode</Button>
        <Button variant="outline" onClick={encode}>
          Encode
        </Button>
        <Button variant="outline" onClick={() => { clearFields(setInput, setOutput); setError(''); }}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Textarea
            className="min-h-[120px] font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  10. URL Encoder Tool                                               */
/* ------------------------------------------------------------------ */

export function UrlEncoderTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const encode = () => {
    try {
      const result = encodeURIComponent(input);
      setOutput(result);
      toast.success('URL encoded');
    } catch {
      toast.error('Failed to encode URL');
    }
  };

  const decode = () => {
    try {
      const result = decodeURIComponent(input);
      setOutput(result);
      toast.success('URL decoded');
    } catch {
      toast.error('Invalid encoded URL string');
    }
  };

  return (
    <ToolCard title="URL Encoder" icon={Link}>
      <div className="space-y-2">
        <Label>Input</Label>
        <Input
          placeholder="https://example.com/path?q=hello world&lang=en"
          className="font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={encode}>Encode</Button>
        <Button variant="outline" onClick={decode}>
          Decode
        </Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Input
            className="font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  11. URL Decoder Tool                                               */
/* ------------------------------------------------------------------ */

export function UrlDecoderTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const decode = () => {
    try {
      const result = decodeURIComponent(input);
      setOutput(result);
      setError('');
      toast.success('URL decoded');
    } catch {
      setError('Invalid percent-encoded string');
      setOutput('');
      toast.error('Failed to decode URL');
    }
  };

  const encode = () => {
    try {
      const result = encodeURIComponent(input);
      setOutput(result);
      setError('');
      toast.success('URL encoded');
    } catch {
      setError('Failed to encode');
      setOutput('');
      toast.error('Failed to encode URL');
    }
  };

  return (
    <ToolCard title="URL Decoder" icon={Unlock}>
      <div className="space-y-2">
        <Label>Encoded URL</Label>
        <Input
          placeholder="https%3A%2F%2Fexample.com%2Fpath%3Fq%3Dhello%20world"
          className="font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={decode}>Decode</Button>
        <Button variant="outline" onClick={encode}>
          Encode
        </Button>
        <Button variant="outline" onClick={() => { clearFields(setInput, setOutput); setError(''); }}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {output && (
        <div className="space-y-2">
          <Label>Output</Label>
          <Input
            className="font-mono text-sm"
            value={output}
            readOnly
          />
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  12. Hash Generator Tool                                            */
/* ------------------------------------------------------------------ */

export function HashGeneratorTool() {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState('SHA-256');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!input) {
      toast.error('Please enter text to hash');
      return;
    }
    setLoading(true);
    try {
      const hash = await computeHash(algorithm, input);
      setOutput(hash);
      toast.success(`${algorithm} hash generated`);
    } catch {
      toast.error('Failed to generate hash');
    }
    setLoading(false);
  };

  return (
    <ToolCard title="Hash Generator" icon={Hash}>
      <div className="space-y-2">
        <Label>Input Text</Label>
        <Textarea
          placeholder="Enter text to hash..."
          className="min-h-[100px] font-mono text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Algorithm</Label>
        <Select value={algorithm} onValueChange={setAlgorithm}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MD5">MD5</SelectItem>
            <SelectItem value="SHA-1">SHA-1</SelectItem>
            <SelectItem value="SHA-256">SHA-256</SelectItem>
            <SelectItem value="SHA-512">SHA-512</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ActionRow>
        <Button onClick={generate} disabled={loading}>
          {loading ? 'Generating...' : 'Generate'}
        </Button>
        <Button variant="outline" onClick={() => clearFields(setInput, setOutput)}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
      {output && (
        <div className="space-y-2">
          <Label>
            {algorithm} Hash
          </Label>
          <div className="rounded-md border bg-muted/50 p-3">
            <code className="break-all text-xs font-mono">{output}</code>
          </div>
          <Button variant="outline" size="sm" onClick={() => copyText(output)}>
            <Copy className="mr-1 h-3.5 w-3.5" /> Copy
          </Button>
        </div>
      )}
    </ToolCard>
  );
}
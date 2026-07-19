'use client';

import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Copy,
  Trash2,
  Tags,
  Bot,
  Globe,
  Search,
  FileJson,
  Share2,
  LinkIcon,
  Plus,
  X,
  Eye,
  AlertTriangle,
  Info,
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
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function copyText(text: string) {
  navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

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

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="space-y-2">
      <div className="max-h-[300px] overflow-auto rounded-md border bg-muted/50 p-3">
        <pre className="whitespace-pre-wrap break-all text-xs font-mono">
          {code}
        </pre>
      </div>
      <Button variant="outline" size="sm" onClick={() => copyText(code)}>
        <Copy className="mr-1 h-3.5 w-3.5" /> Copy
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  1. Meta Tag Generator Tool                                         */
/* ------------------------------------------------------------------ */

export function MetaTagGeneratorTool() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [author, setAuthor] = useState('');
  const [viewport, setViewport] = useState('width=device-width, initial-scale=1');
  const [includeOG, setIncludeOG] = useState(true);
  const [includeTwitter, setIncludeTwitter] = useState(true);
  const [output, setOutput] = useState('');

  const generate = () => {
    if (!title && !description) {
      toast.error('Please fill in at least a title or description');
      return;
    }

    const lines: string[] = [];
    if (title) {
      lines.push(`<meta name="title" content="${escapeHtml(title)}" />`);
    }
    if (description) {
      lines.push(`<meta name="description" content="${escapeHtml(description)}" />`);
    }
    if (keywords) {
      lines.push(`<meta name="keywords" content="${escapeHtml(keywords)}" />`);
    }
    if (author) {
      lines.push(`<meta name="author" content="${escapeHtml(author)}" />`);
    }
    lines.push(`<meta name="viewport" content="${escapeHtml(viewport)}" />`);

    if (includeOG) {
      lines.push('');
      lines.push('<!-- Open Graph / Facebook -->');
      lines.push(`<meta property="og:type" content="website" />`);
      if (title) lines.push(`<meta property="og:title" content="${escapeHtml(title)}" />`);
      if (description) lines.push(`<meta property="og:description" content="${escapeHtml(description)}" />`);
      lines.push('<meta property="og:url" content="YOUR_URL" />');
      lines.push('<meta property="og:image" content="YOUR_IMAGE_URL" />');
    }

    if (includeTwitter) {
      lines.push('');
      lines.push('<!-- Twitter -->');
      lines.push('<meta name="twitter:card" content="summary_large_image" />');
      if (title) lines.push(`<meta name="twitter:title" content="${escapeHtml(title)}" />`);
      if (description) lines.push(`<meta name="twitter:description" content="${escapeHtml(description)}" />`);
      lines.push('<meta name="twitter:image" content="YOUR_IMAGE_URL" />');
    }

    setOutput(lines.join('\n'));
    toast.success('Meta tags generated');
  };

  const clear = () => {
    setTitle('');
    setDescription('');
    setKeywords('');
    setAuthor('');
    setOutput('');
    toast.info('Cleared');
  };

  return (
    <ToolCard title="Meta Tag Generator" icon={Tags}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="mt-title">Title</Label>
            <span className={`text-xs ${title.length > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {title.length}/60
            </span>
          </div>
          <Input
            id="mt-title"
            placeholder="My Page Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="mt-author">Author</Label>
          </div>
          <Input
            id="mt-author"
            placeholder="Author Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="mt-desc">Description</Label>
          <span className={`text-xs ${description.length > 160 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {description.length}/160
          </span>
        </div>
        <Textarea
          id="mt-desc"
          placeholder="A brief description of your page..."
          className="min-h-[80px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mt-kw">Keywords (comma-separated)</Label>
        <Input
          id="mt-kw"
          placeholder="seo, tools, generator"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mt-vp">Viewport</Label>
        <Input
          id="mt-vp"
          value={viewport}
          onChange={(e) => setViewport(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <Switch checked={includeOG} onCheckedChange={setIncludeOG} id="mt-og" />
          <Label htmlFor="mt-og" className="cursor-pointer">Open Graph</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={includeTwitter} onCheckedChange={setIncludeTwitter} id="mt-tw" />
          <Label htmlFor="mt-tw" className="cursor-pointer">Twitter Card</Label>
        </div>
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button variant="outline" onClick={clear}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {output && <CodeBlock code={output} />}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  2. Robots.txt Generator Tool                                       */
/* ------------------------------------------------------------------ */

interface RobotsRule {
  id: string;
  userAgent: string;
  paths: { type: 'Allow' | 'Disallow'; path: string }[];
}

export function RobotsTxtGeneratorTool() {
  const [rules, setRules] = useState<RobotsRule[]>([
    { id: '1', userAgent: '*', paths: [] },
  ]);
  const [sitemapUrl, setSitemapUrl] = useState('');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [output, setOutput] = useState('');

  const addRule = () => {
    setRules([...rules, { id: Date.now().toString(), userAgent: '*', paths: [] }]);
  };

  const removeRule = (id: string) => {
    if (rules.length > 1) {
      setRules(rules.filter((r) => r.id !== id));
    }
  };

  const updateAgent = (id: string, agent: string) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, userAgent: agent } : r)));
  };

  const addPath = (ruleId: string, type: 'Allow' | 'Disallow') => {
    setRules(
      rules.map((r) =>
        r.id === ruleId ? { ...r, paths: [...r.paths, { type, path: '' }] } : r
      )
    );
  };

  const updatePath = (ruleId: string, idx: number, path: string) => {
    setRules(
      rules.map((r) =>
        r.id === ruleId
          ? {
              ...r,
              paths: r.paths.map((p, i) => (i === idx ? { ...p, path } : p)),
            }
          : r
      )
    );
  };

  const removePath = (ruleId: string, idx: number) => {
    setRules(
      rules.map((r) =>
        r.id === ruleId
          ? { ...r, paths: r.paths.filter((_, i) => i !== idx) }
          : r
      )
    );
  };

  const generate = () => {
    const lines: string[] = [];

    for (const rule of rules) {
      if (rule.paths.length === 0 && !crawlDelay) continue;
      lines.push(`User-agent: ${rule.userAgent}`);
      for (const p of rule.paths) {
        if (p.path) {
          lines.push(`${p.type}: ${p.path}`);
        }
      }
      if (crawlDelay && rule.userAgent === '*') {
        lines.push(`Crawl-delay: ${crawlDelay}`);
      }
      lines.push('');
    }

    if (sitemapUrl) {
      lines.push(`Sitemap: ${sitemapUrl}`);
    }

    setOutput(lines.join('\n'));
    toast.success('robots.txt generated');
  };

  return (
    <ToolCard title="Robots.txt Generator" icon={Bot}>
      <div className="space-y-4">
        {rules.map((rule, rIdx) => (
          <div key={rule.id} className="rounded-md border p-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Rule {rIdx + 1}</Label>
              {rules.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => removeRule(rule.id)}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">User-agent</Label>
              <Select value={rule.userAgent} onValueChange={(v) => updateAgent(rule.id, v)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="*">*</SelectItem>
                  <SelectItem value="Googlebot">Googlebot</SelectItem>
                  <SelectItem value="Bingbot">Bingbot</SelectItem>
                  <SelectItem value="Slurp">Slurp (Yahoo)</SelectItem>
                  <SelectItem value="DuckDuckBot">DuckDuckBot</SelectItem>
                  <SelectItem value="Baiduspider">Baiduspider</SelectItem>
                  <SelectItem value="YandexBot">YandexBot</SelectItem>
                  <SelectItem value="facebot">facebot</SelectItem>
                  <SelectItem value="ia_archiver">ia_archiver</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Paths</Label>
              {rule.paths.map((p, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2">
                  <Select
                    value={p.type}
                    onValueChange={(v: 'Allow' | 'Disallow') => {
                      setRules(
                        rules.map((r) =>
                          r.id === rule.id
                            ? { ...r, paths: r.paths.map((pp, i) => (i === pIdx ? { ...pp, type: v } : pp)) }
                            : r
                        )
                      );
                    }}
                  >
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Allow">Allow</SelectItem>
                      <SelectItem value="Disallow">Disallow</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="/path/"
                    className="flex-1"
                    value={p.path}
                    onChange={(e) => updatePath(rule.id, pIdx, e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removePath(rule.id, pIdx)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => addPath(rule.id, 'Allow')}>
                  <Plus className="mr-1 h-3 w-3" /> Allow
                </Button>
                <Button variant="outline" size="sm" onClick={() => addPath(rule.id, 'Disallow')}>
                  <Plus className="mr-1 h-3 w-3" /> Disallow
                </Button>
              </div>
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addRule}>
          <Plus className="mr-1 h-3 w-3" /> Add Rule
        </Button>
      </div>

      <Separator />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="rt-sitemap">Sitemap URL</Label>
          <Input
            id="rt-sitemap"
            placeholder="https://example.com/sitemap.xml"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rt-crawl">Crawl-delay (seconds)</Label>
          <Input
            id="rt-crawl"
            placeholder="10"
            type="number"
            value={crawlDelay}
            onChange={(e) => setCrawlDelay(e.target.value)}
          />
        </div>
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button
          variant="outline"
          onClick={() => {
            setRules([{ id: '1', userAgent: '*', paths: [] }]);
            setSitemapUrl('');
            setCrawlDelay('');
            setOutput('');
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {output && <CodeBlock code={output} />}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  3. Sitemap Generator Tool                                          */
/* ------------------------------------------------------------------ */

interface SitemapEntry {
  id: string;
  url: string;
  priority: string;
  changefreq: string;
}

export function SitemapGeneratorTool() {
  const [entries, setEntries] = useState<SitemapEntry[]>([
    { id: '1', url: '', priority: '0.8', changefreq: 'weekly' },
  ]);
  const [output, setOutput] = useState('');

  const addEntry = () => {
    setEntries([...entries, { id: Date.now().toString(), url: '', priority: '0.8', changefreq: 'weekly' }]);
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter((e) => e.id !== id));
    }
  };

  const updateEntry = (id: string, field: keyof Omit<SitemapEntry, 'id'>, value: string) => {
    setEntries(entries.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

  const today = new Date().toISOString().split('T')[0];

  const generate = () => {
    const validEntries = entries.filter((e) => e.url.trim());
    if (validEntries.length === 0) {
      toast.error('Please add at least one URL');
      return;
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...validEntries.map(
        (e) =>
          `  <url>\n    <loc>${escapeHtml(e.url.trim())}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
      ),
      '</urlset>',
    ].join('\n');

    setOutput(xml);
    toast.success('Sitemap generated');
  };

  return (
    <ToolCard title="Sitemap Generator" icon={Globe}>
      <div className="space-y-3">
        {entries.map((entry, idx) => (
          <div key={entry.id} className="rounded-md border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">URL {idx + 1}</span>
              {entries.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => removeEntry(entry.id)}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <Input
              placeholder="https://example.com/page"
              value={entry.url}
              onChange={(e) => updateEntry(entry.id, 'url', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Priority</Label>
                <Select value={entry.priority} onValueChange={(v) => updateEntry(entry.id, 'priority', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['1.0', '0.9', '0.8', '0.7', '0.6', '0.5', '0.4', '0.3', '0.2', '0.1'].map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Change Frequency</Label>
                <Select value={entry.changefreq} onValueChange={(v) => updateEntry(entry.id, 'changefreq', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="always">Always</SelectItem>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addEntry}>
          <Plus className="mr-1 h-3 w-3" /> Add URL
        </Button>
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button
          variant="outline"
          onClick={() => {
            setEntries([{ id: '1', url: '', priority: '0.8', changefreq: 'weekly' }]);
            setOutput('');
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {output && <CodeBlock code={output} />}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  4. SERP Preview Tool                                               */
/* ------------------------------------------------------------------ */

export function SerpPreviewTool() {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const truncatedTitle = title.length > 60 ? title.slice(0, 57) + '...' : title || 'Page Title';
  const truncatedDesc =
    description.length > 160 ? description.slice(0, 157) + '...' : description || 'Page description will appear here.';

  const displayUrl = url || 'https://www.example.com/page';
  const domain = (() => {
    try {
      return new URL(url || 'https://www.example.com/page').hostname;
    } catch {
      return 'www.example.com';
    }
  })();

  return (
    <ToolCard title="SERP Preview" icon={Eye}>
      <div className="space-y-2">
        <Label htmlFor="sp-url">Page URL</Label>
        <Input
          id="sp-url"
          placeholder="https://www.example.com/my-page"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="font-mono text-sm"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="sp-title">Title Tag</Label>
          <div className="flex items-center gap-1.5">
            {title.length > 60 && (
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            )}
            <span className={`text-xs ${title.length > 60 ? 'text-amber-500 font-medium' : 'text-muted-foreground'}`}>
              {title.length}/60
            </span>
          </div>
        </div>
        <Input
          id="sp-title"
          placeholder="My Awesome Page Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {title.length > 60 && (
          <p className="text-xs text-amber-500">Title may be truncated in search results.</p>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="sp-desc">Meta Description</Label>
          <div className="flex items-center gap-1.5">
            {description.length > 160 && (
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            )}
            <span className={`text-xs ${description.length > 160 ? 'text-amber-500 font-medium' : 'text-muted-foreground'}`}>
              {description.length}/160
            </span>
          </div>
        </div>
        <Textarea
          id="sp-desc"
          placeholder="A compelling description of your page that encourages clicks..."
          className="min-h-[80px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {description.length > 160 && (
          <p className="text-xs text-amber-500">Description may be truncated in search results.</p>
        )}
      </div>

      <Separator />

      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Google Preview</p>
        <div className="rounded-lg border bg-background p-4 max-w-[600px]">
          <div className="space-y-1">
            <p className="text-xl leading-snug text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer truncate">
              {truncatedTitle}
            </p>
            <p className="text-sm text-[#006621] dark:text-[#bdc1c6] truncate">
              {displayUrl}
            </p>
            <p className="text-sm text-[#545454] dark:text-[#bdc1c6] leading-relaxed line-clamp-2">
              {truncatedDesc}
            </p>
          </div>
        </div>
      </div>

      <ActionRow>
        <Button
          variant="outline"
          onClick={() => {
            setUrl('');
            setTitle('');
            setDescription('');
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  5. Keyword Density Checker Tool                                    */
/* ------------------------------------------------------------------ */

interface KeywordResult {
  word: string;
  count: number;
  density: number;
}

export function KeywordDensityCheckerTool() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<KeywordResult[]>([]);
  const [totalWords, setTotalWords] = useState(0);
  const [analyzed, setAnalyzed] = useState(false);

  const analyze = () => {
    if (!input.trim()) {
      toast.error('Please enter content to analyze');
      return;
    }

    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'is', 'it', 'as', 'be', 'was', 'are',
      'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
      'could', 'should', 'may', 'might', 'shall', 'can', 'this', 'that',
      'these', 'those', 'i', 'you', 'he', 'she', 'we', 'they', 'me',
      'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our',
      'their', 'what', 'which', 'who', 'whom', 'when', 'where', 'why',
      'how', 'not', 'no', 'so', 'if', 'up', 'out', 'about', 'into',
      'over', 'after', 'all', 'also', 'just', 'than', 'then', 'very',
    ]);

    const words = input.toLowerCase().match(/\b[a-z']+\b/g) || [];
    setTotalWords(words.length);

    const freq: Record<string, number> = {};
    for (const word of words) {
      if (word.length > 1 && !stopWords.has(word)) {
        freq[word] = (freq[word] || 0) + 1;
      }
    }

    const sorted = Object.entries(freq)
      .map(([word, count]) => ({
        word,
        count,
        density: (count / words.length) * 100,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    setResults(sorted);
    setAnalyzed(true);
    toast.success('Analysis complete');
  };

  return (
    <ToolCard title="Keyword Density Checker" icon={Search}>
      <div className="space-y-2">
        <Label>Content to Analyze</Label>
        <Textarea
          placeholder="Paste your article or page content here..."
          className="min-h-[150px]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <ActionRow>
        <Button onClick={analyze}>Analyze</Button>
        <Button
          variant="outline"
          onClick={() => {
            setInput('');
            setResults([]);
            setTotalWords(0);
            setAnalyzed(false);
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {analyzed && (
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <Badge variant="secondary">Total words: {totalWords}</Badge>
            <Badge variant="secondary">Keywords found: {results.length}</Badge>
          </div>

          {results.length > 0 ? (
            <div className="overflow-auto rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-2 text-left font-medium">#</th>
                    <th className="px-3 py-2 text-left font-medium">Keyword</th>
                    <th className="px-3 py-2 text-right font-medium">Count</th>
                    <th className="px-3 py-2 text-right font-medium">Density</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r.word} className="border-b last:border-0">
                      <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                      <td className="px-3 py-2 font-medium">{r.word}</td>
                      <td className="px-3 py-2 text-right">{r.count}</td>
                      <td className="px-3 py-2 text-right">{r.density.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No significant keywords found (common words are excluded).
            </p>
          )}
        </div>
      )}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  6. Schema Generator Tool                                           */
/* ------------------------------------------------------------------ */

type SchemaType = 'Article' | 'Product' | 'FAQ' | 'LocalBusiness' | 'Person';

interface SchemaFields {
  [key: string]: string;
}

const schemaDefaults: Record<SchemaType, SchemaFields> = {
  Article: {
    headline: '',
    description: '',
    image: '',
    authorName: '',
    publisherName: '',
    datePublished: '',
    dateModified: '',
  },
  Product: {
    name: '',
    description: '',
    image: '',
    brand: '',
    price: '',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
  },
  FAQ: {
    question1: '',
    answer1: '',
    question2: '',
    answer2: '',
    question3: '',
    answer3: '',
  },
  LocalBusiness: {
    name: '',
    description: '',
    streetAddress: '',
    addressLocality: '',
    addressRegion: '',
    postalCode: '',
    telephone: '',
    url: '',
  },
  Person: {
    name: '',
    jobTitle: '',
    url: '',
    email: '',
    telephone: '',
    image: '',
    sameAs: '',
  },
};

function buildSchema(type: SchemaType, fields: SchemaFields): string {
  let schema: Record<string, unknown>;

  switch (type) {
    case 'Article':
      schema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: fields.headline,
        description: fields.description,
        image: fields.image,
        author: { '@type': 'Person', name: fields.authorName },
        publisher: {
          '@type': 'Organization',
          name: fields.publisherName,
        },
        datePublished: fields.datePublished,
        dateModified: fields.dateModified || fields.datePublished,
      };
      break;
    case 'Product':
      schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: fields.name,
        description: fields.description,
        image: fields.image,
        brand: { '@type': 'Brand', name: fields.brand },
        offers: {
          '@type': 'Offer',
          price: fields.price,
          priceCurrency: fields.priceCurrency,
          availability: fields.availability,
        },
      };
      break;
    case 'FAQ': {
      const faqs: { '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }[] = [];
      for (let i = 1; i <= 3; i++) {
        const q = fields[`question${i}`];
        const a = fields[`answer${i}`];
        if (q && a) {
          faqs.push({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          });
        }
      }
      schema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs,
      };
      break;
    }
    case 'LocalBusiness':
      schema = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: fields.name,
        description: fields.description,
        address: {
          '@type': 'PostalAddress',
          streetAddress: fields.streetAddress,
          addressLocality: fields.addressLocality,
          addressRegion: fields.addressRegion,
          postalCode: fields.postalCode,
        },
        telephone: fields.telephone,
        url: fields.url,
      };
      break;
    case 'Person':
      schema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: fields.name,
        jobTitle: fields.jobTitle,
        url: fields.url,
        email: fields.email,
        telephone: fields.telephone,
        image: fields.image,
        sameAs: fields.sameAs ? fields.sameAs.split(',').map((s) => s.trim()) : [],
      };
      break;
  }

  return JSON.stringify(schema, null, 2);
}

function getSchemaLabels(type: SchemaType): { key: string; label: string; type?: string }[] {
  switch (type) {
    case 'Article':
      return [
        { key: 'headline', label: 'Headline' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image', label: 'Image URL' },
        { key: 'authorName', label: 'Author Name' },
        { key: 'publisherName', label: 'Publisher Name' },
        { key: 'datePublished', label: 'Date Published', type: 'date' },
        { key: 'dateModified', label: 'Date Modified', type: 'date' },
      ];
    case 'Product':
      return [
        { key: 'name', label: 'Product Name' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image', label: 'Image URL' },
        { key: 'brand', label: 'Brand' },
        { key: 'price', label: 'Price' },
        { key: 'priceCurrency', label: 'Currency' },
      ];
    case 'FAQ':
      return [
        { key: 'question1', label: 'Question 1' },
        { key: 'answer1', label: 'Answer 1', type: 'textarea' },
        { key: 'question2', label: 'Question 2' },
        { key: 'answer2', label: 'Answer 2', type: 'textarea' },
        { key: 'question3', label: 'Question 3' },
        { key: 'answer3', label: 'Answer 3', type: 'textarea' },
      ];
    case 'LocalBusiness':
      return [
        { key: 'name', label: 'Business Name' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'streetAddress', label: 'Street Address' },
        { key: 'addressLocality', label: 'City' },
        { key: 'addressRegion', label: 'State/Region' },
        { key: 'postalCode', label: 'Postal Code' },
        { key: 'telephone', label: 'Phone' },
        { key: 'url', label: 'Website URL' },
      ];
    case 'Person':
      return [
        { key: 'name', label: 'Full Name' },
        { key: 'jobTitle', label: 'Job Title' },
        { key: 'url', label: 'Website URL' },
        { key: 'email', label: 'Email' },
        { key: 'telephone', label: 'Phone' },
        { key: 'image', label: 'Photo URL' },
        { key: 'sameAs', label: 'Social Profiles (comma-separated)' },
      ];
  }
}

export function SchemaGeneratorTool() {
  const [schemaType, setSchemaType] = useState<SchemaType>('Article');
  const [fields, setFields] = useState<SchemaFields>(schemaDefaults.Article);
  const [output, setOutput] = useState('');

  const handleTypeChange = (type: SchemaType) => {
    setSchemaType(type);
    setFields(schemaDefaults[type]);
    setOutput('');
  };

  const updateField = (key: string, value: string) => {
    setFields({ ...fields, [key]: value });
  };

  const generate = () => {
    const schema = buildSchema(schemaType, fields);
    const wrapped = `<script type="application/ld+json">\n${schema}\n</script>`;
    setOutput(wrapped);
    toast.success('Schema markup generated');
  };

  const labels = getSchemaLabels(schemaType);

  return (
    <ToolCard title="Schema Generator" icon={FileJson}>
      <div className="space-y-2">
        <Label>Schema Type</Label>
        <Select value={schemaType} onValueChange={(v) => handleTypeChange(v as SchemaType)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Article">Article</SelectItem>
            <SelectItem value="Product">Product</SelectItem>
            <SelectItem value="FAQ">FAQ</SelectItem>
            <SelectItem value="LocalBusiness">LocalBusiness</SelectItem>
            <SelectItem value="Person">Person</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {labels.map(({ key, label, type }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`schema-${key}`}>{label}</Label>
            {type === 'textarea' ? (
              <Textarea
                id={`schema-${key}`}
                placeholder={label}
                className="min-h-[60px] text-sm"
                value={fields[key]}
                onChange={(e) => updateField(key, e.target.value)}
              />
            ) : (
              <Input
                id={`schema-${key}`}
                type={type || 'text'}
                placeholder={label}
                value={fields[key]}
                onChange={(e) => updateField(key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button
          variant="outline"
          onClick={() => {
            setFields(schemaDefaults[schemaType]);
            setOutput('');
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {output && <CodeBlock code={output} />}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  7. Open Graph Generator Tool                                       */
/* ------------------------------------------------------------------ */

export function OpenGraphGeneratorTool() {
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [ogUrl, setOgUrl] = useState('');
  const [ogType, setOgType] = useState('website');
  const [ogSiteName, setOgSiteName] = useState('');
  const [output, setOutput] = useState('');

  const generate = () => {
    if (!ogTitle) {
      toast.error('Please fill in at least the og:title');
      return;
    }

    const lines: string[] = [
      '<!-- Open Graph Meta Tags -->',
      `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`,
    ];
    if (ogDescription) lines.push(`<meta property="og:description" content="${escapeHtml(ogDescription)}" />`);
    if (ogImage) lines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
    if (ogUrl) lines.push(`<meta property="og:url" content="${escapeHtml(ogUrl)}" />`);
    lines.push(`<meta property="og:type" content="${escapeHtml(ogType)}" />`);
    if (ogSiteName) lines.push(`<meta property="og:site_name" content="${escapeHtml(ogSiteName)}" />`);

    setOutput(lines.join('\n'));
    toast.success('Open Graph tags generated');
  };

  const clear = () => {
    setOgTitle('');
    setOgDescription('');
    setOgImage('');
    setOgUrl('');
    setOgType('website');
    setOgSiteName('');
    setOutput('');
    toast.info('Cleared');
  };

  return (
    <ToolCard title="Open Graph Generator" icon={Share2}>
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="og-title">og:title</Label>
          <Input
            id="og-title"
            placeholder="My Page Title"
            value={ogTitle}
            onChange={(e) => setOgTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="og-desc">og:description</Label>
          <Textarea
            id="og-desc"
            placeholder="A brief description..."
            className="min-h-[70px]"
            value={ogDescription}
            onChange={(e) => setOgDescription(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="og-image">og:image</Label>
            <Input
              id="og-image"
              placeholder="https://example.com/image.jpg"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="og-url">og:url</Label>
            <Input
              id="og-url"
              placeholder="https://example.com/page"
              value={ogUrl}
              onChange={(e) => setOgUrl(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>og:type</Label>
            <Select value={ogType} onValueChange={setOgType}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="article">Article</SelectItem>
                <SelectItem value="video.movie">Video</SelectItem>
                <SelectItem value="music.song">Music</SelectItem>
                <SelectItem value="book">Book</SelectItem>
                <SelectItem value="profile">Profile</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="og-site">og:site_name</Label>
            <Input
              id="og-site"
              placeholder="My Website"
              value={ogSiteName}
              onChange={(e) => setOgSiteName(e.target.value)}
            />
          </div>
        </div>
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button variant="outline" onClick={clear}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {/* Social Preview Card */}
      {ogTitle && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Social Preview</p>
          <div className="max-w-[500px] rounded-lg border bg-background overflow-hidden">
            {ogImage ? (
              <div className="aspect-[1.91/1] w-full bg-muted flex items-center justify-center overflow-hidden">
                <img
                  src={ogImage}
                  alt="OG preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div className="aspect-[1.91/1] w-full bg-muted flex items-center justify-center text-muted-foreground text-sm">
                No image set
              </div>
            )}
            <div className="p-3 space-y-0.5">
              <p className="text-xs text-muted-foreground uppercase truncate">
                {ogSiteName || ogUrl ? new URL(ogUrl || 'https://example.com').hostname : 'example.com'}
              </p>
              <p className="font-semibold text-sm leading-tight line-clamp-2">
                {ogTitle}
              </p>
              {ogDescription && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {ogDescription}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {output && <CodeBlock code={output} />}
    </ToolCard>
  );
}

/* ------------------------------------------------------------------ */
/*  8. Canonical Tag Generator Tool                                    */
/* ------------------------------------------------------------------ */

export function CanonicalTagGeneratorTool() {
  const [url, setUrl] = useState('');
  const [output, setOutput] = useState('');
  const [showOutput, setShowOutput] = useState(false);

  const generate = () => {
    if (!url.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      toast.error('Please enter a valid URL (include https://)');
      return;
    }

    setOutput(`<link rel="canonical" href="${escapeHtml(url.trim())}" />`);
    setShowOutput(true);
    toast.success('Canonical tag generated');
  };

  return (
    <ToolCard title="Canonical Tag Generator" icon={LinkIcon}>
      <div className="space-y-2">
        <Label htmlFor="ct-url">Preferred URL</Label>
        <Input
          id="ct-url"
          placeholder="https://www.example.com/my-page"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setShowOutput(false);
          }}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground">
          Enter the full URL of the preferred version of your page.
        </p>
      </div>

      <ActionRow>
        <Button onClick={generate}>Generate</Button>
        <Button
          variant="outline"
          onClick={() => {
            setUrl('');
            setOutput('');
            setShowOutput(false);
            toast.info('Cleared');
          }}
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      </ActionRow>

      {showOutput && output && (
        <>
          <CodeBlock code={output} />

          <div className="rounded-md border bg-muted/30 p-4 space-y-3">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 mt-0.5 text-blue-500 shrink-0" />
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">When to use canonical tags:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Same page accessible via multiple URLs (e.g., with/without www, http/https)</li>
                  <li>Pagination pages pointing to the main article</li>
                  <li>URL parameters that don&apos;t change content (tracking, sorting)</li>
                  <li>Syndicated or duplicated content across domains</li>
                  <li>Mobile vs desktop versions with separate URLs</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </ToolCard>
  );
}
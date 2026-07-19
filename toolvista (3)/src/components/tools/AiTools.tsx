'use client';

import React, { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import {
  Copy,
  RefreshCw,
  Loader2,
  PenLine,
  FileText,
  Search,
  Mail,
  FileUser,
  FileSpreadsheet,
  Youtube,
  Video,
  MessageSquare,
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
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function copyText(text: string) {
  navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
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

function LoadingSkeleton() {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

function ResultBlock({
  title,
  onCopy,
  onRegenerate,
  children,
}: {
  title?: string;
  onCopy: () => void;
  onRegenerate: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      {title && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={onCopy} className="h-7 px-2 text-xs">
              <Copy className="mr-1 h-3 w-3" /> Copy
            </Button>
            <Button variant="ghost" size="sm" onClick={onRegenerate} className="h-7 px-2 text-xs">
              <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
            </Button>
          </div>
        </div>
      )}
      <div className="rounded-lg border bg-muted/30 p-4 text-sm whitespace-pre-wrap">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared hook                                                        */
/* ------------------------------------------------------------------ */

type GenerateFn = (systemPrompt: string, userPrompt: string) => Promise<string>;

function useAiGenerator() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lastRef = useRef<{ systemPrompt: string; userPrompt: string } | null>(null);

  const generate = useCallback(async (systemPrompt: string, userPrompt: string) => {
    setLoading(true);
    setError('');
    setResult('');
    lastRef.current = { systemPrompt, userPrompt };

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt, systemPrompt }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        toast.error(data.error);
      } else {
        setResult(data.result);
      }
    } catch {
      const msg = 'Network error. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const regenerate = useCallback(async () => {
    if (lastRef.current) {
      await generate(lastRef.current.systemPrompt, lastRef.current.userPrompt);
    }
  }, [generate]);

  return { result, loading, error, generate, regenerate };
}

/* ================================================================== */
/*  1. AiBlogTitleGeneratorTool                                        */
/* ================================================================== */

export function AiBlogTitleGeneratorTool() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [count, setCount] = useState('5');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!topic.trim()) { toast.error('Please enter a topic or keywords.'); return; }
    const systemPrompt = `You are an expert blog title generator. Generate exactly ${count} catchy, engaging blog title suggestions based on the given topic and keywords. Use a ${tone} tone. Output ONLY a numbered list of titles, nothing else. Do not include any preamble or explanation.`;
    generate(systemPrompt, topic);
  };

  const lines = result.split('\n').filter(l => l.trim());

  return (
    <ToolCard title="AI Blog Title Generator" icon={PenLine}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="blog-topic">Topic / Keywords</Label>
          <Textarea
            id="blog-topic"
            placeholder="e.g. Remote work productivity, time management tips..."
            value={topic}
            onChange={e => setTopic(e.target.value)}
            rows={3}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="humorous">Humorous</SelectItem>
                <SelectItem value="inspiring">Inspiring</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Number of Titles</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="15">15</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Titles'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}

      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">Generated Titles</h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          <div className="space-y-1">
            {lines.map((line, i) => {
              const clean = line.replace(/^\d+[\.\)]\s*/, '');
              return (
                <div key={i} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted/50">
                  <span className="min-w-[1.5rem] text-right font-medium text-muted-foreground">{i + 1}.</span>
                  <span className="flex-1">{clean}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyText(clean)} className="h-6 w-6 p-0">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  2. AiArticleOutlineGeneratorTool                                   */
/* ================================================================== */

export function AiArticleOutlineGeneratorTool() {
  const [topic, setTopic] = useState('');
  const [depth, setDepth] = useState('detailed');
  const [audience, setAudience] = useState('');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!topic.trim()) { toast.error('Please enter an article topic.'); return; }
    const systemPrompt = `You are an expert content strategist. Generate a ${depth} article outline on the given topic. Target audience: ${audience || 'general readers'}. Use markdown heading format: # for H1, ## for H2, ### for H3. Include a brief 1-sentence description under each heading. Output ONLY the outline, nothing else.`;
    generate(systemPrompt, topic);
  };

  const renderOutline = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('### ')) {
        return (
          <div key={i} className="ml-8 border-l-2 border-primary/30 pl-3 py-0.5">
            <span className="font-medium text-xs uppercase tracking-wide text-primary">{trimmed.replace('### ', '')}</span>
          </div>
        );
      }
      if (trimmed.startsWith('## ')) {
        return (
          <div key={i} className="ml-4 border-l-2 border-primary/50 pl-3 py-1">
            <span className="font-semibold text-sm">{trimmed.replace('## ', '')}</span>
          </div>
        );
      }
      if (trimmed.startsWith('# ')) {
        return (
          <div key={i} className="py-1">
            <span className="text-base font-bold">{trimmed.replace('# ', '')}</span>
          </div>
        );
      }
      return (
        <p key={i} className="ml-4 text-sm text-muted-foreground">{trimmed}</p>
      );
    });
  };

  return (
    <ToolCard title="AI Article Outline Generator" icon={FileText}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="outline-topic">Article Topic</Label>
          <Input id="outline-topic" placeholder="e.g. The impact of AI on modern healthcare" value={topic} onChange={e => setTopic(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Outline Depth</Label>
            <Select value={depth} onValueChange={setDepth}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic (H1 + H2)</SelectItem>
                <SelectItem value="detailed">Detailed (H1 + H2 + H3)</SelectItem>
                <SelectItem value="comprehensive">Comprehensive (deep)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Target Audience</Label>
            <Input placeholder="e.g. Marketing professionals" value={audience} onChange={e => setAudience(e.target.value)} />
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Outline'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <ResultBlock title="Generated Outline" onCopy={() => copyText(result)} onRegenerate={regenerate}>
          {renderOutline(result)}
        </ResultBlock>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  3. AiMetaDescriptionGeneratorTool                                  */
/* ================================================================== */

export function AiMetaDescriptionGeneratorTool() {
  const [pageTitle, setPageTitle] = useState('');
  const [keywords, setKeywords] = useState('');
  const [description, setDescription] = useState('');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!pageTitle.trim()) { toast.error('Please enter a page title.'); return; }
    const userPrompt = `Page Title: ${pageTitle}\nKeywords: ${keywords || 'N/A'}\nBrief Description: ${description || 'N/A'}`;
    const systemPrompt = 'You are an SEO expert. Generate exactly 5 unique meta description variations (150-160 characters each) for the given page. Each should be compelling, include relevant keywords, and have a call to action. Output ONLY a numbered list of meta descriptions, nothing else.';
    generate(systemPrompt, userPrompt);
  };

  const lines = result.split('\n').filter(l => l.trim());

  return (
    <ToolCard title="AI Meta Description Generator" icon={Search}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="md-title">Page Title</Label>
          <Input id="md-title" placeholder="e.g. Best Project Management Tools 2025" value={pageTitle} onChange={e => setPageTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="md-keywords">Keywords</Label>
          <Input id="md-keywords" placeholder="e.g. project management, tools, productivity" value={keywords} onChange={e => setKeywords(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="md-desc">Brief Page Description</Label>
          <Textarea id="md-desc" placeholder="Briefly describe the page content..." value={description} onChange={e => setDescription(e.target.value)} rows={2} />
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Meta Descriptions'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">Meta Descriptions</h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            {lines.map((line, i) => {
              const clean = line.replace(/^\d+[\.\)]\s*/, '');
              const len = clean.length;
              const isGood = len >= 150 && len <= 160;
              return (
                <div key={i} className="rounded-md border p-3 text-sm">
                  <p className="mb-1">{clean}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={isGood ? 'default' : 'secondary'} className="text-xs">
                      {len} chars
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => copyText(clean)} className="h-6 w-6 p-0">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  4. AiKeywordGeneratorTool                                          */
/* ================================================================== */

export function AiKeywordGeneratorTool() {
  const [seed, setSeed] = useState('');
  const [niche, setNiche] = useState('general');
  const [count, setCount] = useState('10');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!seed.trim()) { toast.error('Please enter a seed keyword.'); return; }
    const systemPrompt = `You are an SEO keyword researcher. Generate exactly ${count} keywords related to "${seed}" in the "${niche}" niche. Group them into three categories: PRIMARY (exact/close matches), LONG-TAIL (3+ word phrases), RELATED (topically adjacent). Format exactly as follows:\n\nPRIMARY:\n- keyword1\n- keyword2\n\nLONG-TAIL:\n- keyword3\n- keyword4\n\nRELATED:\n- keyword5\n- keyword6\n\nOutput ONLY the keywords in this format, nothing else.`;
    generate(systemPrompt, seed);
  };

  const parseGroups = (text: string) => {
    const groups: { label: string; color: string; keywords: string[] }[] = [
      { label: 'Primary', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200', keywords: [] },
      { label: 'Long-Tail', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', keywords: [] },
      { label: 'Related', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200', keywords: [] },
    ];
    const sections = text.split(/\n(?=PRIMARY|LONG-TAIL|RELATED)/i);
    sections.forEach(section => {
      const upper = section.toUpperCase();
      if (upper.startsWith('PRIMARY')) {
        groups[0].keywords = section.split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim());
      } else if (upper.startsWith('LONG-TAIL') || upper.startsWith('LONG TAIL')) {
        groups[1].keywords = section.split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim());
      } else if (upper.startsWith('RELATED')) {
        groups[2].keywords = section.split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim());
      }
    });
    return groups.filter(g => g.keywords.length > 0);
  };

  const groups = result ? parseGroups(result) : [];

  return (
    <ToolCard title="AI Keyword Generator" icon={Search}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="kw-seed">Seed Keyword</Label>
          <Input id="kw-seed" placeholder="e.g. content marketing" value={seed} onChange={e => setSeed(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Industry / Niche</Label>
            <Select value={niche} onValueChange={setNiche}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="health">Health & Wellness</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="ecommerce">E-Commerce</SelectItem>
                <SelectItem value="realestate">Real Estate</SelectItem>
                <SelectItem value="travel">Travel</SelectItem>
                <SelectItem value="food">Food & Beverage</SelectItem>
                <SelectItem value="fitness">Fitness</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Number of Keywords</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="30">30</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Keywords'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">Generated Keywords</h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            {groups.map(group => (
              <div key={group.label}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group.label}</h4>
                <div className="flex flex-wrap gap-2">
                  {group.keywords.map((kw, i) => (
                    <Badge key={i} className={`cursor-pointer ${group.color}`} onClick={() => copyText(kw)}>
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  5. AiEmailWriterTool                                               */
/* ================================================================== */

export function AiEmailWriterTool() {
  const [emailType, setEmailType] = useState('business');
  const [recipient, setRecipient] = useState('');
  const [keyPoints, setKeyPoints] = useState('');
  const [tone, setTone] = useState('formal');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!keyPoints.trim()) { toast.error('Please enter the key points for the email.'); return; }
    const userPrompt = `Email Type: ${emailType}\nRecipient Context: ${recipient || 'N/A'}\nKey Points:\n${keyPoints}\nTone: ${tone}`;
    const systemPrompt = 'You are a professional email writer. Write a complete email based on the provided details. Start with "Subject: " on the first line, then a blank line, then the email body. Make it concise, well-structured, and appropriate for the specified tone and type. Output ONLY the email, nothing else.';
    generate(systemPrompt, userPrompt);
  };

  const parts = result ? result.split('\n') : [];
  const subjectLine = parts.find(l => l.toLowerCase().startsWith('subject:'));
  const bodyText = subjectLine ? parts.slice(parts.indexOf(subjectLine) + 1).join('\n').trim() : result;

  return (
    <ToolCard title="AI Email Writer" icon={Mail}>
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Email Type</Label>
            <Select value={emailType} onValueChange={setEmailType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="follow-up">Follow-Up</SelectItem>
                <SelectItem value="thank you">Thank You</SelectItem>
                <SelectItem value="apology">Apology</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="introduction">Introduction</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="semi-formal">Semi-Formal</SelectItem>
                <SelectItem value="friendly">Friendly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="email-recipient">Recipient Context</Label>
          <Input id="email-recipient" placeholder="e.g. John, my manager at Acme Corp" value={recipient} onChange={e => setRecipient(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="email-points">Key Points</Label>
          <Textarea id="email-points" placeholder="What should the email convey? List the main points..." value={keyPoints} onChange={e => setKeyPoints(e.target.value)} rows={4} />
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Email'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">Generated Email</h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          {subjectLine && (
            <div className="rounded-md border bg-muted/50 p-3">
              <span className="text-xs font-semibold text-muted-foreground">Subject: </span>
              <span className="text-sm">{subjectLine.replace(/^Subject:\s*/i, '')}</span>
            </div>
          )}
          <div className="rounded-lg border bg-muted/30 p-4 text-sm whitespace-pre-wrap">
            {bodyText}
          </div>
        </div>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  6. AiResumeWriterTool                                              */
/* ================================================================== */

export function AiResumeWriterTool() {
  const [jobTitle, setJobTitle] = useState('');
  const [years, setYears] = useState('');
  const [skills, setSkills] = useState('');
  const [education, setEducation] = useState('');
  const [industry, setIndustry] = useState('');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!jobTitle.trim()) { toast.error('Please enter a job title.'); return; }
    const userPrompt = `Job Title: ${jobTitle}\nYears of Experience: ${years || 'N/A'}\nKey Skills: ${skills || 'N/A'}\nEducation: ${education || 'N/A'}\nIndustry: ${industry || 'N/A'}`;
    const systemPrompt = 'You are a professional resume writer. Create a well-structured resume based on the provided details. Include these sections with clear headers: PROFESSIONAL SUMMARY, WORK EXPERIENCE (with bullet points), KEY SKILLS, and EDUCATION. Use professional language and action verbs. Output ONLY the resume content, nothing else.';
    generate(systemPrompt, userPrompt);
  };

  return (
    <ToolCard title="AI Resume Writer" icon={FileUser}>
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="resume-title">Job Title</Label>
            <Input id="resume-title" placeholder="e.g. Senior Software Engineer" value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="resume-years">Years of Experience</Label>
            <Input id="resume-years" placeholder="e.g. 5" value={years} onChange={e => setYears(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="resume-skills">Key Skills</Label>
          <Input id="resume-skills" placeholder="e.g. React, TypeScript, Node.js, AWS" value={skills} onChange={e => setSkills(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="resume-edu">Education</Label>
            <Input id="resume-edu" placeholder="e.g. BS Computer Science, MIT" value={education} onChange={e => setEducation(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="resume-industry">Industry</Label>
            <Input id="resume-industry" placeholder="e.g. Technology, Finance" value={industry} onChange={e => setIndustry(e.target.value)} />
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Resume'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <ResultBlock title="Generated Resume" onCopy={() => copyText(result)} onRegenerate={regenerate}>
          {result}
        </ResultBlock>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  7. AiCoverLetterGeneratorTool                                      */
/* ================================================================== */

export function AiCoverLetterGeneratorTool() {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState('');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!jobTitle.trim()) { toast.error('Please enter a job title.'); return; }
    const userPrompt = `Job Title: ${jobTitle}\nCompany: ${company || 'N/A'}\nExperience Summary: ${experience || 'N/A'}\nKey Skills: ${skills || 'N/A'}`;
    const systemPrompt = 'You are a professional cover letter writer. Write a compelling cover letter based on the provided details. Include a strong opening, relevant experience highlights, skills alignment, and a call to action closing. Use a professional but engaging tone. Output ONLY the cover letter text, nothing else.';
    generate(systemPrompt, userPrompt);
  };

  return (
    <ToolCard title="AI Cover Letter Generator" icon={FileSpreadsheet}>
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="cl-title">Job Title</Label>
            <Input id="cl-title" placeholder="e.g. Product Manager" value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cl-company">Company Name</Label>
            <Input id="cl-company" placeholder="e.g. Google" value={company} onChange={e => setCompany(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="cl-exp">Your Experience Summary</Label>
          <Textarea id="cl-exp" placeholder="Briefly describe your relevant experience..." value={experience} onChange={e => setExperience(e.target.value)} rows={3} />
        </div>
        <div>
          <Label htmlFor="cl-skills">Key Skills</Label>
          <Input id="cl-skills" placeholder="e.g. Leadership, Data Analysis, Agile" value={skills} onChange={e => setSkills(e.target.value)} />
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Cover Letter'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <ResultBlock title="Generated Cover Letter" onCopy={() => copyText(result)} onRegenerate={regenerate}>
          {result}
        </ResultBlock>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  8. AiYoutubeTitleGeneratorTool                                     */
/* ================================================================== */

export function AiYoutubeTitleGeneratorTool() {
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [style, setStyle] = useState('how-to');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!topic.trim()) { toast.error('Please enter a video topic.'); return; }
    const userPrompt = `Video Topic/Description: ${topic}\nTarget Keywords: ${keywords || 'N/A'}\nTitle Style: ${style}`;
    const systemPrompt = 'You are a YouTube SEO expert. Generate exactly 10 catchy, click-worthy YouTube title suggestions in the specified style. Each title should be optimized for search and CTR. Output ONLY a numbered list of titles, nothing else. No preamble, no explanation.';
    generate(systemPrompt, userPrompt);
  };

  const lines = result.split('\n').filter(l => l.trim());

  return (
    <ToolCard title="AI YouTube Title Generator" icon={Youtube}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="yt-topic">Video Topic / Description</Label>
          <Textarea id="yt-topic" placeholder="e.g. Complete beginner guide to building a website with Next.js" value={topic} onChange={e => setTopic(e.target.value)} rows={2} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="yt-keywords">Target Keywords</Label>
            <Input id="yt-keywords" placeholder="e.g. next.js tutorial, web development" value={keywords} onChange={e => setKeywords(e.target.value)} />
          </div>
          <div>
            <Label>Title Style</Label>
            <Select value={style} onValueChange={setStyle}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="how-to">How-To</SelectItem>
                <SelectItem value="listicle">Listicle</SelectItem>
                <SelectItem value="question">Question</SelectItem>
                <SelectItem value="shocking">Shocking / Clickbait</SelectItem>
                <SelectItem value="tutorial">Tutorial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Titles'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">YouTube Title Suggestions</h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          <div className="space-y-1">
            {lines.map((line, i) => {
              const clean = line.replace(/^\d+[\.\)]\s*/, '');
              const len = clean.length;
              const isGood = len <= 100;
              return (
                <div key={i} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted/50">
                  <span className="min-w-[1.5rem] text-right font-medium text-muted-foreground">{i + 1}.</span>
                  <span className="flex-1">{clean}</span>
                  <Badge variant={isGood ? 'default' : 'secondary'} className="text-xs shrink-0">
                    {len} chars
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => copyText(clean)} className="h-6 w-6 p-0 shrink-0">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">💡 YouTube shows ~60-70 characters. Titles under 100 chars work best.</p>
        </div>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  9. AiYoutubeDescriptionGeneratorTool                               */
/* ================================================================== */

export function AiYoutubeDescriptionGeneratorTool() {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [keyPoints, setKeyPoints] = useState('');
  const [keywords, setKeywords] = useState('');
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!title.trim()) { toast.error('Please enter a video title.'); return; }
    const userPrompt = `Video Title: ${title}\nVideo Topic: ${topic || 'N/A'}\nKey Points Covered:\n${keyPoints || 'N/A'}\nTarget Keywords: ${keywords || 'N/A'}`;
    const systemPrompt = 'You are a YouTube SEO expert. Write a compelling YouTube video description that:\n1. Opens with an engaging hook (2-3 lines)\n2. Provides a brief summary of the video content\n3. Includes suggested timestamps (00:00 - Section Name format)\n4. Ends with a relevant hashtags section (5-8 hashtags)\n\nOutput ONLY the description text, nothing else.';
    generate(systemPrompt, userPrompt);
  };

  return (
    <ToolCard title="AI YouTube Description Generator" icon={Video}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="ytd-title">Video Title</Label>
          <Input id="ytd-title" placeholder="e.g. 10 JavaScript Tips Every Developer Should Know" value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="ytd-topic">Video Topic</Label>
          <Input id="ytd-topic" placeholder="e.g. JavaScript best practices and tips" value={topic} onChange={e => setTopic(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="ytd-points">Key Points Covered</Label>
          <Textarea id="ytd-points" placeholder="List the main topics/sections covered in the video..." value={keyPoints} onChange={e => setKeyPoints(e.target.value)} rows={3} />
        </div>
        <div>
          <Label htmlFor="ytd-keywords">Target Keywords</Label>
          <Input id="ytd-keywords" placeholder="e.g. javascript, programming tutorial, web dev" value={keywords} onChange={e => setKeywords(e.target.value)} />
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Description'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <ResultBlock title="Generated Description" onCopy={() => copyText(result)} onRegenerate={regenerate}>
          {result}
        </ResultBlock>
      )}
    </ToolCard>
  );
}

/* ================================================================== */
/*  10. AiSocialMediaCaptionGeneratorTool                              */
/* ================================================================== */

const PLATFORM_LIMITS: Record<string, number> = {
  instagram: 2200,
  twitter: 280,
  facebook: 63206,
  linkedin: 3000,
  tiktok: 2200,
};

export function AiSocialMediaCaptionGeneratorTool() {
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [tone, setTone] = useState('casual');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const { result, loading, generate, regenerate } = useAiGenerator();

  const handleGenerate = () => {
    if (!description.trim()) { toast.error('Please enter a post description or image context.'); return; }
    const hashtagInstruction = includeHashtags ? 'Include 5-8 relevant hashtags at the end.' : 'Do NOT include any hashtags.';
    const userPrompt = `Post Description/Image Context: ${description}\nPlatform: ${platform}\nTone: ${tone}`;
    const systemPrompt = `You are a social media content expert. Generate exactly 5 caption variations for a ${platform} post. Each caption should be engaging, use a ${tone} tone, and be optimized for ${platform}. ${hashtagInstruction} The character limit for ${platform} is ${PLATFORM_LIMITS[platform]} characters — stay well within it. Format as a numbered list. Output ONLY the captions, nothing else.`;
    generate(systemPrompt, userPrompt);
  };

  const lines = result.split('\n').filter(l => l.trim());
  const limit = PLATFORM_LIMITS[platform];

  return (
    <ToolCard title="AI Social Media Caption Generator" icon={MessageSquare}>
      <div className="space-y-3">
        <div>
          <Label htmlFor="sm-desc">Post Description / Image Context</Label>
          <Textarea id="sm-desc" placeholder="Describe the image, video, or content of your post..." value={description} onChange={e => setDescription(e.target.value)} rows={3} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Platform</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="twitter">Twitter / X</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
                <SelectItem value="tiktok">TikTok</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="funny">Funny</SelectItem>
                <SelectItem value="inspirational">Inspirational</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={includeHashtags} onCheckedChange={setIncludeHashtags} id="sm-hashtags" />
          <Label htmlFor="sm-hashtags" className="cursor-pointer">Include hashtags</Label>
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? 'Generating...' : 'Generate Captions'}
        </Button>
      </div>

      {loading && <LoadingSkeleton />}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Captions for {platform.charAt(0).toUpperCase() + platform.slice(1)}
              <span className="ml-2 text-xs text-muted-foreground">(limit: {limit.toLocaleString()})</span>
            </h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => copyText(result)} className="h-7 px-2 text-xs">
                <Copy className="mr-1 h-3 w-3" /> Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={regenerate} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" /> Regenerate
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            {lines.map((line, i) => {
              const clean = line.replace(/^\d+[\.\)]\s*/, '');
              if (!clean) return null;
              const len = clean.length;
              const isOver = len > limit;
              return (
                <div key={i} className="rounded-md border p-3 text-sm">
                  <p className="mb-1 whitespace-pre-wrap">{clean}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={isOver ? 'destructive' : 'secondary'} className="text-xs">
                      {len} / {limit.toLocaleString()} chars
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => copyText(clean)} className="h-6 w-6 p-0">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ToolCard>
  );
}
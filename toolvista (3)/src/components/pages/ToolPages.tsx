'use client';

import { useNavigation } from '@/store/navigation';
import { getToolBySlug, categories, getToolsByCategory, tools, searchTools, type Tool } from '@/lib/tools-data';
import { getToolArticle } from '@/lib/articles/ToolArticleGenerator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, Search, Home, ChevronRight, Star, TrendingUp, Clock,
  FileText, Image, Bot, Search as SearchIcon, Code, Calculator, Type, Wrench,
  Share2, CheckCircle, Lightbulb, HelpCircle, ArrowRight, X, SlidersHorizontal, Loader2
} from 'lucide-react';
import { useState, useMemo, useEffect, type ComponentType } from 'react';
import { motion } from 'framer-motion';

const toolModules: Record<string, () => Promise<{ [key: string]: ComponentType }>> = {
  text: () => import('@/components/tools/TextTools'),
  calculator: () => import('@/components/tools/CalculatorTools'),
  developer: () => import('@/components/tools/DeveloperTools'),
  seo: () => import('@/components/tools/SeoTools'),
  utility: () => import('@/components/tools/UtilityTools'),
  image: () => import('@/components/tools/ImageTools'),
  pdf: () => import('@/components/tools/PdfTools'),
  ai: () => import('@/components/tools/AiTools'),
};

const toolExportMap: Record<string, string> = {
  'word-counter': 'WordCounterTool', 'character-counter': 'CharacterCounterTool', 'case-converter': 'CaseConverterTool',
  'text-cleaner': 'TextCleanerTool', 'duplicate-remover': 'DuplicateRemoverTool', 'text-reverser': 'TextReverserTool',
  'lorem-ipsum-generator': 'LoremIpsumGeneratorTool', 'password-generator': 'PasswordGeneratorTool',
  'age-calculator': 'AgeCalculatorTool', 'bmi-calculator': 'BMICalculatorTool', 'percentage-calculator': 'PercentageCalculatorTool',
  'emi-calculator': 'EmiCalculatorTool', 'loan-calculator': 'LoanCalculatorTool', 'discount-calculator': 'DiscountCalculatorTool',
  'gst-calculator': 'GstCalculatorTool', 'date-calculator': 'DateCalculatorTool', 'time-calculator': 'TimeCalculatorTool',
  'json-formatter': 'JsonFormatterTool', 'json-validator': 'JsonValidatorTool', 'html-formatter': 'HtmlFormatterTool',
  'css-formatter': 'CssFormatterTool', 'js-formatter': 'JsFormatterTool', 'html-minifier': 'HtmlMinifierTool',
  'css-minifier': 'CssMinifierTool',
  'base64-encoder': 'Base64EncoderTool',
  'base64-decoder': 'Base64DecoderTool',
  'url-encoder': 'UrlEncoderTool', 'url-decoder': 'UrlDecoderTool', 'hash-generator': 'HashGeneratorTool',
  'meta-tag-generator': 'MetaTagGeneratorTool', 'robots-txt-generator': 'RobotsTxtGeneratorTool',
  'sitemap-generator': 'SitemapGeneratorTool', 'serp-preview': 'SerpPreviewTool',
  'keyword-density-checker': 'KeywordDensityCheckerTool', 'schema-generator': 'SchemaGeneratorTool',
  'open-graph-generator': 'OpenGraphGeneratorTool', 'canonical-tag-generator': 'CanonicalTagGeneratorTool',
  'qr-code-generator': 'QrCodeGeneratorTool', 'barcode-generator': 'BarcodeGeneratorTool',
  'random-number-generator': 'RandomNumberGeneratorTool', 'unit-converter': 'UnitConverterTool',
  'currency-converter': 'CurrencyConverterTool', 'time-zone-converter': 'TimeZoneConverterTool',
  'color-converter': 'ColorConverterTool',
  'image-compressor': 'ImageCompressorTool', 'image-resizer': 'ImageResizerTool', 'image-cropper': 'ImageCropperTool',
  'image-converter': 'ImageConverterTool', 'jpg-to-png': 'JpgToPngTool', 'png-to-jpg': 'PngToJpgTool',
  'webp-converter': 'WebpConverterTool', 'image-to-pdf': 'ImageToPdfTool',
  'image-background-remover': 'ImageBackgroundRemoverTool', 'image-color-picker': 'ImageColorPickerTool',
  'pdf-compressor': 'PdfCompressorTool', 'pdf-merger': 'PdfMergerTool', 'pdf-splitter': 'PdfSplitterTool',
  'pdf-to-jpg': 'PdfToJpgTool', 'jpg-to-pdf': 'JpgToPdfTool', 'pdf-rotate': 'PdfRotateTool',
  'pdf-unlock': 'PdfUnlockTool', 'pdf-protect': 'PdfProtectTool', 'pdf-watermark': 'PdfWatermarkTool',
  'pdf-page-extractor': 'PdfPageExtractorTool',
  'ai-blog-title-generator': 'AiBlogTitleGeneratorTool', 'ai-article-outline-generator': 'AiArticleOutlineGeneratorTool',
  'ai-meta-description-generator': 'AiMetaDescriptionGeneratorTool', 'ai-keyword-generator': 'AiKeywordGeneratorTool',
  'ai-email-writer': 'AiEmailWriterTool', 'ai-resume-writer': 'AiResumeWriterTool',
  'ai-cover-letter-generator': 'AiCoverLetterGeneratorTool', 'ai-youtube-title-generator': 'AiYoutubeTitleGeneratorTool',
  'ai-youtube-description-generator': 'AiYoutubeDescriptionGeneratorTool',
  'ai-social-media-caption-generator': 'AiSocialMediaCaptionGeneratorTool',
};

const categoryToModule: Record<string, string> = {
  text: 'text', calculator: 'calculator', developer: 'developer', seo: 'seo',
  utility: 'utility', image: 'image', pdf: 'pdf', ai: 'ai',
};

function DynamicTool({ slug, category }: { slug: string; category: string }) {
  const [ToolComponent, setToolComponent] = useState<ComponentType | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setToolComponent(null);
    setError(false);
    const modKey = categoryToModule[category];
    if (!modKey || !toolModules[modKey]) { setError(true); return; }
    const exportName = toolExportMap[slug];
    if (!exportName) { setError(true); return; }

    toolModules[modKey]()
      .then(mod => {
        if (mod[exportName]) setToolComponent(() => mod[exportName]);
        else setError(true);
      })
      .catch(() => setError(true));
  }, [slug, category]);

  if (error) return <Card className="p-8 text-center"><p className="text-muted-foreground">This tool is coming soon. Check back later!</p></Card>;
  if (!ToolComponent) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
  return <ToolComponent />;
}

const iconMap: Record<string, any> = { FileText, Image, Bot, Search: SearchIcon, Code, Calculator, Type, Wrench };

export default function ToolPage() {
  const { params, navigate, searchQuery, setSearchQuery } = useNavigation();
  const [showShare, setShowShare] = useState(false);
  const tool = getToolBySlug(params.slug || '');
  const cat = tool ? categories.find(c => c.id === tool.category) : null;

  if (!tool || !cat) return <NotFoundPage />;

  const relatedTools = tool.relatedTools.map(slug => getToolBySlug(slug)).filter(Boolean) as Tool[];

  const handleShare = async () => {
    const url = `https://toolvista.net/${tool.slug}`;
    if (navigator.share) { await navigator.share({ title: tool.name, text: tool.description, url }); }
    else { await navigator.clipboard.writeText(url); }
    setShowShare(false);
  };

  return (
    <div className="min-h-screen">
      {/* Tool Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.name,
            description: tool.description,
            url: `https://toolvista.net/${tool.slug}`,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            isAccessibleForFree: true,
            browserRequirements: 'Requires JavaScript',
            isPartOf: { '@type': 'WebSite', name: 'ToolVista', url: 'https://toolvista.net' },
          }),
        }}
      />
      {/* Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://toolvista.net' },
              { '@type': 'ListItem', position: 2, name: cat.name, item: `https://toolvista.net/${cat.slug}` },
              { '@type': 'ListItem', position: 3, name: tool.name, item: `https://toolvista.net/${tool.slug}` },
            ],
          }),
        }}
      />
      <div className="border-b border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground overflow-x-auto">
            <button onClick={() => navigate('home')} className="hover:text-foreground transition-colors flex items-center gap-1 shrink-0"><Home className="w-3.5 h-3.5" /> Home</button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <button onClick={() => navigate('category', { slug: cat.slug })} className="hover:text-foreground transition-colors shrink-0">{cat.name}</button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="text-foreground font-medium truncate">{tool.name}</span>
          </nav>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.bgGradient} flex items-center justify-center shrink-0 shadow-lg`}>
                {(() => { const Icon = iconMap[cat.icon] || Wrench; return <Icon className="w-6 h-6 text-white" />; })()}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h1 className="text-2xl sm:text-3xl font-bold">{tool.name}</h1>
                  {tool.isPopular && <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"><Star className="w-3 h-3 mr-1" />Popular</Badge>}
                  {tool.isTrending && <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"><TrendingUp className="w-3 h-3 mr-1" />Trending</Badge>}
                </div>
                <p className="text-muted-foreground text-sm sm:text-base">{tool.description}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowShare(!showShare)} className="gap-1.5 shrink-0"><Share2 className="w-4 h-4" /><span className="hidden sm:inline">Share</span></Button>
          </div>
          {showShare && (
            <Card className="mb-4 p-4"><div className="flex items-center gap-3"><Input readOnly value={`https://toolvista.net/${tool.slug}`} className="flex-1" /><Button size="sm" onClick={handleShare}>Copy Link</Button><Button variant="ghost" size="sm" onClick={() => setShowShare(false)}><X className="w-4 h-4" /></Button></div></Card>
          )}
        </div>
        <div className="mb-10"><DynamicTool slug={tool.slug} category={tool.category} /></div>
        <Separator className="mb-10" />
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5"><Lightbulb className="w-5 h-5 text-amber-500" /><h2 className="text-xl font-bold">How to Use {tool.name}</h2></div>
          <div className="grid sm:grid-cols-2 gap-3">
            {tool.howToUse.map((step, i) => (<div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-muted/40 border border-border"><div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">{i + 1}</div><p className="text-sm text-muted-foreground pt-0.5">{step}</p></div>))}
          </div>
        </section>
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5"><CheckCircle className="w-5 h-5 text-emerald-500" /><h2 className="text-xl font-bold">Features</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tool.features.map((feat, i) => (<div key={i} className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/30"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /><span className="text-sm">{feat}</span></div>))}
          </div>
        </section>
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-5">Benefits</h2>
          <div className="grid sm:grid-cols-2 gap-3">{tool.benefits.map((b, i) => (<div key={i} className="p-4 rounded-xl border border-border bg-card"><p className="text-sm">{b}</p></div>))}</div>
        </section>
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5"><HelpCircle className="w-5 h-5 text-blue-500" /><h2 className="text-xl font-bold">Frequently Asked Questions</h2></div>
          <div className="space-y-3">{tool.faqs.map((faq, i) => (<Card key={i}><CardContent className="p-5"><h3 className="font-semibold text-sm mb-2">{faq.q}</h3><p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p></CardContent></Card>))}</div>
        </section>
        {/* SEO Article */}
        <Separator className="my-10" />
        <article className="mb-10">
          <h2 className="text-2xl font-bold mb-6">Comprehensive Guide to {tool.name}</h2>
          <div className="space-y-6">
            {getToolArticle(tool).map((section, i) => (
              <div key={i}>
                <h3 className="text-lg font-semibold mb-2">{section.heading}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{section.content}</p>
              </div>
            ))}
          </div>
        </article>
        {relatedTools.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-5">Related Tools</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {relatedTools.map((rt) => { const rc = categories.find(c => c.id === rt.category); return (
                <button key={rt.id} onClick={() => navigate('tool', { slug: rt.slug })} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/20 transition-all text-left group">
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${rc?.bgGradient || ''} flex items-center justify-center shrink-0`}>{(() => { const Icon = iconMap[rc?.icon || ''] || Wrench; return <Icon className="w-4 h-4 text-white" />; })()}</div>
                  <div className="min-w-0 flex-1"><div className="text-sm font-medium group-hover:text-primary transition-colors truncate">{rt.name}</div><div className="text-xs text-muted-foreground truncate">{rt.description}</div></div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
                </button>
              ); })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ==================== ALL TOOLS PAGE ==================== */
export function AllToolsPage() {
  const { navigate, searchQuery } = useNavigation();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState(searchQuery || '');
  const [sortBy, setSortBy] = useState<'name' | 'popular' | 'recent'>('popular');

  const filtered = useMemo(() => {
    let result = filter === 'all' ? [...tools] : tools.filter(t => t.category === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.keywords.some(k => k.includes(q)));
    }
    if (sortBy === 'popular') result.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [filter, search, sortBy]);

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-muted/20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3"><nav className="flex items-center gap-1.5 text-sm text-muted-foreground"><button onClick={() => navigate('home')} className="hover:text-foreground transition-colors flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Home</button><ChevronRight className="w-3.5 h-3.5" /><span className="text-foreground font-medium">All Tools</span></nav></div></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8"><h1 className="text-3xl sm:text-4xl font-bold mb-3">All Tools</h1><p className="text-muted-foreground text-lg">Explore our complete collection of {tools.length}+ free online tools</p></div>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><input type="text" placeholder="Search tools..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div className="flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-muted-foreground" /><select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"><option value="popular">Most Popular</option><option value="name">Alphabetical</option><option value="recent">Recently Added</option></select></div>
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          <button onClick={() => setFilter('all')} className={`px-3.5 py-1.5 text-sm font-medium rounded-full transition-all ${filter === 'all' ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted/60 text-muted-foreground hover:bg-muted'}`}>All ({tools.length})</button>
          {categories.map((cat) => { const count = getToolsByCategory(cat.id).length; return (<button key={cat.id} onClick={() => setFilter(cat.id)} className={`px-3.5 py-1.5 text-sm font-medium rounded-full transition-all ${filter === cat.id ? 'text-white shadow-md' : 'bg-muted/60 text-muted-foreground hover:bg-muted'}`} style={filter === cat.id ? { backgroundColor: cat.color } : {}}>{cat.name} ({count})</button>); })}
        </div>
        <p className="text-sm text-muted-foreground mb-4">{filtered.length} tool{filtered.length !== 1 ? 's' : ''} found</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((tool, i) => { const cat = categories.find(c => c.id === tool.category); const Icon = iconMap[cat?.icon || ''] || Wrench; return (
            <motion.button key={tool.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.3) }} onClick={() => navigate('tool', { slug: tool.slug })} className="group p-4 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/20 transition-all text-left">
              <div className="flex items-start gap-3"><div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat?.bgGradient || ''} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}><Icon className="w-4.5 h-4.5 text-white" /></div><div className="min-w-0 flex-1"><h3 className="font-semibold text-sm group-hover:text-primary transition-colors truncate">{tool.name}</h3><p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{tool.description}</p><div className="flex items-center gap-1.5 mt-2"><span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${cat?.color}15`, color: cat?.color }}>{cat?.name}</span>{tool.isPopular && <Star className="w-3 h-3 text-amber-400" />}</div></div></div>
            </motion.button>
          ); })}
        </div>
        {filtered.length === 0 && (<div className="text-center py-16"><Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" /><h3 className="text-lg font-semibold mb-2">No tools found</h3><p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria</p></div>)}
      </div>
    </div>
  );
}

/* ==================== CATEGORY PAGE ==================== */
export function CategoryPage() {
  const { params, navigate } = useNavigation();
  const category = categories.find(c => c.slug === params.slug);
  const categoryTools = category ? getToolsByCategory(category.id) : [];
  if (!category) return <NotFoundPage />;
  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-muted/20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3"><nav className="flex items-center gap-1.5 text-sm text-muted-foreground"><button onClick={() => navigate('home')} className="hover:text-foreground transition-colors flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Home</button><ChevronRight className="w-3.5 h-3.5" /><span className="text-foreground font-medium">{category.name}</span></nav></div></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`rounded-2xl p-8 mb-8 bg-gradient-to-br ${category.bgGradient} text-white`}><h1 className="text-3xl sm:text-4xl font-bold mb-3">{category.name}</h1><p className="text-white/80 text-lg max-w-2xl">{category.description}</p><p className="text-white/60 text-sm mt-2">{categoryTools.length} tools available</p></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryTools.map((tool, i) => { const Icon = iconMap[category.icon] || Wrench; return (
            <motion.button key={tool.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} onClick={() => navigate('tool', { slug: tool.slug })} className="group flex items-start gap-3.5 p-5 rounded-xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all text-left">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.bgGradient} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform`}><Icon className="w-5 h-5 text-white" /></div>
              <div className="min-w-0 flex-1"><h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{tool.name}</h3><p className="text-xs text-muted-foreground line-clamp-2 mt-1">{tool.description}</p></div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1" />
            </motion.button>
          ); })}
        </div>
      </div>
    </div>
  );
}

/* ==================== SEARCH RESULTS ==================== */
export function SearchResultsPage() {
  const { navigate, searchQuery } = useNavigation();
  const results = searchQuery ? searchTools(searchQuery) : [];
  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-muted/20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3"><nav className="flex items-center gap-1.5 text-sm text-muted-foreground"><button onClick={() => navigate('home')} className="hover:text-foreground transition-colors flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Home</button><ChevronRight className="w-3.5 h-3.5" /><span className="text-foreground font-medium">Search Results</span></nav></div></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-2">Search results for &ldquo;{searchQuery}&rdquo;</h1><p className="text-sm text-muted-foreground mb-8">{results.length} tool{results.length !== 1 ? 's' : ''} found</p>
        {results.length > 0 ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{results.map((tool) => { const cat = categories.find(c => c.id === tool.category); const Icon = iconMap[cat?.icon || ''] || Wrench; return (<button key={tool.id} onClick={() => navigate('tool', { slug: tool.slug })} className="group flex items-start gap-3.5 p-4 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/20 transition-all text-left"><div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat?.bgGradient || ''} flex items-center justify-center shrink-0`}><Icon className="w-5 h-5 text-white" /></div><div className="min-w-0 flex-1"><h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{tool.name}</h3><p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{tool.description}</p><span className="text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5 inline-block" style={{ backgroundColor: `${cat?.color}15`, color: cat?.color }}>{cat?.name}</span></div></button>); })}</div>
        ) : (<div className="text-center py-16"><Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" /><h3 className="text-lg font-semibold mb-2">No tools found</h3><p className="text-sm text-muted-foreground mb-4">Try a different search term</p><Button onClick={() => navigate('all-tools')}>Browse All Tools</Button></div>)}
      </div>
    </div>
  );
}

/* ==================== 404 ==================== */
export function NotFoundPage() {
  const { navigate } = useNavigation();
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
        <p className="text-muted-foreground mb-6">The page you are looking for does not exist or has been moved.</p>
        <div className="flex items-center justify-center gap-3"><Button onClick={() => navigate('home')} className="gap-2"><Home className="w-4 h-4" /> Go Home</Button><Button variant="outline" onClick={() => navigate('all-tools')}>Browse Tools</Button></div>
      </div>
    </div>
  );
}
'use client';

import { useNavigation } from '@/store/navigation';
import { getPopularTools, getTrendingTools, getRecentlyAddedTools, categories } from '@/lib/tools-data';
import { ArrowRight, TrendingUp, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';

function ToolCard({ tool, index }: { tool: any; index: number }) {
  const { navigate } = useNavigation();
  const cat = categories.find(c => c.id === tool.category);
  const IconComponent = (LucideIcons as any)[tool.icon] || LucideIcons.Wrench;

  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04 }}
      onClick={() => navigate('tool', { slug: tool.slug })}
      className="group flex items-start gap-3.5 p-4 rounded-xl border border-border bg-card hover:shadow-md hover:border-primary/20 transition-all text-left w-full"
    >
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat?.bgGradient || 'from-gray-400 to-gray-500'} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
        <IconComponent className="w-4.5 h-4.5 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="font-semibold text-sm group-hover:text-primary transition-colors truncate">{tool.name}</h4>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{tool.description}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${cat?.color}15`, color: cat?.color }}>{cat?.name}</span>
        </div>
      </div>
    </motion.button>
  );
}

function ToolSection({ title, icon: Icon, tools, delay = 0 }: { title: string; icon: any; tools: any[]; delay?: number }) {
  const { navigate } = useNavigation();

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <Icon className="w-5 h-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-bold">{title}</h3>
        </div>
        <button onClick={() => navigate('all-tools')} className="text-sm text-primary hover:underline font-medium flex items-center gap-1">
          View All <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((tool, i) => <ToolCard key={tool.id} tool={tool} index={i} />)}
      </div>
    </motion.div>
  );
}

export default function PopularTools() {
  const popular = getPopularTools().slice(0, 6);
  const trending = getTrendingTools().slice(0, 6);
  const recent = getRecentlyAddedTools().slice(0, 6);

  return (
    <section className="py-16 md:py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <ToolSection title="Most Popular" icon={Star} tools={popular} />
        <ToolSection title="Trending Now" icon={TrendingUp} tools={trending} delay={0.1} />
        <ToolSection title="Recently Added" icon={Clock} tools={recent} delay={0.2} />
      </div>
    </section>
  );
}
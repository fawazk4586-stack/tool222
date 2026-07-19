'use client';

import { useState } from 'react';
import { useNavigation } from '@/store/navigation';
import { Search, ArrowRight, Sparkles, Zap, Shield, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPopularTools, searchTools } from '@/lib/tools-data';
import { motion } from 'framer-motion';

export default function HeroSection() {
  const { navigate, setSearchQuery } = useNavigation();
  const [query, setQuery] = useState('');
  const popularTools = getPopularTools().slice(0, 6);

  const handleSearch = () => {
    if (query.trim()) {
      setSearchQuery(query.trim());
      navigate('search');
    }
  };

  return (
    <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
      {/* Animated BG */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-400/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            80+ Free Online Tools
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6">
            Free Online Tools To<br />
            <span className="gradient-text">Make Your Work Easier</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Fast, secure and easy-to-use tools for everyday tasks. No registration, no downloads — just results.
          </p>

          {/* Search bar */}
          <div className="max-w-xl mx-auto mb-8">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl opacity-20 group-hover:opacity-40 blur transition-opacity" />
              <div className="relative flex items-center bg-white dark:bg-[#151a2e] border border-border rounded-xl shadow-lg shadow-black/5">
                <Search className="w-5 h-5 text-muted-foreground ml-4 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search for any tool..."
                  className="flex-1 px-4 py-4 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-base"
                />
                <Button onClick={handleSearch} className="mr-2 rounded-lg px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20">
                  Search
                </Button>
              </div>
            </div>
          </div>

          {/* Quick tools */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {popularTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => navigate('tool', { slug: tool.slug })}
                className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-muted-foreground bg-muted/60 hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 rounded-full transition-all"
              >
                {tool.name}
              </button>
            ))}
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {[
              { icon: Zap, label: 'Lightning Fast' },
              { icon: Shield, label: '100% Secure' },
              { icon: Smartphone, label: 'Mobile Friendly' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="w-4 h-4 text-primary" />
                {label}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
'use client';

import { useNavigation } from '@/store/navigation';
import { categories, getToolsByCategory } from '@/lib/tools-data';
import { Bot, FileText, Image, Search, Code, Calculator, Type, Wrench, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap: Record<string, any> = { Bot, FileText, Image, Search, Code, Calculator, Type, Wrench };

export default function CategoriesSection() {
  const { navigate } = useNavigation();

  return (
    <section className="py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Browse by Category</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Explore our comprehensive collection of tools organized by category</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => {
            const Icon = iconMap[cat.icon] || Wrench;
            const toolCount = getToolsByCategory(cat.id).length;
            return (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate('category', { slug: cat.slug })}
                className="group relative p-5 sm:p-6 rounded-2xl border border-border bg-card hover:shadow-lg hover:shadow-black/5 hover:border-primary/20 transition-all text-left"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cat.bgGradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-sm sm:text-base mb-1">{cat.name}</h3>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2 hidden sm:block">{cat.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-primary">{toolCount} tools</span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
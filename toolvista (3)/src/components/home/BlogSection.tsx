'use client';

import { motion } from 'framer-motion';
import { ArrowRight, BookOpen } from 'lucide-react';

const posts = [
  { title: '10 Essential Online Tools Every Professional Needs in 2025', excerpt: 'Discover the must-have online tools that boost productivity, streamline workflows, and save hours of work each week.', date: 'Jan 15, 2025', read: '5 min read' },
  { title: 'How to Optimize Your PDF Files Without Losing Quality', excerpt: 'Learn the best techniques to compress PDF files while maintaining crisp text and sharp images for professional documents.', date: 'Jan 10, 2025', read: '4 min read' },
  { title: 'The Ultimate Guide to AI-Powered Content Creation Tools', excerpt: 'Explore how AI tools are revolutionizing content creation, from blog writing to social media captions and email marketing.', date: 'Jan 5, 2025', read: '7 min read' },
];

export default function BlogSection() {
  return (
    <section className="py-16 md:py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Latest from Our Blog</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Tips, guides, and insights to help you work smarter</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {posts.map((post, i) => (
            <motion.article
              key={post.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group p-6 rounded-2xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                <span>{post.date}</span>
                <span>·</span>
                <span>{post.read}</span>
              </div>
              <h3 className="font-semibold text-sm sm:text-base mb-2 group-hover:text-primary transition-colors leading-snug">{post.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">{post.excerpt}</p>
              <div className="mt-4 flex items-center gap-1 text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                Read More <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
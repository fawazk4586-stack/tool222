'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'Are all tools on ToolVista completely free?', a: 'Yes, all 80+ tools on ToolVista are 100% free to use. There are no hidden charges, no premium tiers, and no usage limits. We believe everyone deserves access to quality online tools.' },
  { q: 'Is my data safe when using ToolVista tools?', a: 'Absolutely. Most of our tools process everything directly in your browser, meaning your data never leaves your device. For tools that require server processing, we use encrypted connections and automatically delete files after processing. We never store, share, or sell user data.' },
  { q: 'Do I need to create an account to use the tools?', a: 'No registration or account creation is required. Simply visit any tool page and start using it immediately. This is part of our commitment to providing frictionless, instant access to all our tools.' },
  { q: 'What file formats are supported by your tools?', a: 'Our tools support a wide range of formats. For PDFs, we support standard PDF files. For images, we support JPG, PNG, WebP, GIF, BMP, and more. For code formatting, we support JSON, HTML, CSS, JavaScript, and other common programming formats.' },
  { q: 'Can I use ToolVista on my mobile phone?', a: 'Yes, ToolVista is fully responsive and optimized for all devices. Whether you are using a smartphone, tablet, or desktop computer, all tools will work perfectly with an interface adapted to your screen size.' },
  { q: 'How do I suggest a new tool or report a bug?', a: 'We love hearing from our users. Visit our Contact Us page to suggest new tools, report issues, or provide feedback. We regularly review all suggestions and work to improve our tool collection based on user needs.' },
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-16 md:py-20">
      {/* FAQ Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          <p className="text-muted-foreground text-lg">Everything you need to know about ToolVista</p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="border border-border rounded-xl overflow-hidden bg-card"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/30 transition-colors"
              >
                <span className="font-medium text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && (
                <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
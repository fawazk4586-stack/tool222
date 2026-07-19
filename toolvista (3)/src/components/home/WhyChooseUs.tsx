'use client';

import { motion } from 'framer-motion';
import { DollarSign, UserX, Zap, Shield, Smartphone, Lock } from 'lucide-react';

const features = [
  { icon: DollarSign, title: 'Free Forever', desc: 'All 80+ tools are completely free to use with no hidden charges or premium plans.' },
  { icon: UserX, title: 'No Registration', desc: 'Start using tools instantly. No account creation, no email, no sign-up forms.' },
  { icon: Zap, title: 'Fast Processing', desc: 'Lightning-fast processing with results in seconds. Optimized for speed and efficiency.' },
  { icon: Shield, title: 'Privacy Focused', desc: 'Your data stays in your browser. We never store, share, or track your information.' },
  { icon: Smartphone, title: 'Mobile Friendly', desc: 'Fully responsive design works perfectly on phones, tablets, and desktops.' },
  { icon: Lock, title: 'Secure Tools', desc: 'Enterprise-grade security with encrypted connections and safe file handling.' },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why Choose ToolVista?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">We built ToolVista with one goal: make your life easier</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group p-6 rounded-2xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
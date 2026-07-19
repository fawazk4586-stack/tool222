'use client';

import { useNavigation } from '@/store/navigation';
import { categories } from '@/lib/tools-data';
import { Heart } from 'lucide-react';

export default function Footer() {
  const { navigate } = useNavigation();
  const year = new Date().getFullYear();

  const toolCategories = categories.slice(0, 6);

  return (
    <footer className="border-t border-border bg-muted/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <button onClick={() => navigate('home')} className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <svg viewBox="0 0 200 200" className="w-4 h-4" fill="none">
                  <rect x="60" y="55" width="30" height="30" rx="6" fill="white" opacity="0.95"/>
                  <rect x="110" y="55" width="30" height="30" rx="6" fill="white" opacity="0.75"/>
                  <circle cx="125" cy="130" r="15" fill="white" opacity="0.95"/>
                </svg>
              </div>
              <span className="text-lg font-bold"><span className="gradient-text">Tool</span>Vista</span>
            </button>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Free online tools to make your work easier. Fast, secure, and easy-to-use utilities for everyday tasks.
            </p>
            <p className="text-xs text-muted-foreground">Made with <Heart className="w-3 h-3 inline text-red-400" /> for productivity</p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Categories</h3>
            <ul className="space-y-2.5">
              {toolCategories.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => navigate('category', { slug: cat.slug })}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* More Categories */}
          <div>
            <h3 className="text-sm font-semibold mb-4">More Tools</h3>
            <ul className="space-y-2.5">
              {toolCategories.slice(4).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => navigate('category', { slug: cat.slug })}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('all-tools')}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  View All Tools →
                </button>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Company</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'About Us', page: 'about' as const },
                { label: 'Contact Us', page: 'contact' as const },
                { label: 'Blog', page: 'blog' as const },
                { label: 'Privacy Policy', page: 'privacy' as const },
                { label: 'Terms & Conditions', page: 'terms' as const },
                { label: 'Disclaimer', page: 'disclaimer' as const },
                { label: 'Cookie Policy', page: 'cookie' as const },
              ].map((item) => (
                <li key={item.page}>
                  <button
                    onClick={() => navigate(item.page)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© {year} ToolVista.net — All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('privacy')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</button>
            <button onClick={() => navigate('terms')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</button>
            <button onClick={() => navigate('cookie')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Cookies</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
'use client';

import { useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useNavigation } from '@/store/navigation';
import { useTheme } from 'next-themes';
import { Search, Menu, X, Sun, Moon, ChevronRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { categories, searchTools } from '@/lib/tools-data';

const emptySubscribe = () => () => {};
export default function Header() {
  const { page, navigate, searchQuery, setSearchQuery } = useNavigation();
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  const searchResults = useMemo(() => {
    if (searchInput.length > 1) {
      return searchTools(searchInput).slice(0, 6);
    }
    return [];
  }, [searchInput]);

  const handleSearch = (val: string) => {
    setSearchInput(val);
    if (val.trim()) {
      setSearchQuery(val.trim());
      navigate('search');
      setSearchOpen(false);
      setSearchInput('');
    }
  };

  const goHome = () => { navigate('home'); setMobileOpen(false); };
  const goTools = () => { navigate('all-tools'); setMobileOpen(false); };
  const goAbout = () => { navigate('about'); setMobileOpen(false); };
  const goContact = () => { navigate('contact'); setMobileOpen(false); };
  const goCategory = (slug: string) => { navigate('category', { slug }); setMobileOpen(false); };

  const navLinks = [
    { label: 'All Tools', action: goTools },
    { label: 'About', action: goAbout },
    { label: 'Contact', action: goContact },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 dark:bg-[#0c0f1a]/80 backdrop-blur-xl shadow-sm border-b border-border/50' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={goHome} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-shadow">
              <svg viewBox="0 0 200 200" className="w-5 h-5" fill="none">
                <rect x="60" y="55" width="30" height="30" rx="6" fill="white" opacity="0.95"/>
                <rect x="110" y="55" width="30" height="30" rx="6" fill="white" opacity="0.75"/>
                <rect x="60" y="115" width="30" height="30" rx="6" fill="white" opacity="0.75"/>
                <circle cx="125" cy="130" r="15" fill="white" opacity="0.95"/>
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight">
              <span className="gradient-text">Tool</span>
              <span className="text-foreground">Vista</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
              >
                {link.label}
              </button>
            ))}
            <div className="relative ml-1">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
              >
                <Search className="w-5 h-5" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-12 w-80 bg-popover border border-border rounded-xl shadow-xl p-3 z-50">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search 80+ tools..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchInput)}
                      className="w-full pl-10 pr-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  {searchResults.length > 0 && (
                    <div className="mt-2 max-h-72 overflow-y-auto space-y-1">
                      {searchResults.map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => { navigate('tool', { slug: tool.slug }); setSearchOpen(false); setSearchInput(''); }}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted/60 text-left transition-colors"
                        >
                          <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                          <div>
                            <div className="text-sm font-medium">{tool.name}</div>
                            <div className="text-xs text-muted-foreground">{tool.category}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            )}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-popover/95 backdrop-blur-xl">
          <div className="px-4 py-3">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchInput)}
                className="w-full pl-10 pr-4 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="w-full text-left px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
              >
                {link.label}
              </button>
            ))}
            <div className="mt-2 pt-2 border-t border-border">
              <p className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categories</p>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => goCategory(cat.slug)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-all"
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
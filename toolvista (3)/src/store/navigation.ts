import { create } from 'zustand';

export type PageType = 
  | 'home' 
  | 'all-tools' 
  | 'category' 
  | 'tool' 
  | 'about' 
  | 'contact' 
  | 'privacy' 
  | 'terms' 
  | 'disclaimer' 
  | 'cookie' 
  | 'blog' 
  | 'search'
  | 'not-found';

interface NavigationState {
  page: PageType;
  params: Record<string, string>;
  searchQuery: string;
  navigate: (page: PageType, params?: Record<string, string>) => void;
  setSearchQuery: (query: string) => void;
}

export const useNavigation = create<NavigationState>((set) => ({
  page: 'home',
  params: {},
  searchQuery: '',
  navigate: (page, params = {}) => {
    set({ page, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
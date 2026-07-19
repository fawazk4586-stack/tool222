'use client';

import { useNavigation } from '@/store/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ToolPageComponent, { AllToolsPage, CategoryPage, SearchResultsPage, NotFoundPage } from '@/components/pages/ToolPages';
import StaticPage from '@/components/pages/StaticPages';
import dynamic from 'next/dynamic';

const HeroSection = dynamic(() => import('@/components/home/HeroSection'), { ssr: false });
const CategoriesSection = dynamic(() => import('@/components/home/CategoriesSection'), { ssr: false });
const PopularTools = dynamic(() => import('@/components/home/PopularTools'), { ssr: false });
const WhyChooseUs = dynamic(() => import('@/components/home/WhyChooseUs'), { ssr: false });
const BlogSection = dynamic(() => import('@/components/home/BlogSection'), { ssr: false });
const FAQSection = dynamic(() => import('@/components/home/FAQSection'), { ssr: false });

function HomePage() {
  return (
    <main>
      <HeroSection />
      <CategoriesSection />
      <PopularTools />
      <WhyChooseUs />
      <BlogSection />
      <FAQSection />

    </main>
  );
}

function PageRouter() {
  const { page } = useNavigation();
  switch (page) {
    case 'home': return <HomePage />;
    case 'all-tools': return <AllToolsPage />;
    case 'category': return <CategoryPage />;
    case 'tool': return <ToolPageComponent />;
    case 'search': return <SearchResultsPage />;
    case 'about': case 'contact': case 'blog': case 'privacy': case 'terms': case 'disclaimer': case 'cookie': return <StaticPage />;
    default: return <NotFoundPage />;
  }
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1"><PageRouter /></div>
      <Footer />
    </div>
  );
}
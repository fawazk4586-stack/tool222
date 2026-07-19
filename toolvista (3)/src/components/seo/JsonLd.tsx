'use client';

import { categories, tools, getPopularTools } from '@/lib/tools-data';

/* WebSite Schema */
export function WebSiteSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ToolVista',
    url: 'https://toolvista.net',
    description: '80+ free online tools for PDF, images, SEO, development, calculators, text, AI, and more.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://toolvista.net/?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* Organization Schema */
export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ToolVista',
    url: 'https://toolvista.net',
    logo: 'https://toolvista.net/logo.svg',
    sameAs: [],
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'contact@toolvista.net',
      contactType: 'customer support',
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* FAQ Page Schema */
export function FAQSchema({ faqs }: { faqs: { q: string; a: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* BreadcrumbList Schema */
export function BreadcrumbSchema({ items }: { items: { name: string; url: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* ItemList Schema for All Tools */
export function ItemListSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'All Free Online Tools - ToolVista',
    description: 'Complete collection of 80+ free online tools',
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: tool.name,
      url: `https://toolvista.net/${tool.slug}`,
      description: tool.description,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* SoftwareApplication Schema for individual tools */
export function ToolSchema({ tool }: { tool: { name: string; description: string; slug: string; category: string } }) {
  const cat = categories.find((c) => c.id === tool.category);
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.description,
    url: `https://toolvista.net/${tool.slug}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true,
    browserRequirements: 'Requires JavaScript',
    isPartOf: { '@type': 'WebSite', name: 'ToolVista', url: 'https://toolvista.net' },
  };
  if (cat) {
    schema.about = { '@type': 'Thing', name: cat.name, description: cat.description };
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

/* Category CollectionPage Schema */
export function CategorySchema({ category }: { category: { name: string; description: string; slug: string } }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description: category.description,
    url: `https://toolvista.net/${category.slug}`,
    isPartOf: { '@type': 'WebSite', name: 'ToolVista', url: 'https://toolvista.net' },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
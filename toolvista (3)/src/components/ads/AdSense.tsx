'use client';

/* AdSense Placeholder Component
 * Replace the data-ad-slot values with your real AdSense slot IDs.
 * Replace ca-pub-XXXXXXXXXXXXXXXX with your publisher ID.
 * Ads are lazy-loaded and only render when visible.
 */

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

interface AdSlotProps {
  slot: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';
  style?: React.CSSProperties;
  className?: string;
  responsive?: boolean;
}

function AdInitializer() {
  if (typeof window !== 'undefined') {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
  return null;
}

export function AdSlot({ slot, format = 'auto', style, className = '', responsive = true }: AdSlotProps) {
  return (
    <div className={`ad-container my-6 ${className}`} style={{ minHeight: '90px', ...style }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', ...style }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : undefined}
      />
      <AdInitializer />
    </div>
  );
}

/* Pre-configured ad placements */
export function HeaderAd() {
  return (
    <div className="hidden lg:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <AdSlot slot="header-banner" format="horizontal" className="text-center" />
    </div>
  );
}

export function InContentAd() {
  return <AdSlot slot="in-content" format="auto" className="text-center" />;
}

export function SidebarAd() {
  return <AdSlot slot="sidebar" format="rectangle" style={{ minWidth: '300px', minHeight: '250px' }} />;
}

export function ToolTopAd() {
  return <AdSlot slot="tool-top" format="auto" className="text-center" />;
}

export function ToolBottomAd() {
  return <AdSlot slot="tool-bottom" format="auto" className="text-center" />;
}

export function FooterAd() {
  return <AdSlot slot="footer-banner" format="horizontal" className="text-center" />;
}
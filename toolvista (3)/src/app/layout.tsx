import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ToolVista — Free Online Tools to Make Your Work Easier",
    template: "%s | ToolVista",
  },
  description: "80+ free online tools for PDF, images, SEO, development, calculators, text, AI, and more. Fast, secure, and easy-to-use. No registration required.",
  keywords: ["free online tools", "pdf tools", "image tools", "seo tools", "calculator", "text tools", "developer tools", "ai tools", "utility tools"],
  authors: [{ name: "ToolVista Team" }],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "ToolVista — Free Online Tools",
    description: "80+ free online tools for PDF, images, SEO, development, calculators, text, AI, and more. Fast, secure, and easy-to-use.",
    url: "https://toolvista.net",
    siteName: "ToolVista",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolVista — Free Online Tools",
    description: "80+ free online tools. Fast, secure, and easy-to-use.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#059669" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="google-adsense-account" content="ca-pub-XXXXXXXXXXXXXXXX" />
        <link rel="canonical" href="https://toolvista.net" />
        <meta name="verification" content="" />
        {/* JSON-LD Schemas */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'ToolVista',
              url: 'https://toolvista.net',
              description: '80+ free online tools for PDF, images, SEO, development, calculators, text, AI, and more. Fast, secure, and easy-to-use.',
              potentialAction: {
                '@type': 'SearchAction',
                target: { '@type': 'EntryPoint', urlTemplate: 'https://toolvista.net/?search={search_term_string}' },
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'ToolVista',
              url: 'https://toolvista.net',
              logo: 'https://toolvista.net/logo.svg',
              contactPoint: { '@type': 'ContactPoint', email: 'contact@toolvista.net', contactType: 'customer support' },
            }),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
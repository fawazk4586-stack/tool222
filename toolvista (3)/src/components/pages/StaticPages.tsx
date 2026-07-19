'use client';

import { useNavigation } from '@/store/navigation';
import { Home, ChevronRight, Mail, MapPin, Clock, Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import { toast } from 'sonner';

const staticPages: Record<string, { title: string; content: React.ReactNode }> = {
  about: {
    title: 'About Us',
    content: (
      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none space-y-6">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 p-6 sm:p-8 border border-emerald-200/20">
          <h2 className="text-2xl font-bold mb-3 !mt-0">Our Mission</h2>
          <p className="text-muted-foreground leading-relaxed !mb-0">ToolVista was founded with a simple yet powerful mission: to provide everyone with free, fast, and reliable online tools that make everyday tasks easier. We believe that access to quality productivity tools should not come with a price tag, registration forms, or hidden limitations.</p>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">Who We Are</h2>
          <p className="text-muted-foreground leading-relaxed">ToolVista is a team of passionate developers, designers, and productivity enthusiasts who understand the frustration of searching for reliable online tools. Every day, millions of people need to compress an image, format some code, generate a password, or convert a file format — and they should be able to do so without jumping through hoops. Our team has decades of combined experience in web development, user experience design, and software engineering. We bring this expertise to every tool we build, ensuring that each one meets the highest standards of quality, speed, and reliability. Our tools are not afterthoughts or quick scripts — they are carefully crafted solutions designed to solve real problems.</p>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">What We Offer</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">ToolVista provides a comprehensive suite of over 80 free online tools organized into eight categories: AI-powered content creation tools, PDF manipulation utilities, image processing tools, SEO optimization instruments, developer code formatters and validators, everyday calculators, text manipulation tools, and essential utility converters. Each tool is built with the same commitment to quality and user experience.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { n: '80+ Free Tools', d: 'A comprehensive collection that grows regularly based on user needs and feedback.' },
              { n: 'No Registration', d: 'Start using any tool instantly without creating an account or providing personal information.' },
              { n: 'Privacy First', d: 'Your data stays in your browser. We do not store, track, or share your uploaded files or entered data.' },
              { n: 'Lightning Fast', d: 'Optimized for speed with client-side processing that delivers results in seconds.' },
            ].map((item) => (
              <div key={item.n} className="p-4 rounded-xl border border-border bg-muted/20">
                <h3 className="font-semibold text-sm mb-1">{item.n}</h3>
                <p className="text-xs text-muted-foreground">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">Our Commitment</h2>
          <p className="text-muted-foreground leading-relaxed">We are committed to maintaining ToolVista as a free resource for everyone. Our platform is supported by non-intrusive advertising that never compromises the user experience. We continuously improve existing tools and add new ones based on community feedback and emerging needs. Every tool on ToolVista undergoes rigorous testing to ensure it works correctly, loads quickly, and provides accurate results. We follow web accessibility best practices to make our tools usable by everyone, regardless of ability or device. Our long-term vision is to be the first website you think of whenever you need an online tool — a trusted companion for your daily digital tasks.</p>
        </div>
      </div>
    ),
  },
  contact: {
    title: 'Contact Us',
    content: (
      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-3">Get in Touch</h2>
            <p className="text-muted-foreground">Have a question, suggestion, or feedback? We would love to hear from you. Fill out the form below and our team will get back to you as soon as possible.</p>
          </div>
          <ContactForm />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5"><div className="flex items-start gap-3"><Mail className="w-5 h-5 text-primary mt-0.5" /><div><h3 className="font-semibold text-sm">Email</h3><p className="text-sm text-muted-foreground">contact@toolvista.net</p></div></div></Card>
          <Card className="p-5"><div className="flex items-start gap-3"><Clock className="w-5 h-5 text-primary mt-0.5" /><div><h3 className="font-semibold text-sm">Response Time</h3><p className="text-sm text-muted-foreground">We typically respond within 24-48 hours on business days.</p></div></div></Card>
          <Card className="p-5"><div className="flex items-start gap-3"><MessageSquare className="w-5 h-5 text-primary mt-0.5" /><div><h3 className="font-semibold text-sm">Suggestions</h3><p className="text-sm text-muted-foreground">Have a tool idea? We love hearing suggestions for new tools to add to ToolVista.</p></div></div></Card>
        </div>
      </div>
    ),
  },
  blog: {
    title: 'Blog',
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground text-lg">Tips, guides, and insights to help you work smarter with online tools.</p>
        {[
          { t: '10 Essential Online Tools Every Professional Needs in 2025', e: 'Discover the must-have online tools that boost productivity, streamline workflows, and save hours of work each week. From PDF manipulation to AI-powered content creation, these tools will transform how you work.', d: 'Jan 15, 2025', r: '5 min' },
          { t: 'How to Optimize Your PDF Files Without Losing Quality', e: 'Learn the best techniques to compress PDF files while maintaining crisp text and sharp images. This guide covers everything from basic compression to advanced optimization strategies for different use cases.', d: 'Jan 10, 2025', r: '4 min' },
          { t: 'The Ultimate Guide to AI-Powered Content Creation Tools', e: 'Explore how AI tools are revolutionizing content creation. From blog writing to social media captions and email marketing, learn how to leverage AI to produce better content in less time.', d: 'Jan 5, 2025', r: '7 min' },
          { t: 'Web Performance Optimization: A Complete Guide for 2025', e: 'Speed matters more than ever. Learn proven techniques to optimize your website performance, improve Core Web Vitals, and deliver a faster experience for your users.', d: 'Dec 28, 2024', r: '8 min' },
          { t: 'Understanding SEO Meta Tags: A Beginner to Advanced Guide', e: 'Meta tags are the foundation of on-page SEO. This comprehensive guide covers everything from basic title tags to advanced structured data and Open Graph optimization.', d: 'Dec 20, 2024', r: '6 min' },
          { t: 'Secure Password Best Practices: How to Create and Manage Passwords', e: 'In an age of increasing cyber threats, password security is paramount. Learn how to create strong, unique passwords and manage them effectively across all your accounts.', d: 'Dec 15, 2024', r: '4 min' },
        ].map((post) => (
          <Card key={post.t} className="hover:shadow-md transition-shadow cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                <span>{post.d}</span><span>·</span><span>{post.r} read</span>
              </div>
              <h3 className="font-semibold text-base sm:text-lg mb-2 group-hover:text-primary transition-colors">{post.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{post.e}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    content: <PolicyPage type="privacy" />,
  },
  terms: {
    title: 'Terms & Conditions',
    content: <PolicyPage type="terms" />,
  },
  disclaimer: {
    title: 'Disclaimer',
    content: <PolicyPage type="disclaimer" />,
  },
  cookie: {
    title: 'Cookie Policy',
    content: <PolicyPage type="cookie" />,
  },
};

function ContactForm() {
  const [sent, setSent] = useState(false);
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); setSent(true); toast.success('Message sent successfully! We will get back to you soon.'); };
  if (sent) return <Card className="p-8 text-center"><div className="text-4xl mb-3">✓</div><h3 className="font-semibold text-lg mb-2">Message Sent!</h3><p className="text-sm text-muted-foreground mb-4">Thank you for reaching out. We will respond within 24-48 hours.</p><Button onClick={() => setSent(false)} variant="outline">Send Another Message</Button></Card>;
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><Label htmlFor="name">Name</Label><Input id="name" required placeholder="Your name" /></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" required placeholder="your@email.com" /></div>
      </div>
      <div><Label htmlFor="subject">Subject</Label><Input id="subject" required placeholder="How can we help?" /></div>
      <div><Label htmlFor="message">Message</Label><Textarea id="message" required rows={5} placeholder="Tell us more..." /></div>
      <Button type="submit" className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500"><Send className="w-4 h-4" /> Send Message</Button>
    </form>
  );
}

function PolicyPage({ type }: { type: string }) {
  const sections: Record<string, { h: string; p: string }[]> = {
    privacy: [
      { h: 'Information We Collect', p: 'ToolVista is designed with privacy as a core principle. Most of our tools process data entirely within your browser, meaning your information never leaves your device. We do not collect, store, or transmit any files you upload, text you enter, or data you process through our tools. Our servers do not have access to your tool inputs or outputs.' },
      { h: 'Automatically Collected Information', p: 'Like most websites, we may collect certain information automatically, including your IP address, browser type, operating system, referring URLs, and information about how you interact with our website. This information is collected through cookies and similar technologies and is used solely for analytical purposes to improve our services and user experience.' },
      { h: 'Cookies and Tracking', p: 'We use essential cookies to ensure the basic functionality of our website. These include cookies for theme preference (dark/light mode), session management, and analytics. We do not use advertising cookies that track your browsing across other websites. You can manage cookie preferences through your browser settings at any time.' },
      { h: 'Third-Party Services', p: 'We may use third-party analytics services (such as Google Analytics) to understand how visitors use our website. These services may collect information sent by your browser as part of a web page request, such as cookies or your IP address. We do not share any personal data or tool usage data with third parties.' },
      { h: 'Data Security', p: 'We implement appropriate technical and organizational measures to protect the information we collect. All data transmission is encrypted using HTTPS/TLS protocols. Since most tool processing happens client-side in your browser, the majority of your data never reaches our servers, providing an inherent layer of privacy protection.' },
      { h: 'Children\'s Privacy', p: 'ToolVista is not directed at children under the age of 13. We do not knowingly collect personal information from children. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.' },
      { h: 'Changes to This Policy', p: 'We may update this privacy policy from time to time to reflect changes in our practices or applicable laws. We will notify users of significant changes by posting a notice on our website. Your continued use of our services after any changes constitutes acceptance of the updated policy.' },
    ],
    terms: [
      { h: 'Acceptance of Terms', p: 'By accessing and using ToolVista.net, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our website. These terms apply to all visitors, users, and others who access or use our services.' },
      { h: 'Description of Services', p: 'ToolVista provides free online tools for various purposes including but not limited to: PDF manipulation, image processing, text manipulation, code formatting, SEO optimization, calculations, AI content generation, and unit conversion. All tools are provided as-is for personal and commercial use.' },
      { h: 'User Responsibilities', p: 'You agree to use our tools only for lawful purposes and in accordance with these terms. You are responsible for ensuring that any content you process through our tools does not violate any applicable laws, regulations, or third-party rights. You must not attempt to interfere with or disrupt the integrity or performance of our services.' },
      { h: 'Intellectual Property', p: 'The content, design, and code of ToolVista.net are the intellectual property of ToolVista and are protected by applicable copyright and trademark laws. You may not reproduce, distribute, modify, or create derivative works from our website without prior written permission.' },
      { h: 'Limitation of Liability', p: 'ToolVista provides tools on an "as-is" and "as-available" basis without warranties of any kind. We do not guarantee that our tools will be error-free, uninterrupted, or meet your specific requirements. In no event shall ToolVista be liable for any indirect, incidental, special, or consequential damages arising from your use of our services.' },
      { h: 'Modifications to Terms', p: 'We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting on our website. Your continued use of our services after any changes constitutes acceptance of the modified terms.' },
    ],
    disclaimer: [
      { h: 'General Disclaimer', p: 'The tools and information provided on ToolVista.net are for general informational and utility purposes only. While we strive to ensure the accuracy and reliability of our tools, we make no representations or warranties of any kind, express or implied, about the completeness, accuracy, reliability, or suitability of the tools.' },
      { h: 'No Professional Advice', p: 'The tools and content on ToolVista are not intended to be and should not be construed as professional advice of any kind, including but not limited to financial, legal, medical, or technical advice. Always consult a qualified professional for advice specific to your situation.' },
      { h: 'Accuracy of Results', p: 'While our tools are designed to produce accurate results, we cannot guarantee 100% accuracy in all cases. Results should be verified independently when used for critical purposes. ToolVista is not responsible for any errors, omissions, or results obtained from the use of our tools.' },
      { h: 'External Links', p: 'ToolVista may contain links to external websites. We have no control over the content and nature of these sites and are not responsible for their content or privacy practices. The inclusion of any links does not necessarily imply a recommendation or endorsement of the views expressed within them.' },
    ],
    cookie: [
      { h: 'What Are Cookies', p: 'Cookies are small text files stored on your device when you visit a website. They help the website remember your preferences and improve your experience. ToolVista uses cookies to provide essential functionality and analyze website usage.' },
      { h: 'Types of Cookies We Use', p: 'Essential Cookies: Required for basic website functionality, including theme preference (dark/light mode) and session management. Analytics Cookies: Help us understand how visitors interact with our website so we can improve our services. These are anonymous and do not personally identify you.' },
      { h: 'Managing Cookies', p: 'You can control and manage cookies through your browser settings. Most browsers allow you to refuse or delete cookies. Please note that disabling cookies may affect the functionality of certain features on our website. For more information on managing cookies, consult your browser\'s help documentation.' },
      { h: 'Third-Party Cookies', p: 'Some third-party services used on ToolVista (such as analytics) may set their own cookies. These are subject to those third parties\' own privacy policies. We do not control these cookies and recommend reviewing the privacy policies of any third-party services for more information.' },
    ],
  };
  const data = sections[type] || [];
  return (
    <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none space-y-6">
      <p className="text-muted-foreground leading-relaxed">Last updated: January 2025</p>
      {data.map((s, i) => (
        <div key={i}>
          <h2 className="text-xl font-bold mb-3">{s.h}</h2>
          <p className="text-muted-foreground leading-relaxed">{s.p}</p>
        </div>
      ))}
    </div>
  );
}

export default function StaticPage() {
  const { page } = useNavigation();
  const pageData = staticPages[page];
  if (!pageData) return null;

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <button onClick={() => useNavigation.getState().navigate('home')} className="hover:text-foreground transition-colors flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Home</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">{pageData.title}</span>
          </nav>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-8">{pageData.title}</h1>
        {pageData.content}
      </div>
    </div>
  );
}
import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  structuredData?: Record<string, unknown> | null;
}

export function SeoHead({ title, description, structuredData }: SeoHeadProps) {
  useEffect(() => {
    document.title = title;

    const ensureMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('name', 'description', description);
    ensureMeta('property', 'og:title', title);
    ensureMeta('property', 'og:description', description);
    ensureMeta('name', 'twitter:title', title);
    ensureMeta('name', 'twitter:description', description);

    const scriptId = 'scene-dynamic-jsonld';
    const existing = document.getElementById(scriptId);
    if (structuredData) {
      const script = existing || document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(structuredData);
      if (!existing) {
        document.head.appendChild(script);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [title, description, structuredData]);

  return null;
}

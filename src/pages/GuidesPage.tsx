import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useScene } from '../context/SceneContext';

export function GuidesPage() {
  const { slug } = useParams<{ slug: string }>();
  const { guides } = useScene();

  const selectedGuide = useMemo(
    () => (slug ? guides.find((g) => g.slug === slug) : undefined),
    [guides, slug]
  );

  if (slug && selectedGuide) {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <SeoHead
          title={`${selectedGuide.title} | GIG GRID Guides`}
          description={selectedGuide.summary}
          structuredData={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: selectedGuide.title,
            description: selectedGuide.summary,
          }}
        />

        <Link
          to="/guides"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Event Guides</span>
        </Link>

        <header className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="text-[#C6FF00] font-semibold">{selectedGuide.category}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {selectedGuide.readTime}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            {selectedGuide.title}
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">{selectedGuide.summary}</p>
        </header>

        <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-[#111114]">
          <img
            src={selectedGuide.coverImage}
            alt={selectedGuide.title}
            className="w-full max-h-96 object-cover"
          />
        </div>

        <div className="prose prose-invert prose-zinc max-w-none space-y-4 text-sm sm:text-base text-zinc-200 leading-relaxed whitespace-pre-line">
          {selectedGuide.content}
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Concert & Festival Survival Guides for India | GIG GRID"
        description="Practical guides for attending concerts in India: GA vs VIP comparison, going solo safely, venue checklists, Delhi & Mumbai metro exit guides."
      />

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Attendee Field Manual</span>
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Event & Concert Guides
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          Everything you need before the crowd — from metro exit tips and bag checklists to honest
          GA vs VIP breakdowns.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {guides.map((guide) => (
          <Link
            key={guide.id}
            to={`/guides/${guide.slug}`}
            className="group bg-[#111114] border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors flex flex-col"
          >
            <div className="h-48 overflow-hidden bg-zinc-900">
              <img
                src={guide.coverImage}
                alt={guide.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="text-xs text-zinc-400 flex items-center gap-2">
                  <span className="text-[#C6FF00] font-semibold">{guide.category}</span>
                  <span>·</span>
                  <span>{guide.readTime}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-white group-hover:text-[#C6FF00] transition-colors">
                  {guide.title}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                  {guide.summary}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#C6FF00]">Read guide →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

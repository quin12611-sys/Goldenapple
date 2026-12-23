import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark } from 'lucide-react';
import {
  CATEGORIES,
  CategorySlug,
  MIRROR_WHISPERS,
  getCategoryBySlug,
} from '../data/fairytaleData';
import { GrimoirePlate } from './RoyalIcons';

interface CategoryPageProps {
  slug: CategorySlug;
  isBookmarked: boolean;
  onToggleBookmark: (slug: CategorySlug) => void;
  onNavigateHome: () => void;
  onOpenCategory: (slug: CategorySlug) => void;
  canSaveMirrorNotes?: boolean;
  onSaveMirrorNote?: (question: string, reflection: string) => Promise<void>;
}

export function CategoryPage({
  slug,
  isBookmarked,
  onToggleBookmark,
  onNavigateHome,
  onOpenCategory,
  canSaveMirrorNotes = false,
  onSaveMirrorNote,
}: CategoryPageProps) {
  const category = getCategoryBySlug(slug);
  const currentIdx = CATEGORIES.findIndex((c) => c.slug === category.slug);
  const prevCategory = CATEGORIES[(currentIdx - 1 + CATEGORIES.length) % CATEGORIES.length];
  const nextCategory = CATEGORIES[(currentIdx + 1) % CATEGORIES.length];

  const [imgFailed, setImgFailed] = useState(false);
  const [selectedWhisperId, setSelectedWhisperId] = useState<string>(MIRROR_WHISPERS[0].id);
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    setImgFailed(false);
    setNoteStatus('idle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const activeWhisper =
    MIRROR_WHISPERS.find((w) => w.id === selectedWhisperId) ?? MIRROR_WHISPERS[0];

  return (
    <article className="ga-animate-enter pb-20">
      {/* Top quiet breadcrumb & back navigation */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-6 flex items-center justify-between gap-4 border-b border-[#D4AF37]/15">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 min-h-[40px] text-sm text-[#C6B9AB] hover:text-[#E5C77B] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(category.slug)}
          className={`inline-flex items-center gap-2 min-h-[40px] px-4 border text-xs tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
            isBookmarked
              ? 'border-[#E5C77B] bg-[#3A0A14] text-[#E5C77B]'
              : 'border-[#D4AF37]/30 bg-transparent text-[#C6B9AB] hover:text-[#F6F1E7] hover:border-[#D4AF37]/60'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
          {isBookmarked ? 'Đã lưu chương' : 'Lưu chương này'}
        </button>
      </div>

      {/* Category Editorial Title Block */}
      <header className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6B9AB] mb-3">
          <span className="text-[#E5C77B]">{category.indexLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{category.era}</span>
          <span aria-hidden="true">·</span>
          <span>{category.readTime}</span>
        </div>

        <h1 className="font-display font-semibold text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.06] text-[#F6F1E7]">
          {category.titleVi}
        </h1>
        <p className="font-display italic text-lg sm:text-xl text-[#E5C77B]/90 tracking-[0.08em] mt-2">
          {category.titleEn}
        </p>
      </header>

      {/* Large Framed Cover Illustration */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <figure>
          <div className="aspect-[16/9] max-h-[540px] w-full overflow-hidden border border-[#D4AF37]/28 bg-[#120D10]">
            {category.coverImage && !imgFailed ? (
              <img
                src={category.coverImage}
                alt={category.coverAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <GrimoirePlate />
            )}
          </div>
          <figcaption className="mt-3 text-xs italic text-[#C6B9AB]">
            {category.coverCaption}
          </figcaption>
        </figure>
      </div>

      {/* Asymmetric Reading Canvas (70% narrative / 30% artifact archive sidebar) */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
        {/* Main Editorial Prose */}
        <div className="lg:col-span-8">
          <p className="royal-drop-cap text-base sm:text-[17px] text-[#F6F1E7]/92 leading-[1.85] max-w-prose">
            {category.introLead}
          </p>

          {/* Wide Royal Pull Quote */}
          <blockquote className="my-12 py-8 border-y border-[#D4AF37]/25">
            <p className="font-display italic text-2xl sm:text-3xl text-[#E5C77B] leading-snug">
              “{category.pullQuote}”
            </p>
            <footer className="mt-3 text-xs tracking-[0.12em] text-[#C6B9AB]">
              — {category.pullQuoteAuthor}
            </footer>
          </blockquote>

          {/* Chapters */}
          <div className="space-y-10 max-w-prose">
            {category.chapters.map((chapter) => (
              <section key={chapter.number}>
                <h2 className="font-display font-semibold text-2xl text-[#F6F1E7] mb-3">
                  <span className="text-[#E5C77B] tabular-nums mr-2">{chapter.number}.</span>
                  {chapter.heading}
                </h2>
                <p className="text-[15.5px] text-[#C6B9AB] leading-[1.85]">{chapter.body}</p>
                {chapter.quote && (
                  <p className="mt-4 font-display italic text-lg text-[#F6F1E7]/85">
                    {chapter.quote}
                  </p>
                )}
              </section>
            ))}
          </div>

          {/* Interactive Magic Mirror Oracle exclusively on Magic Mirror page */}
          {category.slug === 'magic-mirror' && (
            <section className="mt-14 p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/30">
              <p className="font-display italic text-sm tracking-[0.16em] text-[#E5C77B]">
                Mirror Consultation
              </p>
              <h2 className="font-display font-semibold text-2xl text-[#F6F1E7] mt-1">
                Đặt câu hỏi trước Gương Thần
              </h2>
              <p className="text-sm text-[#C6B9AB] mt-2 leading-relaxed">
                Chọn một câu hỏi bên dưới để lắng nghe lời phản chiếu từ mặt kính bạc cổ.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MIRROR_WHISPERS.map((whisper) => {
                  const selected = whisper.id === selectedWhisperId;
                  return (
                    <button
                      key={whisper.id}
                      type="button"
                      onClick={() => {
                        setSelectedWhisperId(whisper.id);
                        setNoteStatus('idle');
                      }}
                      className={`text-left p-4 border text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
                        selected
                          ? 'border-[#E5C77B] bg-[#241118] text-[#F6F1E7]'
                          : 'border-[#D4AF37]/20 bg-[#171114]/60 text-[#C6B9AB] hover:border-[#D4AF37]/45 hover:text-[#F6F1E7]'
                      }`}
                    >
                      {whisper.question}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 pt-6 border-t border-[#D4AF37]/20 text-center">
                <p className="text-xs tracking-[0.16em] text-[#C6B9AB] mb-2">
                  {activeWhisper.motif}
                </p>
                <p className="font-display italic text-2xl text-[#E5C77B] leading-relaxed max-w-xl mx-auto">
                  “{activeWhisper.reflection}”
                </p>
                {canSaveMirrorNotes && onSaveMirrorNote && (
                  <div className="mt-6">
                    <button
                      type="button"
                      disabled={noteStatus === 'saving' || noteStatus === 'saved'}
                      onClick={async () => {
                        setNoteStatus('saving');
                        try {
                          await onSaveMirrorNote(
                            activeWhisper.question,
                            activeWhisper.reflection,
                          );
                          setNoteStatus('saved');
                        } catch {
                          setNoteStatus('error');
                        }
                      }}
                      className="min-h-[40px] px-5 py-2 border border-[#D4AF37]/50 bg-[#241118] hover:bg-[#3A0A14] text-xs text-[#E5C77B] tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-65"
                    >
                      {noteStatus === 'saving'
                        ? 'Đang lưu...'
                        : noteStatus === 'saved'
                          ? 'Đã lưu vào tài khoản'
                          : noteStatus === 'error'
                            ? 'Lưu chưa thành công · Thử lại'
                            : 'Lưu lời phản chiếu này'}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Artifact Accession Sidebar */}
        <aside className="lg:col-span-4 space-y-10">
          <div className="border-t border-[#D4AF37]/30 pt-6">
            <h2 className="font-display font-semibold text-xl text-[#F6F1E7] mb-5">
              Hồ Sơ Hiện Vật
            </h2>
            <div className="space-y-7">
              {category.artifacts.map((art) => (
                <div key={art.id} className="pb-6 border-b border-[#D4AF37]/15 last:border-b-0">
                  <p className="text-xs text-[#E5C77B] tabular-nums tracking-[0.1em]">
                    {art.code}
                  </p>
                  <h3 className="font-display font-semibold text-lg text-[#F6F1E7] mt-1">
                    {art.titleVi}
                  </h3>
                  <p className="font-display italic text-sm text-[#C6B9AB]">{art.titleEn}</p>
                  <dl className="mt-3 space-y-1.5 text-xs text-[#C6B9AB]">
                    <div className="flex gap-2">
                      <dt className="text-[#F6F1E7]/70 shrink-0">Xuất xứ:</dt>
                      <dd>{art.origin}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-[#F6F1E7]/70 shrink-0">Chất liệu:</dt>
                      <dd>{art.material}</dd>
                    </div>
                  </dl>
                  <p className="mt-2.5 text-xs text-[#C6B9AB] leading-relaxed">
                    {art.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#D4AF37]/20 pt-6">
            <h2 className="font-display text-lg text-[#F6F1E7] mb-2">Từ khóa chủ đề</h2>
            <p className="text-xs text-[#C6B9AB] leading-relaxed">
              {category.keywords.join(' · ')}
            </p>
          </div>
        </aside>
      </div>

      {/* Previous / Next Category Navigation */}
      <nav
        className="max-w-6xl mx-auto px-5 sm:px-8 mt-20 pt-10 border-t border-[#D4AF37]/20 grid grid-cols-1 sm:grid-cols-2 gap-6"
        aria-label="Chuyển chương"
      >
        <button
          type="button"
          onClick={() => onOpenCategory(prevCategory.slug)}
          className="text-left group py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-[#C6B9AB]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Chương trước
          </span>
          <p className="font-display text-2xl text-[#F6F1E7] group-hover:text-[#E5C77B] transition-colors mt-1">
            {prevCategory.titleVi}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenCategory(nextCategory.slug)}
          className="sm:text-right group py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-[#C6B9AB]">
            Chương tiếp theo
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
          <p className="font-display text-2xl text-[#F6F1E7] group-hover:text-[#E5C77B] transition-colors mt-1">
            {nextCategory.titleVi}
          </p>
        </button>
      </nav>
    </article>
  );
}

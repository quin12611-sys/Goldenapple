import React, { useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { resolveAssetUrl, type CmsCategory } from '../lib/cms';
import { GoldenAppleEmblem } from './RoyalIcons';

interface CategorySectionProps {
  categories: CmsCategory[];
  postCounts: Record<string, number>;
  bookmarks: string[];
  onOpenCategory: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
}

const ACCENT_GLOW: Record<CmsCategory['accentTone'], string> = {
  gold: 'group-hover:border-[#E5C77B]/80 group-hover:shadow-[0_12px_36px_rgba(212,175,55,0.2)]',
  ruby: 'group-hover:border-[#E5C77B]/80 group-hover:shadow-[0_12px_36px_rgba(158,27,50,0.28)]',
  emerald: 'group-hover:border-[#E5C77B]/80 group-hover:shadow-[0_12px_36px_rgba(23,48,40,0.45)]',
};

export function CategorySection({
  categories,
  postCounts,
  bookmarks,
  onOpenCategory,
  onToggleBookmark,
}: CategorySectionProps) {
  return (
    <section
      id="categories-section"
      className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-7 border-b border-[#D4AF37]/25">
        <div>
          <p className="font-display italic text-sm tracking-[0.2em] text-[#E5C77B] mb-2">
            Explore the Kingdom
          </p>
          <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#F6F1E7]">
            Sáu Miền Cổ Tích Hoàng Gia
          </h2>
        </div>
        <p className="text-sm text-[#C6B9AB] max-w-md leading-relaxed">
          Mỗi cánh cửa mở ra một kho lưu trữ riêng biệt trong thế giới GOLDEN APPLE.
        </p>
      </div>

      {/* Mobile: 2 cards per row · Desktop: balanced 3-column grid */}
      <div className="mt-8 sm:mt-12 grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-8">
        {categories.map((category, idx) => (
          <RoyalCategoryCard
            key={category.slug}
            category={category}
            indexNumber={idx + 1}
            postCount={postCounts[category.slug] ?? 0}
            isBookmarked={bookmarks.includes(category.slug)}
            onOpen={() => onOpenCategory(category.slug)}
            onToggleBookmark={() => onToggleBookmark(category.slug)}
          />
        ))}
      </div>
    </section>
  );
}

interface RoyalCategoryCardProps {
  category: CmsCategory;
  indexNumber: number;
  postCount: number;
  isBookmarked: boolean;
  onOpen: () => void;
  onToggleBookmark: () => void;
}

function RoyalCategoryCard({
  category,
  indexNumber,
  postCount,
  isBookmarked,
  onOpen,
  onToggleBookmark,
}: RoyalCategoryCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      className={`group relative flex flex-col h-full bg-[#120D10] border border-[#D4AF37]/32 transition-all duration-300 ${
        ACCENT_GLOW[category.accentTone]
      } hover:-translate-y-1`}
    >
      {/* Subtle gilded inner frame hairline */}
      <div
        className="pointer-events-none absolute inset-1.5 border border-[#D4AF37]/12 z-10"
        aria-hidden="true"
      />

      {/* Cover illustration preserving original 4:3 aspect ratio */}
      <button
        type="button"
        onClick={onOpen}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B090A] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
        aria-label={`Explore ${category.titleEn}`}
      >
        {category.coverImage && !imgError ? (
          <img
            src={resolveAssetUrl(category.coverImage)}
            alt={category.titleEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#241118] via-[#120D10] to-[#0B090A]">
            <GoldenAppleEmblem className="w-12 h-12 opacity-80" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#120D10] via-[#120D10]/20 to-transparent opacity-85" />
      </button>

      {/* Card Body */}
      <div className="relative z-20 flex flex-col flex-1 px-3.5 pt-3.5 pb-4 sm:px-6 sm:pt-5 sm:pb-6">
        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#C6B9AB]">
          <span className="text-[#E5C77B] tabular-nums truncate">
            {String(indexNumber).padStart(2, '0')}
            <span className="hidden sm:inline mx-1.5 text-[#D4AF37]/45">·</span>
            <span className="hidden sm:inline text-[#C6B9AB]">{category.titleVi}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark();
            }}
            className={`min-w-[30px] min-h-[30px] sm:min-w-[34px] sm:min-h-[34px] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
              isBookmarked ? 'text-[#E5C77B]' : 'text-[#C6B9AB]/65 hover:text-[#E5C77B]'
            }`}
            aria-label={isBookmarked ? `Bỏ lưu ${category.titleEn}` : `Lưu ${category.titleEn}`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <h3 className="mt-1 font-display font-semibold text-base sm:text-2xl leading-snug text-[#F6F1E7] group-hover:text-[#E5C77B] transition-colors">
          <button
            type="button"
            onClick={onOpen}
            className="text-left cursor-pointer focus-visible:outline-none"
          >
            {category.titleEn}
          </button>
        </h3>

        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#C6B9AB] leading-relaxed line-clamp-3 flex-1">
          {category.description}
        </p>

        <div className="mt-3.5 sm:mt-5 pt-3 border-t border-[#D4AF37]/16 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="text-[#C6B9AB]/85 tabular-nums truncate">
            {postCount} bài viết
          </span>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-1 sm:gap-1.5 text-[#E5C77B] group-hover:gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Explore
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

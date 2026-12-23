import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_ASSETS } from '../data/fairytaleData';
import type { CmsCategory } from '../lib/cms';
import { CategorySection } from './CategorySection';

interface HomePageProps {
  categories: CmsCategory[];
  postCounts: Record<string, number>;
  hasAnyPublishedPosts?: boolean;
  onOpenCategory: (slug: string) => void;
  bookmarks: string[];
  onToggleBookmark: (slug: string) => void;
}

export function HomePage({
  categories,
  postCounts,
  hasAnyPublishedPosts = false,
  onOpenCategory,
  bookmarks,
  onToggleBookmark,
}: HomePageProps) {
  const visibleCategories = hasAnyPublishedPosts
    ? categories.filter((c) => (postCounts[c.slug] ?? 0) > 0)
    : categories;

  const handleScrollToCategories = () => {
    const el = document.getElementById('categories-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="ga-animate-enter">
      {/* Cinematic Royal Palace Hero (preserved unchanged) */}
      <section className="relative min-h-[78vh] sm:min-h-[82vh] flex items-end overflow-hidden bg-[#0B090A]">
        <div className="absolute inset-0">
          <img
            src={HERO_ASSETS.palaceCastle}
            alt="Lâu đài cổ tích Gothic thắp nến lung linh phía sau khu vườn hồng mờ sương"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B090A] via-[#0B090A]/52 to-[#0B090A]/30" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 22% 72%, rgba(100, 14, 29, 0.38) 0%, transparent 55%)',
            }}
          />
        </div>

        <div className="relative z-20 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-24 pb-16 sm:pb-24">
          <p className="font-display italic text-sm sm:text-base tracking-[0.22em] text-[#E5C77B] mb-3">
            A Fairytale World Beyond the Mirror
          </p>
          <h1 className="font-display font-semibold text-[#F6F1E7] text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[1.06] tracking-[0.04em] max-w-3xl">
            GOLDEN APPLE <span className="text-gold-foil">– Táo Vàng</span>
          </h1>
          <p className="mt-5 text-[15px] sm:text-base text-[#F6F1E7]/85 max-w-2xl leading-[1.75]">
            Bước vào lâu đài đá cổ kính nơi ánh nến vàng champagne hòa cùng sắc đỏ ruby trầm ấm. Tại đây, mỗi tấm gương cổ, mỗi trái táo đọng sương và từng trang cổ thư đều lưu giữ một mảnh phép màu vượt ngoài thời gian.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={handleScrollToCategories}
              className="min-h-[46px] px-7 py-3 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/60 text-[#F6F1E7] text-sm tracking-[0.1em] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
            >
              Khám phá danh mục
              <ArrowRight className="w-4 h-4 text-[#E5C77B]" />
            </button>
            <button
              type="button"
              onClick={() => onOpenCategory('magic-mirror')}
              className="min-h-[46px] px-2 py-3 text-sm text-[#E5C77B] hover:text-[#F6F1E7] border-b border-[#D4AF37]/40 hover:border-[#F6F1E7] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
            >
              Ghé thăm Gương Thần
            </button>
          </div>
        </div>
      </section>

      {/* Six-Category Royal Grid (hides empty categories once posts exist) */}
      <CategorySection
        categories={visibleCategories}
        postCounts={postCounts}
        bookmarks={bookmarks}
        onOpenCategory={onOpenCategory}
        onToggleBookmark={onToggleBookmark}
      />

      {/* Editorial Feature Split: Gold & Ruby Symbolism (preserved unchanged) */}
      <section className="border-y border-[#D4AF37]/18 bg-[#120D10]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 overflow-hidden border border-[#D4AF37]/25 bg-[#0B090A]">
            <img
              src={HERO_ASSETS.goldenApple}
              alt="Táo vàng bảo thạch phát sáng giữa khu vườn đêm cổ tích"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[280px] object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="font-display italic text-sm tracking-[0.2em] text-[#E5C77B] mb-2">
              The Royal Motif
            </p>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#F6F1E7] leading-tight">
              Ánh Kim Vàng Và Sắc Đỏ Ruby
            </h2>
            <div className="w-16 h-px bg-[#D4AF37]/50 my-6" />
            <p className="text-[15px] text-[#C6B9AB] leading-[1.8] max-w-xl">
              Mọi góc nhìn trong GOLDEN APPLE được xây dựng như một triển lãm nghệ thuật cổ điển. Thay vì sắc màu hoạt hình rực rỡ, thế giới này chọn ánh kim của vàng champagne, độ sâu nhung của rượu vang đỏ và khoảng lặng xanh thẳm từ khu rừng ngàn năm.
            </p>

            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#D4AF37]/18">
              <div>
                <dt className="font-display text-lg text-[#E5C77B]">Quả Táo Vàng</dt>
                <dd className="text-sm text-[#C6B9AB] mt-1 leading-relaxed">
                  Biểu tượng của trí tuệ, bảo thạch hoàng gia và chiếc chìa khóa mở lối sau tấm gương.
                </dd>
              </div>
              <div>
                <dt className="font-display text-lg text-[#E5C77B]">Quả Táo Đỏ Ruby</dt>
                <dd className="text-sm text-[#C6B9AB] mt-1 leading-relaxed">
                  Gợi nhắc phép màu quyến rũ, bí ẩn của bóng đêm và những câu chuyện đầy kịch tính.
                </dd>
              </div>
            </dl>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => onOpenCategory('poisoned-garden')}
                className="min-h-[44px] inline-flex items-center gap-2 text-sm text-[#E5C77B] hover:text-[#F6F1E7] border-b border-[#D4AF37]/45 pb-1 transition-colors cursor-pointer"
              >
                Khám phá The Poisoned Garden
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

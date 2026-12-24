import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Heart } from 'lucide-react';
import type { CmsCategory, CmsPost } from '../lib/cms';
import { isSafeExternalUrl, resolveAssetUrl } from '../lib/cms';
import { GoldenAppleEmblem } from './RoyalIcons';

interface PostDetailPageProps {
  post: CmsPost | null;
  category: CmsCategory | null;
  isLiked: boolean;
  canLike: boolean;
  onToggleLike: (post: CmsPost) => Promise<void>;
  onRequireLogin: () => void;
  onBackToCategory: (slug: string) => void;
  onNavigateHome: () => void;
}

export function PostDetailPage({
  post,
  category,
  isLiked,
  canLike,
  onToggleLike,
  onRequireLogin,
  onBackToCategory,
  onNavigateHome,
}: PostDetailPageProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [likeNotice, setLikeNotice] = useState(false);

  if (!post) {
    return (
      <div className="ga-animate-enter max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center">
        <GoldenAppleEmblem className="w-12 h-12 mx-auto mb-4 opacity-70" />
        <h1 className="font-display text-3xl text-[#F6F1E7]">
          Không tìm thấy bài viết
        </h1>
        <p className="text-sm text-[#C6B9AB] mt-3">
          Bài viết này có thể đã bị ẩn, xóa hoặc chưa được xuất bản.
        </p>
        <button
          type="button"
          onClick={onNavigateHome}
          className="mt-8 min-h-[44px] px-6 border border-[#D4AF37]/50 bg-[#171114] text-sm text-[#E5C77B] hover:bg-[#3A0A14] transition-colors cursor-pointer"
        >
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  const publishedDate = post.createdAtMs
    ? new Date(post.createdAtMs).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  const handleLike = async () => {
    if (!canLike) {
      setLikeNotice(true);
      return;
    }
    setLikeNotice(false);
    await onToggleLike(post);
  };

  return (
    <article className="ga-animate-enter pb-24">
      {/* Top quiet breadcrumb */}
      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-8 pb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#D4AF37]/18">
        <button
          type="button"
          onClick={() =>
            category ? onBackToCategory(category.slug) : onNavigateHome()
          }
          className="inline-flex items-center gap-2 min-h-[40px] text-sm text-[#C6B9AB] hover:text-[#E5C77B] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {category ? `Quay lại ${category.titleEn}` : 'Quay lại trang chủ'}
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          className="text-xs text-[#C6B9AB] hover:text-[#E5C77B] transition-colors cursor-pointer"
        >
          Trang chủ
        </button>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6B9AB] mb-3">
          <span className="text-[#E5C77B]">
            {category?.titleEn ?? post.categorySlug}
          </span>
          {post.badge !== 'NONE' && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={
                  post.badge === 'HOT'
                    ? 'font-semibold text-[#F18F9B] tracking-[0.1em]'
                    : 'font-semibold text-[#F5E1A4] tracking-[0.1em]'
                }
              >
                {post.badge}
              </span>
            </>
          )}
          {publishedDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{publishedDate}</span>
            </>
          )}
        </div>

        <h1 className="font-display font-semibold text-[clamp(2rem,5vw,3.5rem)] leading-[1.08] text-[#F6F1E7]">
          {post.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[#E5C77B]/90 leading-relaxed max-w-2xl">
          {post.shortDescription}
        </p>
      </header>

      {/* Cover Image */}
      {post.coverImage && !imgFailed && (
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="aspect-[16/9] w-full overflow-hidden border border-[#D4AF37]/30 bg-[#120D10]">
            <img
              src={resolveAssetUrl(post.coverImage)}
              alt={post.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      )}

      {/* Full Article Body */}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 mt-12">
        {post.content ? (
          <div className="royal-drop-cap text-base sm:text-[17px] text-[#F6F1E7]/90 leading-[1.9] whitespace-pre-line">
            {post.content}
          </div>
        ) : (
          <p className="text-sm text-[#C6B9AB] italic">
            Bài viết chưa có nội dung chi tiết.
          </p>
        )}

        {post.tags.length > 0 && (
          <p className="mt-10 pt-6 border-t border-[#D4AF37]/18 text-xs text-[#C6B9AB]">
            Thẻ: <span className="text-[#E5C77B]">{post.tags.join(' · ')}</span>
          </p>
        )}

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-[#D4AF37]/22 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => void handleLike()}
              className={`min-h-[44px] px-5 border inline-flex items-center gap-2 text-sm transition-colors cursor-pointer ${
                isLiked
                  ? 'border-[#9E1B32] bg-[#3A0A14] text-[#F6F1E7]'
                  : 'border-[#D4AF37]/35 bg-[#171114] text-[#C6B9AB] hover:text-[#F6F1E7]'
              }`}
            >
              <Heart
                className="w-4 h-4 text-[#E5C77B]"
                fill={isLiked ? '#E5C77B' : 'none'}
              />
              <span className="tabular-nums">{post.likesCount}</span> lượt thích
            </button>
            {likeNotice && (
              <button
                type="button"
                onClick={onRequireLogin}
                className="text-left text-xs text-[#E5C77B] underline underline-offset-4 cursor-pointer"
              >
                Đăng nhập Google để thả tim bài viết
              </button>
            )}
          </div>

          {post.externalUrl && isSafeExternalUrl(post.externalUrl) && (
            <a
              href={post.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/65 text-sm text-[#F6F1E7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              Mở liên kết ngoài
              <ExternalLink className="w-4 h-4 text-[#E5C77B]" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

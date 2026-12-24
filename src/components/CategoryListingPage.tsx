import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Heart,
  Search,
} from 'lucide-react';
import { MIRROR_WHISPERS } from '../data/fairytaleData';
import type { CmsCategory, CmsPost } from '../lib/cms';
import { isSafeExternalUrl, resolveAssetUrl } from '../lib/cms';
import { GoldenAppleEmblem } from './RoyalIcons';

type SortMode = 'newest' | 'oldest' | 'popular';
const PAGE_SIZE = 6;

interface CategoryListingPageProps {
  categorySlug: string;
  categories: CmsCategory[];
  posts: CmsPost[];
  postsLoading: boolean;
  likedPostIds: Set<string>;
  canLike: boolean;
  onToggleLike: (post: CmsPost) => Promise<void>;
  bookmarks: string[];
  onToggleBookmark: (slug: string) => void;
  onSelectCategory: (slug: string) => void;
  onOpenPost: (post: CmsPost) => void;
  onNavigateHome: () => void;
  onRequireLogin: () => void;
  canSaveMirrorNotes?: boolean;
  onSaveMirrorNote?: (question: string, reflection: string) => Promise<void>;
}

export function CategoryListingPage({
  categorySlug,
  categories,
  posts,
  postsLoading,
  likedPostIds,
  canLike,
  onToggleLike,
  bookmarks,
  onToggleBookmark,
  onSelectCategory,
  onOpenPost,
  onNavigateHome,
  onRequireLogin,
  canSaveMirrorNotes = false,
  onSaveMirrorNote,
}: CategoryListingPageProps) {
  const activeCategory =
    categories.find((c) => c.slug === categorySlug) ?? categories[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>(categorySlug);
  const [filterTag, setFilterTag] = useState<string>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [likeNotice, setLikeNotice] = useState(false);

  // Magic Mirror reflection state
  const [selectedWhisperId, setSelectedWhisperId] = useState<string>(MIRROR_WHISPERS[0].id);
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  React.useEffect(() => {
    setFilterCategory(categorySlug);
    setFilterTag('ALL');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
    setLikeNotice(false);
    setNoteStatus('idle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [categorySlug]);

  const categoryTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.slug, c.titleEn);
    }
    return map;
  }, [categories]);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    const scoped =
      filterCategory === 'ALL'
        ? posts
        : posts.filter((p) => p.categorySlug === filterCategory);
    for (const p of scoped) {
      for (const t of p.tags) {
        tagSet.add(t);
      }
    }
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [posts, filterCategory]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (filterCategory !== 'ALL' && post.categorySlug !== filterCategory) {
        return false;
      }
      if (filterTag !== 'ALL' && !post.tags.includes(filterTag)) {
        return false;
      }
      if (q) {
        const hayTitle = post.title.toLowerCase();
        const hayDesc = post.shortDescription.toLowerCase();
        const hayTags = post.tags.join(' ').toLowerCase();
        return hayTitle.includes(q) || hayDesc.includes(q) || hayTags.includes(q);
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'oldest') {
      sorted.sort((a, b) => a.createdAtMs - b.createdAtMs);
    } else if (sortMode === 'popular') {
      sorted.sort((a, b) => b.likesCount - a.likesCount || b.createdAtMs - a.createdAtMs);
    } else {
      sorted.sort((a, b) => b.createdAtMs - a.createdAtMs);
    }
    return sorted;
  }, [posts, filterCategory, filterTag, searchQuery, sortMode]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = filteredPosts.length > visibleCount;
  const isBookmarked = activeCategory ? bookmarks.includes(activeCategory.slug) : false;

  const handleLikeClick = async (post: CmsPost) => {
    if (!canLike) {
      setLikeNotice(true);
      return;
    }
    setLikeNotice(false);
    await onToggleLike(post);
  };

  const activeWhisper =
    MIRROR_WHISPERS.find((w) => w.id === selectedWhisperId) ?? MIRROR_WHISPERS[0];

  if (!activeCategory) return null;

  return (
    <div className="ga-animate-enter pb-20">
      {/* Category Header Banner */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/25 bg-[#0B090A]">
        <div className="absolute inset-0">
          {activeCategory.coverImage ? (
            <img
              src={resolveAssetUrl(activeCategory.coverImage)}
              alt={activeCategory.titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-40"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B090A] via-[#0B090A]/78 to-[#0B090A]/65" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-12 sm:pb-16">
          <div className="flex items-center justify-between gap-4 mb-8">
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
              onClick={() => onToggleBookmark(activeCategory.slug)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 border text-xs tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
                isBookmarked
                  ? 'border-[#E5C77B] bg-[#3A0A14] text-[#E5C77B]'
                  : 'border-[#D4AF37]/35 bg-[#120D10]/70 text-[#C6B9AB] hover:text-[#F6F1E7] hover:border-[#D4AF37]/65'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              {isBookmarked ? 'Đã lưu danh mục' : 'Lưu danh mục'}
            </button>
          </div>

          <p className="font-display italic text-sm sm:text-base tracking-[0.18em] text-[#E5C77B]">
            {activeCategory.titleVi}
          </p>
          <h1 className="font-display font-semibold text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.06] text-[#F6F1E7] mt-1">
            {activeCategory.titleEn}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#C6B9AB] max-w-2xl leading-relaxed">
            {activeCategory.description}
          </p>
        </div>
      </section>

      {/* Search, Filter & Sort Toolbar */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8">
        <div className="p-4 sm:p-5 bg-[#120D10] border border-[#D4AF37]/25 grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#E5C77B]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm theo tiêu đề hoặc thẻ..."
              aria-label="Tìm kiếm bài viết"
              className="w-full min-h-[44px] pl-10 pr-4 bg-[#0B090A] border border-[#D4AF37]/30 focus:border-[#E5C77B] text-sm text-[#F6F1E7] placeholder:text-[#C6B9AB]/55 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3">
            <select
              value={filterCategory}
              onChange={(e) => {
                const next = e.target.value;
                setFilterCategory(next);
                setFilterTag('ALL');
                setVisibleCount(PAGE_SIZE);
                if (next !== 'ALL') {
                  onSelectCategory(next);
                }
              }}
              aria-label="Lọc theo danh mục"
              className="w-full min-h-[44px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 focus:border-[#E5C77B] text-sm text-[#F6F1E7] focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.titleEn}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Filter */}
          <div className="md:col-span-2">
            <select
              value={filterTag}
              onChange={(e) => {
                setFilterTag(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Lọc theo thẻ"
              className="w-full min-h-[44px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 focus:border-[#E5C77B] text-sm text-[#F6F1E7] focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tất cả thẻ</option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Mode */}
          <div className="md:col-span-2">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sắp xếp bài viết"
              className="w-full min-h-[44px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 focus:border-[#E5C77B] text-sm text-[#F6F1E7] focus:outline-none cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
              <option value="popular">Phổ biến nhất</option>
            </select>
          </div>
        </div>

        {/* Result Count & Sign-in Notice for Likes */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#C6B9AB]">
          <p className="tabular-nums">
            Hiển thị {visiblePosts.length} / {filteredPosts.length} bài viết
          </p>
          {likeNotice && (
            <button
              type="button"
              onClick={onRequireLogin}
              className="text-[#E5C77B] underline underline-offset-4 cursor-pointer"
            >
              Vui lòng đăng nhập Google để thả tim bài viết
            </button>
          )}
        </div>
      </section>

      {/* Post Grid Library */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 mt-8">
        {postsLoading ? (
          <div className="py-20 text-center border border-[#D4AF37]/20 bg-[#120D10]">
            <GoldenAppleEmblem className="w-10 h-10 mx-auto mb-3 opacity-75" />
            <p className="text-sm text-[#C6B9AB]">Đang tải kho bài viết...</p>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="py-20 px-6 text-center border border-[#D4AF37]/22 bg-[#120D10]">
            <GoldenAppleEmblem className="w-11 h-11 mx-auto mb-4 opacity-70" />
            <h2 className="font-display text-2xl text-[#F6F1E7]">
              Chưa có bài viết nào được xuất bản
            </h2>
            <p className="text-sm text-[#C6B9AB] max-w-md mx-auto mt-2 leading-relaxed">
              {searchQuery || filterTag !== 'ALL'
                ? 'Không tìm thấy bài viết khớp với bộ lọc hiện tại. Hãy thử từ khóa khác.'
                : 'Kho lưu trữ của danh mục này đang chờ bài viết mới từ Quản trị viên.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {visiblePosts.map((post) => (
                <CmsPostCard
                  key={post.id}
                  post={post}
                  categoryTitle={categoryTitleMap.get(post.categorySlug) ?? post.categorySlug}
                  isLiked={likedPostIds.has(post.id)}
                  onLike={() => void handleLikeClick(post)}
                  onViewDetails={() => onOpenPost(post)}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="min-h-[46px] px-8 py-2.5 border border-[#D4AF37]/55 bg-[#171114] hover:bg-[#3A0A14] text-sm text-[#E5C77B] tracking-[0.1em] transition-colors cursor-pointer"
                >
                  Xem thêm bài viết
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Interactive Magic Mirror Oracle preserved on The Magic Mirror page */}
      {activeCategory.slug === 'magic-mirror' && (
        <section className="max-w-4xl mx-auto px-5 sm:px-8 mt-16">
          <div className="p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/30">
            <p className="font-display italic text-sm tracking-[0.16em] text-[#E5C77B]">
              Mirror Consultation
            </p>
            <h2 className="font-display font-semibold text-2xl text-[#F6F1E7] mt-1">
              Đặt câu hỏi trước Gương Thần
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className={`text-left p-4 border text-sm transition-colors cursor-pointer ${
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
            <div className="mt-6 pt-6 border-t border-[#D4AF37]/20 text-center">
              <p className="text-xs tracking-[0.16em] text-[#C6B9AB] mb-2">
                {activeWhisper.motif}
              </p>
              <p className="font-display italic text-2xl text-[#E5C77B] leading-relaxed max-w-xl mx-auto">
                “{activeWhisper.reflection}”
              </p>
              {canSaveMirrorNotes && onSaveMirrorNote && (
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
                  className="mt-5 min-h-[40px] px-5 py-2 border border-[#D4AF37]/50 bg-[#241118] hover:bg-[#3A0A14] text-xs text-[#E5C77B] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {noteStatus === 'saving'
                    ? 'Đang lưu...'
                    : noteStatus === 'saved'
                      ? 'Đã lưu vào tài khoản'
                      : noteStatus === 'error'
                        ? 'Lưu chưa thành công · Thử lại'
                        : 'Lưu lời phản chiếu này'}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}

interface CmsPostCardProps {
  post: CmsPost;
  categoryTitle: string;
  isLiked: boolean;
  onLike: () => void;
  onViewDetails: () => void;
}

function CmsPostCard({
  post,
  categoryTitle,
  isLiked,
  onLike,
  onViewDetails,
}: CmsPostCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col h-full bg-[#120D10] border border-[#D4AF37]/26 hover:border-[#E5C77B]/70 transition-all duration-300">
      <button
        type="button"
        onClick={onViewDetails}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B090A] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
        aria-label={`Xem chi tiết ${post.title}`}
      >
        {post.coverImage && !imgFailed ? (
          <img
            src={resolveAssetUrl(post.coverImage)}
            alt={post.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#241118] to-[#0B090A]">
            <GoldenAppleEmblem className="w-10 h-10 opacity-70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#120D10]/70 via-transparent to-transparent" />
      </button>

      <div className="p-5 flex flex-col flex-1">
        {/* Clean unboxed metadata + NEW / HOT label */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#C6B9AB]">
          <span className="truncate">
            <span className="text-[#E5C77B]">{categoryTitle}</span>
            {post.badge !== 'NONE' && (
              <>
                <span className="mx-1.5 text-[#D4AF37]/45" aria-hidden="true">
                  ·
                </span>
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
          </span>
          <button
            type="button"
            onClick={onLike}
            className={`min-h-[32px] inline-flex items-center gap-1 text-xs transition-colors cursor-pointer shrink-0 ${
              isLiked ? 'text-[#E5C77B]' : 'text-[#C6B9AB] hover:text-[#E5C77B]'
            }`}
            aria-label={`Thích ${post.title}`}
          >
            <Heart className="w-3.5 h-3.5" fill={isLiked ? '#E5C77B' : 'none'} />
            <span className="tabular-nums">{post.likesCount}</span>
          </button>
        </div>

        <h3 className="mt-2 font-display font-semibold text-xl text-[#F6F1E7] group-hover:text-[#E5C77B] transition-colors leading-snug">
          <button
            type="button"
            onClick={onViewDetails}
            className="text-left cursor-pointer"
          >
            {post.title}
          </button>
        </h3>

        <p className="mt-2 text-sm text-[#C6B9AB] leading-relaxed line-clamp-3 flex-1">
          {post.shortDescription}
        </p>

        {post.tags.length > 0 && (
          <p className="mt-3 text-xs text-[#C6B9AB]/75 truncate">
            {post.tags.join(' · ')}
          </p>
        )}

        <div className="mt-4 pt-4 border-t border-[#D4AF37]/15 flex items-center gap-3">
          <button
            type="button"
            onClick={onViewDetails}
            className="flex-1 min-h-[40px] px-3 border border-[#D4AF37]/40 hover:border-[#E5C77B] bg-[#171114] text-xs text-[#F6F1E7] transition-colors cursor-pointer whitespace-nowrap"
          >
            Xem chi tiết
          </button>
          {post.externalUrl && isSafeExternalUrl(post.externalUrl) && (
            <a
              href={post.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 border border-[#9E1B32]/70 bg-[#241118] hover:bg-[#3A0A14] text-xs text-[#E5C77B] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              aria-label={`Mở liên kết ngoài cho ${post.title}`}
            >
              Mở web
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

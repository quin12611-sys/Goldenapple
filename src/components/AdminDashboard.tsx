import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Edit2,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  AccentTone,
  CmsCategory,
  CmsPost,
  DEFAULT_CATEGORIES,
  MediaAsset,
  PostBadge,
  PostInput,
  PostStatus,
  ROYAL_ARTWORK_LIBRARY,
  createPost,
  deleteCategory,
  deleteMediaAsset,
  deletePost,
  fetchAllPostsForAdmin,
  fetchMediaAssets,
  isAdminUser,
  resolveAssetUrl,
  sanitizeSlug,
  saveCategory,
  seedDefaultCategories,
  updatePost,
  updatePostStatus,
  uploadMediaFile,
} from '../lib/cms';
import { GoogleOfficialIcon, GoldenAppleEmblem } from './RoyalIcons';

export type AdminTab = 'manage' | 'published' | 'drafts' | 'categories' | 'media';
export type AdminAction = 'create' | 'manage' | 'published' | 'drafts';

interface AdminDashboardProps {
  firebaseUser: User | null;
  authReady: boolean;
  categories: CmsCategory[];
  initialAction?: AdminAction;
  onRefreshPublicData: () => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onNavigateHome: () => void;
  onOpenPost?: (post: CmsPost) => void;
}

const EMPTY_POST_FORM: PostInput = {
  title: '',
  coverImage: '',
  shortDescription: '',
  content: '',
  categorySlug: 'royal-library',
  tags: [],
  badge: 'NONE',
  externalUrl: '',
  status: 'draft',
};

export function AdminDashboard({
  firebaseUser,
  authReady,
  categories,
  initialAction = 'manage',
  onRefreshPublicData,
  onGoogleLogin,
  onLogout,
  onNavigateHome,
  onOpenPost,
}: AdminDashboardProps) {
  const adminAuthorized = isAdminUser(firebaseUser);

  const [tab, setTab] = useState<AdminTab>(
    initialAction === 'published' || initialAction === 'drafts' ? initialAction : 'manage',
  );
  const [posts, setPosts] = useState<CmsPost[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Filters on Posts list
  const [postSearch, setPostSearch] = useState('');
  const [postCategoryFilter, setPostCategoryFilter] = useState<string>('all');

  // Post Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState<PostInput>(EMPTY_POST_FORM);
  const [tagsRaw, setTagsRaw] = useState('');
  const [savingPost, setSavingPost] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Category Editor Form
  const [catSlug, setCatSlug] = useState('');
  const [catTitleEn, setCatTitleEn] = useState('');
  const [catTitleVi, setCatTitleVi] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catCover, setCatCover] = useState('');
  const [catTone, setCatTone] = useState<AccentTone>('gold');
  const [catOrder, setCatOrder] = useState<number>(categories.length + 1);
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null);
  const [savingCat, setSavingCat] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaUploadRef = useRef<HTMLInputElement | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!adminAuthorized) return;
    setLoadingData(true);
    setErrorMessage(null);
    try {
      const [allPosts, allMedia] = await Promise.all([
        fetchAllPostsForAdmin(),
        fetchMediaAssets(),
      ]);
      setPosts(allPosts);
      setMedia(allMedia);
    } catch {
      setErrorMessage('Không thể tải dữ liệu quản trị từ cơ sở dữ liệu.');
    } finally {
      setLoadingData(false);
    }
  }, [adminAuthorized]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (!adminAuthorized) return;
    if (initialAction === 'create') {
      setTab('manage');
      setEditingPostId(null);
      setPostForm({
        ...EMPTY_POST_FORM,
        categorySlug: DEFAULT_CATEGORIES[0].slug,
      });
      setTagsRaw('');
      setShowMediaPicker(false);
      setEditorOpen(true);
    } else if (initialAction === 'published') {
      setTab('published');
      setEditorOpen(false);
    } else if (initialAction === 'drafts') {
      setTab('drafts');
      setEditorOpen(false);
    } else {
      setTab('manage');
    }
  }, [initialAction, adminAuthorized]);

  const stats = useMemo(() => {
    const published = posts.filter((p) => p.status === 'published').length;
    const draft = posts.filter((p) => p.status === 'draft').length;
    const hidden = posts.filter((p) => p.status === 'hidden').length;
    const totalLikes = posts.reduce((sum, p) => sum + p.likesCount, 0);
    return {
      total: posts.length,
      published,
      draftOrHidden: draft + hidden,
      categories: categories.length,
      totalLikes,
    };
  }, [posts, categories]);

  const tagSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return posts.filter((p) => {
      if (tab === 'published' && p.status !== 'published') return false;
      if (tab === 'drafts' && p.status === 'published') return false;
      if (postCategoryFilter !== 'all' && p.categorySlug !== postCategoryFilter) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.tags.join(' ').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [posts, postSearch, tab, postCategoryFilter]);

  const categoryMap = useMemo(() => {
    const m = new Map<string, CmsCategory>();
    for (const c of categories) m.set(c.slug, c);
    return m;
  }, [categories]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setErrorMessage(null);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const openNewPost = () => {
    setEditingPostId(null);
    setPostForm({
      ...EMPTY_POST_FORM,
      categorySlug: DEFAULT_CATEGORIES[0].slug,
    });
    setTagsRaw('');
    setShowMediaPicker(false);
    setEditorOpen(true);
  };

  const openEditPost = (post: CmsPost) => {
    setEditingPostId(post.id);
    setPostForm({
      title: post.title,
      coverImage: post.coverImage,
      shortDescription: post.shortDescription,
      content: post.content,
      categorySlug: post.categorySlug,
      tags: post.tags,
      badge: post.badge,
      externalUrl: post.externalUrl,
      status: post.status,
    });
    setTagsRaw(post.tags.join(', '));
    setShowMediaPicker(false);
    setEditorOpen(true);
  };

  const handleUploadCover = async (
    file: File,
    assignToForm: boolean,
  ) => {
    setUploadingImage(true);
    setErrorMessage(null);
    try {
      const asset = await uploadMediaFile(file);
      setMedia((prev) => [asset, ...prev]);
      if (assignToForm) {
        setPostForm((prev) => ({ ...prev, coverImage: asset.url }));
      }
      notify('Đã tải ảnh bìa lên thành công.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Tải ảnh thất bại.');
    } finally {
      setUploadingImage(false);
    }
  };

  const submitPostWithStatus = async (status: PostStatus) => {
    if (!postForm.title.trim()) {
      setErrorMessage('Vui lòng nhập tiêu đề bài viết.');
      return;
    }
    if (!postForm.shortDescription.trim()) {
      setErrorMessage('Vui lòng nhập mô tả ngắn cho bài viết.');
      return;
    }
    setSavingPost(true);
    setErrorMessage(null);
    try {
      const parsedTags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const safeCategorySlug = DEFAULT_CATEGORIES.some(
        (c) => c.slug === postForm.categorySlug,
      )
        ? postForm.categorySlug
        : DEFAULT_CATEGORIES[0].slug;

      const input: PostInput = {
        ...postForm,
        categorySlug: safeCategorySlug,
        tags: parsedTags,
        status,
      };

      if (editingPostId) {
        await updatePost(editingPostId, input);
        notify(
          status === 'published'
            ? 'Đã cập nhật và xuất bản bài viết.'
            : 'Đã lưu thay đổi vào bản nháp.',
        );
      } else {
        await createPost(input);
        notify(
          status === 'published'
            ? 'Đã tạo và xuất bản bài viết mới.'
            : 'Đã lưu bản nháp bài viết mới.',
        );
      }

      setEditorOpen(false);
      await Promise.all([loadAdminData(), onRefreshPublicData()]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể lưu bài viết.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitPostWithStatus(postForm.status);
  };

  const handleToggleVisibility = async (post: CmsPost) => {
    const nextStatus: PostStatus = post.status === 'published' ? 'hidden' : 'published';
    try {
      await updatePostStatus(post.id, nextStatus);
      notify(nextStatus === 'published' ? 'Đã xuất bản bài viết.' : 'Đã ẩn bài viết.');
      await Promise.all([loadAdminData(), onRefreshPublicData()]);
    } catch {
      setErrorMessage('Không thể đổi trạng thái bài viết.');
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await deletePost(id);
      setConfirmDeleteId(null);
      notify('Đã xóa bài viết.');
      await Promise.all([loadAdminData(), onRefreshPublicData()]);
    } catch {
      setErrorMessage('Không thể xóa bài viết.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setErrorMessage(null);
    try {
      const slugToUse = editingCatSlug ?? sanitizeSlug(catSlug || catTitleEn);
      await saveCategory(
        {
          slug: slugToUse,
          titleEn: catTitleEn,
          titleVi: catTitleVi,
          description: catDesc,
          coverImage: catCover,
          accentTone: catTone,
          sortOrder: Number(catOrder) || 10,
        },
        Boolean(editingCatSlug),
      );
      setEditingCatSlug(null);
      setCatSlug('');
      setCatTitleEn('');
      setCatTitleVi('');
      setCatDesc('');
      setCatCover('');
      setCatTone('gold');
      setCatOrder(categories.length + 2);
      notify('Đã lưu danh mục thành công.');
      await onRefreshPublicData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể lưu danh mục.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleSeedCategories = async () => {
    setSavingCat(true);
    try {
      await seedDefaultCategories();
      notify('Đã đồng bộ 6 danh mục mặc định lên Firestore.');
      await onRefreshPublicData();
    } catch {
      setErrorMessage('Không thể đồng bộ danh mục.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleAdminSignIn = async () => {
    setLoginLoading(true);
    setErrorMessage(null);
    try {
      await onGoogleLogin();
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setErrorMessage('Đăng nhập Google chưa hoàn tất. Vui lòng thử lại.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // Loading state while auth initializes
  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <GoldenAppleEmblem className="w-10 h-10 mx-auto mb-3 opacity-80" />
        <p className="text-sm text-[#C6B9AB]">Đang xác thực quyền truy cập...</p>
      </div>
    );
  }

  // Gate 1: Not signed in with Google
  if (!firebaseUser) {
    return (
      <div className="ga-animate-enter max-w-lg mx-auto px-5 py-16 sm:py-24">
        <div className="p-8 sm:p-10 bg-[#120D10] border border-[#D4AF37]/35 text-center">
          <GoldenAppleEmblem className="w-12 h-12 mx-auto mb-4" />
          <p className="font-display italic text-sm tracking-[0.2em] text-[#E5C77B]">
            Restricted Sanctuary
          </p>
          <h1 className="font-display font-semibold text-3xl text-[#F6F1E7] mt-1">
            Cổng Quản Trị GOLDEN APPLE
          </h1>
          <p className="text-sm text-[#C6B9AB] mt-4 leading-relaxed">
            Khu vực này chỉ dành riêng cho tài khoản Google Quản trị viên được ủy quyền (<span className="text-[#E5C77B]">{ADMIN_EMAIL}</span>).
          </p>

          <button
            type="button"
            disabled={loginLoading}
            onClick={() => void handleAdminSignIn()}
            className="mt-8 w-full min-h-[52px] px-6 bg-[#171114] hover:bg-[#1F161A] border border-[#D4AF37]/55 text-sm font-medium text-[#F6F1E7] inline-flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
          >
            <GoogleOfficialIcon className="w-5 h-5" />
            {loginLoading ? 'Đang mở Google...' : 'Đăng nhập bằng Google Quản trị'}
          </button>

          {errorMessage && (
            <p className="mt-4 text-xs text-[#F18F9B]" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-6 text-xs text-[#C6B9AB] hover:text-[#E5C77B] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại trang chủ
          </button>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in, but NOT the designated administrator email
  if (!adminAuthorized) {
    return (
      <div className="ga-animate-enter max-w-lg mx-auto px-5 py-16 sm:py-24">
        <div className="p-8 sm:p-10 bg-[#120D10] border border-[#9E1B32]/75 text-center">
          <ShieldAlert className="w-11 h-11 text-[#F18F9B] mx-auto mb-4" />
          <h1 className="font-display font-semibold text-3xl text-[#F6F1E7]">
            Không có quyền truy cập
          </h1>
          <p className="text-sm text-[#C6B9AB] mt-4 leading-relaxed">
            Tài khoản <span className="text-[#F6F1E7]">{firebaseUser.email}</span> hiện mang vai trò Người dùng thường (User) và không có quyền truy cập bảng điều khiển quản trị <span className="text-[#E5C77B]">/admin</span>.
          </p>
          <p className="text-xs text-[#C6B9AB]/80 mt-2">
            Chỉ tài khoản Google được chỉ định mới có quyền quản lý nội dung.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={onNavigateHome}
              className="min-h-[44px] px-5 border border-[#D4AF37]/40 text-sm text-[#F6F1E7] hover:bg-[#171114] cursor-pointer"
            >
              Về trang chủ
            </button>
            <button
              type="button"
              onClick={() => void onLogout()}
              className="min-h-[44px] px-5 bg-[#3A0A14] border border-[#9E1B32]/70 text-sm text-[#F6F1E7] inline-flex items-center justify-center gap-2 hover:bg-[#640E1D] cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#E5C77B]" />
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authorized Administrator CMS Dashboard
  return (
    <div className="ga-animate-enter max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#D4AF37]/25">
        <div>
          <p className="font-display italic text-sm tracking-[0.2em] text-[#E5C77B]">
            Royal Content Management
          </p>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[#F6F1E7] mt-1">
            Bảng Điều Khiển Quản Trị
          </h1>
          <p className="text-xs text-[#C6B9AB] mt-1">
            Quản trị viên: <span className="text-[#E5C77B]">{firebaseUser.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openNewPost}
            className="min-h-[44px] px-5 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/65 text-sm text-[#F6F1E7] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#E5C77B]" />
            Thêm bài viết mới
          </button>
          <button
            type="button"
            onClick={onNavigateHome}
            className="min-h-[44px] px-4 border border-[#D4AF37]/35 text-xs text-[#C6B9AB] hover:text-[#F6F1E7] cursor-pointer whitespace-nowrap"
          >
            Xem trang web
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMessage && (
        <div
          role="status"
          className="mt-5 p-3.5 border border-[#D4AF37]/50 bg-[#173028]/45 text-xs text-[#F6F1E7]"
        >
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div
          role="alert"
          className="mt-5 p-3.5 border border-[#9E1B32] bg-[#3A0A14]/55 text-xs text-[#F6F1E7]"
        >
          {errorMessage}
        </div>
      )}

      {/* Overview Stats */}
      <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          { label: 'Tổng bài viết', value: stats.total },
          { label: 'Đã xuất bản', value: stats.published },
          { label: 'Nháp / Ẩn', value: stats.draftOrHidden },
          { label: 'Danh mục', value: stats.categories },
          { label: 'Tổng lượt thích', value: stats.totalLikes },
        ].map((item) => (
          <div key={item.label} className="p-4 bg-[#120D10] border border-[#D4AF37]/22">
            <p className="text-xs text-[#C6B9AB]">{item.label}</p>
            <p className="font-display font-semibold text-3xl text-[#E5C77B] tabular-nums mt-1">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tab Bar */}
      <div className="mt-8 flex flex-wrap gap-1 p-1 bg-[#120D10] border border-[#D4AF37]/22 w-fit">
        {(
          [
            { id: 'manage', label: `Quản lý bài viết (${stats.total})` },
            { id: 'published', label: `Đã xuất bản (${stats.published})` },
            { id: 'drafts', label: `Bản nháp & Ẩn (${stats.draftOrHidden})` },
            { id: 'categories', label: 'Danh mục & Thẻ' },
            { id: 'media', label: 'Thư viện ảnh' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] px-4 sm:px-5 text-xs tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#3A0A14] text-[#E5C77B] border border-[#D4AF37]/45'
                : 'text-[#C6B9AB] hover:text-[#F6F1E7] border border-transparent'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: POSTS MANAGEMENT (ALL / PUBLISHED / DRAFTS) */}
      {(tab === 'manage' || tab === 'published' || tab === 'drafts') && (
        <section className="mt-6">
          <div className="p-4 bg-[#120D10] border border-[#D4AF37]/22 grid grid-cols-1 md:grid-cols-12 gap-3 mb-5">
            <input
              type="text"
              value={postSearch}
              onChange={(e) => setPostSearch(e.target.value)}
              placeholder="Tìm bài viết theo tiêu đề hoặc thẻ..."
              className="md:col-span-8 min-h-[42px] px-3.5 bg-[#0B090A] border border-[#D4AF37]/28 text-sm text-[#F6F1E7] placeholder:text-[#C6B9AB]/55 focus:outline-none focus:border-[#E5C77B]"
            />
            <select
              value={postCategoryFilter}
              onChange={(e) => setPostCategoryFilter(e.target.value)}
              className="md:col-span-4 min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/28 text-sm text-[#F6F1E7] focus:outline-none"
            >
              <option value="all">Tất cả 6 danh mục</option>
              {DEFAULT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.titleEn}
                </option>
              ))}
            </select>
          </div>

          {loadingData ? (
            <div className="py-16 text-center text-sm text-[#C6B9AB] border border-[#D4AF37]/20 bg-[#120D10]">
              Đang tải danh sách bài viết...
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-16 px-6 text-center border border-[#D4AF37]/22 bg-[#120D10]">
              <p className="font-display text-2xl text-[#F6F1E7]">
                {tab === 'published'
                  ? 'Chưa có bài viết nào được xuất bản'
                  : tab === 'drafts'
                    ? 'Không có bản nháp hoặc bài viết ẩn nào'
                    : 'Chưa có bài viết nào'}
              </p>
              <p className="text-sm text-[#C6B9AB] mt-2">
                Nhấn nút Thêm bài viết mới để soạn thảo và xuất bản nội dung lên GOLDEN APPLE.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map((post) => {
                const cat = categoryMap.get(post.categorySlug);
                return (
                  <div
                    key={post.id}
                    className="p-4 bg-[#120D10] border border-[#D4AF37]/24 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="w-full sm:w-28 aspect-[16/10] bg-[#0B090A] border border-[#D4AF37]/18 overflow-hidden shrink-0">
                      {post.coverImage ? (
                        <img
                          src={resolveAssetUrl(post.coverImage)}
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <GoldenAppleEmblem className="w-7 h-7 opacity-60" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6B9AB]">
                        <span className="text-[#E5C77B]">{cat?.titleEn ?? post.categorySlug}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            post.status === 'published'
                              ? 'text-[#7DD3A6]'
                              : post.status === 'hidden'
                                ? 'text-[#C6B9AB]'
                                : 'text-[#F5E1A4]'
                          }
                        >
                          {post.status === 'published'
                            ? 'Đã xuất bản'
                            : post.status === 'hidden'
                              ? 'Đã ẩn'
                              : 'Bản nháp'}
                        </span>
                        {post.badge !== 'NONE' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#F18F9B]">{post.badge}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{post.likesCount} thích</span>
                      </div>
                      <h3 className="font-display font-semibold text-xl text-[#F6F1E7] truncate mt-0.5">
                        {onOpenPost ? (
                          <button
                            type="button"
                            onClick={() => onOpenPost(post)}
                            className="hover:text-[#E5C77B] transition-colors text-left cursor-pointer truncate max-w-full"
                          >
                            {post.title}
                          </button>
                        ) : (
                          post.title
                        )}
                      </h3>
                      <p className="text-xs text-[#C6B9AB] line-clamp-1 mt-0.5">
                        {post.shortDescription}
                      </p>
                      {post.externalUrl && (
                        <a
                          href={post.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#E5C77B] hover:underline truncate max-w-full"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{post.externalUrl}</span>
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleVisibility(post)}
                        className="min-h-[38px] px-3 border border-[#D4AF37]/30 hover:border-[#E5C77B] text-xs text-[#C6B9AB] hover:text-[#F6F1E7] inline-flex items-center gap-1.5 cursor-pointer"
                        title={post.status === 'published' ? 'Ẩn bài viết' : 'Xuất bản bài viết'}
                      >
                        {post.status === 'published' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Ẩn
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-[#E5C77B]" />
                            Xuất bản
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditPost(post)}
                        className="min-h-[38px] px-3 border border-[#D4AF37]/35 hover:border-[#E5C77B] text-xs text-[#E5C77B] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Sửa
                      </button>

                      {confirmDeleteId === post.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post.id)}
                            className="min-h-[38px] px-3 bg-[#9E1B32] text-xs text-[#F6F1E7] cursor-pointer"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[38px] px-2.5 border border-[#D4AF37]/25 text-xs text-[#C6B9AB] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(post.id)}
                          className="min-h-[38px] px-2.5 border border-[#9E1B32]/55 hover:bg-[#3A0A14] text-[#F18F9B] cursor-pointer"
                          aria-label={`Xóa ${post.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CATEGORIES & TAGS */}
      {tab === 'categories' && (
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-semibold text-2xl text-[#F6F1E7]">
                Danh mục hiện có ({categories.length})
              </h2>
              <button
                type="button"
                disabled={savingCat}
                onClick={() => void handleSeedCategories()}
                className="min-h-[38px] px-4 border border-[#D4AF37]/40 text-xs text-[#E5C77B] hover:bg-[#241118] cursor-pointer"
              >
                Đồng bộ 6 danh mục mặc định
              </button>
            </div>

            <div className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.slug}
                  className="p-4 bg-[#120D10] border border-[#D4AF37]/24 flex items-center gap-4"
                >
                  <div className="w-16 h-12 bg-[#0B090A] border border-[#D4AF37]/20 overflow-hidden shrink-0">
                    {cat.coverImage && (
                      <img
                        src={resolveAssetUrl(cat.coverImage)}
                        alt={cat.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-lg text-[#F6F1E7] truncate">{cat.titleEn}</p>
                    <p className="text-xs text-[#C6B9AB] truncate">
                      {cat.titleVi} · {cat.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatSlug(cat.slug);
                        setCatSlug(cat.slug);
                        setCatTitleEn(cat.titleEn);
                        setCatTitleVi(cat.titleVi);
                        setCatDesc(cat.description);
                        setCatCover(cat.coverImage);
                        setCatTone(cat.accentTone);
                        setCatOrder(cat.sortOrder);
                      }}
                      className="min-h-[36px] px-3 border border-[#D4AF37]/35 text-xs text-[#E5C77B] cursor-pointer"
                    >
                      Sửa
                    </button>
                    {cat.isFromDb && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteCategory(cat.slug);
                          notify('Đã xóa danh mục.');
                          await onRefreshPublicData();
                        }}
                        className="min-h-[36px] px-2.5 border border-[#9E1B32]/55 text-[#F18F9B] cursor-pointer"
                        aria-label={`Xóa ${cat.titleEn}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-[#D4AF37]/18">
              <h3 className="font-display text-xl text-[#F6F1E7] mb-3">
                Thống kê thẻ (Tags)
              </h3>
              {tagSummary.length === 0 ? (
                <p className="text-xs text-[#C6B9AB]">Chưa có thẻ nào được gắn cho bài viết.</p>
              ) : (
                <p className="text-sm text-[#C6B9AB] leading-loose">
                  {tagSummary.map(([tag, count], i) => (
                    <span key={tag}>
                      <span className="text-[#E5C77B]">{tag}</span>{' '}
                      <span className="tabular-nums text-xs">({count})</span>
                      {i < tagSummary.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </p>
              )}
            </div>
          </div>

          {/* Add / Edit Category Form */}
          <form
            onSubmit={(e) => void handleSaveCategory(e)}
            className="lg:col-span-5 p-6 bg-[#120D10] border border-[#D4AF37]/28 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F6F1E7]">
                {editingCatSlug ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </h2>
              {editingCatSlug && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatSlug(null);
                    setCatSlug('');
                    setCatTitleEn('');
                    setCatTitleVi('');
                    setCatDesc('');
                    setCatCover('');
                  }}
                  className="text-xs text-[#C6B9AB] hover:text-[#E5C77B] cursor-pointer"
                >
                  Hủy sửa
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs text-[#C6B9AB] mb-1">Tên tiếng Anh *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={catTitleEn}
                onChange={(e) => {
                  setCatTitleEn(e.target.value);
                  if (!editingCatSlug) setCatSlug(sanitizeSlug(e.target.value));
                }}
                placeholder="VD: The Rose Gallery"
                className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C6B9AB] mb-1">Tên tiếng Việt *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={catTitleVi}
                onChange={(e) => setCatTitleVi(e.target.value)}
                placeholder="VD: Phòng Trưng Bày Hoa Hồng"
                className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C6B9AB] mb-1">Slug URL *</label>
              <input
                type="text"
                required
                disabled={Boolean(editingCatSlug)}
                value={catSlug}
                onChange={(e) => setCatSlug(sanitizeSlug(e.target.value))}
                placeholder="the-rose-gallery"
                className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] disabled:opacity-60 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C6B9AB] mb-1">Mô tả ngắn *</label>
              <textarea
                required
                maxLength={300}
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full p-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C6B9AB] mb-1">Đường dẫn ảnh bìa</label>
              <input
                type="text"
                value={catCover}
                onChange={(e) => setCatCover(e.target.value)}
                placeholder="/uploads/... hoặc https://..."
                className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#C6B9AB] mb-1">Sắc thái</label>
                <select
                  value={catTone}
                  onChange={(e) => setCatTone(e.target.value as AccentTone)}
                  className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7]"
                >
                  <option value="gold">Vàng kim</option>
                  <option value="ruby">Đỏ ruby</option>
                  <option value="emerald">Xanh rừng</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#C6B9AB] mb-1">Thứ tự</label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingCat}
              className="w-full min-h-[44px] bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/60 text-sm text-[#F6F1E7] cursor-pointer disabled:opacity-60"
            >
              {savingCat ? 'Đang lưu...' : editingCatSlug ? 'Cập nhật danh mục' : 'Tạo danh mục'}
            </button>
          </form>
        </section>
      )}

      {/* TAB 3: MEDIA LIBRARY */}
      {tab === 'media' && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-2xl text-[#F6F1E7]">
              Ảnh đã tải lên ({media.length})
            </h2>
            <div>
              <input
                ref={mediaUploadRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadCover(file, false);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => mediaUploadRef.current?.click()}
                className="min-h-[42px] px-5 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/60 text-xs text-[#F6F1E7] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4 text-[#E5C77B]" />
                {uploadingImage ? 'Đang tải lên...' : 'Tải ảnh từ thiết bị'}
              </button>
            </div>
          </div>

          {media.length === 0 ? (
            <div className="py-16 text-center border border-[#D4AF37]/22 bg-[#120D10] text-sm text-[#C6B9AB]">
              Chưa có ảnh nào được tải lên.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {media.map((asset) => (
                <div key={asset.id} className="bg-[#120D10] border border-[#D4AF37]/24 overflow-hidden">
                  <div className="aspect-[4/3] bg-[#0B090A]">
                    <img
                      src={resolveAssetUrl(asset.url)}
                      alt={asset.filename}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="text-[11px] text-[#C6B9AB] truncate">{asset.filename}</p>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(asset.url);
                          notify('Đã sao chép đường dẫn ảnh.');
                        }}
                        className="text-xs text-[#E5C77B] hover:underline cursor-pointer"
                      >
                        Chép URL
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteMediaAsset(asset);
                          setMedia((prev) => prev.filter((m) => m.id !== asset.id));
                          notify('Đã xóa ảnh.');
                        }}
                        className="text-[#F18F9B] hover:text-[#F6F1E7] cursor-pointer"
                        aria-label={`Xóa ${asset.filename}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ADD / EDIT POST MODAL */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B090A]/86 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingPostId ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}
        >
          <form
            onSubmit={(e) => void handleSavePost(e)}
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#120D10] border border-[#D4AF37]/42 p-5 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-4">
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#F6F1E7]">
                {editingPostId ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#C6B9AB] hover:text-[#E5C77B] cursor-pointer"
                aria-label="Đóng biểu mẫu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 1. Title */}
            <div>
              <label className="block text-xs text-[#E5C77B] mb-1">1. Tiêu đề bài viết *</label>
              <input
                type="text"
                required
                maxLength={180}
                value={postForm.title}
                onChange={(e) => setPostForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Nhập tiêu đề bài viết..."
                className="w-full min-h-[44px] px-3.5 bg-[#0B090A] border border-[#D4AF37]/32 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            {/* 2. Cover Image (Upload, Select Existing, or URL) */}
            <div className="space-y-2.5">
              <label className="block text-xs text-[#E5C77B]">2. Ảnh bìa (Cover Image)</label>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadCover(file, true);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] px-4 border border-[#D4AF37]/50 bg-[#241118] text-xs text-[#E5C77B] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingImage ? 'Đang tải...' : 'Tải từ thiết bị'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowMediaPicker((prev) => !prev)}
                  className="min-h-[40px] px-4 border border-[#D4AF37]/35 bg-[#171114] text-xs text-[#F6F1E7] inline-flex items-center gap-2 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#E5C77B]" />
                  {showMediaPicker ? 'Đóng kho ảnh' : 'Chọn ảnh có sẵn'}
                </button>
                {postForm.coverImage && (
                  <button
                    type="button"
                    onClick={() => setPostForm((prev) => ({ ...prev, coverImage: '' }))}
                    className="min-h-[40px] px-3 text-xs text-[#F18F9B] hover:underline cursor-pointer"
                  >
                    Xóa ảnh
                  </button>
                )}
              </div>

              <input
                type="text"
                maxLength={512}
                value={postForm.coverImage}
                onChange={(e) => setPostForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                placeholder="Hoặc dán URL ảnh (https://... hoặc /uploads/...)"
                className="w-full min-h-[42px] px-3.5 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />

              {postForm.coverImage && (
                <div className="aspect-[16/9] max-h-48 overflow-hidden border border-[#D4AF37]/25 bg-[#0B090A]">
                  <img
                    src={resolveAssetUrl(postForm.coverImage)}
                    alt="Xem trước ảnh bìa"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {showMediaPicker && (
                <div className="p-3 bg-[#0B090A] border border-[#D4AF37]/25 space-y-3">
                  {media.length > 0 && (
                    <div>
                      <p className="text-[11px] text-[#E5C77B] mb-2">Ảnh đã tải lên</p>
                      <div className="grid grid-cols-4 gap-2">
                        {media.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setPostForm((prev) => ({ ...prev, coverImage: m.url }));
                              setShowMediaPicker(false);
                            }}
                            className="aspect-[4/3] overflow-hidden border border-[#D4AF37]/25 hover:border-[#E5C77B] cursor-pointer"
                          >
                            <img src={resolveAssetUrl(m.url)} alt={m.filename} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] text-[#E5C77B] mb-2">Bộ ảnh Hoàng gia mặc định</p>
                    <div className="grid grid-cols-4 gap-2">
                      {ROYAL_ARTWORK_LIBRARY.map((art) => (
                        <button
                          key={art.url}
                          type="button"
                          onClick={() => {
                            setPostForm((prev) => ({ ...prev, coverImage: art.url }));
                            setShowMediaPicker(false);
                          }}
                          className="aspect-[4/3] overflow-hidden border border-[#D4AF37]/25 hover:border-[#E5C77B] cursor-pointer"
                          title={art.label}
                        >
                          <img src={resolveAssetUrl(art.url)} alt={art.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Short Description */}
            <div>
              <label className="block text-xs text-[#E5C77B] mb-1">3. Mô tả ngắn *</label>
              <textarea
                required
                rows={2}
                maxLength={400}
                value={postForm.shortDescription}
                onChange={(e) =>
                  setPostForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
                placeholder="Tóm tắt ngắn hiển thị trên thẻ bài viết..."
                className="w-full p-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            {/* 4. Detailed Content */}
            <div>
              <label className="block text-xs text-[#E5C77B] mb-1">4. Nội dung chi tiết</label>
              <textarea
                rows={5}
                maxLength={12000}
                value={postForm.content}
                onChange={(e) => setPostForm((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Nội dung chi tiết khi người xem bấm vào bài viết..."
                className="w-full p-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] leading-relaxed focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            {/* 5 & 7 Row: Category (strictly 6 core categories) & Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#E5C77B] mb-1">5. Danh mục (6 danh mục chính) *</label>
                <select
                  value={
                    DEFAULT_CATEGORIES.some((c) => c.slug === postForm.categorySlug)
                      ? postForm.categorySlug
                      : DEFAULT_CATEGORIES[0].slug
                  }
                  onChange={(e) =>
                    setPostForm((prev) => ({ ...prev, categorySlug: e.target.value }))
                  }
                  className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7]"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.titleEn} — {c.titleVi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#E5C77B] mb-1">7. Nhãn nổi bật (tùy chọn)</label>
                <select
                  value={postForm.badge}
                  onChange={(e) =>
                    setPostForm((prev) => ({ ...prev, badge: e.target.value as PostBadge }))
                  }
                  className="w-full min-h-[42px] px-3 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7]"
                >
                  <option value="NONE">Không gắn nhãn</option>
                  <option value="NEW">NEW</option>
                  <option value="HOT">HOT</option>
                </select>
              </div>
            </div>

            {/* 6. Tags */}
            <div>
              <label className="block text-xs text-[#E5C77B] mb-1">
                6. Thẻ (Tags, cách nhau bởi dấu phẩy, tối đa 12)
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="VD: Magic, Story, AI Studio, Royal"
                className="w-full min-h-[42px] px-3.5 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            {/* 8. External Website URL */}
            <div>
              <label className="block text-xs text-[#E5C77B] mb-1">
                8. Liên kết trang web ngoài (Google AI Studio hoặc website khác)
              </label>
              <input
                type="url"
                maxLength={512}
                value={postForm.externalUrl}
                onChange={(e) =>
                  setPostForm((prev) => ({ ...prev, externalUrl: e.target.value }))
                }
                placeholder="https://..."
                className="w-full min-h-[42px] px-3.5 bg-[#0B090A] border border-[#D4AF37]/30 text-sm text-[#F6F1E7] focus:outline-none focus:border-[#E5C77B]"
              />
            </div>

            <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="min-h-[44px] px-5 border border-[#D4AF37]/30 text-sm text-[#C6B9AB] hover:text-[#F6F1E7] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={savingPost}
                onClick={() => void submitPostWithStatus('draft')}
                className="min-h-[44px] px-5 border border-[#D4AF37]/55 bg-[#171114] hover:bg-[#241118] text-sm text-[#E5C77B] cursor-pointer disabled:opacity-60"
              >
                {savingPost ? 'Đang lưu...' : 'Lưu bản nháp'}
              </button>
              <button
                type="button"
                disabled={savingPost}
                onClick={() => void submitPostWithStatus('published')}
                className="min-h-[44px] px-7 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/65 text-sm text-[#F6F1E7] cursor-pointer disabled:opacity-60"
              >
                {savingPost ? 'Đang xuất bản...' : 'Xuất bản'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

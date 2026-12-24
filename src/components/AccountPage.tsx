import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, FileEdit, FilePlus2, FileText, Globe, LogOut, Shield, Trash2 } from 'lucide-react';
import type { CmsCategory } from '../lib/cms';
import {
  formatFacebookAuthError,
  formatGoogleAuthError,
  type SavedMirrorNote,
} from '../lib/firebase';
import { isTrustedOAuthOrigin } from '../lib/oauthOrigin';
import { FacebookOfficialIcon, GoogleOfficialIcon, GoldenAppleEmblem } from './RoyalIcons';

export interface AuthUser {
  id: string;
  provider: 'facebook' | 'google';
  name: string;
  email: string | null;
  pictureUrl: string | null;
}

export type AdminQuickAction = 'create' | 'manage' | 'published' | 'drafts';

interface AccountPageProps {
  user: AuthUser | null;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  onOpenAdminAction?: (action: AdminQuickAction) => void;
  authLoading: boolean;
  facebookConfigured: boolean;
  onGoogleLogin: () => Promise<void>;
  onFacebookLogin?: () => Promise<void>;
  onAuthRefresh: () => Promise<void>;
  onLogout: () => Promise<void>;
  categories: CmsCategory[];
  bookmarks: string[];
  mirrorNotes: SavedMirrorNote[];
  onDeleteMirrorNote: (noteId: string) => Promise<void>;
  onOpenCategory: (slug: string) => void;
  onNavigateHome: () => void;
  reduceMotion: boolean;
  onToggleMotion: () => void;
}

export function AccountPage({
  user,
  isAdmin = false,
  onOpenAdmin,
  onOpenAdminAction,
  authLoading,
  facebookConfigured,
  onGoogleLogin,
  onFacebookLogin,
  onAuthRefresh,
  onLogout,
  categories,
  bookmarks,
  mirrorNotes,
  onDeleteMirrorNote,
  onOpenCategory,
  onNavigateHome,
  reduceMotion,
  onToggleMotion,
}: AccountPageProps) {
  const [fbConnecting, setFbConnecting] = useState(false);
  const [googleConnecting, setGoogleConnecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showCallbackUri, setShowCallbackUri] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setFbConnecting(false);
        setAuthError(null);
        void onAuthRefresh();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setFbConnecting(false);
        setAuthError(event.data.error || 'Xác thực Facebook chưa hoàn tất.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [onAuthRefresh]);

  const handleFacebookLogin = async () => {
    setAuthError(null);
    setShowCallbackUri(false);
    setFbConnecting(true);

    // Prefer Firebase client-side FacebookAuthProvider (works on both GitHub Pages & AI Studio)
    if (!facebookConfigured && onFacebookLogin) {
      try {
        await onFacebookLogin();
      } catch (err) {
        setAuthError(formatFacebookAuthError(err));
      } finally {
        setFbConnecting(false);
      }
      return;
    }

    try {
      const response = await fetch('/api/auth/facebook/url', {
        credentials: 'include',
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setFbConnecting(false);
        setAuthError(
          'Đăng nhập Facebook cần máy chủ backend (/api/auth/facebook/url) hoặc bật Facebook trong Firebase Authentication.',
        );
        return;
      }

      const data = (await response.json()) as {
        url?: string;
        error?: string;
        configured?: boolean;
      };

      if (!response.ok || !data.url) {
        setFbConnecting(false);
        setShowCallbackUri(data.configured === false || !facebookConfigured);
        setAuthError(
          data.error ||
            'Đăng nhập Facebook hiện chưa được cấu hình. Vui lòng thiết lập FACEBOOK_APP_ID và FACEBOOK_APP_SECRET trong Settings > Secrets.',
        );
        return;
      }

      const popup = window.open(
        data.url,
        'facebook_oauth_popup',
        'width=600,height=700',
      );
      if (!popup) {
        setFbConnecting(false);
        setAuthError(
          'Trình duyệt đã chặn cửa sổ đăng nhập. Vui lòng cho phép popup cho trang web này.',
        );
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setFbConnecting(false);
        await onAuthRefresh();
      }, 500);
    } catch {
      setFbConnecting(false);
      setAuthError('Không thể kết nối tới dịch vụ xác thực Facebook. Vui lòng thử lại.');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setShowCallbackUri(false);
    setGoogleConnecting(true);
    try {
      await onGoogleLogin();
    } catch (err) {
      setAuthError(formatGoogleAuthError(err));
    } finally {
      setGoogleConnecting(false);
    }
  };

  const savedCategories = categories.filter((cat) => bookmarks.includes(cat.slug));
  const callbackUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : '/auth/callback';

  return (
    <div className="ga-animate-enter max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <button
        type="button"
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 min-h-[40px] text-sm text-[#C6B9AB] hover:text-[#E5C77B] transition-colors mb-8 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại trang chủ
      </button>

      {authLoading ? (
        <div className="py-20 text-center border border-[#D4AF37]/20 bg-[#120D10]">
          <GoldenAppleEmblem className="w-10 h-10 mx-auto mb-3 opacity-80" />
          <p className="text-sm text-[#C6B9AB]">Đang kiểm tra phiên đăng nhập...</p>
        </div>
      ) : user ? (
        /* Authenticated Royal Account Profile */
        <div className="space-y-10">
          <section className="p-6 sm:p-10 bg-[#120D10] border border-[#D4AF37]/28 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5 min-w-0">
              {user.pictureUrl ? (
                <img
                  src={user.pictureUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#D4AF37]/50 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#3A0A14] border border-[#D4AF37]/50 flex items-center justify-center font-display text-2xl text-[#E5C77B] shrink-0">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs tracking-[0.14em] text-[#E5C77B]">
                  {user.provider === 'facebook' ? 'Tài khoản Facebook' : 'Tài khoản Google'}
                </p>
                <h1 className="font-display font-semibold text-2xl sm:text-3xl text-[#F6F1E7] truncate mt-0.5">
                  {user.name}
                </h1>
                {user.email && (
                  <p className="text-sm text-[#C6B9AB] truncate mt-0.5">{user.email}</p>
                )}
                <p className="text-xs mt-1.5">
                  <span className="text-[#C6B9AB]">Vai trò: </span>
                  <span className={isAdmin ? 'text-[#E5C77B] font-medium' : 'text-[#F6F1E7]/85'}>
                    {isAdmin ? 'Quản trị viên (Admin)' : 'Người dùng (User)'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isAdmin && (onOpenAdminAction || onOpenAdmin) && (
                <button
                  type="button"
                  onClick={() => (onOpenAdminAction ? onOpenAdminAction('manage') : onOpenAdmin?.())}
                  className="min-h-[44px] px-5 py-2.5 border border-[#D4AF37]/65 bg-[#640E1D] hover:bg-[#821528] text-[#F6F1E7] text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-[#E5C77B]" />
                  Quản trị (/admin)
                </button>
              )}
              <button
                type="button"
                onClick={() => void onLogout()}
                className="min-h-[44px] px-5 py-2.5 border border-[#9E1B32]/70 bg-[#241118] hover:bg-[#3A0A14] text-[#F6F1E7] text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
              >
                <LogOut className="w-4 h-4 text-[#E5C77B]" />
                Đăng xuất
              </button>
            </div>
          </section>

          {/* Admin Management Panel (strictly visible to Admin only) */}
          {isAdmin && (onOpenAdminAction || onOpenAdmin) && (
            <section className="p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/42">
              <div className="pb-4 border-b border-[#D4AF37]/20">
                <p className="font-display italic text-xs tracking-[0.2em] text-[#E5C77B]">
                  Admin Management
                </p>
                <h2 className="font-display font-semibold text-2xl text-[#F6F1E7] mt-0.5">
                  Quản lý nội dung GOLDEN APPLE
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <button
                  type="button"
                  onClick={() => (onOpenAdminAction ? onOpenAdminAction('create') : onOpenAdmin?.())}
                  className="min-h-[56px] px-4 py-3.5 bg-[#640E1D] hover:bg-[#821528] border border-[#D4AF37]/65 text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <FilePlus2 className="w-5 h-5 text-[#E5C77B] shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#F6F1E7]">Tạo bài viết mới</p>
                    <p className="text-[11px] text-[#E5C77B]/85">Create New Post</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => (onOpenAdminAction ? onOpenAdminAction('manage') : onOpenAdmin?.())}
                  className="min-h-[56px] px-4 py-3.5 bg-[#171114] hover:bg-[#241118] border border-[#D4AF37]/38 hover:border-[#E5C77B] text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-[#E5C77B] shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#F6F1E7]">Quản lý bài viết</p>
                    <p className="text-[11px] text-[#C6B9AB]">Manage Posts</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => (onOpenAdminAction ? onOpenAdminAction('published') : onOpenAdmin?.())}
                  className="min-h-[56px] px-4 py-3.5 bg-[#171114] hover:bg-[#241118] border border-[#D4AF37]/38 hover:border-[#E5C77B] text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <Globe className="w-5 h-5 text-[#7DD3A6] shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#F6F1E7]">Bài đã xuất bản</p>
                    <p className="text-[11px] text-[#C6B9AB]">Published Posts</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => (onOpenAdminAction ? onOpenAdminAction('drafts') : onOpenAdmin?.())}
                  className="min-h-[56px] px-4 py-3.5 bg-[#171114] hover:bg-[#241118] border border-[#D4AF37]/38 hover:border-[#E5C77B] text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <FileEdit className="w-5 h-5 text-[#F5E1A4] shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#F6F1E7]">Bản nháp &amp; Ẩn</p>
                    <p className="text-[11px] text-[#C6B9AB]">Drafts</p>
                  </div>
                </button>
              </div>
            </section>
          )}

          {/* Saved Chapters */}
          <section className="p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/22">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D4AF37]/15">
              <h2 className="font-display font-semibold text-2xl text-[#F6F1E7]">
                Danh mục đã lưu
              </h2>
              <span className="text-xs text-[#C6B9AB] tabular-nums">
                {savedCategories.length} chương
              </span>
            </div>

            {savedCategories.length === 0 ? (
              <p className="py-8 text-sm text-[#C6B9AB]">
                Bạn chưa đánh dấu chương nào. Nhấn biểu tượng lưu trên mỗi trang danh mục để giữ lại tại đây.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#D4AF37]/12">
                {savedCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => onOpenCategory(cat.slug)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Bookmark className="w-4 h-4 text-[#E5C77B] shrink-0" fill="currentColor" />
                      <div className="min-w-0">
                        <p className="font-display text-xl text-[#F6F1E7] group-hover:text-[#E5C77B] transition-colors truncate">
                          {cat.titleEn}
                        </p>
                        <p className="text-xs text-[#C6B9AB] truncate">{cat.titleVi}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#E5C77B] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Saved Magic Mirror Reflections (synced to Firestore for Google accounts) */}
          {user.provider === 'google' && (
            <section className="p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/22">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D4AF37]/15">
                <h2 className="font-display font-semibold text-2xl text-[#F6F1E7]">
                  Lời Gương Thần đã lưu
                </h2>
                <span className="text-xs text-[#C6B9AB] tabular-nums">
                  {mirrorNotes.length} ghi chép
                </span>
              </div>

              {mirrorNotes.length === 0 ? (
                <p className="py-8 text-sm text-[#C6B9AB]">
                  Chưa có lời phản chiếu nào được lưu. Ghé thăm chương Gương Thần để lưu lại câu trả lời bạn yêu thích.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D4AF37]/12">
                  {mirrorNotes.map((note) => (
                    <div key={note.id} className="py-5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs text-[#E5C77B]">{note.question}</p>
                        <p className="font-display italic text-lg text-[#F6F1E7]/90 mt-1.5 leading-relaxed">
                          “{note.reflection}”
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteMirrorNote(note.id)}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#C6B9AB]/70 hover:text-[#E5C77B] transition-colors shrink-0 cursor-pointer"
                        aria-label="Xóa ghi chép này"
                        title="Xóa ghi chép"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Preferences */}
          <section className="p-6 sm:p-8 bg-[#120D10] border border-[#D4AF37]/22 flex items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-xl text-[#F6F1E7]">Hiệu ứng chuyển động</h2>
              <p className="text-xs text-[#C6B9AB] mt-1">
                Cánh hoa rơi, hạt bụi vàng và chuyển động ánh sáng nền.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMotion}
              className="min-h-[40px] px-4 border border-[#D4AF37]/45 text-xs text-[#E5C77B] hover:bg-[#241118] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {reduceMotion ? 'Đang giảm · Bật lại' : 'Đang bật · Giảm xuống'}
            </button>
          </section>
        </div>
      ) : (
        /* Unauthenticated Official OAuth Login Interface */
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#D4AF37]/28 bg-[#120D10] overflow-hidden">
          <div className="lg:col-span-5 p-8 sm:p-10 bg-gradient-to-b from-[#241118]/90 to-[#0B090A] border-b lg:border-b-0 lg:border-r border-[#D4AF37]/20 flex flex-col justify-between">
            <div>
              <GoldenAppleEmblem className="w-10 h-10 mb-5" />
              <p className="font-display italic text-sm tracking-[0.2em] text-[#E5C77B]">
                Royal Access
              </p>
              <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[#F6F1E7] mt-2 leading-tight">
                Đăng nhập GOLDEN APPLE
              </h1>
              <p className="text-sm text-[#C6B9AB] mt-4 leading-relaxed">
                Sử dụng cổng xác thực OAuth chính thức của Facebook hoặc Google để bảo vệ tuyệt đối thông tin cá nhân và đồng bộ những chương cổ tích yêu thích của bạn.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-[#D4AF37]/15 text-xs text-[#C6B9AB] leading-relaxed">
              Trang web không bao giờ yêu cầu bạn nhập mật khẩu Facebook hay Google trực tiếp. Mọi phiên xác thực đều diễn ra trên cửa sổ chính thức của nhà cung cấp.
            </div>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="font-display text-2xl text-[#F6F1E7] mb-2">
              Chọn phương thức xác thực
            </h2>
            <p className="text-sm text-[#C6B9AB] mb-8">
              Hai cổng đăng nhập chính thức độc lập bên dưới sẽ chuyển bạn thẳng đến trang tài khoản sau khi hoàn tất.
            </p>

            {/* Separate official OAuth buttons */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => void handleFacebookLogin()}
                disabled={fbConnecting || googleConnecting}
                className="w-full min-h-[54px] px-6 py-3.5 bg-[#171114] hover:bg-[#1F161A] border border-[#D4AF37]/45 hover:border-[#E5C77B] text-[#F6F1E7] text-sm font-medium flex items-center justify-center gap-3.5 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
              >
                <FacebookOfficialIcon className="w-5 h-5 shrink-0" />
                <span className="whitespace-nowrap">
                  {fbConnecting ? 'Đang mở cửa sổ Facebook...' : 'Tiếp tục với Facebook'}
                </span>
              </button>

              <div className="royal-divider py-1">
                <span className="text-xs text-[#C6B9AB]/75 px-2">hoặc</span>
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                disabled={fbConnecting || googleConnecting}
                className="w-full min-h-[54px] px-6 py-3.5 bg-[#171114] hover:bg-[#1F161A] border border-[#D4AF37]/45 hover:border-[#E5C77B] text-[#F6F1E7] text-sm font-medium flex items-center justify-center gap-3.5 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
              >
                <GoogleOfficialIcon className="w-5 h-5 shrink-0" />
                <span className="whitespace-nowrap">
                  {googleConnecting ? 'Đang mở cửa sổ Google...' : 'Tiếp tục với Google'}
                </span>
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-6 p-4 border border-[#9E1B32] bg-[#3A0A14]/45 text-xs text-[#F6F1E7] leading-relaxed"
              >
                <p>{authError}</p>
                {showCallbackUri && (
                  <p className="mt-2 text-[#E5C77B]">
                    Callback URI: <span className="break-all select-all">{callbackUrl}</span>
                  </p>
                )}
              </div>
            )}

            {savedCategories.length > 0 && (
              <div className="mt-8 pt-6 border-t border-[#D4AF37]/15">
                <p className="text-xs text-[#C6B9AB]">
                  Bạn đang lưu tạm <span className="text-[#E5C77B] tabular-nums">{savedCategories.length}</span> chương trên thiết bị này.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

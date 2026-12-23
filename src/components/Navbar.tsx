import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { GoldenAppleEmblem } from './RoyalIcons';

export type ActiveRoute =
  | { view: 'welcome' }
  | { view: 'home' }
  | { view: 'category'; slug: string }
  | { view: 'post'; postId: string }
  | { view: 'account' }
  | { view: 'admin' };

interface NavbarProps {
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onScrollToCategories: () => void;
  userDisplayName: string | null;
  isAdmin?: boolean;
}

export function Navbar({
  route,
  onNavigate,
  onScrollToCategories,
  userDisplayName,
  isAdmin = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B090A]/88 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single line) */}
        <button
          type="button"
          onClick={() => handleNav(() => onNavigate({ view: 'home' }))}
          className="flex items-center gap-2.5 text-[#F6F1E7] hover:text-[#E5C77B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
        >
          <GoldenAppleEmblem className="w-6 h-6 shrink-0" />
          <span className="font-display font-semibold text-lg sm:text-xl tracking-[0.16em] whitespace-nowrap shrink-0">
            GOLDEN APPLE
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm text-[#C6B9AB]"
          aria-label="Điều hướng chính"
        >
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
              route.view === 'home'
                ? 'border-[#E5C77B] text-[#F6F1E7]'
                : 'border-transparent hover:text-[#F6F1E7] hover:border-[#D4AF37]/40'
            }`}
          >
            Trang chủ
          </button>
          <button
            type="button"
            onClick={onScrollToCategories}
            className="py-1 border-b border-transparent hover:text-[#F6F1E7] hover:border-[#D4AF37]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
          >
            Danh mục
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'category', slug: 'magic-mirror' })}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
              route.view === 'category' && route.slug === 'magic-mirror'
                ? 'border-[#E5C77B] text-[#F6F1E7]'
                : 'border-transparent hover:text-[#F6F1E7] hover:border-[#D4AF37]/40'
            }`}
          >
            Gương thần
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'admin' })}
              className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
                route.view === 'admin'
                  ? 'border-[#E5C77B] text-[#E5C77B]'
                  : 'border-transparent text-[#E5C77B]/90 hover:text-[#F6F1E7] hover:border-[#D4AF37]/40'
              }`}
            >
              Quản trị
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'category', slug: 'poisoned-garden' })}
              className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B] ${
                route.view === 'category' && route.slug === 'poisoned-garden'
                  ? 'border-[#E5C77B] text-[#F6F1E7]'
                  : 'border-transparent hover:text-[#F6F1E7] hover:border-[#D4AF37]/40'
              }`}
            >
              Vườn táo độc
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action + mobile drawer button */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav(() => onNavigate({ view: 'admin' }))}
              className="md:hidden inline-flex items-center justify-center min-h-[38px] px-3 border border-[#D4AF37]/60 bg-[#640E1D] text-[11px] text-[#F6F1E7] tracking-[0.06em] whitespace-nowrap cursor-pointer"
            >
              Quản trị
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate({ view: 'account' }))}
            className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 border border-[#D4AF37]/55 bg-[#241118]/75 hover:bg-[#3A0A14] text-[#F6F1E7] text-xs tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
          >
            {userDisplayName ? userDisplayName : 'Tài khoản'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#E5C77B] hover:text-[#F6F1E7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#D4AF37]/20 bg-[#0F0B0D]/98 px-6 py-4 flex flex-col gap-1"
          aria-label="Menu di động"
        >
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate({ view: 'home' }))}
            className="text-left min-h-[44px] text-sm text-[#F6F1E7] border-b border-[#D4AF37]/12 cursor-pointer"
          >
            Trang chủ
          </button>
          <button
            type="button"
            onClick={() => handleNav(onScrollToCategories)}
            className="text-left min-h-[44px] text-sm text-[#F6F1E7] border-b border-[#D4AF37]/12 cursor-pointer"
          >
            Danh mục khám phá
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate({ view: 'category', slug: 'magic-mirror' }))}
            className="text-left min-h-[44px] text-sm text-[#F6F1E7] border-b border-[#D4AF37]/12 cursor-pointer"
          >
            Gương Thần
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate({ view: 'category', slug: 'poisoned-garden' }))}
            className="text-left min-h-[44px] text-sm text-[#F6F1E7] border-b border-[#D4AF37]/12 cursor-pointer"
          >
            The Poisoned Garden
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav(() => onNavigate({ view: 'admin' }))}
              className="text-left min-h-[44px] text-sm text-[#E5C77B] border-b border-[#D4AF37]/12 cursor-pointer"
            >
              Quản trị (/admin)
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate({ view: 'account' }))}
            className="text-left min-h-[44px] text-sm text-[#E5C77B] font-medium cursor-pointer"
          >
            {userDisplayName ? `Tài khoản · ${userDisplayName}` : 'Đăng nhập & Tài khoản'}
          </button>
        </nav>
      )}
    </header>
  );
}

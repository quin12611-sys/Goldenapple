import React from 'react';
import { GoldenAppleEmblem } from './RoyalIcons';
import { ActiveRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: ActiveRoute) => void;
  reduceMotion: boolean;
  onToggleMotion: () => void;
}

export function Footer({ onNavigate, reduceMotion, onToggleMotion }: FooterProps) {
  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#0B090A]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="flex items-center gap-2.5 text-[#F6F1E7] hover:text-[#E5C77B] transition-colors cursor-pointer"
          >
            <GoldenAppleEmblem className="w-5 h-5" />
            <span className="font-display font-semibold tracking-[0.16em] text-lg">
              GOLDEN APPLE
            </span>
          </button>
          <p className="mt-2 font-display italic text-sm text-[#C6B9AB]">
            A Fairytale World Beyond the Mirror.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#C6B9AB]">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'welcome' })}
            className="hover:text-[#E5C77B] transition-colors py-1 cursor-pointer"
          >
            Xem lại màn hình chào
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'category', slug: 'magic-mirror' })}
            className="hover:text-[#E5C77B] transition-colors py-1 cursor-pointer"
          >
            Gương Thần
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'category', slug: 'royal-library' })}
            className="hover:text-[#E5C77B] transition-colors py-1 cursor-pointer"
          >
            The Royal Library
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'account' })}
            className="hover:text-[#E5C77B] transition-colors py-1 cursor-pointer"
          >
            Tài khoản
          </button>
          <button
            type="button"
            onClick={onToggleMotion}
            className="text-[#E5C77B] hover:text-[#F6F1E7] transition-colors py-1 cursor-pointer"
          >
            {reduceMotion ? 'Bật hiệu ứng' : 'Giảm hiệu ứng'}
          </button>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-8 text-xs text-[#C6B9AB]/65">
        © {new Date().getFullYear()} GOLDEN APPLE – TÁO VÀNG.
      </div>
    </footer>
  );
}

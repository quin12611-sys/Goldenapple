import React, { useState } from 'react';
import { HERO_ASSETS } from '../data/fairytaleData';
import { EnchantedAtmosphere } from './EnchantedAtmosphere';
import { GoldenAppleEmblem } from './RoyalIcons';

interface WelcomeScreenProps {
  onEnter: () => void;
  reduceMotion: boolean;
  onToggleMotion: () => void;
}

export function WelcomeScreen({
  onEnter,
  reduceMotion,
  onToggleMotion,
}: WelcomeScreenProps) {
  const [exiting, setExiting] = useState(false);

  const handleKnock = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onEnter, reduceMotion ? 150 : 720);
  };

  return (
    <main
      className={`relative min-h-screen w-full overflow-hidden bg-[#0B090A] flex flex-col justify-between transition-all duration-700 ${
        exiting ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Full-bleed enchanted garden & golden gemstone apple backdrop */}
      <div className="absolute inset-0">
        <img
          src={HERO_ASSETS.goldenApple}
          alt="Quả táo vàng bảo thạch tỏa sáng giữa khu vườn hồng cổ tích huyền bí"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        {/* Blended champagne gold and deep burgundy cinematic scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.14) 0%, rgba(100, 14, 29, 0.42) 48%, rgba(11, 9, 10, 0.88) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B090A]/65 via-transparent to-[#0B090A]/92" />
      </div>

      {/* Subtle glowing aura around the centerpiece golden apple */}
      {!reduceMotion && (
        <div
          className="pointer-events-none absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full ga-apple-halo"
          style={{
            background:
              'radial-gradient(circle, rgba(229, 199, 123, 0.22) 0%, rgba(158, 27, 50, 0.12) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />
      )}

      <EnchantedAtmosphere reduceMotion={reduceMotion} density="welcome" />

      {/* Top quiet header row on welcome screen */}
      <header className="relative z-20 flex items-center justify-between px-6 sm:px-10 pt-6">
        <div className="flex items-center gap-2.5 text-[#E5C77B]/90">
          <GoldenAppleEmblem className="w-6 h-6" />
          <span className="font-display text-sm tracking-[0.22em] uppercase whitespace-nowrap">
            Táo Vàng
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleMotion}
          className="text-xs tracking-[0.14em] text-[#C6B9AB] hover:text-[#E5C77B] transition-colors py-2 px-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E5C77B]"
        >
          {reduceMotion ? 'Bật hiệu ứng' : 'Giảm hiệu ứng'}
        </button>
      </header>

      {/* Center hero typography & KNOCK KNOCK invitation */}
      <section className="relative z-20 flex flex-col items-center text-center px-6 pb-16 sm:pb-20 mt-auto">
        <p className="font-display italic text-sm sm:text-base tracking-[0.26em] text-[#E5C77B] mb-2">
          A Fairytale World Beyond the Mirror
        </p>

        <h1 className="font-display font-semibold text-gold-foil text-[clamp(2.75rem,7vw,5.25rem)] leading-[1.02] tracking-[0.1em]">
          GOLDEN APPLE
        </h1>

        <div className="royal-divider w-48 sm:w-64 my-4">
          <span className="block w-1.5 h-1.5 rotate-45 bg-[#D4AF37]" aria-hidden="true" />
        </div>

        <p className="text-sm sm:text-base text-[#F6F1E7]/85 max-w-md leading-relaxed mb-8">
          Chạm khẽ vào cánh cổng cổ tích để bước vào cung điện của Gương Thần, Táo Độc Hoàng Kim và những câu chuyện bị lãng quên.
        </p>

        <button
          type="button"
          onClick={handleKnock}
          className="ga-knock-sheen relative overflow-hidden min-h-[50px] px-10 py-3.5 border border-[#E5C77B]/80 bg-[#1A090F]/75 hover:bg-[#3A0A14]/85 text-[#F6F1E7] font-display text-lg tracking-[0.24em] font-semibold transition-all duration-300 shadow-[0_0_32px_rgba(212,175,55,0.22)] hover:shadow-[0_0_44px_rgba(229,199,123,0.42)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C77B]"
        >
          KNOCK KNOCK
        </button>

        <p className="mt-5 text-xs tracking-[0.14em] text-[#C6B9AB]/75">
          Gõ cửa hoàng cung · Khám phá sáu chương lưu trữ
        </p>
      </section>
    </main>
  );
}

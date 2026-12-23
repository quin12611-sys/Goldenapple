import React from 'react';

export function GoldenAppleEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ga-gold-grad" x1="6" y1="4" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F7E6B0" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8F6E1E" />
        </linearGradient>
      </defs>
      {/* Stem */}
      <path
        d="M18 10.5C18 7.5 19.6 5.2 21.8 4"
        stroke="url(#ga-gold-grad)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Leaf */}
      <path
        d="M18.6 8.2C14.8 7.9 12.6 5.8 12.2 4C15.1 4.1 17.6 5.6 18.6 8.2Z"
        stroke="url(#ga-gold-grad)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Outer faceted apple silhouette */}
      <path
        d="M18 12.1C15.4 10.3 10.2 10.5 7.9 15.1C5.6 19.7 8.4 27.6 12.8 30.8C14.9 32.3 16.7 31.1 18 31.1C19.3 31.1 21.1 32.3 23.2 30.8C27.6 27.6 30.4 19.7 28.1 15.1C25.8 10.5 20.6 10.3 18 12.1Z"
        stroke="url(#ga-gold-grad)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Inner gemstone diamond facet */}
      <path
        d="M18 14.8L23.2 20.5L18 27.4L12.8 20.5L18 14.8Z"
        stroke="url(#ga-gold-grad)"
        strokeWidth="1.15"
        strokeOpacity="0.85"
      />
      <path
        d="M18 14.8V27.4M12.8 20.5H23.2"
        stroke="url(#ga-gold-grad)"
        strokeWidth="0.85"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

export function FacebookOfficialIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        d="M15.63 15.48L16.16 12H12.82V9.74C12.82 8.79 13.29 7.86 14.78 7.86H16.3V4.9C16.3 4.9 14.92 4.66 13.6 4.66C10.84 4.66 9.04 6.33 9.04 9.36V12H5.98V15.48H9.04V23.89C9.65 23.99 10.28 24.04 10.93 24.04C11.57 24.04 12.2 23.99 12.82 23.89V15.48H15.63Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function GoogleOfficialIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function GrimoirePlate({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center bg-[#140A0E] ${
        compact ? 'min-h-[220px]' : 'min-h-[340px]'
      }`}
    >
      {/* Subtle burgundy + emerald radial depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(158, 27, 50, 0.34) 0%, rgba(20, 10, 14, 0.92) 58%, #0B090A 100%)',
        }}
      />
      {/* Delicate gilded filigree border lines */}
      <div className="absolute inset-4 border border-[#D4AF37]/35" />
      <div className="absolute inset-6 border border-[#D4AF37]/18" />

      {/* Ornamental corner diamonds */}
      <div className="absolute top-3.5 left-3.5 w-2 h-2 rotate-45 bg-[#D4AF37]/75" />
      <div className="absolute top-3.5 right-3.5 w-2 h-2 rotate-45 bg-[#D4AF37]/75" />
      <div className="absolute bottom-3.5 left-3.5 w-2 h-2 rotate-45 bg-[#D4AF37]/75" />
      <div className="absolute bottom-3.5 right-3.5 w-2 h-2 rotate-45 bg-[#D4AF37]/75" />

      <div className="relative z-10 text-center px-6">
        <div className="mx-auto mb-3 flex items-center justify-center">
          <GoldenAppleEmblem className={compact ? 'w-14 h-14' : 'w-20 h-20'} />
        </div>
        <p className="font-display italic tracking-[0.22em] text-[#E5C77B]/85 text-xs uppercase">
          Folio VI · Royal Archive
        </p>
        <p
          className={`font-display text-[#F6F1E7] tracking-[0.08em] mt-1 ${
            compact ? 'text-xl' : 'text-3xl'
          }`}
        >
          Liber Aureus
        </p>
        <div className="w-16 h-px mx-auto mt-3 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
      </div>
    </div>
  );
}

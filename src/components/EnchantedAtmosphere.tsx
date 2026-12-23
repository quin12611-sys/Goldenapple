import React, { useMemo } from 'react';

interface EnchantedAtmosphereProps {
  reduceMotion: boolean;
  density?: 'welcome' | 'subtle';
}

export function EnchantedAtmosphere({
  reduceMotion,
  density = 'subtle',
}: EnchantedAtmosphereProps) {
  const petals = useMemo(() => {
    const count = density === 'welcome' ? 10 : 5;
    return Array.from({ length: count }, (_, i) => ({
      id: `petal-${i}`,
      left: `${(i * 19 + 7) % 94}%`,
      delay: `${(i * 1.9) % 10}s`,
      duration: `${16 + (i % 5) * 4}s`,
      size: 7 + (i % 4) * 2.5,
      driftX: `${i % 2 === 0 ? '' : '-'}${28 + (i % 4) * 16}px`,
      opacity: density === 'welcome' ? 0.45 : 0.25,
    }));
  }, [density]);

  const motes = useMemo(() => {
    const count = density === 'welcome' ? 16 : 8;
    return Array.from({ length: count }, (_, i) => ({
      id: `mote-${i}`,
      left: `${(i * 13 + 5) % 96}%`,
      bottom: `${(i * 17 + 8) % 68}%`,
      delay: `${(i * 1.3) % 8}s`,
      duration: `${7 + (i % 4) * 2.5}s`,
      size: 2 + (i % 3),
      moteX: `${i % 2 === 0 ? '' : '-'}${10 + (i % 3) * 10}px`,
    }));
  }, [density]);

  if (reduceMotion) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {/* Gently falling crimson rose petals */}
      {petals.map((petal) => (
        <span
          key={petal.id}
          className="absolute -top-6 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#9E1B32] to-[#4A0815]"
          style={{
            left: petal.left,
            width: `${petal.size}px`,
            height: `${petal.size * 0.65}px`,
            opacity: petal.opacity,
            ['--drift-x' as string]: petal.driftX,
            animation: `ga-petal-drift ${petal.duration} linear ${petal.delay} infinite`,
          }}
        />
      ))}

      {/* Rising golden particles */}
      {motes.map((mote) => (
        <span
          key={mote.id}
          className="absolute rounded-full bg-[#F1D895]"
          style={{
            left: mote.left,
            bottom: mote.bottom,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            boxShadow: '0 0 8px rgba(212, 175, 55, 0.7)',
            ['--mote-x' as string]: mote.moteX,
            animation: `ga-mote-rise ${mote.duration} ease-in-out ${mote.delay} infinite`,
          }}
        />
      ))}

      {/* Delicate floating golden butterflies on welcome view */}
      {density === 'welcome' && (
        <>
          <svg
            viewBox="0 0 28 20"
            className="absolute top-[28%] left-[16%] w-5 h-4 text-[#E5C77B]/55"
            style={{ animation: 'ga-butterfly-flutter 11s ease-in-out infinite' }}
          >
            <path
              d="M14 10C10 3 2 2 2 8C2 12 8 13 14 10ZM14 10C18 3 26 2 26 8C26 12 20 13 14 10ZM14 10C11 14 6 18 5 16C4 14 9 11 14 10ZM14 10C17 14 22 18 23 16C24 14 19 11 14 10Z"
              fill="currentColor"
            />
          </svg>
          <svg
            viewBox="0 0 28 20"
            className="absolute top-[36%] right-[18%] w-4 h-3 text-[#F5E1A4]/45"
            style={{ animation: 'ga-butterfly-flutter 14s ease-in-out 2.5s infinite' }}
          >
            <path
              d="M14 10C10 3 2 2 2 8C2 12 8 13 14 10ZM14 10C18 3 26 2 26 8C26 12 20 13 14 10ZM14 10C11 14 6 18 5 16C4 14 9 11 14 10ZM14 10C17 14 22 18 23 16C24 14 19 11 14 10Z"
              fill="currentColor"
            />
          </svg>
        </>
      )}
    </div>
  );
}

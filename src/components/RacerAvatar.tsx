import { RacerTheme } from '../types/race';

interface RacerAvatarProps {
  theme: RacerTheme;
  color: string;
  animalIndex?: number;
  isRacing?: boolean;
  isBoosted?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function getAnimalIndexFromId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 8;
}

function AnimalSprite({
  variant,
  color,
}: {
  variant: number;
  color: string;
}) {
  switch (variant % 8) {
    case 0: // Thỏ con đáng yêu (Cute Rabbit)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Fluffy tail */}
          <circle cx="11" cy="34" r="5" fill="#FFF1F2" stroke="#1E293B" strokeWidth="2" />
          {/* Back paw */}
          <ellipse cx="18" cy="43" rx="5.5" ry="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          {/* Body */}
          <ellipse cx="28" cy="33" rx="14.5" ry="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          <ellipse cx="29" cy="35" rx="9" ry="6.5" fill="#FFF1F2" />
          {/* Racing vest */}
          <path
            d="M19 24 Q28 21 36 25 L34 35 Q26 34 18 32 Z"
            fill={color}
            stroke="#1E293B"
            strokeWidth="1.8"
          />
          <path d="M23 26 L31 27" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          {/* Front paw */}
          <ellipse cx="42" cy="42" rx="5.5" ry="3" transform="rotate(-12 42 42)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          {/* Ears */}
          <ellipse cx="36" cy="11" rx="4" ry="10" transform="rotate(-18 36 11)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="36" cy="11" rx="2" ry="6.5" transform="rotate(-18 36 11)" fill="#FDA4AF" />
          <ellipse cx="44" cy="11" rx="4" ry="10" transform="rotate(8 44 11)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="44" cy="11" rx="2" ry="6.5" transform="rotate(8 44 11)" fill="#FDA4AF" />
          {/* Head */}
          <ellipse cx="45" cy="23" rx="10.5" ry="9.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          {/* Rosy cheek */}
          <ellipse cx="44" cy="26.5" rx="2.6" ry="1.6" fill="#FDA4AF" opacity="0.85" />
          {/* Sparkling eye */}
          <circle cx="48.5" cy="21" r="2.6" fill="#0F172A" />
          <circle cx="49.3" cy="20.1" r="0.9" fill="#FFFFFF" />
          {/* Pink nose & smile */}
          <ellipse cx="54.8" cy="23.5" rx="2" ry="1.5" fill="#F43F5E" />
          <path d="M52 26 Q54 27.5 55.5 25.5" fill="none" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 1: // Cáo tinh nghịch (Playful Fox)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Fluffy fox tail */}
          <path
            d="M17 33 C7 31, 2 21, 9 16 C16 12, 22 23, 21 31 Z"
            fill="#F97316"
            stroke="#1E293B"
            strokeWidth="2.2"
          />
          <path d="M5.5 19 C8 15, 13 15, 14 19 C11 22, 7 22, 5.5 19 Z" fill="#FFF7ED" />
          {/* Paws */}
          <path d="M20 40 L14 45" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M36 40 L44 44" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="13.5" ry="9.5" fill="#FB923C" stroke="#1E293B" strokeWidth="2.2" />
          {/* Scarf/Vest */}
          <path d="M21 25 L36 24 L34 33 L19 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          <path d="M17 29 L11 27 L13 33 Z" fill={color} stroke="#1E293B" strokeWidth="1.6" />
          {/* Ears */}
          <path d="M35 16 L38 6 L44 14 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2" />
          <path d="M37 14 L38.5 9 L42 13.5 Z" fill="#FED7AA" />
          <path d="M44 15 L49 6 L52 16 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2" />
          <path d="M46 14 L49 9 L50.5 14 Z" fill="#FED7AA" />
          {/* Head */}
          <path
            d="M34 21 C34 14, 46 12, 54 19 L58 24 C54 29, 44 31, 36 28 Z"
            fill="#FB923C"
            stroke="#1E293B"
            strokeWidth="2.2"
          />
          {/* Cream cheek */}
          <path d="M38 25 C43 23, 50 23, 55 24 C52 28.5, 44 30, 38 27.5 Z" fill="#FFF7ED" />
          <ellipse cx="45.5" cy="26.5" rx="2.3" ry="1.4" fill="#FDA4AF" opacity="0.75" />
          {/* Eye & Nose */}
          <circle cx="48.5" cy="20" r="2.5" fill="#0F172A" />
          <circle cx="49.3" cy="19.2" r="0.9" fill="#FFFFFF" />
          <circle cx="57.5" cy="23.8" r="2.1" fill="#0F172A" />
        </svg>
      );

    case 2: // Gấu trúc dễ thương (Cute Panda)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Tail */}
          <circle cx="13" cy="33" r="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.8" />
          {/* Legs */}
          <ellipse cx="20" cy="43" rx="5" ry="3.2" fill="#1E293B" />
          <ellipse cx="39" cy="42.5" rx="5" ry="3.2" fill="#1E293B" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="14" ry="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          {/* Sporty jersey */}
          <path d="M20 24 Q29 22 37 25 L36 35 Q28 34 19 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="28" cy="29" r="2.5" fill="#FFFFFF" opacity="0.85" />
          {/* Round ears */}
          <circle cx="37" cy="12" r="4.8" fill="#1E293B" />
          <circle cx="51" cy="12" r="4.8" fill="#1E293B" />
          {/* Head */}
          <ellipse cx="45" cy="22" rx="11" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          {/* Cute dark eye patch */}
          <ellipse cx="49" cy="21" rx="3.8" ry="3.1" transform="rotate(-14 49 21)" fill="#1E293B" />
          <circle cx="49.5" cy="20.6" r="1.4" fill="#FFFFFF" />
          {/* Rosy cheek & nose */}
          <ellipse cx="44" cy="25.5" rx="2.5" ry="1.5" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="54.5" cy="23.5" rx="2.1" ry="1.6" fill="#0F172A" />
          <path d="M51 26.5 Q53 28 54.5 26" fill="none" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 3: // Mèo vàng lanh lợi (Happy Cat)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Curled tail */}
          <path
            d="M16 32 C7 29, 5 18, 12 15"
            fill="none"
            stroke="#FACC15"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M16 32 C7 29, 5 18, 12 15"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Paws */}
          <ellipse cx="20" cy="43" rx="4.5" ry="2.8" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="40" cy="42" rx="4.5" ry="2.8" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.8" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="13.5" ry="9.5" fill="#FDE047" stroke="#1E293B" strokeWidth="2.2" />
          {/* Collar / cape */}
          <path d="M22 24 L37 24 L35 33 L20 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="38" cy="27" r="2.2" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.3" />
          {/* Ears */}
          <path d="M36 15 L38 6 L44 13 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
          <path d="M38 13.5 L39 9 L42.5 13 Z" fill="#FDA4AF" />
          <path d="M46 14 L51 6 L53 16 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
          {/* Head */}
          <ellipse cx="45.5" cy="22" rx="10" ry="9.2" fill="#FDE047" stroke="#1E293B" strokeWidth="2.2" />
          {/* Stripes */}
          <path d="M42 13.5 L42.5 16.5 M45.5 13 L45.5 16.5" stroke="#CA8A04" strokeWidth="1.8" strokeLinecap="round" />
          {/* Eye, cheek, nose, whiskers */}
          <circle cx="49" cy="20.5" r="2.4" fill="#0F172A" />
          <circle cx="49.7" cy="19.7" r="0.9" fill="#FFFFFF" />
          <ellipse cx="45" cy="24.5" rx="2.3" ry="1.4" fill="#FDA4AF" opacity="0.85" />
          <circle cx="54.2" cy="22.8" r="1.7" fill="#FB7185" />
          <path d="M51 24.5 L59 23.5 M51 26.2 L59 27" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 4: // Cún con lém lỉnh (Friendly Puppy)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Wagging tail */}
          <path d="M16 30 L8 22" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
          <path d="M16 30 L8 22" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          {/* Paws */}
          <ellipse cx="20" cy="43" rx="4.8" ry="2.8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="41" cy="42" rx="4.8" ry="2.8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.8" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="14" ry="9.5" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.2" />
          {/* Racing vest */}
          <path d="M21 24 Q29 22 37 25 L35 34 Q27 33 20 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          {/* Head */}
          <ellipse cx="45" cy="22" rx="10" ry="9.2" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.2" />
          {/* Snout */}
          <ellipse cx="52.5" cy="24" rx="4.8" ry="3.6" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="56" cy="22.8" rx="2" ry="1.5" fill="#0F172A" />
          {/* Floppy ear */}
          <ellipse cx="39" cy="22" rx="3.8" ry="7" transform="rotate(14 39 22)" fill="#B45309" stroke="#1E293B" strokeWidth="2" />
          {/* Sparkling eye & tongue */}
          <circle cx="48" cy="19.5" r="2.4" fill="#0F172A" />
          <circle cx="48.8" cy="18.7" r="0.9" fill="#FFFFFF" />
          <path d="M51.5 26.5 Q53 29.5 54.5 26.5" fill="#FB7185" stroke="#1E293B" strokeWidth="1.2" />
        </svg>
      );

    case 5: // Sư tử oai phong (Brave Lion)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Tail */}
          <path d="M15 32 Q7 27 10 18" fill="none" stroke="#F59E0B" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="10" cy="17.5" r="3.2" fill="#B45309" stroke="#1E293B" strokeWidth="1.6" />
          {/* Paws */}
          <ellipse cx="20" cy="43" rx="4.8" ry="2.8" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="40" cy="42" rx="4.8" ry="2.8" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
          {/* Body */}
          <ellipse cx="28" cy="33" rx="13.5" ry="9.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
          {/* Hero cape */}
          <path d="M19 24 Q28 22 36 25 L34 34 Q26 33 18 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          {/* Fluffy Mane */}
          <circle cx="44" cy="21" r="12.5" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" />
          {/* Ears peeking */}
          <circle cx="38" cy="11" r="3.2" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="50" cy="11" r="3.2" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
          {/* Face */}
          <circle cx="46" cy="21.5" r="8.5" fill="#FCD34D" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="49" cy="19.8" r="2.2" fill="#0F172A" />
          <circle cx="49.7" cy="19" r="0.8" fill="#FFFFFF" />
          <path d="M52.5 22 L55 23 L52.5 24 Z" fill="#1E293B" />
          <ellipse cx="45" cy="24" rx="2.2" ry="1.3" fill="#FDA4AF" opacity="0.75" />
        </svg>
      );

    case 6: // Gấu nâu thân thiện (Brown Bear)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Tail */}
          <circle cx="14" cy="33" r="4" fill="#92400E" stroke="#1E293B" strokeWidth="1.8" />
          {/* Paws */}
          <ellipse cx="20" cy="43" rx="5" ry="3" fill="#78350F" />
          <ellipse cx="40" cy="42" rx="5" ry="3" fill="#78350F" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="14" ry="10.5" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" />
          {/* Jersey */}
          <path d="M20 24 Q29 22 37 25 L36 35 Q28 34 19 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          {/* Round ears */}
          <circle cx="38" cy="12" r="4.5" fill="#B45309" stroke="#1E293B" strokeWidth="2" />
          <circle cx="38" cy="12" r="2" fill="#FDE68A" />
          <circle cx="50" cy="12" r="4.5" fill="#B45309" stroke="#1E293B" strokeWidth="2" />
          <circle cx="50" cy="12" r="2" fill="#FDE68A" />
          {/* Head */}
          <ellipse cx="45" cy="22" rx="10.5" ry="9.5" fill="#B45309" stroke="#1E293B" strokeWidth="2.2" />
          {/* Muzzle */}
          <ellipse cx="51" cy="24" rx="4.5" ry="3.5" fill="#FDE68A" />
          <ellipse cx="54" cy="22.8" rx="1.8" ry="1.4" fill="#0F172A" />
          {/* Eye & cheek */}
          <circle cx="48" cy="19.5" r="2.3" fill="#0F172A" />
          <circle cx="48.7" cy="18.7" r="0.8" fill="#FFFFFF" />
          <ellipse cx="44" cy="24.5" rx="2.3" ry="1.4" fill="#FDA4AF" opacity="0.7" />
        </svg>
      );

    default: // Vịt con năng động (Cheerful Duckling)
      return (
        <svg viewBox="0 0 72 52" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Orange feet */}
          <path d="M23 41 L19 45 L25 45" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 41 L39 45 L44 44" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Body */}
          <ellipse cx="29" cy="33" rx="14" ry="10" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
          {/* Racing scarf / wing badge */}
          <path d="M20 25 Q29 22 38 26 L36 35 Q27 34 19 32 Z" fill={color} stroke="#1E293B" strokeWidth="1.8" />
          {/* Wing */}
          <ellipse cx="28" cy="32" rx="7" ry="4.5" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.6" />
          {/* Top tuft */}
          <path d="M40 12 Q42 7 45 11 Q47 7 48 12" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          {/* Head */}
          <circle cx="44" cy="21" r="9.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
          {/* Orange beak */}
          <path
            d="M52 21 C57 20, 60 22.5, 59 25 C57 27, 52 26.5, 51 24.5 Z"
            fill="#F97316"
            stroke="#1E293B"
            strokeWidth="1.8"
          />
          {/* Eye & cheek */}
          <circle cx="47.5" cy="19" r="2.4" fill="#0F172A" />
          <circle cx="48.3" cy="18.2" r="0.9" fill="#FFFFFF" />
          <ellipse cx="44.5" cy="23.5" rx="2.4" ry="1.5" fill="#FDA4AF" opacity="0.85" />
        </svg>
      );
  }
}

export function RacerAvatar({
  theme,
  color,
  animalIndex = 0,
  isRacing = false,
  isBoosted = false,
  size = 'md',
}: RacerAvatarProps) {
  const dimensions =
    size === 'sm'
      ? 'w-10 h-7'
      : size === 'lg'
        ? 'w-16 h-12'
        : size === 'xl'
          ? 'w-24 h-18'
          : 'w-13 h-10';

  if (theme === 'rocket') {
    return (
      <div className={`relative flex items-center justify-center ${dimensions} ${isRacing ? 'racer-running' : ''}`}>
        {isRacing && (
          <svg
            viewBox="0 0 24 16"
            className={`absolute -left-3.5 w-4 h-3 ${isBoosted ? 'scale-125 opacity-100' : 'opacity-85'}`}
            aria-hidden="true"
          >
            <path d="M24 3 L6 8 L24 13 Z" fill="#F97316" />
            <path d="M24 5.5 L12 8 L24 10.5 Z" fill="#FDE047" />
          </svg>
        )}
        <svg viewBox="0 0 64 42" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M12 10 L26 14 L18 4 Z" fill={color} opacity="0.85" />
          <path d="M12 32 L26 28 L18 38 Z" fill={color} opacity="0.85" />
          <path
            d="M12 14 C12 12, 34 9, 50 16 C56 18.5, 59 20, 59 21 C59 22, 56 23.5, 50 26 C34 33, 12 30, 12 28 Z"
            fill={color}
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          <path d="M46 15.5 C52 17.5, 56 19.5, 57 21 C56 22.5, 52 24.5, 46 26.5 Z" fill="#FFFFFF" opacity="0.28" />
          <circle cx="36" cy="21" r="6" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2" />
          <circle cx="34.5" cy="19.5" r="2" fill="#FFFFFF" />
          <rect x="8" y="16" width="5" height="10" rx="1.5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (theme === 'runner') {
    return (
      <div className={`relative flex items-center justify-center ${dimensions} ${isRacing ? 'racer-running' : ''}`}>
        {isRacing && isBoosted && (
          <div className="absolute -left-3 flex flex-col gap-1" aria-hidden="true">
            <span className="block w-3 h-0.5 bg-amber-300 rounded-full" />
            <span className="block w-2 h-0.5 bg-amber-200 rounded-full" />
          </div>
        )}
        <svg viewBox="0 0 56 44" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M18 18 L4 14 L8 22 L2 25 L19 25 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.6" />
          <path d="M26 30 L17 39" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <path d="M31 30 L41 37" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="16" cy="39.5" rx="4" ry="2.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <ellipse cx="42" cy="37.5" rx="4" ry="2.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="20" y="17" width="16" height="15" rx="6" fill={color} stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="32" cy="11" r="8" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.2" />
          <path d="M24 9.5 Q32 6 40 9.5" stroke={color} strokeWidth="3.5" fill="none" />
          <circle cx="35.5" cy="11" r="1.5" fill="#0F172A" />
          <path d="M29 22 L40 20" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${dimensions} ${isRacing ? 'racer-running' : ''}`}>
      {isRacing && isBoosted && (
        <div className="absolute -left-3 flex flex-col gap-1" aria-hidden="true">
          <span className="block w-3.5 h-0.5 bg-amber-300 rounded-full" />
          <span className="block w-2.5 h-0.5 bg-amber-200 rounded-full" />
        </div>
      )}
      <AnimalSprite variant={animalIndex} color={color} />
    </div>
  );
}

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/Blue_and_White_Modern_Travel_Agency_Logo__1__9f68c6d7.png';

interface FuturaLogoProps {
  variant?: 'dark' | 'light';
  showMarkOnly?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function FuturaLogo({
  variant = 'dark',
  showMarkOnly = false,
  size = 'md',
}: FuturaLogoProps) {
  const boxSize =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'xl'
        ? 'w-20 h-20'
        : size === 'lg'
          ? 'w-11 h-11'
          : 'w-9 h-9';

  const wordmarkClass =
    size === 'sm'
      ? 'text-[1.15rem] tracking-[0.22em]'
      : size === 'xl'
        ? 'text-[2.25rem] tracking-[0.28em]'
        : size === 'lg'
          ? 'text-[1.75rem] tracking-[0.26em]'
          : 'text-[1.35rem] tracking-[0.24em]';

  const textColor = variant === 'light' ? 'text-[#F7F7F4]' : 'text-[#20292C]';
  const imageTone =
    variant === 'light'
      ? 'brightness-[1.22] contrast-[1.06] drop-shadow-[0_1px_6px_rgba(0,0,0,0.28)]'
      : '';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}
    >
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 ${boxSize}`}
      >
        <img
          src={OFFICIAL_LOGO_URL}
          alt="Logo FUTURA Travel Agency"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-contain scale-[1.82] translate-y-[1%] select-none pointer-events-none ${imageTone}`}
        />
      </span>
      {!showMarkOnly && (
        <span
          className={`font-serif font-medium uppercase leading-none ${wordmarkClass}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          FUTURA
        </span>
      )}
    </span>
  );
}

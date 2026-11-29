import { useId } from 'react';

interface LogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export function Logo({ size = 64, animated = false, className = '' }: LogoProps) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const bgId = `lg-bg-${safeId}`;
  const clipId = `lg-clip-${safeId}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Banjir.ai logo"
      className={`block shrink-0 ${animated ? 'fr-logo-animated' : ''} ${className}`.trim()}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7FB7C4" />
          <stop offset="1" stopColor="#1F7A8C" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect width="64" height="64" rx="18" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="64" height="64" fill={`url(#${bgId})`} />
        <ellipse cx="24" cy="6" rx="30" ry="14" fill="#FFFFFF" opacity="0.28" />
        <path
          className="wave w1"
          d="M10 24c5 0 7-5 11-5s6 5 11 5 7-5 11-5 6 5 11 5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          className="wave w2"
          d="M10 35c5 0 7-5 11-5s6 5 11 5 7-5 11-5 6 5 11 5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          className="wave w3"
          d="M10 46c5 0 7-5 11-5s6 5 11 5 7-5 11-5 6 5 11 5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="17.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

interface WordmarkProps {
  className?: string;
}

export function Wordmark({ className = '' }: WordmarkProps) {
  return (
    <span className={`font-semibold tracking-tight ${className}`.trim()}>
      <span className="text-[#0E1A1F]">Banjir</span>
      <span className="text-[#1F7A8C]">.ai</span>
    </span>
  );
}

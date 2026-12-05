import { useId } from 'react';

interface CrownMarkProps {
  className?: string;
  /** Accessible label; omit when decorative. */
  label?: string;
}

export function CrownMark({ className, label }: CrownMarkProps) {
  const gradientId = `crown-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      viewBox="10 12 44 40"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="10" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F6E4AD" />
          <stop offset="0.45" stopColor="#D4AF63" />
          <stop offset="1" stopColor="#9E7A35" />
        </linearGradient>
      </defs>
      <path
        d="M15.5 42.5 13.5 22l11 9L32 16.5 39.5 31l11-9-2 20.5Z"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M15.5 49h33" stroke={`url(#${gradientId})`} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

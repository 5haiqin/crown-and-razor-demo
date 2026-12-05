import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Reveal } from './Reveal';
import { RichText } from './RichText';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  /** Wrap words in *asterisks* for italic gold. */
  title: string;
  intro?: ReactNode;
  id?: string;
  className?: string;
}

export function SectionHeading({ index, eyebrow, title, intro, id, className }: SectionHeadingProps) {
  return (
    <Reveal className={cn('max-w-xl', className)}>
      <p className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.32em] text-gold">
        <span>{index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-gold/70 to-gold/0" />
        <span>{eyebrow}</span>
      </p>
      <h2
        id={id}
        className="display-em mt-5 font-display text-[2.75rem] font-medium leading-[0.95] tracking-[-0.015em] text-ivory sm:text-[3.6rem] lg:text-[4.1rem]"
      >
        <RichText text={title} />
      </h2>
      {intro && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ash">{intro}</p>}
    </Reveal>
  );
}

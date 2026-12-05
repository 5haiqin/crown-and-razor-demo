import { Coffee, Timer } from 'lucide-react';
import type { ComponentType } from 'react';
import { shopConfig, type PerkIcon } from '../../data/shopConfig';
import { BladeIcon } from '../ui/BrandIcons';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

const ICONS: Record<PerkIcon, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'zero-wait': Timer,
  'single-use-blade': BladeIcon,
  coffee: Coffee,
};

export function WhySwitch() {
  return (
    <section aria-labelledby="why-title" className="relative isolate overflow-hidden py-16 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[140%] max-w-[1200px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(212,175,99,0.11),transparent)]"
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          index="04"
          eyebrow="The Standard"
          id="why-title"
          title="Why men *switch to us.*"
          intro="Three promises we keep on every single booking."
        />

        <ul className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {shopConfig.perks.map((perk, index) => {
            const Icon = ICONS[perk.icon];
            return (
              <li key={perk.id}>
                <Reveal
                  delay={index * 0.08}
                  className="group relative h-full overflow-hidden rounded-3xl border border-hairline bg-surface p-6 transition-colors duration-500 hover:border-gold/30 sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -top-7 font-display text-[7.5rem] font-medium leading-none text-white/[0.035]"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-gold/30 bg-gold/[0.07] text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                  </span>
                  <h3 className="relative mt-6 font-display text-[1.8rem] font-medium leading-[1.05] text-ivory">
                    {perk.title}
                  </h3>
                  <p className="relative mt-3 text-[14.5px] leading-relaxed text-ash">{perk.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import { MapPin, Phone } from 'lucide-react';
import { shopConfig } from '../../data/shopConfig';
import { BrandName } from '../ui/BrandName';
import { InstagramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { CrownMark } from '../ui/CrownMark';

const YEAR = new Date().getFullYear();

const iconLink =
  'grid h-11 w-11 place-items-center rounded-full border border-white/12 text-ivory/85 transition-colors hover:border-gold/60 hover:text-gold';

export function Footer() {
  const { brand, address, contact, hours } = shopConfig;
  const whatsapp = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(contact.whatsappGreeting)}`;

  return (
    <footer className="relative border-t border-hairline pb-[calc(env(safe-area-inset-bottom)+7.5rem)] pt-16 md:pb-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <CrownMark className="h-10 w-10" />
            <p className="mt-6 font-display text-[3.1rem] font-medium leading-[0.9] tracking-[-0.01em] text-ivory sm:text-[4rem]">
              <BrandName ampClassName="text-foil pr-[0.06em]" />
            </p>
            <p className="mt-4 font-display text-xl italic text-ash">{brand.tagline}</p>
          </div>
          <div className="flex gap-3">
            <a href={`tel:${contact.phoneDial}`} aria-label="Call the studio" className={iconLink}>
              <Phone className="h-[18px] w-[18px]" />
            </a>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className={iconLink}>
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
            <a href={address.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Open in Google Maps" className={iconLink}>
              <MapPin className="h-[18px] w-[18px]" />
            </a>
            {contact.instagramUrl && (
              <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={iconLink}>
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-hairline pt-10 text-[14px] leading-relaxed text-ash sm:grid-cols-3">
          <div>
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.28em] text-gold/80">Studio</p>
            <address className="not-italic">
              {address.line1}
              <br />
              {address.line2}
              <br />
              {address.city}, {address.state} – {address.pincode}
            </address>
          </div>
          <div>
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.28em] text-gold/80">Hours</p>
            <p>{hours.summary}</p>
          </div>
          <div>
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.28em] text-gold/80">Reservations</p>
            <a href={`tel:${contact.phoneDial}`} className="inline-flex min-h-11 items-center text-ivory transition-colors hover:text-gold">
              {contact.phoneDisplay}
            </a>
            <p className="text-[13px]">Call or WhatsApp to reserve your chair.</p>
          </div>
        </div>

        <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.22em] text-ash/60">
          © {YEAR} {brand.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

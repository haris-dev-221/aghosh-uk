'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Appeal } from '@/data/appeals';

export default function DonateAppealCarousel({ items }: { items: Appeal[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    railRef.current?.scrollBy({ left: direction * 360, behavior: 'smooth' });
  }

  return (
    <>
      <div className="donate-appeal-rail" ref={railRef} aria-label="Current appeals">
        {items.map((appeal) => (
          <article className="donate-appeal-card" key={appeal.slug}>
            <Link href={`/donate?appeal=${encodeURIComponent(appeal.slug)}#donation-box`}>
              <img src={appeal.image} alt={appeal.imageAlt} loading="lazy" />
              <span className="eyebrow">Appeal</span>
              <h3>{appeal.title}</h3>
              <span className="btn">Select to donate</span>
            </Link>
          </article>
        ))}
      </div>
      <div className="donate-carousel-controls">
        <button type="button" aria-label="Previous appeals" onClick={() => scroll(-1)}>‹</button>
        <button type="button" aria-label="Next appeals" onClick={() => scroll(1)}>›</button>
      </div>
    </>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';

export type HeaderLogoImage = {
  src: string;
  width: number;
  height: number;
};

type Props = {
  logos: HeaderLogoImage[];
  siteName: string;
  tagline: string;
};

export default function HeaderLogoCarousel({ logos, siteName, tagline }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true);
  const touchStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (logos.length < 2 || paused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % logos.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [logos.length, paused, prefersReducedMotion]);

  const showNext = (direction: 1 | -1) => {
    setActiveIndex((index) => (index + direction + logos.length) % logos.length);
  };

  const handleTouchStart = (event: TouchEvent<HTMLAnchorElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLAnchorElement>) => {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    setPaused(false);

    if (startX === null || endX === undefined || logos.length < 2) return;

    const distance = endX - startX;
    if (Math.abs(distance) < 40) return;

    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 600);
    showNext(distance < 0 ? 1 : -1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (logos.length < 2) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showNext(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showNext(-1);
    }
  };

  return (
    <Link
      className="logo"
      href="/"
      aria-label={`${siteName} home`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartX.current = null;
        setPaused(false);
      }}
      onClickCapture={(event) => {
        if (suppressClick.current) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }
      }}
      onKeyDown={handleKeyDown}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {logos.length > 1 ? (
        <span className="logo-carousel" aria-hidden="true">
          <span
            className="logo-carousel-track"
            style={{ transform: `translateX(-${activeIndex * 50}%)` }}
          >
            {logos.map((logo, index) => (
              <span className="logo-carousel-slide" key={`${logo.src}-${index}`}>
                <img
                  className="logo-image"
                  src={logo.src}
                  alt=""
                  width={logo.width}
                  height={logo.height}
                />
              </span>
            ))}
          </span>
        </span>
      ) : logos.length === 1 ? (
        <img
          className="logo-image"
          src={logos[0].src}
          alt=""
          width={logos[0].width}
          height={logos[0].height}
        />
      ) : (
        <>
          <span className="logo-mark" aria-hidden="true">A</span>
          <span>{siteName}<small>{tagline}</small></span>
        </>
      )}
    </Link>
  );
}

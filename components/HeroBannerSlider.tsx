'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export type HeroBannerSlide = {
  eyebrow?: string | null;
  title?: string | null;
  description?: string | null;
  imageURL?: string;
  imageAlt?: string;
  videoURL?: string;
  sideImageURL?: string;
  sideImageAlt?: string;
  link?: string | null;
  buttonText?: string | null;
  order?: number | null;
};

type Props = {
  slides: HeroBannerSlide[];
  heading: string;
  campaignTitle?: string | null;
  campaignKicker?: string | null;
  campaignDescription?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
};

export default function HeroBannerSlider({
  slides,
  heading,
  campaignTitle,
  campaignKicker,
  campaignDescription,
  buttonText,
  buttonLink,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[activeIndex];
  const title = slide.title?.trim() || campaignTitle || heading;
  const titleLines = title.split(/\r?\n/);
  const link = slide.link || buttonLink || '/donate';
  const actionText = slide.buttonText || buttonText || (slide.link ? 'Learn More' : 'Donate Now');
  const eyebrow = slide.eyebrow || campaignKicker;
  const description = slide.description || campaignDescription;

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  function showSlide(index: number) {
    setActiveIndex((index + slides.length) % slides.length);
  }

  return (
    <section id="islamic" className={`hero hero-slider${slide.sideImageURL ? ' hero--has-foreground' : ''}`} aria-roledescription="carousel" aria-label="Featured campaigns">
      <div className="hero-image" aria-hidden="true">
        {slide.videoURL ? (
          <video
            key={slide.videoURL}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={slide.imageURL}
          >
            <source src={slide.videoURL} />
          </video>
        ) : slide.imageURL ? (
          <img key={slide.imageURL} src={slide.imageURL} alt="" />
        ) : null}
      </div>
      <div className="w hero-inner">
        <div className="campaign-title" aria-live="polite">
          {eyebrow && <span className="campaign-kicker">{eyebrow}</span>}
          <h1>{titleLines.map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</h1>
          {description && <p>{description}</p>}
          {link && actionText && <Link className="btn" href={link}>{actionText}</Link>}
        </div>
        {slide.sideImageURL && (
          <div className="hero-foreground">
            <img src={slide.sideImageURL} alt={slide.sideImageAlt || ''} />
          </div>
        )}
        {slides.length > 1 && (
          <div className="hero-slider-controls" role="group" aria-label="Hero slider controls">
            <button type="button" onClick={() => showSlide(activeIndex - 1)} aria-label="Previous banner">‹</button>
            {slides.map((item, index) => (
              <button
                className={`hero-slider-dot${index === activeIndex ? ' active' : ''}`}
                key={`${item.imageURL}-${index}`}
                type="button"
                onClick={() => showSlide(index)}
                aria-label={`Show banner ${index + 1}${item.title ? `: ${item.title}` : ''}`}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
            <button type="button" onClick={() => showSlide(activeIndex + 1)} aria-label="Next banner">›</button>
            <button type="button" onClick={() => setPaused((value) => !value)}>
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

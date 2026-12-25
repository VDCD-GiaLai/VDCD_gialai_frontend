"use client";

import * as React from "react";
import { useRef } from "react";
import { GSAP_HERO_SLIDES, type GsapHeroSlide } from "@/data/gsap-hero.data";
import type { HeroSlideItem } from "@/data/hero.data";
import { getOptimizedImageUrl, isVideoUrl } from "@/lib/image-utils";
import { MediaVideo } from "@/components/ui/media-image";
import { useGsapHero } from "@/hooks/use-gsap-hero";

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
    </svg>
  );
}

export function GsapHero({
  initialSlides,
}: {
  initialSlides?: HeroSlideItem[];
} = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const splitTitle = (raw: string): [string, string] => {
    if (raw.includes("\n")) {
      const [line1, ...rest] = raw.split("\n");
      return [line1.trim(), rest.join(" ").trim()];
    }
    const clean = raw.trim();
    if (clean.toLowerCase().startsWith("số hóa dữ liệu")) {
      const rest = clean.slice(6).trim();
      return ["SỐ HÓA", rest || ""];
    }
    const parts = clean.split(" ");
    if (parts.length <= 1) {
      return [clean, ""];
    }
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
  };

  const mapSlide = (s: {
    id?: string;
    title: string;
    description?: string;
    subtitle?: string;
    location?: string;
    image?: string;
    imageUrl?: string;
    ctaText?: string;
    ctaUrl?: string;
  }): GsapHeroSlide => {
    const [title, title2] = splitTitle(s.title);
    return {
      id: s.id,
      title,
      title2,
      desc:
        s.description || "Tập đoàn VDCD - Giám sát công trình & Chuyển đổi số",
      image: s.image || s.imageUrl || "",
      place: s.subtitle || s.location || "",
      ctaText: s.ctaText || "Tìm hiểu thêm",
      ctaUrl: s.ctaUrl || "",
    };
  };

  const [slides] = React.useState<GsapHeroSlide[]>(() => {
    if (initialSlides && initialSlides.length > 0) {
      return initialSlides.map(mapSlide);
    }
    return GSAP_HERO_SLIDES;
  });

  const [thumbsReady, setThumbsReady] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setThumbsReady(true);
    }, 400);

    const onUserActive = () => {
      setThumbsReady(true);
      window.removeEventListener("pointerdown", onUserActive);
      window.removeEventListener("scroll", onUserActive);
    };
    window.addEventListener("pointerdown", onUserActive, {
      once: true,
      passive: true,
    });
    window.addEventListener("scroll", onUserActive, {
      once: true,
      passive: true,
    });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", onUserActive);
      window.removeEventListener("scroll", onUserActive);
    };
  }, []);

  const { order, nextSlide, prevSlide, selectSlide } = useGsapHero(
    containerRef,
    slides,
  );

  return (
    <div
      ref={containerRef}
      className="gsap-hero-container w-full min-h-[100dvh] relative bg-zinc-950 text-white select-none overflow-hidden"
    >
      {/* Slide Cards */}
      {slides.map((slide, idx) => {
        const isHero = idx === 0;
        const isActive = order[0] === idx;
        const isHighRes = isHero || isActive;

        return (
          <React.Fragment key={idx}>
            <div
              className={`card cursor-pointer absolute top-0 left-0 ${order[0] === idx ? "active-bg" : ""}`}
              id={`card-${idx}`}
              onClick={() => {
                setThumbsReady(true);
                if (order[0] !== idx) {
                  selectSlide(idx);
                }
              }}
            >
              {(isHero || thumbsReady) && isVideoUrl(slide.image) ? (
                <MediaVideo
                  src={slide.image}
                  alt={slide.title + " " + slide.title2}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none block"
                />
              ) : isHero || thumbsReady ? (
                <picture className="absolute inset-0 w-full h-full pointer-events-none block">
                  {isHighRes ? (
                    <>
                      <source
                        media="(max-width: 640px)"
                        srcSet={getOptimizedImageUrl(slide.image, {
                          width: 640,
                          quality: 85,
                        })}
                      />
                      <source
                        media="(max-width: 768px)"
                        srcSet={getOptimizedImageUrl(slide.image, {
                          width: 828,
                          quality: 85,
                        })}
                      />
                      <source
                        media="(max-width: 1280px)"
                        srcSet={getOptimizedImageUrl(slide.image, {
                          width: 1280,
                          quality: 90,
                        })}
                      />
                      <img
                        src={getOptimizedImageUrl(slide.image, {
                          width: 1920,
                          quality: 90,
                        })}
                        alt={slide.title + " " + slide.title2}
                        width={1920}
                        height={1080}
                        className="object-cover w-full h-full select-none pointer-events-none block"
                        fetchPriority={isHero ? "high" : "low"}
                        loading={isHero ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                      />
                    </>
                  ) : (
                    <>
                      <source
                        media="(max-width: 768px)"
                        srcSet={getOptimizedImageUrl(slide.image, {
                          width: 320,
                          quality: 85,
                          isThumbnail: true,
                        })}
                      />
                      <img
                        src={getOptimizedImageUrl(slide.image, {
                          width: 480,
                          quality: 85,
                          isThumbnail: true,
                        })}
                        alt={slide.title + " " + slide.title2}
                        width={480}
                        height={640}
                        className="object-cover w-full h-full select-none pointer-events-none block"
                        fetchPriority="low"
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    </>
                  )}
                </picture>
              ) : (
                <div className="absolute inset-0 bg-zinc-900/60 backdrop-blur-xs pointer-events-none block" />
              )}
            </div>
            {/* Card Content Overlay */}
            <div
              className="card-content absolute top-0 left-0"
              id={`card-content-${idx}`}
            >
              <div className="content-start bg-accent-red mb-1.5" />
              <div className="content-title-wrapper">
                <span className="content-title-1">{slide.title}</span>{" "}
                <span className="content-title-2">{slide.title2}</span>
              </div>
            </div>
          </React.Fragment>
        );
      })}
      {/* Details Box - Twin Buffers for text animations, wrapped in layout container */}
      <div className="absolute inset-0 z-22 pointer-events-none flex items-center">
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 relative h-full">
          <div className="details" id="details-even">
            <div className="place-box">
              <div className="text font-bold text-accent-red uppercase tracking-wider">
                {slides[0]?.place}
              </div>
            </div>
            <div className="contents">
              <div className="title-box-1 text-2xl min-[380px]:text-3xl md:text-5xl xl:text-6xl font-heading">
                <div className="title-1 font-bold tracking-tighter leading-none uppercase text-white font-heading whitespace-nowrap">
                  {slides[0]?.title}
                </div>
              </div>
              <div className="title-box-2 text-2xl min-[380px]:text-3xl md:text-5xl xl:text-6xl font-heading">
                <div className="title-2 font-bold tracking-tighter leading-none uppercase text-white font-heading whitespace-nowrap">
                  {slides[0]?.title2}
                </div>
              </div>
            </div>
            <div className="desc text-zinc-300 max-w-lg mt-4 text-sm md:text-base leading-relaxed">
              {slides[0]?.desc}
            </div>
            <div
              className="cta flex gap-4 mt-6"
              style={{
                display:
                  slides[0]?.ctaUrl &&
                  slides[0]?.ctaUrl !== "/#" &&
                  slides[0]?.ctaUrl !== "#"
                    ? undefined
                    : "none",
              }}
            >
              <a
                href={slides[0]?.ctaUrl || "#"}
                aria-label={slides[0]?.ctaText || "Tìm hiểu thêm"}
                className="discover pointer-events-auto"
              >
                {slides[0]?.ctaText || "Tìm hiểu thêm"}{" "}
                <ArrowRightIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="details" id="details-odd" style={{ opacity: 0 }}>
            <div className="place-box">
              <div className="text font-bold text-accent-red uppercase tracking-wider"></div>
            </div>
            <div className="title-box-1 text-2xl min-[380px]:text-3xl md:text-5xl xl:text-6xl font-heading">
              <div className="title-1 font-bold tracking-tighter uppercase text-white font-heading whitespace-nowrap"></div>
            </div>
            <div className="title-box-2 text-2xl min-[380px]:text-3xl md:text-5xl xl:text-6xl font-heading">
              <div className="title-2 font-bold tracking-tighter uppercase text-white font-heading whitespace-nowrap"></div>
            </div>
            <div className="desc text-zinc-300 max-w-lg mt-4 text-sm md:text-base leading-relaxed"></div>
            <div className="cta flex gap-4 mt-6">
              <a
                href={slides[0]?.ctaUrl || "/#"}
                aria-label={slides[0]?.ctaText || "Tìm hiểu thêm (Chi tiết)"}
                className="discover pointer-events-auto"
              >
                {slides[0]?.ctaText || "Tìm hiểu thêm"}{" "}
                <ArrowRightIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination Controls */}
      <div
        className="pagination absolute hidden md:inline-flex"
        id="pagination"
      >
        <div
          className="arrow arrow-left"
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
        </div>
        <div
          className="arrow arrow-right ml-4"
          onClick={(e) => {
            e.stopPropagation();
            nextSlide(false);
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

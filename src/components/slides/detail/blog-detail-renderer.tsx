import { MediaImg } from "@/components/ui/media-image";
import React from "react";
import type {
  SlideDetailBlog,
  SlideDetailBlogBlock,
  ListItem,
  ListStyleConfig,
  ListStyle,
  ListType,
} from "@/types";
import { CtaBlockRenderer } from "@/components/content-blocks/cta-block-renderer";
import { WidgetBlockRenderer } from "@/components/content-blocks/widget-block-renderer";
import {
  getHeadingStyles,
  getParagraphStyles,
  renderPublicImageBlock,
} from "@/components/content-blocks/block-renderers";
import "./slide-detail.css";

export interface BlogDetailRendererProps {
  blog: SlideDetailBlog;
}

export function BlogDetailRenderer({ blog }: BlogDetailRendererProps) {
  const { title, subtitle, excerpt, heroImageUrl, content } = blog;
  const heroMeta = content?.heroMeta;
  const heroPlacement = heroMeta?.placement ?? "above_title";
  const heroPosition = heroMeta?.position ?? "center";
  const heroCaption = heroMeta?.caption ?? "";
  const blocks = content?.blocks ?? [];

  // ── Recursive List Tree Renderer ──
  const renderListTree = (
    items: (ListItem | string)[],
    depth = 0,
    config?: ListStyleConfig,
    listType: ListType = "bullet",
    listStyle?: ListStyle,
  ): React.ReactNode => {
    const isOrdered =
      listType === "ordered" ||
      listStyle === "decimal" ||
      listStyle === "lower-alpha" ||
      listStyle === "upper-alpha" ||
      listStyle === "lower-roman" ||
      listStyle === "upper-roman";

    const Tag = isOrdered ? "ol" : "ul";

    const getMarkerClass = (d: number): string => {
      if (listType === "checklist") return "list-none";
      if (isOrdered) {
        if (d === 0) return "list-decimal";
        if (d === 1) return "list-[lower-alpha]";
        return "list-[lower-roman]";
      }
      if (d === 0) return "list-disc";
      if (d === 1) return "list-[circle]";
      return "list-[square]";
    };

    return (
      <Tag
        className={`space-y-2 my-2 ${depth === 0 ? "pl-5" : "pl-6"} ${getMarkerClass(depth)} text-base leading-relaxed text-[#2D3748] dark:text-zinc-300`}
      >
        {items.map((item, idx) => {
          if (typeof item === "string") {
            return (
              <li key={idx} className="my-1.5">
                <span dangerouslySetInnerHTML={{ __html: item }} />
              </li>
            );
          }
          return (
            <li key={item.id || idx} className="my-1.5">
              {listType === "checklist" ? (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.checked ?? false}
                    readOnly
                    className="rounded border-zinc-300 dark:border-zinc-700 text-[#ca2a30] focus:ring-[#ca2a30]"
                  />
                  <span dangerouslySetInnerHTML={{ __html: item.content }} />
                </div>
              ) : (
                <span dangerouslySetInnerHTML={{ __html: item.content }} />
              )}
              {item.children && item.children.length > 0 && (
                <div style={{ paddingLeft: `${config?.indentation ?? 24}px` }}>
                  {renderListTree(
                    item.children,
                    depth + 1,
                    config,
                    listType,
                    listStyle,
                  )}
                </div>
              )}
            </li>
          );
        })}
      </Tag>
    );
  };

  // ── 1. Hero Subcomponents ──
  const renderHeroHeader = () => (
    <header className="space-y-2 mb-4" key="hero-header">
      {subtitle && (
        <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#ca2a30]">
          {subtitle}
        </p>
      )}
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[#011A42] dark:text-white font-heading">
        {title}
      </h1>
    </header>
  );

  const renderHeroExcerpt = () =>
    excerpt ? (
      <p
        className="text-base sm:text-lg leading-relaxed text-[#2d3748] dark:text-zinc-300 font-normal my-4"
        key="hero-excerpt"
        dangerouslySetInnerHTML={{ __html: excerpt }}
      />
    ) : null;

  const renderHeroMedia = () => {
    if (heroMeta?.hideInContent) return null;
    return heroImageUrl ? (
      <figure
        className="my-6 overflow-hidden rounded-xl slide-blog-figure"
        key="hero-media"
      >
        {}
        <MediaImg
          src={heroImageUrl}
          alt={title || "Ảnh bìa bài viết"}
          className="w-full max-h-[480px] object-cover rounded-xl"
          style={{ objectPosition: heroPosition }}
        />
        {heroCaption && (
          <figcaption
            className="mt-3 text-center text-xs sm:text-sm italic text-[#6C7E96] dark:text-zinc-400"
            dangerouslySetInnerHTML={{ __html: heroCaption }}
          />
        )}
      </figure>
    ) : null;
  };

  // ── 2. Block Dispatcher ──
  const renderBlock = (block: SlideDetailBlogBlock): React.ReactNode => {
    const spacingStyle: React.CSSProperties = {
      marginTop:
        typeof block.spacing?.marginTop === "number"
          ? `${block.spacing.marginTop}px`
          : undefined,
      marginBottom:
        typeof block.spacing?.marginBottom === "number"
          ? `${block.spacing.marginBottom}px`
          : undefined,
    };

    return (
      <div key={block.id} style={spacingStyle} className="w-full">
        {(() => {
          switch (block.type) {
            case "heading": {
              const Tag = `h${block.level || 2}` as
                "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
              const defaultClass =
                block.level === 1
                  ? "text-2xl sm:text-3xl font-bold mt-8 mb-4"
                  : block.level === 2
                    ? "slide-blog-heading-2 mt-8 mb-4"
                    : block.level === 3
                      ? "slide-blog-heading-3 mt-6 mb-3"
                      : "text-lg font-semibold mt-4 mb-2";

              return (
                <Tag
                  className={`${defaultClass} text-[#011A42] dark:text-white font-heading`}
                  style={getHeadingStyles(block)}
                >
                  {block.text}
                </Tag>
              );
            }

            case "paragraph":
              return (
                <p
                  className="slide-blog-paragraph mb-4"
                  style={getParagraphStyles(block)}
                  dangerouslySetInnerHTML={{ __html: block.text }}
                />
              );

            case "image":
              return renderPublicImageBlock(block, "Ảnh bài viết");

            case "list":
            case "ordered_list":
              return renderListTree(
                block.items,
                0,
                block.style,
                block.type === "ordered_list"
                  ? "ordered"
                  : block.listType || "bullet",
                block.listStyle,
              );

            case "section":
              return (
                <section className="my-8 slide-blog-section">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="slide-blog-section__badge">
                      {block.number}
                    </span>
                    <h3 className="slide-blog-section__title">{block.title}</h3>
                  </div>
                  <div className="space-y-4">
                    {block.children.map((child) => renderBlock(child))}
                  </div>
                </section>
              );

            case "quote":
              return (
                <blockquote className="slide-blog-quote">
                  <p
                    className="slide-blog-quote__text"
                    dangerouslySetInnerHTML={{ __html: block.text }}
                  />
                  {(block.author || block.citation) && (
                    <footer className="slide-blog-quote__author">
                      — {block.author}{" "}
                      {block.citation && (
                        <cite className="font-normal italic">
                          ({block.citation})
                        </cite>
                      )}
                    </footer>
                  )}
                </blockquote>
              );

            case "highlight":
              return (
                <aside className="slide-blog-highlight">
                  {block.title && (
                    <h4 className="slide-blog-highlight__title">
                      {block.title}
                    </h4>
                  )}
                  <p
                    className="slide-blog-highlight__text"
                    dangerouslySetInnerHTML={{ __html: block.text }}
                  />
                </aside>
              );

            case "cta":
              return <CtaBlockRenderer block={block} />;

            case "widget":
              return <WidgetBlockRenderer block={block} />;

            default:
              return null;
          }
        })()}
      </div>
    );
  };

  // ── 3. Page Layout Assembly ──
  return (
    <article className="slide-detail-article px-4 sm:px-6 py-6">
      {/* Hero Layout Switcher */}
      {heroPlacement === "above_title" && (
        <>
          {renderHeroMedia()}
          {renderHeroHeader()}
          {renderHeroExcerpt()}
        </>
      )}

      {heroPlacement === "between_title_desc" && (
        <>
          {renderHeroHeader()}
          {renderHeroMedia()}
          {renderHeroExcerpt()}
        </>
      )}

      {heroPlacement === "below_desc" && (
        <>
          {renderHeroHeader()}
          {renderHeroExcerpt()}
          {renderHeroMedia()}
        </>
      )}

      {/* Content Blocks */}
      <div className="mt-8 space-y-6">
        {blocks.map((block) => renderBlock(block))}
      </div>
    </article>
  );
}

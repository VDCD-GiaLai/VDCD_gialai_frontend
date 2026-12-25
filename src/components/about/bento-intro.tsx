"use client";

import { MediaVideo } from "@/components/ui/media-image";
import { isVideoUrl } from "@/lib/image-utils";
import React, { useState, useCallback } from "react";
import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import type { OrganizationInfo } from "@/services/hero.service";

interface BentoIntroProps {
  orgInfo?:
    (OrganizationInfo & { shortName?: string; abbreviation?: string }) | null;
}

function renderOrgName(name?: string) {
  const text = (name || "Trung tâm Đổi mới Sáng tạo Gia Lai").trim();
  const lower = text.toLowerCase();

  // Highlight "Gia Lai" if present, maintaining accurate full name
  if (lower.includes("gia lai")) {
    const parts = text.split(/(gia lai)/i);
    return parts.map((part, idx) =>
      part.toLowerCase() === "gia lai" ? (
        <span key={idx} className="text-accent-red">
          {part.toUpperCase()}
        </span>
      ) : (
        part.toUpperCase()
      ),
    );
  }

  return text.toUpperCase();
}

function renderDescription(desc?: string) {
  if (!desc) {
    return (
      <>
        <p>
          Trung tâm Đổi mới Sáng tạo Gia Lai được phát triển theo mô hình xã hội
          hóa, hướng đến thúc đẩy chuyển đổi số, ứng dụng công nghệ và phát
          triển hệ sinh thái đổi mới sáng tạo tại Gia Lai.
        </p>
        <p>
          1. Trung tâm tập trung phát triển Trung tâm dữ liệu vùng; triển khai
          các giải pháp UAV, AI, GIS, BIM và phần mềm quản trị, phục vụ số hóa,
          quản lý, điều hành và khai thác dữ liệu trong các lĩnh vực trọng điểm.
        </p>
        <p>
          2. Trung tâm thực hiện vai trò kết nối cơ quan quản lý, doanh nghiệp,
          startup, chuyên gia, đơn vị công nghệ và nhà đầu tư, tạo môi trường
          hợp tác, thử nghiệm và đưa các giải pháp công nghệ vào ứng dụng thực
          tế.
        </p>
        <p>
          3. Trung tâm triển khai các hoạt động ươm tạo, đào tạo, tư vấn chuyển
          đổi số, hỗ trợ doanh nghiệp và phát triển nguồn nhân lực số, góp phần
          xây dựng hệ sinh thái đổi mới sáng tạo gắn với nhu cầu phát triển của
          Gia Lai.
        </p>
      </>
    );
  }

  // If HTML format is detected
  if (desc.includes("<p>") || desc.includes("<br") || desc.includes("</div>")) {
    return (
      <div className="space-y-3" dangerouslySetInnerHTML={{ __html: desc }} />
    );
  }

  // Plain text with linebreaks (\n\n or \n) from Admin textarea
  const paragraphs = desc
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return null;

  return (
    <>
      {paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}
    </>
  );
}

export function BentoIntro({ orgInfo }: BentoIntroProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  const LENS_SIZE = 170; // Diameter of the magnifying lens in px
  const ZOOM = 2.8; // Magnification factor

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCursor({ x, y });
    setBounds({ width: rect.width, height: rect.height });
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setBounds({ width: rect.width, height: rect.height });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const eventCaption =
    orgInfo?.announcement?.text ||
    "Hội nghị Xúc tiến đầu tư tỉnh Gia Lai năm 2026 diễn ra vào ngày 28/3/2026 tại Trung tâm Hội nghị tỉnh (số 01 Nguyễn Tất Thành, phường Quy Nhơn)";

  const eventImage =
    orgInfo?.announcement?.imageUrl || "/about-us/3A5A2610.webp";

  const shortName =
    orgInfo?.shortName || orgInfo?.abbreviation || "VDCD Gia Lai";

  // Công tắc và liên kết trong tab "Thông tin & Thông báo" của admin
  const showAnnouncement = orgInfo?.announcement?.isActive !== false;
  const announcementLink = orgInfo?.announcement?.link?.trim();

  return (
    <section className="select-none">
      {/* 2-Column Responsive Grid: Left = Image + Caption, Right = Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 lg:gap-x-12 gap-y-6 lg:gap-y-0 items-start">
        {/* ── LEFT: Base Image + Floating Loupe + Caption (lg:col-span-6) ── */}
        <div
          className={
            showAnnouncement
              ? "lg:col-span-6 flex flex-col space-y-2.5"
              : "hidden"
          }
        >
          <div
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative overflow-hidden bg-zinc-950 shadow-md group transition-all duration-300 hover:shadow-xl cursor-crosshair"
          >
            {/* 1. Static Base Image (1x - Does not scale or move) */}
            {isVideoUrl(eventImage) ? (
              <MediaVideo
                src={eventImage}
                alt={eventCaption}
                controls
                className="w-full h-auto block"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={eventImage}
                alt="Hội nghị Xúc tiến đầu tư tỉnh Gia Lai năm 2026"
                draggable={false}
                className="w-full h-auto object-cover select-none pointer-events-none block"
              />
            )}

            {/* 2. Floating Magnifier Glass Loupe (Follows Cursor) */}
            {!isVideoUrl(eventImage) &&
              isHovered &&
              bounds.width > 0 &&
              bounds.height > 0 && (
                <div
                  style={{
                    width: `${LENS_SIZE}px`,
                    height: `${LENS_SIZE}px`,
                    left: `${cursor.x - LENS_SIZE / 2}px`,
                    top: `${cursor.y - LENS_SIZE / 2}px`,
                    backgroundImage: `url(${eventImage})`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: `${bounds.width * ZOOM}px ${bounds.height * ZOOM}px`,
                    backgroundPosition: `-${cursor.x * ZOOM - LENS_SIZE / 2}px -${cursor.y * ZOOM - LENS_SIZE / 2}px`,
                  }}
                  className="absolute rounded-full border-2 border-white/95 shadow-[0_0_25px_rgba(0,0,0,0.7),inset_0_0_12px_rgba(0,0,0,0.25)] pointer-events-none z-30 ring-2 ring-black/40 ring-offset-0"
                >
                  {/* Subtle Optical Crosshair Highlight */}
                  <div className="w-full h-full rounded-full bg-radial from-transparent via-transparent to-black/15 pointer-events-none" />
                </div>
              )}

            {/* Subtle Gradient for Bottom Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-40 pointer-events-none" />

            {/* Hover Hint Badge (Visible when not hovered) */}
            {!isHovered && (
              <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-black/75 backdrop-blur-md text-white/90 text-xs font-mono flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-all duration-300 pointer-events-none shadow-md">
                <MagnifyingGlassPlus size={14} weight="bold" />
              </div>
            )}
          </div>

          {/* Event Caption directly below image */}
          <div className="w-full px-2 sm:px-4 py-2 sm:py-3 dark:bg-zinc-900/60 transition-colors duration-300">
            <p className="text-xs sm:text-[13px] text-zinc-650 dark:text-zinc-400 italic leading-relaxed">
              {announcementLink ? (
                <a href={announcementLink} className="hover:text-accent-red">
                  {eventCaption} →
                </a>
              ) : (
                eventCaption
              )}
            </p>
          </div>
        </div>

        {/* ── RIGHT: Title + 2 Paragraphs + Corporate Metadata (lg:col-span-6) ── */}
        <div
          className={`${showAnnouncement ? "lg:col-span-6" : "lg:col-span-12"} flex flex-col justify-between space-y-4`}
        >
          <div className="space-y-3.5">
            <h1 className="text-xl sm:text-2xl md:text-2xl lg:text-3xl font-black tracking-tighter text-zinc-950 dark:text-white font-heading leading-tight uppercase transition-colors duration-300">
              {renderOrgName(orgInfo?.name)}
            </h1>
            {orgInfo?.tagline ? (
              <p className="text-sm font-bold text-accent-red">
                {orgInfo.tagline}
              </p>
            ) : null}
            <p className="font-mono text-[#1b1b1d] dark:text-zinc-300 font-medium text-sm">
              <span className="text-zinc-950 dark:text-white font-bold">
                Tên viết tắt:
              </span>{" "}
              {shortName}
            </p>
            <p className="font-mono text-[#1b1b1d] dark:text-zinc-300 font-medium text-sm">
              <span className="text-zinc-950 dark:text-white font-bold">
                Mã số doanh nghiệp:
              </span>{" "}
              {orgInfo?.businessLicenseNo || "4101443823"}
            </p>
            {orgInfo?.foundedYear ? (
              <p className="font-mono text-[#1b1b1d] dark:text-zinc-300 font-medium text-sm">
                <span className="text-zinc-950 dark:text-white font-bold">
                  Năm thành lập:
                </span>{" "}
                {orgInfo.foundedYear}
              </p>
            ) : null}

            <div className="space-y-3 text-zinc-650 dark:text-zinc-400 text-sm sm:text-[14.5px] leading-relaxed transition-colors duration-300">
              {renderDescription(orgInfo?.description)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

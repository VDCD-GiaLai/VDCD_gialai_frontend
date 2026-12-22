"use client";

import * as React from "react";
import { CommonCtaSection } from "@/components/ui/common-cta-section";
import type { OrganizationInfo } from "@/services/hero.service";

const openMegaMenu = () => {
  window.dispatchEvent(new CustomEvent("open-mega-menu"));
};

/** Khối CTA cuối trang chủ: cùng nội dung với tab "CTA & Liên hệ" trong admin */
export function LandingContactSection({
  cta,
}: {
  cta?: OrganizationInfo["ctaSection"];
}) {
  const secondaryHref =
    cta?.secondaryButtonLink && cta.secondaryButtonLink !== "#"
      ? cta.secondaryButtonLink
      : undefined;

  return (
    <CommonCtaSection
      id="contact"
      badge={cta?.badge || "Năng lực chuyển đổi số"}
      title={cta?.title || "Sẵn sàng để đột phá?"}
      description={
        cta?.description ||
        "Hãy kết nối với chúng tôi để cùng lên kế hoạch và hiện thực hóa mục tiêu số hóa của tổ chức bạn."
      }
      subtext={cta?.subtext}
      primaryButton={{
        label: cta?.buttonText || "Liên hệ tư vấn giải pháp",
        href: cta?.buttonLink || "/contact",
        icon: "envelope",
      }}
      secondaryButton={{
        label: cta?.secondaryButtonText || "Khám phá giải pháp",
        href: secondaryHref,
        onClick: secondaryHref ? undefined : openMegaMenu,
        icon: "arrow-up-right",
      }}
      className="border-t border-whisper-border/30 bg-canvas-white dark:bg-zinc-950 transition-colors duration-300"
    />
  );
}

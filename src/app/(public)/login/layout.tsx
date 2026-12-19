import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Đăng nhập Đối tác | Trung Tâm Đổi Mới Sáng Tạo Gia Lai",
    description: "Truy cập cổng thông tin đối tác hệ thống VDCD Gia Lai.",
    path: "/login",
    type: "website",
    robots: "noindex",
  });
}

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

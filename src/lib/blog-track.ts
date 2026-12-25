import { API_BASE_URL } from "@/config/env";

/** Bài blog vừa đọc, để gắn lượt liên hệ sau đó */
const REF_KEY = "blog-ref";

export function trackBlog(
  articleId: string,
  type: "view" | "click" | "contact",
) {
  // Đếm số liệu không được làm hỏng trang
  fetch(`${API_BASE_URL}/blog-events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ articleId, type }),
    keepalive: true,
  }).catch(() => {});
}

export function trackBlogView(articleId: string) {
  sessionStorage.setItem(REF_KEY, articleId);
  const seen = `blog-seen:${articleId}`;
  if (sessionStorage.getItem(seen)) return;
  sessionStorage.setItem(seen, "1");
  trackBlog(articleId, "view");
}

export function trackBlogContact() {
  const articleId = sessionStorage.getItem(REF_KEY);
  if (!articleId) return;
  sessionStorage.removeItem(REF_KEY);
  trackBlog(articleId, "contact");
}

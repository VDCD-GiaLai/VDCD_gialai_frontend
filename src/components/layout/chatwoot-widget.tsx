"use client";

import * as React from "react";

const URL = process.env.NEXT_PUBLIC_CHATWOOT_URL?.replace(/\/+$/, "");
const TOKEN = process.env.NEXT_PUBLIC_CHATWOOT_TOKEN;

type ChatwootWindow = Window & {
  chatwootSettings?: Record<string, string>;
  chatwootSDK?: {
    run: (options: { websiteToken: string; baseUrl: string }) => void;
  };
};

/** Khung chat với trợ lý AI. Chưa cấu hình biến môi trường thì không tải gì */
export function ChatwootWidget() {
  React.useEffect(() => {
    if (!URL || !TOKEN || document.getElementById("chatwoot-sdk")) return;
    const win = window as ChatwootWindow;
    // Góc phải đã có nút gọi điện và Zalo
    win.chatwootSettings = { position: "left", locale: "vi" };
    const script = document.createElement("script");
    script.id = "chatwoot-sdk";
    script.src = `${URL}/packs/js/sdk.js`;
    script.async = true;
    script.onload = () =>
      win.chatwootSDK?.run({ websiteToken: TOKEN, baseUrl: URL });
    document.body.appendChild(script);
  }, []);

  return null;
}

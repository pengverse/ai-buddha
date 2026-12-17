'use client';

import Script from "next/script";

export default function PaddleProvider() {
  return (
    <Script
      src="https://cdn.paddle.com/paddle/v2/paddle.js"
      strategy="afterInteractive"
      onLoad={() => {
        const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
        if (!token) return;
        const w = window as any;
        if (token.startsWith("test_")) {
          w.Paddle?.Environment?.set("sandbox");
        }
        w.Paddle?.Initialize({ token });
      }}
    />
  );
}
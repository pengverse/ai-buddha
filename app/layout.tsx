import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import PaddleProvider from "../components/PaddleProvider";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-sans-sc",
  weight: ["400", "500", "700", "900"],
  subsets: ["latin"],
});

const notoSerifSc = Noto_Serif_SC({
  variable: "--font-serif-sc",
  weight: ["400", "700", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "心灯",
  description: "心灯长明，陪你照见当下，安顿身心。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${notoSansSc.variable} ${geistMono.variable} ${notoSerifSc.variable} antialiased`}
    >
<body className="flex flex-col font-sans antialiased">
  {children}
  <PaddleProvider /> 
</body>  
</html>
  );
}

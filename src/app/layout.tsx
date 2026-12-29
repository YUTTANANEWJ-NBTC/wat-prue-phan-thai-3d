import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

export const metadata: Metadata = {
  title: "วัดปรือพันไถ 3D — พระพุทธรูปกลางน้ำ จ.กำแพงเพชร",
  description:
    "แบบจำลอง 3 มิติ พระพุทธรูปปางนาคปรกกลางน้ำ 7 เศียร วัดปรือพันไถ ต.ช่องลม อ.ลานกระบือ จ.กำแพงเพชร พร้อมโหมดเดินชมและจำลองขั้นตอนการก่อสร้าง 13 ช่อง",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0c1412",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased bg-[#0c1412] text-[#f5efe2] overflow-hidden select-none">
        {children}
      </body>
    </html>
  );
}

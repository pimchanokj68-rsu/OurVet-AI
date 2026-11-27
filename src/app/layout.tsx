import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OurVet AI — จัดการสุขภาพและโภชนาการสัตว์เลี้ยง",
  description:
    "OurVet AI: วางแผนมื้ออาหาร คำนวณแคลอรี RER/MER คัดกรองภูมิแพ้อาหาร คุมงบรายเดือน สมุดวัคซีน และส่งเคสให้สัตวแพทย์ตรวจทาน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased">{children}</body>
    </html>
  );
}

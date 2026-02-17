import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Custom Lab — Thiết Kế Theo Yêu Cầu | Big Kid Store 3D Printing Studio",
  description:
    "Gửi yêu cầu thiết kế tùy chỉnh cho các sản phẩm in 3D: Art Toys, Custom Bike Parts, và trang trí nội thất. Đội ngũ Big Kid Studio sẽ tư vấn miễn phí.",
  keywords: [
    "custom 3D printing",
    "thiết kế theo yêu cầu",
    "art toys tùy chỉnh",
    "custom bike parts",
    "Big Kid Custom Lab",
  ],
  openGraph: {
    title: "Custom Lab — Big Kid Store",
    description: "Hiện thực hóa ý tưởng của bạn với dịch vụ in 3D tùy chỉnh.",
  },
};

export default function CustomLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

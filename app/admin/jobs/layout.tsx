import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Job Dashboard | Big Kid Store",
  description: "Internal admin dashboard for managing custom design job submissions.",
  robots: { index: false, follow: false },
};

export default function AdminJobsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

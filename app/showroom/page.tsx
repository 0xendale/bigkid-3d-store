"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { fetchProductById, type Product } from "../../lib/api";
import { LoadingFallback } from "../../components/three/LoadingFallback";

// Dynamic import for R3F component to avoid SSR issues
const ProductShowroom = dynamic(
  () =>
    import("../../components/three/ProductShowroom").then(
      (mod) => mod.ProductShowroom
    ),
  {
    ssr: false,
    loading: () => <LoadingFallback />,
  }
);

function ShowroomContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");

  console.log("Showroom Page Mounted. ID:", id); // Debug: Check if page loads

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadProduct() {
      try {
        setLoading(true);
        const data = await fetchProductById(id!);
        if (!cancelled) {
          setProduct(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load product:", err);
          setError("Không thể tải sản phẩm. Vui lòng thử lại.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Handle Close / Back navigation
  const handleExit = () => {
    router.push("/");
  };

  if (!id) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0A1F44] text-white">
        <p className="mb-4 text-lg">Không tìm thấy mã sản phẩm.</p>
        <Link href="/" className="rounded-full bg-[#FF6B35] px-6 py-2 font-medium hover:bg-[#E55A2B]">
          Quay về Trang Chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0A1F44]">
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0">
        {!loading && !error && product && (
          <ProductShowroom
            modelUrl={product.asset_3d_url || "/models/sample-product.glb"}
            initialColor={product.available_colors?.[0] || "#FF6B35"}
            category={(product.category as any) || "small_joys"}
            showColorPicker={true}
            availableColors={product.available_colors ?? undefined}
          />
        )}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0A1F44]">
          <LoadingFallback />
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0A1F44]/90 text-white">
          <p className="mb-4 text-xl font-semibold text-red-400">{error}</p>
          <button
            onClick={handleExit}
            className="rounded-full border border-white/20 bg-white/10 px-6 py-2 hover:bg-white/20"
          >
            Quay lại
          </button>
        </div>
      )}

      {/* UI Overlay Layer (Glassmorphism) */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 md:p-12">
        {/* Top Bar */}
        <div className="flex items-start justify-between pointer-events-auto">
          {/* Back Button */}
          <button
            onClick={handleExit}
            className="group flex items-center gap-2 rounded-full bg-black/20 px-4 py-2 text-white backdrop-blur-md transition-all hover:bg-black/40 hover:pl-3"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-5 w-5 transition-transform group-hover:-translate-x-1"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            <span className="font-medium">Quay Lại</span>
          </button>

          {/* Product Info Badge (if loaded) */}
          {product && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden md:block rounded-xl bg-black/20 p-4 text-right header-blur backdrop-blur-md"
            >
              <h1 className="text-xl font-bold text-white">{product.name}</h1>
              <p className="text-sm text-gray-300">
                {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(product.price) || 0)}
              </p>
            </motion.div>
          )}
        </div>

        {/* Bottom Bar is handled by ProductShowroom's internal ColorPicker */}
      </div>
    </div>
  );
}

export default function ShowroomPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ShowroomContent />
    </Suspense>
  );
}

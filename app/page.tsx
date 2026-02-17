"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { Header } from "../components/layout/Header";
import { fetchProducts, type Product } from "../lib/api";

// ───────────────────────────────────────────────────────────
// Collection definitions for the Bento grid — spec §3.3
// ───────────────────────────────────────────────────────────

import { COLLECTIONS } from "../lib/constants";

// ───────────────────────────────────────────────────────────
// Home Page — Hero "Digital Stage" + Live Data Bento Grid
// ───────────────────────────────────────────────────────────

export default function HomePage() {
  const router = useRouter();
  // Parallax hooks
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 1000], [0, 400]);
  const textY = useTransform(scrollY, [0, 500], [0, 150]);

  // Product data from the API
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products on mount
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetchProducts({ limit: 50 });
        if (!cancelled) {
          setProducts(response.products);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : "Failed to load products";
          setError(message);
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => { cancelled = true; };
  }, []);

  // Count products per collection category
  const getProductCount = (category: string): number => {
    return products.filter((p) => p.category === category).length;
  };

  // Navigate to dedicated showroom page
  const handleProductClick = (product: Product) => {
    router.push(`/showroom?id=${product.id}`);
  };

  // Format price as Vietnamese Dong
  const formatPrice = (price: string | null): string => {
    if (!price) return "Liên hệ";
    const num = Number(price);
    if (isNaN(num)) return price;
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  return (
    <>
      <Header />

      <main>
        {/* ── Hero Section: "Digital Stage" ─────────────────────── */}
        <section
          id="hero"
          className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden"
          style={{
            background: "linear-gradient(180deg, #0A1F44 0%, #1E3A5F 100%)",
          }}
        >
          {/* Static Background Gradient (Replaces 3D Canvas) */}
          <motion.div 
            className="absolute inset-0 opacity-40" 
            style={{ 
              background: "radial-gradient(circle at 50% 50%, #1E3A5F 0%, #0A1F44 70%)",
              y: backgroundY,
            }} 
          />

          {/* Hero content overlay */}
          <motion.div 
            className="relative z-10 flex flex-col items-center px-6 text-center"
            style={{ y: textY }}
          >
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl font-bold tracking-tight text-white md:text-7xl"
              style={{ letterSpacing: "-0.02em", lineHeight: 1.1 }}
            >
              Big Kid Store
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-4 text-lg md:text-xl"
              style={{
                color: "var(--color-light)",
                fontFamily: "var(--font-body)",
              }}
            >
              Art &amp; Application — Hiện Thực Hóa Ý Tưởng
            </motion.p>



            {/* CTA buttons — Zalo link on consult button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-10 flex flex-col gap-4 sm:flex-row"
            >
              <a href="#collections" className="btn-primary">
                Khám Phá Bộ Sưu Tập
              </a>
              <a
                href="https://zalo.me/0349351326"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-white border-white hover:bg-white/10"
              >
                Tư Vấn Tùy Chỉnh
              </a>
            </motion.div>
          </motion.div>

          {/* Scroll indicator — bouncing chevron */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="scroll-indicator absolute bottom-8 z-10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="white"
              className="h-6 w-6 opacity-60"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </motion.div>
        </section>

        {/* ── Bento Grid: Collection Navigation ── spec §3.3 ──── */}
        <section
          id="collections"
          className="mx-auto max-w-7xl px-6 py-24 md:py-32"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="mb-16 text-center"
          >
            <h2
              className="text-4xl font-bold md:text-5xl"
              style={{ color: "var(--color-charcoal)", letterSpacing: "-0.01em" }}
            >
              Bộ Sưu Tập
            </h2>
            <p
              className="mt-4 text-lg"
              style={{ color: "var(--color-gray)", fontFamily: "var(--font-body)" }}
            >
              Khám phá thế giới 3D của chúng tôi
            </p>
          </motion.div>

          {/* Loading skeleton for Bento grid */}
          {isLoading && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:grid-rows-2" style={{ gridAutoRows: "280px" }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`shimmer rounded-xl ${i === 0 ? "md:row-span-2" : ""}`}
                  style={{ background: "var(--color-light)", minHeight: "280px" }}
                />
              ))}
            </div>
          )}

          {/* Error state */}
          {error && !isLoading && (
            <div
              className="mx-auto max-w-md rounded-xl p-8 text-center"
              style={{ background: "var(--color-cloud)", border: "1px solid var(--color-light)" }}
            >
              <p className="text-sm" style={{ color: "var(--color-gray)" }}>
                Không thể tải dữ liệu sản phẩm
              </p>
              <p className="mt-1 text-xs" style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}>
                {error}
              </p>
              <button
                className="btn-primary mt-4"
                onClick={() => window.location.reload()}
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Asymmetric Bento grid: 1 large (left, 2-row span) + 2 medium (right stacked) */}
          {!isLoading && !error && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:grid-rows-2" style={{ gridAutoRows: "280px" }}>
              {COLLECTIONS.map((collection, index) => {
                const isLarge = index === 0;
                const count = getProductCount(collection.category);
                const firstProduct = products.find((p) => p.category === collection.category);
                const linkHref = firstProduct ? `/showroom?id=${firstProduct.id}` : "#products";

                return (
                  <motion.a
                    key={collection.subtitle}
                    href={linkHref}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.12,
                    }}
                    className={`group relative flex flex-col justify-end overflow-hidden p-8 ${
                      isLarge ? "md:row-span-2" : ""
                    }`}
                    style={{
                      borderRadius: "var(--radius-lg)",
                      background: `${collection.gradient}, var(--color-ocean-900)`,
                      cursor: "pointer",
                      transition: "transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 400ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                    }}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: `0 20px 60px 0 rgba(10, 31, 68, 0.24), 0 0 40px 0 ${collection.accent}33`,
                    }}
                  >
                    {/* Collection badge — top left */}
                    <div
                      className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center text-white"
                      style={{
                        borderRadius: "var(--radius-sm)",
                        background: `${collection.accent}80`,
                      }}
                    >
                      {collection.icon}
                    </div>

                    {/* Card content — bottom aligned, pt-16 clears the icon badge */}
                    <div className="mt-auto pt-16">
                      <h3
                        className="text-2xl font-semibold text-white md:text-3xl"
                        style={isLarge ? { fontSize: "2.25rem" } : undefined}
                      >
                        {collection.title}
                      </h3>
                      <p
                        className="mt-1 text-base"
                        style={{ color: "var(--color-light)" }}
                      >
                        {collection.subtitle}
                      </p>
                      <p
                        className="mt-2 text-sm"
                        style={{ color: "var(--color-silver)" }}
                      >
                        {collection.description}
                      </p>

                      {/* Live product count from API + arrow link */}
                      <div className="mt-4 flex items-center justify-between">
                        <span
                          className="text-xs font-medium uppercase tracking-wider"
                          style={{
                            color: "var(--color-silver)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {count} sản phẩm
                        </span>
                        <span
                          className="flex items-center gap-2 text-sm font-medium transition-all duration-300 group-hover:gap-3"
                          style={{ color: collection.accent }}
                        >
                          {firstProduct ? "Xem 3D Ngay" : "Xem Thêm"}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="h-4 w-4"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                            />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Product Cards: Click to preview in 3D Showroom ──── */}
        {!isLoading && !error && products.length > 0 && (
          <section id="products" className="mx-auto max-w-7xl px-6 pb-24 md:pb-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="mb-12 text-center"
            >
              <h2
                className="text-3xl font-bold md:text-4xl"
                style={{ color: "var(--color-charcoal)", letterSpacing: "-0.01em" }}
              >
                Sản Phẩm Nổi Bật
              </h2>
              <p
                className="mt-3 text-base"
                style={{ color: "var(--color-gray)", fontFamily: "var(--font-body)" }}
              >
                Nhấn vào sản phẩm để xem 3D trực tiếp
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product, index) => {
                // const isSelected = selectedProduct?.id === product.id; // Removed
                const isSelected = false; // Static cards now
                return (
                  <motion.button
                    key={product.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    onClick={() => handleProductClick(product)}
                    className="group relative flex flex-col overflow-hidden text-left"
                    style={{
                      borderRadius: "var(--radius-lg)",
                      background: isSelected
                        ? "linear-gradient(135deg, #1E3A5F 0%, #0A1F44 100%)"
                        : "var(--color-cloud)",
                      border: isSelected
                        ? "2px solid var(--color-accent)"
                        : "1px solid var(--color-light)",
                      transition: "all 300ms ease",
                      cursor: "pointer",
                    }}
                    whileHover={{
                      scale: 1.03,
                      boxShadow: "0 12px 40px rgba(10, 31, 68, 0.15)",
                    }}
                  >
                    {/* Product thumbnail area */}
                    <div
                      className="flex h-48 items-center justify-center"
                      style={{
                        background: isSelected
                          ? "rgba(255,107,53,0.1)"
                          : "var(--color-light)",
                      }}
                    >
                      {product.asset_3d_url ? (
                        <div className="flex flex-col items-center gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="h-10 w-10 transition-transform duration-300 group-hover:scale-110"
                            style={{ color: isSelected ? "#FF6B35" : "var(--color-gray)" }}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                            />
                          </svg>
                          <span
                            className="text-xs font-medium"
                            style={{ color: isSelected ? "#FF6B35" : "var(--color-silver)" }}
                          >
                            {isSelected ? "Đang xem 3D" : "Xem 3D"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm" style={{ color: "var(--color-silver)" }}>
                          Chưa có mô hình 3D
                        </span>
                      )}
                    </div>

                    {/* Product info */}
                    <div className="flex flex-1 flex-col p-5">
                      {/* Category badge */}
                      {product.category && (
                        <span
                          className="mb-2 inline-block self-start rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider"
                          style={{
                            background: isSelected ? "rgba(255,107,53,0.2)" : "var(--color-light)",
                            color: isSelected ? "#FF6B35" : "var(--color-gray)",
                          }}
                        >
                          {product.category.replace("_", " ")}
                        </span>
                      )}

                      <h3
                        className="text-lg font-semibold"
                        style={{ color: isSelected ? "white" : "var(--color-charcoal)" }}
                      >
                        {product.name}
                      </h3>

                      {product.description && (
                        <p
                          className="mt-1 line-clamp-2 text-sm"
                          style={{ color: isSelected ? "var(--color-light)" : "var(--color-gray)" }}
                        >
                          {product.description}
                        </p>
                      )}

                      {/* Price + stock */}
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <span
                          className="text-lg font-bold"
                          style={{ color: isSelected ? "#FF6B35" : "var(--color-ocean-900)" }}
                        >
                          {formatPrice(product.price)}
                        </span>
                        {product.stock_quantity !== null && (
                          <span
                            className="text-xs"
                            style={{
                              color: isSelected ? "var(--color-silver)" : "var(--color-gray)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            Kho: {product.stock_quantity}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

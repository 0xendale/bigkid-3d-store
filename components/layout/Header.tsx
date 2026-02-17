"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { COLLECTIONS } from "../../lib/constants";

// ───────────────────────────────────────────────────────────
// Header — Fixed minimalist navigation bar
// Spec: §3.1 Global Navigation
// ───────────────────────────────────────────────────────────

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: "Trang Chủ", href: "/" },
  { label: "Bộ Sưu Tập", href: "#collections" },
  { label: "Hiện Thực Hóa", href: "/custom-lab" },
  { label: "Liên Hệ", href: "https://zalo.me/0349351326" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  return (
    <>
      <header
        className="fixed top-0 right-0 left-0 z-[1000] flex h-[64px] items-center justify-between px-4 md:h-[72px] md:px-12"
        style={{
          background: "rgba(10, 31, 68, 0.95)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-white transition-transform duration-200 hover:scale-[1.02]"
        >
          Big Kid Store
        </Link>

        {/* Desktop Navigation — centered */}
        <nav className="hidden h-full items-center gap-8 md:flex" role="navigation">
          {NAV_LINKS.map((link) => (
            <div
              key={link.href}
              className="relative flex h-full items-center justify-center p-2"
              onMouseEnter={() => setHoveredLink(link.label)}
              onMouseLeave={() => setHoveredLink(null)}
            >
              <Link
                href={link.href}
                className="relative text-sm font-medium tracking-wider uppercase transition-colors duration-300 hover:text-[var(--color-sunrise-500)]"
                style={{
                  color:
                    hoveredLink === link.label
                      ? "var(--color-sunrise-500)"
                      : "var(--color-cloud)",
                }}
              >
                {link.label}
              </Link>

              {/* Collections Dropdown */}
              {link.label === "Bộ Sưu Tập" && (
                <AnimatePresence>
                  {hoveredLink === "Bộ Sưu Tập" && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-[calc(100%-8px)] left-1/2 w-[600px] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 p-2 shadow-2xl backdrop-blur-xl"
                      style={{ background: "rgba(16, 26, 48, 0.9)" }}
                    >
                      <div className="grid grid-cols-3 gap-2">
                        {COLLECTIONS.map((collection) => (
                          <a
                            key={collection.subtitle}
                            href="/#collections"
                            onClick={(e) => {
                              e.preventDefault();
                              setHoveredLink(null);
                              // Navigate to homepage + scroll to collections
                              const el = document.getElementById("collections");
                              if (el) {
                                el.scrollIntoView({ behavior: "smooth" });
                              } else {
                                window.location.href = "/#collections";
                              }
                            }}
                            className="group relative flex h-32 flex-col justify-end overflow-hidden rounded-xl p-4 transition-all hover:bg-white/5 active:scale-95"
                          >
                            <div
                              className="absolute inset-0 opacity-20 transition-opacity group-hover:opacity-40"
                              style={{ background: collection.gradient }}
                            />
                            <div
                              className="mb-2 text-white/50 transition-colors group-hover:text-white"
                            >
                              {collection.icon}
                            </div>
                            <span className="font-semibold text-white">
                              {collection.title}
                            </span>
                            <span className="mt-0.5 text-xs text-white/50">
                              {collection.subtitle}
                            </span>
                          </a>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          ))}
        </nav>

        {/* Right section — Zalo CTA (desktop) */}
        <div className="hidden items-center gap-4 md:flex">
          <a
            href="https://zalo.me/0349351326"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
            style={{ background: "var(--color-sunrise-500)" }}
          >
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
                d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
              />
            </svg>
            0349 351 326
          </a>
        </div>

        {/* Mobile hamburger button */}
        <button
          className="flex h-11 w-11 items-center justify-center rounded-full text-white md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        </button>
      </header>

      {/* Mobile fullscreen overlay menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-[1001] flex flex-col items-center justify-center gap-8"
            style={{ background: "rgba(10, 31, 68, 0.98)" }}
          >
            {/* Close button */}
            <button
              className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center text-white"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
              >
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-2xl font-semibold text-white transition-colors duration-200 hover:text-[var(--color-sunrise-500)]"
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}

            {/* Collection cards in mobile menu */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 grid w-full max-w-sm grid-cols-3 gap-2 px-6"
            >
              {COLLECTIONS.map((c) => (
                <a
                  key={c.subtitle}
                  href="/#collections"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-col items-center gap-1 rounded-xl p-3 text-center transition-all hover:bg-white/10"
                >
                  <span className="text-white/60">{c.icon}</span>
                  <span className="text-xs font-medium text-white/80">{c.title}</span>
                </a>
              ))}
            </motion.div>

            {/* Mobile Zalo button */}
            <motion.a
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              href="https://zalo.me/0349351326"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6"
            >
              Liên hệ Zalo
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

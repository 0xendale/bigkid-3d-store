import React from "react";

export interface CollectionCard {
  title: string;
  subtitle: string;
  category: string;  // maps to Product.category from API
  description: string;
  accent: string;
  gradient: string;
  icon: React.ReactNode;
}

export const COLLECTIONS: CollectionCard[] = [
  {
    title: "Niềm Vui Nhỏ Bé",
    subtitle: "Small Joys",
    category: "small_joys",
    description: "Keychains, desk toys & personal accessories",
    accent: "#FCD34D",
    gradient: "linear-gradient(180deg, transparent 30%, rgba(252, 211, 77, 0.15) 100%)",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    ),
  },
  {
    title: "Góc An Yên",
    subtitle: "Peaceful Corner",
    category: "peaceful_corner",
    description: "Spiritual decor & meditation objects",
    accent: "#34D399",
    gradient: "radial-gradient(ellipse at center, rgba(52, 211, 153, 0.12) 0%, transparent 70%)",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.047 8.287 8.287 0 009 9.601a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
      </svg>
    ),
  },
  {
    title: "Đam Mê Tốc Độ",
    subtitle: "Speed Passion",
    category: "speed_passion",
    description: "JDM accessories, bike parts & scale models",
    accent: "#EF4444",
    gradient: "linear-gradient(135deg, transparent 20%, rgba(239, 68, 68, 0.12) 100%)",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
  },
];

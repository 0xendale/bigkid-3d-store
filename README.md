# Big Kid Store — Frontend

> Modern 3D e-commerce experience for [Big Kid Store](../README.md) — a Vietnamese 3D printing studio.  
> **Last Verified:** 2026-02-17

Built with [Next.js 15](https://nextjs.org) (App Router), [React Three Fiber](https://docs.pmnd.rs/react-three-fiber), and [TailwindCSS](https://tailwindcss.com).

## Features

- **3D Showroom** — Dedicated `/showroom` route with auto-fit bounding box, product-specific color picker
- **Glassmorphism UI** — Premium dark theme with Framer Motion animations
- **Mega-Dropdown** — "Bộ Sưu Tập" navigation with 3 collection cards
- **Mobile Menu** — Full-screen slide-in with staggered entry animations
- **Bento Grid** — Responsive collection layout with live product counts
- **Custom Lab** — Multipart form for custom 3D printing requests

## Key Routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage: Hero + Bento Grid + Product Cards |
| `/showroom?id=X` | Immersive 3D product viewer |
| `/custom-lab` | Custom job submission form |
| `/admin/jobs` | Password-gated admin dashboard |

## Prerequisites

- **Node.js**: Version 18.17 or higher.
- **npm** or **yarn** or **pnpm**.

## Getting Started

### 1. Environment Setup

Create a `.env.local` file in the `frontend` directory:

```bash
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### 4. Build for Production

```bash
npm run build
npm start
```

## Project Structure

- `app/`: Next.js App Router pages (`page.tsx`, `layout.tsx`).
- `app/showroom/`: Dedicated 3D viewer route (Decoupled from landing).
- `components/layout/`: Global UI components (Header, Footer).
- `components/three/`: R3F components (`ProductShowroom`, `CanvasLoader`).
- `lib/`: Utilities and API clients.
- `public/`: Static assets (images, fonts).

## Docker Deployment

Run the entire stack (Frontend + Backend + DB) from the project root:

```bash
docker compose up -d --build
```

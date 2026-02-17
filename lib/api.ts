// ───────────────────────────────────────────────────────────
// API Client — typed functions for communicating with the Rust backend
// ───────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ───────────────────────────────────────────────────────────
// Types matching the Rust backend response shapes
// ───────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: string | null;
  stock_quantity: number | null;
  asset_3d_url: string | null;
  asset_thumbnail_url: string | null;
  render_config: RenderConfig | null;
  customizable: boolean | null;
  available_colors: string[] | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface RenderConfig {
  default_color: string;
  rotation: [number, number, number];
  scale: number;
  camera_position: [number, number, number];
  lighting: {
    ambient: number;
    directional: number;
  };
}

export interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_items: number;
}

export interface ProductListResponse {
  products: Product[];
  pagination: PaginationInfo;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

// ───────────────────────────────────────────────────────────
// Custom Job types
// ───────────────────────────────────────────────────────────

export interface CustomJobSubmission {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  project_title?: string;
  description: string;
  category?: string;
  timeline?: string;
  contact_method?: string;
}

export interface CustomJobResponse {
  id: string;
  status: string;
  message: string;
  zalo_redirect_url: string | null;
}

// ───────────────────────────────────────────────────────────
// Fetch helpers
// ───────────────────────────────────────────────────────────

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const errorBody: ApiError = await res.json().catch(() => ({
      error: { code: "UNKNOWN", message: res.statusText },
    }));
    throw new Error(errorBody.error.message);
  }

  return res.json() as Promise<T>;
}

// ───────────────────────────────────────────────────────────
// Product endpoints
// ───────────────────────────────────────────────────────────

interface FetchProductsParams {
  category?: string;
  page?: number;
  limit?: number;
}

/**
 * Fetch a paginated list of products, optionally filtered by category.
 */
export async function fetchProducts(
  params: FetchProductsParams = {}
): Promise<ProductListResponse> {
  const searchParams = new URLSearchParams();
  if (params.category) searchParams.set("category", params.category);
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));

  const query = searchParams.toString();
  const path = `/api/products${query ? `?${query}` : ""}`;
  return apiFetch<ProductListResponse>(path);
}

/**
 * Fetch a single product by its UUID.
 */
export async function fetchProductById(id: string): Promise<Product> {
  return apiFetch<Product>(`/api/products/${id}`);
}

// ───────────────────────────────────────────────────────────
// Custom Job submission (multipart form data)
// ───────────────────────────────────────────────────────────

/**
 * Submit a custom design job with optional file attachments.
 * Sends a multipart/form-data POST request to the backend.
 */
export async function submitCustomJob(
  data: CustomJobSubmission,
  files: File[] = []
): Promise<CustomJobResponse> {
  const formData = new FormData();

  // Append text fields
  formData.append("customer_name", data.customer_name);
  formData.append("customer_phone", data.customer_phone);
  if (data.customer_email) formData.append("customer_email", data.customer_email);
  if (data.project_title) formData.append("project_title", data.project_title);
  formData.append("description", data.description);
  if (data.category) formData.append("category", data.category);
  if (data.timeline) formData.append("timeline", data.timeline);
  if (data.contact_method) formData.append("contact_method", data.contact_method);

  // Append files
  for (const file of files) {
    formData.append("files", file);
  }

  const res = await fetch(`${API_BASE}/api/custom-jobs`, {
    method: "POST",
    body: formData,
    // Do NOT set Content-Type — browser automatically sets multipart boundary
  });

  if (!res.ok) {
    const errorBody: ApiError = await res.json().catch(() => ({
      error: { code: "UNKNOWN", message: res.statusText },
    }));
    throw new Error(errorBody.error.message);
  }

  return res.json() as Promise<CustomJobResponse>;
}

// ───────────────────────────────────────────────────────────
// Admin — Job management (protected by x-admin-key header)
// ───────────────────────────────────────────────────────────

export interface AdminJob {
  id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  project_title: string | null;
  category: string | null;
  status: string | null;
  attachment_urls: string[] | null;
  created_at: string | null;
}

/**
 * Fetch all custom job submissions (admin only).
 * Requires the admin key to be passed as `x-admin-key` header.
 */
export async function fetchAdminJobs(adminKey: string): Promise<AdminJob[]> {
  const res = await fetch(`${API_BASE}/api/admin/jobs`, {
    headers: {
      Accept: "application/json",
      "x-admin-key": adminKey,
    },
  });

  if (!res.ok) {
    const errorBody: ApiError = await res.json().catch(() => ({
      error: { code: "UNKNOWN", message: res.statusText },
    }));
    throw new Error(errorBody.error.message);
  }

  return res.json() as Promise<AdminJob[]>;
}

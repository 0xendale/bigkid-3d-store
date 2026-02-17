"use client";

import { useState, useCallback } from "react";
import { fetchAdminJobs, type AdminJob } from "../../../lib/api";

// ───────────────────────────────────────────────────────────
// Admin Jobs Dashboard — password-gated job list
// ───────────────────────────────────────────────────────────

export default function AdminJobsPage() {
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Attempt to load jobs with the provided admin key
  const handleLogin = useCallback(async () => {
    if (!adminKey.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchAdminJobs(adminKey.trim());
      setJobs(data);
      setIsAuthenticated(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [adminKey]);

  // Refresh the job list after authentication
  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminJobs(adminKey);
      setJobs(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to refresh";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [adminKey]);

  // Format ISO date to human-readable Vietnamese format
  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // Truncate UUID for display
  const shortId = (id: string): string => id.slice(0, 8);

  // Status badge color map
  const statusColor = (status: string | null): string => {
    switch (status) {
      case "pending":
        return "#F59E0B";
      case "in_progress":
        return "#3B82F6";
      case "completed":
        return "#10B981";
      case "cancelled":
        return "#EF4444";
      default:
        return "#9CA3AF";
    }
  };

  // ── Password Gate ──────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: "linear-gradient(180deg, #0A1F44 0%, #1E3A5F 100%)" }}
      >
        <div
          className="mx-4 w-full max-w-md rounded-2xl p-8"
          style={{
            background: "rgba(255,255,255,0.06)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <h1 className="mb-2 text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="mb-6 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
            Nhập mã truy cập quản trị để xem danh sách đơn hàng.
          </p>

          <input
            type="password"
            placeholder="Admin Key"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            className="mb-4 w-full rounded-lg border px-4 py-3 text-sm text-white outline-none"
            style={{
              background: "rgba(255,255,255,0.08)",
              borderColor: error ? "#EF4444" : "rgba(255,255,255,0.15)",
            }}
          />

          {error && (
            <p className="mb-4 text-sm" style={{ color: "#EF4444" }}>
              {error}
            </p>
          )}

          <button
            onClick={handleLogin}
            disabled={isLoading || !adminKey.trim()}
            className="w-full rounded-lg py-3 text-sm font-semibold text-white transition-all"
            style={{
              background: isLoading ? "#3B82F6" : "#FF6B35",
              opacity: !adminKey.trim() ? 0.5 : 1,
              cursor: !adminKey.trim() ? "not-allowed" : "pointer",
            }}
          >
            {isLoading ? "Đang xác thực..." : "Đăng Nhập"}
          </button>
        </div>
      </div>
    );
  }

  // ── Jobs Dashboard ─────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: "#F8F9FA" }}>
      {/* Header bar */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ background: "#0A1F44" }}
      >
        <div>
          <h1 className="text-xl font-bold text-white">Quản Lý Đơn Hàng</h1>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
            {jobs.length} đơn hàng
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-all"
          style={{ background: "rgba(255,255,255,0.1)" }}
        >
          {isLoading ? "Đang tải..." : "Làm mới"}
        </button>
      </header>

      {/* Error banner */}
      {error && (
        <div className="mx-6 mt-4 rounded-lg p-3 text-sm" style={{ background: "#FEE2E2", color: "#991B1B" }}>
          {error}
        </div>
      )}

      {/* Jobs table */}
      <div className="overflow-x-auto px-6 py-6">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>ID</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>Khách hàng</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>SĐT</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>Danh mục</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>Trạng thái</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>Ngày tạo</th>
              <th className="px-3 py-3 text-left font-semibold" style={{ color: "#374151" }}>Tệp đính kèm</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-12 text-center" style={{ color: "#9CA3AF" }}>
                  Chưa có đơn hàng nào.
                </td>
              </tr>
            )}
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="transition-colors hover:bg-gray-50"
                style={{ borderBottom: "1px solid #F3F4F6" }}
              >
                <td className="px-3 py-3 font-mono text-xs" style={{ color: "#6B7280" }}>
                  {shortId(job.id)}
                </td>
                <td className="px-3 py-3">
                  <div className="font-medium" style={{ color: "#111827" }}>
                    {job.customer_name}
                  </div>
                  {job.customer_email && (
                    <div className="text-xs" style={{ color: "#9CA3AF" }}>
                      {job.customer_email}
                    </div>
                  )}
                </td>
                <td className="px-3 py-3" style={{ color: "#374151" }}>
                  {job.customer_phone ?? "—"}
                </td>
                <td className="px-3 py-3">
                  {job.category ? (
                    <span
                      className="rounded-full px-2 py-1 text-xs font-medium"
                      style={{ background: "#EFF6FF", color: "#1D4ED8" }}
                    >
                      {job.category.replace("_", " ")}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-3">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium"
                    style={{
                      background: `${statusColor(job.status)}15`,
                      color: statusColor(job.status),
                    }}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ background: statusColor(job.status) }}
                    />
                    {job.status ?? "unknown"}
                  </span>
                </td>
                <td className="px-3 py-3 text-xs" style={{ color: "#6B7280" }}>
                  {formatDate(job.created_at)}
                </td>
                <td className="px-3 py-3">
                  {job.attachment_urls && job.attachment_urls.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {job.attachment_urls.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded px-2 py-1 text-xs font-medium transition-colors"
                          style={{ background: "#F3F4F6", color: "#4B5563" }}
                        >
                          Tệp {i + 1}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs" style={{ color: "#D1D5DB" }}>
                      Không có
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

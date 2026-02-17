"use client";

import { useCallback, useState, useRef } from "react";

// ───────────────────────────────────────────────────────────
// FileUploadZone — drag-and-drop file upload
// Spec: §4.2 File Upload, §7.2 Step 2
// ───────────────────────────────────────────────────────────

interface UploadedFile {
  file: File;
  preview: string;
}

interface FileUploadZoneProps {
  /** Currently uploaded files */
  files: UploadedFile[];
  /** Callback when files are added */
  onFilesChange: (files: UploadedFile[]) => void;
  /** Maximum number of files */
  maxFiles?: number;
  /** Maximum file size in bytes */
  maxSize?: number;
}

export function FileUploadZone({
  files,
  onFilesChange,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    (incoming: FileList | null) => {
      if (!incoming) return;

      const newFiles: UploadedFile[] = [];
      const remaining = maxFiles - files.length;

      for (let i = 0; i < Math.min(incoming.length, remaining); i++) {
        const file = incoming[i];
        // Validate file type and size
        if (!file.type.match(/^image\/(jpeg|png|webp)|application\/pdf$/)) continue;
        if (file.size > maxSize) continue;

        newFiles.push({
          file,
          preview: file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : "",
        });
      }

      onFilesChange([...files, ...newFiles]);
    },
    [files, maxFiles, maxSize, onFilesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      processFiles(e.dataTransfer.files);
    },
    [processFiles]
  );

  const handleRemove = useCallback(
    (index: number) => {
      const updated = files.filter((_, i) => i !== index);
      onFilesChange(updated);
    },
    [files, onFilesChange]
  );

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload reference images"
        className="flex cursor-pointer flex-col items-center justify-center gap-3 transition-all duration-200"
        style={{
          height: 200,
          border: isDragging
            ? "2px solid var(--color-sunrise-500)"
            : "2px dashed var(--color-light)",
          borderRadius: "var(--radius-md)",
          background: isDragging
            ? "rgba(255, 107, 53, 0.05)"
            : "var(--color-cloud)",
        }}
      >
        {/* Upload icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-12 w-12"
          style={{ color: isDragging ? "var(--color-sunrise-500)" : "var(--color-silver)" }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
        <p className="text-sm font-medium" style={{ color: "var(--color-slate)" }}>
          Kéo thả tệp hoặc nhấn để chọn
        </p>
        <p className="text-xs" style={{ color: "var(--color-silver)" }}>
          Hỗ trợ: JPG, PNG, PDF (Tối đa {maxFiles} tệp, {formatSize(maxSize)}/tệp)
        </p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          onChange={(e) => processFiles(e.target.files)}
        />
      </div>

      {/* File previews */}
      {files.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {files.map((f, i) => (
            <div
              key={`${f.file.name}-${i}`}
              className="flex items-center gap-3 rounded-lg border px-3 py-2"
              style={{
                borderColor: "var(--color-light)",
                background: "var(--color-whisper)",
              }}
            >
              {/* Thumbnail or file icon */}
              {f.preview ? (
                <img
                  src={f.preview}
                  alt={f.file.name}
                  className="h-10 w-10 rounded object-cover"
                />
              ) : (
                <div
                  className="flex h-10 w-10 items-center justify-center rounded"
                  style={{ background: "var(--color-light)" }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" style={{ color: "var(--color-gray)" }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
              )}

              {/* File info */}
              <div className="max-w-[120px]">
                <p
                  className="truncate text-xs font-medium"
                  style={{ color: "var(--color-charcoal)" }}
                >
                  {f.file.name}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}
                >
                  {formatSize(f.file.size)}
                </p>
              </div>

              {/* Remove button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(i);
                }}
                className="ml-1 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-150 hover:bg-red-50"
                style={{ color: "var(--color-gray)" }}
                aria-label={`Remove ${f.file.name}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

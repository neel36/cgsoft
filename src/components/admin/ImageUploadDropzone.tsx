"use client";

import { useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";

async function maybeOptimizeRasterImage(file: File): Promise<File> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return file;
  }
  if (file.size < 350 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxDim = 1920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "");
            resolve(
              new File([blob], `${baseName}.webp`, { type: "image/webp" })
            );
          },
          "image/webp",
          0.86
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function ImageUploadDropzone({
  folder = "general",
  isPrivate = false,
  onUploaded,
  onError,
}: {
  folder?: string;
  isPrivate?: boolean;
  onUploaded: (url: string) => void;
  onError?: (msg: string) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [optimizeImages, setOptimizeImages] = useState(true);

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const finalFile = optimizeImages
        ? await maybeOptimizeRasterImage(file)
        : file;

      const formData = new FormData();
      formData.append("file", finalFile);
      formData.append("folder", folder);
      formData.append("is_private", String(isPrivate));

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }
      onUploaded(json.asset?.public_url || json.asset?.storage_path || "");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      onError?.(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          dragging
            ? "border-[#2563EB] bg-blue-50/70 dark:border-[#22D3EE] dark:bg-cyan-500/10"
            : "border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#0B1020] hover:border-[#2563EB]"
        }`}
      >
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-[#2563EB] dark:text-[#22D3EE]" />
        ) : (
          <UploadCloud className="h-8 w-8 text-[#2563EB] dark:text-[#22D3EE]" />
        )}
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
            {uploading
              ? "Optimizing & uploading file..."
              : "Drag and drop an image or PDF document, or click to browse"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            JPEG, PNG, WebP, AVIF, sanitized SVG, GIF, or PDF up to 10 MB
          </p>
        </div>
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.avif,.svg,.gif,.pdf,image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/gif,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
            e.target.value = "";
          }}
        />
      </label>

      <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <input
          type="checkbox"
          checked={optimizeImages}
          onChange={(e) => setOptimizeImages(e.target.checked)}
        />
        <span>
          Auto-optimize large raster images (&gt;1920px / &gt;350KB) to WebP before upload
        </span>
      </label>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import type { MediaAsset } from "@/types/database";

export function MediaPickerInput({
  label,
  value,
  onChange,
  folder = "general",
  placeholder = "https://... or choose from Media Library",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = async () => {
    setOpen(true);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/media");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load media");
      setAssets(json.assets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load media");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");

      const uploaded: MediaAsset = json.asset;
      setAssets((prev) => [uploaded, ...prev]);
      onChange(uploaded.public_url);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F8FAFC]"
        />
        <button
          type="button"
          onClick={loadAssets}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ImageIcon className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
          <span>Library</span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Select or Upload Media</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploading ? "Uploading..." : "Upload New File"}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>

            {error && <p className="text-xs text-red-500">{error}</p>}

            {loading ? (
              <div className="py-8 text-center text-sm text-slate-500">Loading media...</div>
            ) : assets.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No media uploaded yet. Upload your first asset above.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {assets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onChange(asset.public_url);
                      setOpen(false);
                    }}
                    className="group rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-left hover:border-[#2563EB]"
                  >
                    {asset.mime_type.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={asset.public_url}
                        alt={asset.alt_text_en || asset.file_name}
                        className="h-24 w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-24 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                        {asset.mime_type}
                      </div>
                    )}
                    <p className="mt-1.5 truncate text-xs font-medium">{asset.file_name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

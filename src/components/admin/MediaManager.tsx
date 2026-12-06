"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Eye,
  FileText,
  Image as ImageIcon,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { updateMediaAltAction } from "@/lib/actions/admin";
import { ImageUploadDropzone } from "@/components/admin/ImageUploadDropzone";
import { SearchFilterBar } from "@/components/admin/SearchFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import type { MediaAsset } from "@/types/database";

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function MediaManager({ initialAssets }: { initialAssets: MediaAsset[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [folder, setFolder] = useState("general");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    inUseReferences?: string[];
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [altDrafts, setAltDrafts] = useState<Record<string, { en: string; hi: string }>>(() => {
    const map: Record<string, { en: string; hi: string }> = {};
    initialAssets.forEach((a) => {
      map[a.id] = { en: a.alt_text_en || "", hi: a.alt_text_hi || "" };
    });
    return map;
  });

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialAssets.filter((asset) => {
      if (typeFilter === "images" && !asset.mime_type.startsWith("image/")) {
        return false;
      }
      if (typeFilter === "svg" && asset.mime_type !== "image/svg+xml") {
        return false;
      }
      if (typeFilter === "pdf" && asset.mime_type !== "application/pdf") {
        return false;
      }

      if (q) {
        const matches =
          asset.file_name.toLowerCase().includes(q) ||
          (asset.alt_text_en || "").toLowerCase().includes(q) ||
          (asset.alt_text_hi || "").toLowerCase().includes(q) ||
          asset.folder.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [initialAssets, search, typeFilter]);

  const handleCopy = async (id: string, url: string) => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast({ variant: "info", title: "URL copied to clipboard" });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveAlt = async (id: string) => {
    const draft = altDrafts[id] || { en: "", hi: "" };
    const res = await updateMediaAltAction(id, draft.en, draft.hi);
    if (!res.ok) {
      showToast({ variant: "error", title: "Update failed", description: res.error });
      return;
    }
    showToast({ variant: "success", title: "Alt text saved" });
    router.refresh();
  };

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) return;
    const res = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_name: renameValue.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast({ variant: "error", title: "Rename failed", description: json.error });
      return;
    }
    setRenamingId(null);
    showToast({ variant: "success", title: "File renamed" });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const forceQuery =
      deleteTarget.inUseReferences && deleteTarget.inUseReferences.length > 0
        ? "?force=true"
        : "";
    const res = await fetch(`/api/admin/media/${deleteTarget.id}${forceQuery}`, {
      method: "DELETE",
    });
    const json = await res.json().catch(() => ({}));
    setDeleting(false);

    if (res.status === 409 && json.inUse) {
      setDeleteTarget({
        ...deleteTarget,
        inUseReferences: json.references || ["Published Content"],
      });
      return;
    }

    if (!res.ok) {
      showToast({ variant: "error", title: "Delete failed", description: json.error });
      return;
    }

    showToast({ variant: "success", title: "Media asset deleted" });
    setDeleteTarget(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Media Library</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Upload images & PDFs to Supabase Storage with server-side content validation, WebP/AVIF delivery, SVG sanitization, and active-reference delete protection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Upload folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-2 text-xs font-semibold"
          >
            <option value="general">folder: general</option>
            <option value="services">folder: services</option>
            <option value="portfolio">folder: portfolio</option>
            <option value="blog">folder: blog</option>
            <option value="pages">folder: pages</option>
            <option value="branding">folder: branding</option>
          </select>
        </div>
      </div>

      <ImageUploadDropzone
        folder={folder}
        onUploaded={() => {
          setError(null);
          showToast({ variant: "success", title: "Media uploaded" });
          router.refresh();
        }}
        onError={(msg) => setError(msg)}
      />

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-600">
          {error}
        </div>
      )}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search files by name, alt text, or folder..."
        activeFilter={typeFilter}
        onFilterChange={setTypeFilter}
        filters={[
          { label: "All Files", value: "all", count: initialAssets.length },
          {
            label: "Images",
            value: "images",
            count: initialAssets.filter((a) => a.mime_type.startsWith("image/")).length,
          },
          {
            label: "SVG",
            value: "svg",
            count: initialAssets.filter((a) => a.mime_type === "image/svg+xml").length,
          },
          {
            label: "PDF Docs",
            value: "pdf",
            count: initialAssets.filter((a) => a.mime_type === "application/pdf").length,
          },
        ]}
      />

      {filteredAssets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111936] p-12 text-center space-y-2">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold">
            {initialAssets.length === 0
              ? "No media assets uploaded yet"
              : "No files match your search or file-type filter"}
          </p>
          <p className="text-sm text-slate-500">
            Upload logos, service covers, portfolio screenshots, or PDF documents to reuse across the CMS.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((asset) => {
            const isImage = asset.mime_type.startsWith("image/");
            const isSvg = asset.mime_type === "image/svg+xml";

            return (
              <div
                key={asset.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4 space-y-3"
              >
                <div className="relative h-44 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900">
                  {isImage && asset.public_url ? (
                    <Image
                      src={asset.public_url}
                      alt={asset.alt_text_en || asset.file_name}
                      fill
                      unoptimized={isSvg}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                      <FileText className="h-8 w-8 text-[#2563EB] dark:text-[#22D3EE]" />
                      <span>{asset.mime_type}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setPreviewAsset(asset)}
                    className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white hover:bg-black/80"
                    title="Preview file"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  {renamingId === asset.id ? (
                    <div className="flex gap-1.5">
                      <input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-2.5 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRename(asset.id)}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold">{asset.file_name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(asset.id);
                          setRenameValue(asset.file_name);
                        }}
                        className="text-slate-400 hover:text-[#2563EB] shrink-0"
                        title="Rename file"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {asset.folder} • {formatBytes(asset.size_bytes)} •{" "}
                    {new Date(asset.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="space-y-2">
                  <input
                    placeholder="Alt text (EN)"
                    value={altDrafts[asset.id]?.en ?? ""}
                    onChange={(e) =>
                      setAltDrafts((prev) => ({
                        ...prev,
                        [asset.id]: { en: e.target.value, hi: prev[asset.id]?.hi ?? "" },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Alt text (HI)"
                    value={altDrafts[asset.id]?.hi ?? ""}
                    onChange={(e) =>
                      setAltDrafts((prev) => ({
                        ...prev,
                        [asset.id]: { en: prev[asset.id]?.en ?? "", hi: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset.id, asset.public_url || "")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSaveAlt(asset.id)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      Save Alt
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ id: asset.id, name: asset.file_name })
                      }
                      className="rounded-lg border border-red-200 dark:border-red-900 p-1.5 text-red-600"
                      title="Delete asset"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold">{previewAsset.file_name}</h2>
                <p className="text-xs text-slate-500">
                  {previewAsset.mime_type} • {formatBytes(previewAsset.size_bytes)} • Uploaded{" "}
                  {new Date(previewAsset.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              <button type="button" onClick={() => setPreviewAsset(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {previewAsset.mime_type.startsWith("image/") && previewAsset.public_url ? (
              <div className="relative h-96 w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900">
                <Image
                  src={previewAsset.public_url}
                  alt={previewAsset.alt_text_en || previewAsset.file_name}
                  fill
                  unoptimized={previewAsset.mime_type === "image/svg+xml"}
                  className="object-contain"
                />
              </div>
            ) : previewAsset.public_url ? (
              <iframe
                title={previewAsset.file_name}
                src={previewAsset.public_url}
                className="h-96 w-full rounded-xl border border-slate-200 dark:border-slate-800"
              />
            ) : (
              <p className="text-xs text-slate-500">Private asset cannot be previewed publicly.</p>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        variant="danger"
        title={
          deleteTarget?.inUseReferences
            ? "Warning: Media Actively Referenced"
            : "Delete Media Asset"
        }
        message={
          deleteTarget?.inUseReferences
            ? `"${deleteTarget.name}" is currently referenced by: ${deleteTarget.inUseReferences.join(", ")}. Deleting it may break images or documents on live pages. Delete anyway?`
            : `Delete "${deleteTarget?.name || ""}" from Supabase Storage and Media Library?`
        }
        confirmLabel={deleteTarget?.inUseReferences ? "Delete Anyway" : "Delete"}
        loading={deleting}
      />
    </div>
  );
}

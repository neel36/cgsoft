"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export function SocialShareBar({
  url,
  title,
  locale,
}: {
  url: string;
  title: string;
  locale: "en" | "hi";
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    showToast({
      variant: "info",
      title: locale === "hi" ? "लिंक कॉपी किया गया" : "Link copied",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-y border-slate-200 dark:border-slate-800 py-4">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-2">
        <Share2 className="h-3.5 w-3.5" />
        <span>{locale === "hi" ? "साझा करें" : "Share"}</span>
      </span>

      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
      >
        WhatsApp
      </a>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        LinkedIn
      </a>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        X / Twitter
      </a>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            <span>{locale === "hi" ? "कॉपी हुआ" : "Copied"}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>{locale === "hi" ? "लिंक कॉपी करें" : "Copy Link"}</span>
          </>
        )}
      </button>
    </div>
  );
}

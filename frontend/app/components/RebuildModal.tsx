"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Copy, FileUp, RefreshCcw, Wrench } from "lucide-react";

export interface RebuildModalProps {
  onClose: () => void;
  rawResumeText: string;
  uploadedFile: File | null;
  spokenTranscript?: string;
  context?: string;
  onSelectPdfFile?: (file: File) => void;
}

export default function RebuildModal({
  onClose,
  rawResumeText,
  uploadedFile,
  spokenTranscript = "",
  context = "",
  onSelectPdfFile,
}: RebuildModalProps) {
  const [isGenerating, setIsGenerating] = useState(true);
  const [diffs, setDiffs] = useState<{ original: string; enhanced: string }[]>([]);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [selectedBullets, setSelectedBullets] = useState<boolean[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const hasInterviewContext = Boolean(spokenTranscript.trim());

  const fetchBullets = useCallback(async () => {
    if (!rawResumeText.trim()) {
      throw new Error("Resume text is missing. Analyze your resume again before reconstruction.");
    }
    const res = await fetch("/api/rebuild", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: rawResumeText,
        spokenTranscript,
        context,
        mode: "resume",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(typeof data.error === "string" ? data.error : "Resume reconstruction failed. Please retry.");
    }
    if (
      !Array.isArray(data.bullets) ||
      !data.bullets.length ||
      data.bullets.some(
        (bullet: { original?: unknown; enhanced?: unknown } | null) =>
          !bullet || typeof bullet.original !== "string" || typeof bullet.enhanced !== "string",
      )
    ) {
      throw new Error("The server returned an invalid resume rewrite. Please retry.");
    }
    return data.bullets as { original: string; enhanced: string }[];
  }, [rawResumeText, spokenTranscript, context]);

  const generateDiffs = useCallback(async () => {
    setIsGenerating(true);
    setGenerationError(null);
    setSaveError(null);
    try {
      const bullets = await fetchBullets();
      setDiffs(bullets);
      setSelectedBullets(bullets.map(() => true));
    } catch (e) {
      setDiffs([]);
      setGenerationError(e instanceof Error ? e.message : "Resume reconstruction failed. Please retry.");
    } finally {
      setIsGenerating(false);
    }
  }, [fetchBullets]);

  useEffect(() => {
    let cancelled = false;
    fetchBullets()
      .then((bullets) => {
        if (cancelled) return;
        setDiffs(bullets);
        setSelectedBullets(bullets.map(() => true));
        setGenerationError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setDiffs([]);
        setGenerationError(e instanceof Error ? e.message : "Resume reconstruction failed. Please retry.");
      })
      .finally(() => {
        if (!cancelled) setIsGenerating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchBullets]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAttachPdf = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onSelectPdfFile) {
      onSelectPdfFile(file);
      setSaveError(null);
    }
    event.target.value = "";
  };

  const selectedTexts = diffs
    .filter((_, index) => selectedBullets[index])
    .map((diff) => diff.enhanced.trim());
  const needsReview = selectedTexts.some(
    (text) => !text || /🔴|\[(?:add|insert|verify|replace|your)\b/i.test(text),
  );

  const savePdfCopy = async () => {
    if (!uploadedFile || !selectedTexts.length || needsReview) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const body = new FormData();
      body.append("file", uploadedFile);
      body.append(
        "bullets",
        JSON.stringify(
          diffs
            .filter((_, index) => selectedBullets[index])
            .map((diff) => ({ original: diff.original, enhanced: diff.enhanced.trim() })),
        ),
      );
      const response = await fetch("/api/export-resume", { method: "POST", body });
      if (!response.ok) {
        const failure = await response.json();
        throw new Error(failure.error || "Could not save the PDF. Please retry.");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${uploadedFile.name.replace(/\.pdf$/i, "")}-reconstructed.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the PDF. Please retry.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rebuild-modal-title"
    >
      <div className="w-full max-w-4xl bg-surface border border-line rounded-xl shadow-none flex flex-col h-[85vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-line bg-surface">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="rebuild-modal-title" className="text-ink font-bold tracking-tight text-lg">
                Resume reconstruction
              </h2>
              {hasInterviewContext && (
                <span className="px-2 py-0.5 bg-accent-soft border border-line text-brand text-[10px] font-mono uppercase tracking-wide">
                  Interview-grounded
                </span>
              )}
            </div>
            <p className="text-muted text-xs font-mono mt-1">
              {hasInterviewContext
                ? "Rebuilding resume bullets using your resume and mock interview defense"
                : "Review, edit, and save your improvements"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume reconstruction"
            className="close-button inline-flex h-9 w-9 shrink-0 items-center justify-center text-muted hover:text-ink transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto bg-surface space-y-8">
          {isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-muted">
              <Wrench className="animate-spin text-brand" size={24} />
              <p className="animate-pulse font-sans text-sm">
                {hasInterviewContext
                  ? "Rebuilding resume bullets with your interview context…"
                  : "Preparing your resume suggestions…"}
              </p>
            </div>
          ) : generationError ? (
            <p role="alert" className="text-sm text-danger">
              {generationError}
            </p>
          ) : (
            (diffs || []).map((diff, idx) => (
              <div key={idx} className="flex flex-col gap-2">
                {/* BEFORE block */}
                <div className="p-4 bg-tint border border-line rounded-none">
                  <span className="text-xs font-sans text-muted uppercase block mb-2">
                    Original bullet
                  </span>
                  <p className="text-sm text-muted">{diff.original}</p>
                </div>

                {/* AFTER block */}
                <div className="p-5 pt-14 bg-surface border border-line border-l-4 border-l-secondary rounded-none relative group">
                  <label className="flex items-center gap-2 text-xs font-sans text-brand uppercase mb-3">
                    <input
                      type="checkbox"
                      checked={!!selectedBullets[idx]}
                      disabled={isSaving}
                      aria-label={`Include bullet ${idx + 1} in PDF`}
                      onChange={(event) =>
                        setSelectedBullets((previous) =>
                          previous.map((selected, index) =>
                            index === idx ? event.target.checked : selected,
                          ),
                        )
                      }
                    />
                    Include in PDF copy
                  </label>
                  <label className="block text-xs text-muted mb-2" htmlFor={`rewrite-${idx}`}>
                    Edit and verify this bullet before saving
                  </label>
                  <textarea
                    id={`rewrite-${idx}`}
                    aria-label={`Edit reconstructed bullet ${idx + 1}`}
                    value={diff.enhanced}
                    disabled={isSaving}
                    maxLength={5000}
                    rows={4}
                    onChange={(event) =>
                      setDiffs((previous) =>
                        previous.map((item, index) =>
                          index === idx ? { ...item, enhanced: event.target.value } : item,
                        ),
                      )
                    }
                    className="w-full rounded-none border border-line bg-surface p-3 text-sm text-copy focus:border-brand focus:outline-none"
                  />
                  <div className="text-sm text-copy font-sans leading-relaxed mt-4">
                    {diff.enhanced.split(/(🔴\[.*?\])/g).map((part, partIndex) =>
                      part.startsWith("🔴[") ? (
                        <span
                          key={partIndex}
                          className="text-danger bg-danger-soft px-1 rounded-none"
                        >
                          {part.slice(2)}
                        </span>
                      ) : (
                        part
                      ),
                    )}
                  </div>

                  <div className="absolute top-4 right-4 opacity-100 transition-opacity flex gap-2">
                    <button
                      onClick={() => handleCopy(diff.enhanced, idx)}
                      className="px-3 py-1 bg-surface border border-line hover:border-brand rounded-none text-xs text-copy transition-colors flex items-center gap-2"
                    >
                      {copiedIndex === idx ? (
                        <CheckCircle2 size={12} className="text-brand" />
                      ) : (
                        <Copy size={12} />
                      )}
                      {copiedIndex === idx ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Action Footer */}
        {!isGenerating && (
          <div className="p-4 border-t border-line bg-surface space-y-3">
            <p className="text-xs text-muted">
              Selected bullets replace their original text in the PDF copy. No extra page is added. Shorten any bullet that cannot fit.
            </p>
            {!uploadedFile && onSelectPdfFile && (
              <div className="flex flex-wrap items-center gap-3 border border-line bg-tint p-3 text-xs text-copy">
                <span>Original PDF is unavailable in this view. Attach it to export an updated copy:</span>
                <label className="retro-button inline-flex items-center gap-2 bg-surface px-3 py-1.5 border border-line text-ink font-medium cursor-pointer">
                  <FileUp size={14} /> Attach PDF
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleAttachPdf}
                    className="hidden"
                  />
                </label>
              </div>
            )}
            {needsReview && (
              <p role="alert" className="text-xs text-warning">
                Fill marked placeholders and empty bullets, or deselect them before saving.
              </p>
            )}
            {saveError && (
              <p role="alert" className="text-sm text-danger">
                {saveError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={generateDiffs}
                disabled={isSaving}
                className="px-4 py-2 flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors disabled:opacity-50"
              >
                <RefreshCcw size={14} /> Regenerate All
              </button>
              <button
                onClick={savePdfCopy}
                disabled={
                  isSaving || !uploadedFile || !selectedTexts.length || needsReview || !!generationError
                }
                className="rounded-none bg-accent hover:bg-accent-hover px-4 py-2 text-sm font-bold text-on-accent transition-colors disabled:opacity-40"
              >
                {isSaving ? "Saving PDF..." : `Save PDF copy (${selectedTexts.length})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

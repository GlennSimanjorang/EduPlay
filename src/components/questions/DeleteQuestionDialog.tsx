"use client";

import { AlertTriangle, X } from "lucide-react";

interface DeleteQuestionDialogProps {
  open: boolean;
  questionInstruction: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteQuestionDialog({
  open,
  questionInstruction,
  loading,
  error,
  onConfirm,
  onCancel,
}: DeleteQuestionDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-question-title"
        className="panel w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-ink bg-flag px-5 py-3 text-white">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6" />
            <h3 id="delete-question-title" className="text-2xl font-extrabold">
              Delete this question?
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="rounded-full p-1.5 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <p>
            <span className="font-semibold">
              &ldquo;{questionInstruction}&rdquo;
            </span>{" "}
            will be removed from the question bank. You can&apos;t undo this.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-3 font-semibold text-flag"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="btn btn-sm"
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="btn btn-danger btn-sm"
            >
              {loading ? "Deleting..." : "Delete question"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

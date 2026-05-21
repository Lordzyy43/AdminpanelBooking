import { AlertTriangle, X } from "lucide-react";

type ConfirmDialogProps = {
  cancelLabel?: string;
  confirmLabel: string;
  description: string;
  error?: string | null;
  isOpen: boolean;
  isPending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  reason?: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  requireReason?: boolean;
  setReason?: (reason: string) => void;
  title: string;
};

export function ConfirmDialog({
  cancelLabel = "Cancel",
  confirmLabel,
  description,
  error,
  isOpen,
  isPending = false,
  onCancel,
  onConfirm,
  reason,
  reasonLabel = "Reason",
  reasonPlaceholder,
  requireReason = false,
  setReason,
  title,
}: ConfirmDialogProps) {
  if (!isOpen) {
    return null;
  }

  const isConfirmDisabled = isPending || (requireReason && !reason?.trim());

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="w-full max-w-md rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start gap-4 border-slate-200 border-b p-5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-amber-50 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-lg">{title}</h2>
            <p className="mt-1 text-slate-600 text-sm">{description}</p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            disabled={isPending}
            onClick={onCancel}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {setReason && (
            <label className="block">
              <span className="font-medium text-slate-700 text-sm">{reasonLabel}</span>
              <textarea
                className="mt-2 min-h-24 w-full resize-y rounded-md border border-slate-200 px-3 py-2 text-sm outline-none ring-slate-900 transition focus:ring-2"
                onChange={(event) => setReason(event.target.value)}
                placeholder={reasonPlaceholder}
                value={reason}
              />
            </label>
          )}

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-slate-200 border-t p-4">
          <button
            className="rounded-md border border-slate-200 px-4 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            className="rounded-md bg-slate-950 px-4 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isConfirmDisabled}
            onClick={onConfirm}
            type="button"
          >
            {isPending ? "Processing..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

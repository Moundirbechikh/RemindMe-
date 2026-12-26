import { motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmActionDialog({
  title,
  description,
  confirmLabel = "Supprimer",
  busy = false,
  onCancel,
  onConfirm,
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <motion.section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-description"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="w-full max-w-md rounded-t-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-5 text-[var(--text-primary)] [box-shadow:var(--hero-shadow)] sm:rounded-[28px] sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--pending-bg)] text-[var(--pending-text)]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="confirm-action-title" className="text-base font-semibold">{title}</h2>
            <p id="confirm-action-description" className="mt-1 text-sm leading-5 text-[var(--text-muted)]">{description}</p>
          </div>
          <button type="button" onClick={onCancel} disabled={busy} aria-label="Fermer" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--container-high)] disabled:opacity-50">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className="h-10 rounded-full border border-[var(--border-color)] px-4 text-sm disabled:opacity-50">
            Annuler
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-sm text-[var(--hero-text)] disabled:cursor-wait disabled:opacity-60">
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" /> : null}
            {busy ? "Suppression…" : confirmLabel}
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}

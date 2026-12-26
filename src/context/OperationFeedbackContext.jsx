import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";

const OperationFeedbackContext = createContext(null);
const TOAST_DURATION = 4800;
const EASE = [0.22, 1, 0.36, 1];

const TONES = {
  success: {
    Icon: CheckCircle2,
    badgeBg: "var(--success-bg)",
    badgeFg: "var(--success-text)",
    barBg: "var(--success-text)",
    accentDot: "var(--success-text)",
    label: "C'est fait",
  },
  info: {
    Icon: Info,
    badgeBg: "var(--tab-list-bg)",
    badgeFg: "var(--accent-primary)",
    barBg: "var(--accent-secondary)",
    accentDot: "var(--accent-secondary)",
    label: "Info",
  },
  error: {
    Icon: CircleAlert,
    badgeBg: "var(--pending-bg)",
    badgeFg: "var(--pending-text)",
    barBg: "var(--pending-text)",
    accentDot: "var(--pending-text)",
    label: "Attention",
  },
};

function FeedbackToast({ toast, onDismiss }) {
  const tone = TONES[toast.tone] ?? TONES.success;
  const Icon = tone.Icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: -20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.95 }}
      transition={{ duration: 0.32, ease: EASE }}
      role={toast.tone === "error" ? "alert" : "status"}
      style={{
        background: "var(--card-bg)",
        color: "var(--text-primary)",
        borderColor: "var(--accent-secondary)",
      }}
      className="pointer-events-auto relative w-full overflow-hidden rounded-3xl border p-4 [box-shadow:var(--card-shadow)] transition-colors duration-300"
    >
      <div className="flex items-center gap-3.5">
        <span
          style={{ background: tone.badgeBg, color: tone.badgeFg }}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className={`min-w-0 flex-1 ${toast.tone === "success" ? "text-center" : "text-left"}`}>
          {toast.tone !== "success" ? (
            <div className="flex items-center gap-2">
            <span
              style={{
                background: "var(--tab-list-bg)",
                color: "var(--text-muted)",
                borderColor: "var(--border-color)",
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider"
            >
              <span
                style={{ background: tone.accentDot }}
                className="h-1.5 w-1.5 rounded-full"
                aria-hidden="true"
              />
              {tone.label}
            </span>
            </div>
          ) : null}

          <p className={`${toast.tone === "success" ? "text-[17px]" : "mt-1.5 text-[15px]"} font-semibold leading-snug tracking-tight`}>
            {toast.title}
          </p>

          {toast.description ? (
            <p className="mt-1 text-[13px] leading-5 text-(--text-muted)">
              {toast.description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Fermer la notification"
          style={{ borderColor: "var(--border-color)" }}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-(--tab-list-bg) text-(--text-muted) transition-colors hover:text-(--text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <motion.span
        aria-hidden="true"
        style={{ background: tone.barBg }}
        className="absolute inset-x-0 bottom-0 h-0.75 origin-left opacity-85"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: TOAST_DURATION / 1000, ease: "linear" }}
      />
    </motion.article>
  );
}

export function OperationFeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, description = "", tone = "success" }) => {
      const id = ++nextId.current;
      setToasts((current) => [...current.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => dismiss(id), TOAST_DURATION);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <OperationFeedbackContext.Provider value={value}>
      {children}
      <div
        className="righteous-regular pointer-events-none fixed inset-x-0 top-4 z-120 mx-auto flex w-[min(92vw,420px)] flex-col gap-2.5 px-1"
        aria-live="polite"
        aria-relevant="additions removals"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <FeedbackToast key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </OperationFeedbackContext.Provider>
  );
}

export function useOperationFeedback() {
  const context = useContext(OperationFeedbackContext);
  if (!context) {
    throw new Error("useOperationFeedback doit être utilisé dans OperationFeedbackProvider.");
  }
  return context;
}
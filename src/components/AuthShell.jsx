import { motion, MotionConfig } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { useTheme } from "../context/ThemeContext";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";

export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
export const INPUT = `h-12 w-full min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--page-bg)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent-primary)] ${FOCUS}`;
export const SUBMIT = `mt-1 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-[14px] text-[var(--hero-text)] hover:opacity-90 disabled:opacity-60 ${FOCUS}`;

export function Field({ id, label, Icon, children, className = "", ...props }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[13px]">{label}</label>
      <div className="relative flex items-center">
        <Icon className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        <input id={id} required className={`${INPUT} pl-10 ${children ? "pr-10 placeholder:text-[12px]" : "pr-4"}`} {...props} />
        {children}
      </div>
    </div>
  );
}

export function ErrorText({ children }) {
  return children ? <p role="alert" className="rounded-xl bg-[var(--pending-bg)] px-3.5 py-2.5 text-[13px] text-[var(--pending-text)]">{children}</p> : null;
}

export default function AuthShell({ onBackClick, headline, intro, title, subtitle, onCredential, onError, children }) {
  const { theme, toggleTheme, canSwitchTheme } = useTheme();
const google = useGoogleLogin({
  onSuccess: (res) => onCredential(res.access_token),
  onError,
  onNonOAuthError: onError,
});
  return (
    <MotionConfig reducedMotion="user">
      <section data-theme={theme} aria-label={title} className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-y-auto bg-[var(--page-bg)] text-[var(--text-primary)] lg:h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between px-3 py-2 sm:px-4 md:max-w-[760px] md:px-6 md:py-3 lg:max-w-[1280px]">
          <header className="flex items-center justify-between gap-2">
            <button type="button" onClick={onBackClick} className={`inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] px-4 text-[13px] text-[var(--accent-primary)] ${FOCUS}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour
            </button>
            {canSwitchTheme ? (
              <button type="button" onClick={toggleTheme} aria-label="Changer le thème" className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] ${FOCUS}`}>
                <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)]" />
              </button>
            ) : null}
          </header>

          <main className="my-auto grid w-full grid-cols-1 items-center gap-2 py-1 lg:grid-cols-12 lg:gap-10">
            <div className="hidden flex-col items-start gap-4 lg:col-span-6 lg:flex lg:pr-8">
              <img src={theme === "A" ? logoA : logoB} alt="RemindMe!" className="h-28 w-auto object-contain" />
              <h1 className="text-[44px] leading-[50px] tracking-tight">{headline}</h1>
              <p className="max-w-[46ch] text-[16px] leading-[25px] text-[var(--text-muted)]">{intro}</p>
            </div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full lg:col-span-6 lg:col-start-7">
              <div className="mx-auto flex w-full max-w-[440px] flex-col gap-3 rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-5 [box-shadow:var(--card-shadow)] sm:p-6">
                <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                  <img src={theme === "A" ? iconA : iconB} alt="" className="mb-3 h-12 w-12 object-contain lg:hidden" />
                  <h2 className="text-[26px] leading-[32px] lg:text-[30px] lg:leading-[36px]">{title}</h2>
                  <p className="mt-1 text-[13px] text-[var(--text-muted)]">{subtitle}</p>
                </div>
                <div className="flex min-h-[48px] items-center justify-center">
<button type="button" onClick={() => google()} className={`flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-5 text-[14px] hover:bg-[var(--container-high)] ${FOCUS}`}>
  <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M47 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.500-4.200 7.200-10.400 7.200-17.700z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.800l-7.7-6c-2.2 1.400-4.9 2.300-8.2 2.3-6.3 0-11.6-4.200-13.500-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
  </svg>
  Continuer avec Google
</button>
 </div>
                <div className="flex items-center gap-3 text-[12px] text-[var(--text-muted)]">
                  <span className="h-px flex-1 bg-[var(--border-color)]" />ou avec ton e-mail<span className="h-px flex-1 bg-[var(--border-color)]" />
                </div>
                {children}
              </div>
            </motion.div>
          </main>
          <footer className="hidden py-1 text-center text-[12px] text-[var(--text-muted)] md:block">RemindMe! · Objectifs, budget et curiosité</footer>
        </div>
      </section>
    </MotionConfig>
  );
}
import { motion } from "framer-motion";
import {
  ArrowRight,
  Target,
  Wallet,
  Lightbulb,
  BellRing,
  LayoutDashboard,
} from "lucide-react";
import logoADark from "../assets/remindme-logo-A-dark.svg";
import logoBDark from "../assets/remindme-logo-B-dark.svg";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hero-ring-fill)] focus-visible:ring-offset-2";

const FOOTER_LINKS = [
  { label: "Objectifs", Icon: Target },
  { label: "Budget", Icon: Wallet },
  { label: "Le saviez-vous ?", Icon: Lightbulb },
  { label: "Alertes", Icon: BellRing },
];

export default function Footer({
  themeKey = "A",
  onLoginClick,
  onDiscoverClick,
  onDashboardClick,
}) {
  const activeLogoDark = themeKey === "A" ? logoADark : logoBDark;
  const currentYear = new Date().getFullYear();

  return (
    <footer
      aria-label="Pied de page RemindMe"
      className="mt-8 w-full text-[var(--hero-text)] [background:var(--hero-bg)] lg:mt-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        className="mx-auto flex w-full max-w-[440px] flex-col gap-8 px-4 py-10 md:max-w-[760px] md:px-6 lg:max-w-[1280px] lg:gap-10 lg:px-6 lg:py-14"
      >
        {/* ---------- Haut du footer : Logo + CTA ---------- */}
        <div className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:items-center lg:text-left">
          <div className="flex flex-col items-center gap-3 lg:items-start">
            <a href="#top" className={`inline-flex items-center rounded-xl ${FOCUS}`}>
              <img
                src={activeLogoDark}
                alt="RemindMe!"
                className="h-12 w-auto object-contain lg:h-14"
              />
            </a>
            <p className="max-w-[42ch] text-[14px] leading-[21px] text-[var(--hero-muted)] lg:text-[15px]">
              Pilote tes objectifs, ton budget et ta curiosité depuis un écran
              modulable pensé pour ton quotidien.
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-2.5 sm:w-auto sm:flex-row lg:gap-3">
            <button
              type="button"
              onClick={onLoginClick}
              className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--hero-text)] px-6 text-[14px] text-[var(--text-primary)] transition-all duration-150 hover:opacity-90 active:scale-[0.98] sm:w-auto ${FOCUS}`}
            >
              <span>Se connecter</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onDiscoverClick}
              className={`inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-6 text-[14px] text-[var(--hero-badge-text)] transition-all duration-150 hover:opacity-90 active:scale-[0.98] sm:w-auto ${FOCUS}`}
            >
              Découvrir les widgets
            </button>
          </div>
        </div>

        {/* ---------- Séparateur ---------- */}
        <div className="h-px w-full bg-[var(--hero-ring-track)]" />

        {/* ---------- Bas du footer : Widgets + Copyright ---------- */}
        <div className="flex flex-col items-center justify-between gap-5 text-center lg:flex-row lg:text-left">
          <ul className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            {FOOTER_LINKS.map(({ label, Icon }) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={onDiscoverClick}
                  className={`inline-flex items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-3.5 py-1.5 text-[12px] text-[var(--hero-badge-text)] transition-opacity duration-150 hover:opacity-85 lg:text-[13px] ${FOCUS}`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center gap-2 text-[12px] text-[var(--hero-muted)] lg:items-end lg:text-[13px]">
            <p>© {currentYear} RemindMe! — Tous droits réservés.</p>
            <button
              type="button"
              onClick={onDashboardClick || (() => window.location.assign("/dashboard"))}
              className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-3 py-1.5 text-[12px] text-[var(--hero-badge-text)] transition-all duration-150 hover:opacity-85 active:scale-[0.98] ${FOCUS}`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
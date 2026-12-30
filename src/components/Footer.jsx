import { motion } from "framer-motion";
import { ArrowRight, ArrowUp } from "lucide-react";
import logoADark from "../assets/remindme-logo-A-dark.svg";
import logoBDark from "../assets/remindme-logo-B-dark.svg";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hero-ring-fill)] focus-visible:ring-offset-2";

export default function Footer({ themeKey = "A", onLoginClick, onDiscoverClick }) {
  return (
    <footer
      aria-label="Pied de page RemindMe"
      className="mt-8 w-full rounded-t-[32px] text-[var(--hero-text)] [background:var(--hero-bg)] lg:mt-16 lg:rounded-t-[48px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-[440px] flex-col gap-6 px-5 py-9 md:max-w-[760px] md:px-6 lg:max-w-[1280px] lg:gap-8 lg:py-12"
      >
        {/* Appel à l'action */}
        <div className="flex flex-col items-center gap-4 text-center">
          <img
            src={themeKey === "A" ? logoADark : logoBDark}
            alt="RemindMe!"
            className="h-14 w-auto object-contain lg:h-20"
          />
          <h2 className="max-w-[22ch] text-[26px] leading-[32px] tracking-tight lg:text-[38px] lg:leading-[44px]">
            Prêt à ne plus rien oublier ?
          </h2>
          <p className="max-w-[52ch] text-[14px] leading-relaxed text-[var(--hero-muted)] lg:text-[15px]">
            Avance vers tes objectifs, maîtrise ton budget, nourris ta curiosité chaque jour et
            reçois tes rappels au bon moment — tout au même endroit.
          </p>

          <div className="mt-1 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={onLoginClick}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--hero-text)] px-6 text-[14px] text-[var(--text-primary)] transition-opacity hover:opacity-90 sm:w-auto ${FOCUS}`}
            >
              Commencer <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDiscoverClick}
              className={`text-[14px] text-[var(--hero-muted)] underline underline-offset-4 transition-opacity hover:opacity-80 ${FOCUS}`}
            >
              Voir les widgets
            </button>
          </div>
        </div>

        {/* Bas de page */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--hero-ring-track)] pt-5 text-center text-[12px] text-[var(--hero-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} RemindMe! · Conçu par Moundir Bechikh</p>
          <a
            href="#top"
            className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--hero-ring-track)] px-3 py-1.5 transition-opacity hover:opacity-80 ${FOCUS}`}
          >
            Retour en haut <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </footer>
  );
}
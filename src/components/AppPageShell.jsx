import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import SidebarNav from "./SidebarNav";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

export default function AppPageShell({ children, onLogoutClick }) {
  const { theme: themeKey, toggleTheme, canSwitchTheme } = useTheme();
  const [showFullLogo, setShowFullLogo] = useState(false);
  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;

  return (
    <MotionConfig reducedMotion="user">
      <section data-theme={themeKey} className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300">
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-5 px-4 py-4 pb-12 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-6 lg:px-6 lg:pl-[108px]">
          <header className="flex min-w-0 items-center justify-between gap-2">
            <Link to="/dashboard" aria-label="RemindMe, accueil" className="inline-flex shrink-0 items-center">
              <img src={activeIcon} alt="RemindMe!" className="h-11 w-11 object-contain lg:hidden" />
              <div className="relative hidden h-12 min-w-[160px] items-center lg:flex" onMouseEnter={() => setShowFullLogo(true)} onMouseLeave={() => setShowFullLogo(false)}>
                <motion.img src={activeIcon} alt="RemindMe!" initial={false} animate={{ opacity: showFullLogo ? 0 : 1, scale: showFullLogo ? 0.85 : 1 }} transition={{ duration: 0.35, ease: EASE_SMOOTH }} className="pointer-events-none absolute left-0 h-11 w-11 object-contain" />
                <motion.img src={activeLogo} alt="RemindMe!" initial={false} animate={{ opacity: showFullLogo ? 1 : 0, x: showFullLogo ? 0 : 8 }} transition={{ duration: 0.4, ease: EASE_SMOOTH }} className="h-11 w-auto object-contain" />
              </div>
            </Link>
            <div className="flex shrink-0 items-center gap-2">
              {canSwitchTheme ? (
                <button type="button" onClick={toggleTheme} aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`} aria-pressed={themeKey === "B"} className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 lg:h-11 lg:w-11 ${FOCUS}`}>
                  <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
                </button>
              ) : null}
              <SidebarNav onLogoutClick={onLogoutClick} mobileInHeader />
            </div>
          </header>
          <main className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      </section>
    </MotionConfig>
  );
}
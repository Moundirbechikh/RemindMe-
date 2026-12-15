import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  BellRing,
  Home,
  Lightbulb,
  Menu,
  Target,
  Wallet,
  X,
  LogOut,
} from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

export const NAV_ITEMS = [
  { id: "home", label: "Accueil", Icon: Home },
  { id: "goals", label: "Objectifs", Icon: Target },
  { id: "budget", label: "Solde", Icon: Wallet },
  { id: "fact", label: "Curiosité", Icon: Lightbulb },
  { id: "alerts", label: "Alertes", Icon: BellRing },
];

export default function SidebarNav({
  activeTab = "home",
  onSelectTab,
  onLogoutClick,
  items = NAV_ITEMS,
  mobileInHeader = false,
}) {
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentItem =
    items.find((item) => item.id === activeTab) || items[0];
  const CurrentIcon = currentItem.Icon;

  const handleSelect = (id) => {
    onSelectTab?.(id);
    setMobileMenuOpen(false);
  };

  const toggleDesktopExpand = () => {
    setDesktopExpanded((prev) => !prev);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* ============================================================ */}
      {/*  DESKTOP (lg+) : barre verticale gauche extensible           */}
      {/* ============================================================ */}
      <aside
        aria-label="Navigation principale"
        onMouseEnter={() => setDesktopExpanded(true)}
        onMouseLeave={() => setDesktopExpanded(false)}
        className={`righteous-regular fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col justify-between rounded-[28px] border border-[var(--border-color)] p-2.5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] transition-[width] duration-300 ease-out lg:flex ${
          desktopExpanded ? "w-[224px]" : "w-[74px]"
        }`}
      >
        <div className="mb-2 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={toggleDesktopExpand}
            aria-label={
              desktopExpanded
                ? "Réduire la barre de navigation"
                : "Étendre la barre de navigation"
            }
            aria-expanded={desktopExpanded}
            className={`flex h-11 w-full items-center rounded-[18px] px-3 text-[var(--hero-text)] transition-colors duration-150 hover:bg-[var(--hero-badge-bg)] ${
              desktopExpanded ? "justify-start gap-3" : "justify-center"
            } ${FOCUS}`}
          >
            <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span
              className={`overflow-hidden whitespace-nowrap text-[12px] tracking-wide text-[var(--hero-muted)] transition-all duration-200 ${
                desktopExpanded
                  ? "max-w-[140px] opacity-100"
                  : "max-w-0 opacity-0"
              }`}
            >
              Navigation
            </span>
          </button>
        </div>

        <nav className="flex flex-col gap-1.5">
          {items.map(({ id, label, Icon }) => {
            const isActive = id === activeTab;

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={isActive ? "page" : undefined}
                title={!desktopExpanded ? label : undefined}
                className={`group relative flex h-12 w-full items-center rounded-[18px] px-3 text-left transition-all duration-200 ${desktopExpanded ? "justify-start gap-3.5" : "justify-center"} ${FOCUS} ${
                  isActive
                    ? "bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] [box-shadow:var(--card-shadow)]"
                    : "text-[var(--hero-text)] hover:bg-[var(--hero-badge-bg)]"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                    isActive ? "scale-105" : "group-hover:scale-105"
                  }`}
                  aria-hidden="true"
                />

                <span
                  className={`overflow-hidden whitespace-nowrap text-[14px] transition-all duration-200 ${
                    desktopExpanded
                      ? "max-w-[140px] opacity-100"
                      : "max-w-0 opacity-0"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {onLogoutClick ? (
          <button
            type="button"
            onClick={onLogoutClick}
            title={!desktopExpanded ? "Déconnexion" : undefined}
            className={`mt-2 flex h-12 w-full items-center rounded-[18px] px-3  transition-colors duration-200 bg-[var(--text-secondary)] hover:bg-[var(--hero-badge-bg)] ${desktopExpanded ? "justify-start gap-3.5 text-left" : "justify-center"} ${FOCUS}`}
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span
              className={`overflow-hidden whitespace-nowrap text-[14px] transition-all duration-200 ${
                desktopExpanded ? "max-w-[140px] opacity-100" : "max-w-0 opacity-0"
              }`}
            >
              Déconnexion
            </span>
          </button>
        ) : null}
      </aside>

      {/* ============================================================ */}
      {/*  MOBILE (< lg) : cercle actif + bouton 3 barres en haut/droite */}
      {/* ============================================================ */}
      <div className={`righteous-regular z-40 inline-flex h-11 items-center gap-0.5 rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-1 [box-shadow:var(--card-shadow)] lg:hidden ${mobileInHeader ? "relative" : "fixed right-3 top-16"}`}>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label={`Section active : ${currentItem.label}`}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] transition-transform duration-150 active:scale-95 ${FOCUS}`}
        >
          <CurrentIcon className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileMenuOpen}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--accent-primary)] transition-transform duration-150 active:scale-95 ${FOCUS}`}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Menu mobile déployé au clic */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] lg:hidden"
            />

            <motion.nav
              aria-label="Menu mobile"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              className="righteous-regular fixed right-3 top-[64px] z-40 w-[210px] rounded-[24px] border border-[var(--border-color)] p-2.5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:hidden"
            >
              <ul className="flex flex-col gap-1">
                {items.map(({ id, label, Icon }) => {
                  const isActive = id === activeTab;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex h-11 w-full items-center gap-3 rounded-[16px] px-3.5 text-left text-[14px] transition-colors ${FOCUS} ${
                          isActive
                            ? "bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)]"
                            : "text-[var(--hero-text)] hover:bg-[var(--hero-badge-bg)]"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {onLogoutClick ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogoutClick();
                  }}
                  className={`mt-1 flex h-11 w-full items-center gap-3 rounded-[16px] px-3.5 text-left text-[14px] text-[var(--hero-text)] transition-colors bg-[var(--text-secondary)] hover:bg-[var(--hero-badge-bg)] ${FOCUS}`}
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Déconnexion</span>
                </button>
              ) : null}
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
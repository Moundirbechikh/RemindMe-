import { useEffect, useState } from "react";
import {
  Target,
  Wallet,
  LayoutGrid,
  Lightbulb,
  LogIn,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import logoADark from "../assets/remindme-logo-A-dark.svg";
import logoBDark from "../assets/remindme-logo-B-dark.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";

/* ------------------------------------------------------------------ */
/*  INTRO (inchangée) : défilé des 4 logos                             */
/* ------------------------------------------------------------------ */
const screens = [
  { logo: logoA, background: "bg-white" },
  { logo: logoB, background: "bg-white" },
  { logo: logoADark, background: "bg-[#101C32]" },
];

/* ------------------------------------------------------------------ */
/*  Données du hero                                                    */
/* ------------------------------------------------------------------ */
const FEATURES = [
  {
    Icon: Target,
    title: "Objectifs centralisés",
    text: "Suis tes habitudes et tâches au même endroit.",
  },
  {
    Icon: Wallet,
    title: "Suivi d'argent clair",
    text: "Visualise tes entrées, sorties et ton solde.",
  },
  {
    Icon: LayoutGrid,
    title: "Dashboard 100 % modulable",
    text: "Redimensionne et agence tes widgets librement.",
  },
  {
    Icon: Lightbulb,
    title: "1 info par jour",
    text: "Une anecdote simple et captivante chaque matin.",
  },
];

const GOALS_DONE = 7;
const GOALS_TOTAL = 9;
const RING_RADIUS = 46;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const GOALS_RATIO = GOALS_DONE / GOALS_TOTAL;
const GOALS_PERCENT = Math.round(GOALS_RATIO * 100);

const BUDGET_BARS = [
  { height: "h-7", color: "bg-[var(--bar-default)]" },
  { height: "h-10", color: "bg-[var(--bar-default)]" },
  { height: "h-8", color: "bg-[var(--accent-secondary)]" },
  { height: "h-14", color: "bg-[var(--bar-active)]" },
];

/* Styles partagés */
const CARD =
  "rounded-[20px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

/* ------------------------------------------------------------------ */
/*  Widgets d'aperçu                                                   */
/* ------------------------------------------------------------------ */
function GoalsWidget() {
  return (
    <article
      className="flex flex-col justify-between gap-3 rounded-[20px] p-4 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:flex-row lg:items-center lg:rounded-[24px]"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-2.5 py-0.5 text-[12px] text-[var(--hero-badge-text)]">
          <Target className="h-3 w-3" aria-hidden="true" />
          Objectifs
        </span>
        <p className="mt-2 text-[22px] leading-[28px] tabular-nums lg:text-[28px] lg:leading-[34px]">
          {GOALS_DONE}/{GOALS_TOTAL} faits
        </p>
        <p className="text-[13px] leading-[18px] text-[var(--hero-muted)]">
          Progression du jour
        </p>
      </div>

      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center lg:h-20 lg:w-20">
        <svg className="h-full w-full" viewBox="0 0 112 112" aria-hidden="true">
          <circle
            cx="56"
            cy="56"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="9"
            stroke="var(--hero-ring-track)"
          />
          <circle
            cx="56"
            cy="56"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            stroke="var(--hero-ring-fill)"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - GOALS_RATIO)}
            transform="rotate(-90 56 56)"
          />
        </svg>
        <span className="absolute text-[14px] tabular-nums lg:text-[16px]">
          {GOALS_PERCENT}%
        </span>
      </div>
    </article>
  );
}

function BudgetWidget() {
  return (
    <article
      className={`${CARD} flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center`}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-0.5 text-[12px] text-[var(--accent-primary)]">
          <TrendingUp className="h-3 w-3" aria-hidden="true" />
          Budget
        </span>
        <p className="mt-2 text-[22px] leading-[28px] tabular-nums">
          +120 € <span className="text-[14px]">ce mois</span>
        </p>
        <p className="text-[13px] leading-[18px] text-[var(--text-muted)]">
          Solde : 1 420 €
        </p>
      </div>

      <div className="flex h-14 items-end gap-1.5" aria-hidden="true">
        {BUDGET_BARS.map((bar, index) => (
          <div
            key={index}
            className={`w-3 rounded-full ${bar.height} ${bar.color}`}
          />
        ))}
      </div>
    </article>
  );
}

function FactWidget() {
  return (
    <article className={`${CARD} col-span-2 flex items-center gap-3 p-4 lg:col-span-1`}>
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--pending-bg)] text-[var(--pending-text)]">
        <Lightbulb className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] text-[var(--accent-primary)]">
          Le saviez-vous ? · Science
        </p>
        <p className="text-[14px] leading-[20px]">
          Les pieuvres possèdent trois cœurs et du sang bleu.
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */
function Hero({ initialTheme = "A", onLoginClick }) {
  const [screenIndex, setScreenIndex] = useState(0);
  const [themeKey, setThemeKey] = useState(initialTheme === "B" ? "B" : "A");

  useEffect(() => {
    const interval = window.setInterval(() => {
      setScreenIndex((current) => {
        if (current >= screens.length - 1) {
          window.clearInterval(interval);
          return screens.length;
        }

        return current + 1;
      });
    }, 1200);

    return () => window.clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    setThemeKey((prev) => (prev === "A" ? "B" : "A"));
  };

  const scrollToWidgets = () => {
    const targetId = window.matchMedia("(min-width: 1024px)").matches
      ? "widgets-preview-desktop"
      : "widgets-preview-mobile";

    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (screenIndex < screens.length) {
    const screen = screens[screenIndex];
    return (
      <section
        className={`flex h-dvh w-full items-center justify-center ${screen.background}`}
      >
        <img
          className="w-[min(72vw,850px)]"
          src={screen.logo}
          alt="RemindMe!"
        />
      </section>
    );
  }

  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeDarkLogo = themeKey === "A" ? logoADark : logoBDark;
  const activeIcon = themeKey === "A" ? iconA : iconB;

  return (
    <section
      data-theme={themeKey}
      aria-label="RemindMe"
      className="righteous-regular min-h-dvh w-full bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-200"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-5 px-4 py-4 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:justify-between lg:gap-6 lg:px-8">
        {/* ---------- Barre haute ---------- */}
        <header className="flex items-center justify-between gap-2">
          <a href="#top" className="inline-flex shrink-0 items-center">
            <img
              src={activeIcon}
              alt="RemindMe!"
              className="h-12 w-12 object-contain lg:hidden"
            />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scrollToWidgets}
              className={`hidden h-11 items-center rounded-full px-4 text-[14px] text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--accent-primary)] lg:inline-flex ${FOCUS}`}
            >
              Découvrir les widgets
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`}
              aria-pressed={themeKey === "B"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}
            >
              <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)]" />
            </button>

            <button
              type="button"
              onClick={onLoginClick}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3.5 text-[12px] text-[var(--hero-text)] transition-opacity duration-150 hover:opacity-90 lg:h-11 lg:px-5 lg:text-[14px] ${FOCUS}`}
            >
              <LogIn className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
              <span>Connexion</span>
            </button>
          </div>
        </header>

        {/* ---------- Corps ----------
            Mobile  : texte hero (carte dégradée) -> widgets -> fonctionnalités
            Desktop : texte + fonctionnalités à gauche, aperçu flottant à droite */}
        <main className="grid grid-cols-1 gap-5 lg:my-auto lg:grid-cols-12 lg:items-center lg:gap-x-8 lg:gap-y-6">
          {/* 1. Texte principal */}
          <div className="relative flex min-h-[calc(100dvh-76px)] flex-col justify-center gap-4 overflow-hidden rounded-[24px] p-5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:min-h-[520px] lg:-translate-y-10 lg:justify-center lg:gap-5 lg:overflow-visible lg:rounded-none lg:p-8 lg:text-[var(--text-primary)] lg:[background:none] lg:[box-shadow:none]">
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full lg:hidden"
              style={{
                background:
                  "radial-gradient(circle, var(--hero-glow) 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />

            <img
              src={activeDarkLogo}
              alt="RemindMe!"
              className="relative h-12 w-auto self-start object-contain lg:hidden"
            />

            <span className="relative self-start rounded-full bg-[var(--hero-badge-bg)] px-3 py-1 text-[12px] text-[var(--hero-badge-text)] lg:hidden">
              Bien plus qu'une to-do list
            </span>

            <div className="relative hidden flex-col gap-0 lg:flex">
              <img
                src={activeLogo}
                alt="RemindMe!"
                className="h-28 w-auto self-start object-contain"
              />
              <span className="relative self-start rounded-full border border-[var(--border-color)] bg-[var(--container-high)] px-3.5 py-1.5 text-[16px] text-[var(--accent-primary)]">
                Bien plus qu'une to-do list
              </span>
            </div>

            <h1 className="relative text-balance text-[clamp(30px,9vw,40px)] leading-[1.08] tracking-tight md:text-[34px] md:leading-[40px] lg:max-w-[760px] lg:text-[56px] lg:leading-[62px]">
              Pilote tes objectifs, ton budget et ta curiosité.
            </h1>

            <p className="relative max-w-[64ch] text-pretty text-[clamp(14px,4vw,16px)] leading-[1.45] text-[var(--hero-muted)] md:text-[15px] md:leading-[22px] lg:text-[17px] lg:leading-[26px] lg:text-[var(--text-muted)]">
              RemindMe centralise ce que tu veux accomplir, où va ton argent et
              une dose de culture générale chaque jour. Ajoute tes widgets,
              ajuste leur taille et construis l'écran qui te ressemble.
            </p>

            <div className="relative flex flex-col gap-2 pt-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3">
              <button
                type="button"
                onClick={onLoginClick}
                className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--hero-text)] px-6 text-[14px] text-[var(--accent-primary)] transition-opacity duration-150 hover:opacity-90 lg:w-auto lg:bg-[var(--accent-primary)] lg:text-[var(--hero-text)] ${FOCUS}`}
              >
                <span>Se connecter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={scrollToWidgets}
                className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[var(--hero-muted)]/40 px-6 text-[14px] text-[var(--hero-text)] transition-colors duration-150 hover:bg-[var(--hero-badge-bg)] lg:w-auto lg:border-[var(--border-color)] lg:bg-[var(--card-bg,#FFFFFF)] lg:text-[var(--accent-primary)] lg:hover:bg-[var(--container-high)] ${FOCUS}`}
              >
                Découvrir les widgets
              </button>
            </div>
          </div>

          {/* 2. Aperçu desktop des widgets */}
          <section
            id="widgets-preview-desktop"
            aria-label="Aperçu des widgets"
            className="hidden scroll-mt-4 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:block lg:self-center"
          >
            <h2 className="mb-2 text-[19px] leading-[24px] lg:hidden">
              Tes widgets en un coup d'œil
            </h2>

            <div className="flex flex-col gap-3 lg:gap-4 lg:rounded-[24px] lg:border lg:border-[var(--border-color)] lg:bg-[var(--container-high)] lg:p-6 lg:[box-shadow:var(--hero-shadow)]">
              <div className="hidden items-center justify-between lg:flex">
                <span className="text-[12px] text-[var(--accent-primary)]">
                  Aperçu en direct
                </span>
                <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--container-soft)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-secondary)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
                <GoalsWidget />
                <BudgetWidget />
                <FactWidget />
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Écran mobile dédié pour l'aperçu des widgets */}
      <section
        id="widgets-preview-mobile"
        aria-label="Aperçu des widgets"
        className="flex flex-col gap-3 lg:hidden"
      >
        <h2 className="text-[19px] leading-[24px]">
          Tes widgets en un coup d'œil
        </h2>

        <div className="flex flex-col gap-3 rounded-[24px] border border-[var(--border-color)] bg-[var(--container-high)] p-6 [box-shadow:var(--hero-shadow)]">
          <GoalsWidget />
          <BudgetWidget />
          <FactWidget />
        </div>
      </section>

      <section
        aria-label="Fonctionnalités clés"
        className="flex min-h-dvh items-center bg-[var(--page-bg)] px-4 py-16 md:px-6 lg:px-8"
      >
        <div className="mx-auto w-full max-w-[1280px]">
          <h2 className="mb-6 text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] lg:mb-8 lg:text-[42px] lg:leading-[48px]">
            Tout ce qu'il te faut au quotidien
          </h2>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {FEATURES.map(({ Icon, title, text }) => (
              <article
                key={title}
                className={`${CARD} flex min-h-[170px] flex-col gap-3 p-5 lg:min-h-[220px] lg:gap-4 lg:p-6`}
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--container-high)] text-[var(--accent-primary)] lg:h-12 lg:w-12">
                  <Icon className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[16px] leading-[22px] lg:text-[20px] lg:leading-[26px]">
                    {title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-[19px] text-[var(--text-muted)] lg:text-[15px] lg:leading-[22px]">
                    {text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}

export default Hero;
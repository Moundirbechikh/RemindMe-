import { useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Target,
  Wallet,
  LayoutGrid,
  Lightbulb,
  LogIn,
  ArrowRight,
  TrendingUp,
  BellRing,
} from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import logoADark from "../assets/remindme-logo-A-dark.svg";
import logoBDark from "../assets/remindme-logo-B-dark.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";

/* ------------------------------------------------------------------ */
/*  INTRO : défilé des 4 logos                                         */
/* ------------------------------------------------------------------ */
const screens = [
  { logo: logoA, background: "bg-white" },
  { logo: logoB, background: "bg-white" },
  { logo: logoADark, background: "bg-[#101C32]" },
  { logo: logoBDark, background: "bg-[#190019]" },
];

/* ------------------------------------------------------------------ */
/*  Données                                                            */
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
  "min-w-0 rounded-[20px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const STICKY_BOX =
  "sticky top-[92px] flex h-[max(calc(100dvh_-_116px),560px)] items-center";

/* Courbes & variantes Framer Motion */
const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const VIEWPORT_DESKTOP = { once: true, amount: "some" };
const VIEWPORT_MOBILE = { once: true, amount: "some" };

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
};

const heroStepVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: EASE_SMOOTH,
    },
  },
};

const widgetGroupVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_SMOOTH,
      staggerChildren: 0.1,
      delayChildren: 0.14,
    },
  },
};

const widgetItemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: EASE_SMOOTH,
    },
  },
};

const featureGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
};

const featureCardVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.48,
      ease: EASE_SMOOTH,
    },
  },
};

/* ------------------------------------------------------------------ */
/*  Widgets d'aperçu (page 1)                                          */
/* ------------------------------------------------------------------ */
function GoalsWidget() {
  return (
    <motion.article
      variants={widgetItemVariants}
      className="flex min-w-0 flex-col justify-between gap-3 rounded-[20px] p-4 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:flex-row lg:items-center lg:rounded-[24px]"
    >
      <div className="min-w-0">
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
          <motion.circle
            cx="56"
            cy="56"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            stroke="var(--hero-ring-fill)"
            strokeDasharray={RING_LENGTH}
            initial={{ strokeDashoffset: RING_LENGTH }}
            animate={{ strokeDashoffset: RING_LENGTH * (1 - GOALS_RATIO) }}
            transition={{ duration: 0.85, delay: 0.3, ease: EASE_SMOOTH }}
            transform="rotate(-90 56 56)"
          />
        </svg>
        <span className="absolute text-[14px] tabular-nums lg:text-[16px]">
          {GOALS_PERCENT}%
        </span>
      </div>
    </motion.article>
  );
}

function BudgetWidget() {
  return (
    <motion.article
      variants={widgetItemVariants}
      className={`${CARD} flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center`}
    >
      <div className="min-w-0">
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

      <div className="flex h-14 shrink-0 items-end gap-1.5" aria-hidden="true">
        {BUDGET_BARS.map((bar, index) => (
          <motion.div
            key={index}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{
              duration: 0.45,
              delay: 0.35 + index * 0.07,
              ease: EASE_SMOOTH,
            }}
            style={{ transformOrigin: "bottom" }}
            className={`w-3 rounded-full ${bar.height} ${bar.color}`}
          />
        ))}
      </div>
    </motion.article>
  );
}

function FactWidget() {
  return (
    <motion.article
      variants={widgetItemVariants}
      className={`${CARD} col-span-2 flex items-center gap-3 p-4 lg:col-span-1`}
    >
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
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Contenu de la card sur la page 2 : explication des alertes         */
/* ------------------------------------------------------------------ */
function AlertsExplanationPanel({ active = true }) {
  const stagger = (order) => ({
    transitionDelay: active ? `${200 + order * 150}ms` : "0ms",
  });
  const fade = `transition-[opacity,transform] duration-500 ease-out ${
    active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`;

  return (
    <div className="flex h-full min-w-0 flex-col gap-3 lg:gap-4">
      <article
        style={stagger(0)}
        className={`${fade} flex min-w-0 flex-1 flex-col items-start justify-center rounded-[20px] p-4 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:rounded-[24px] lg:p-5`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-2.5 py-0.5 text-[12px] text-[var(--hero-badge-text)]">
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Alertes
        </span>
        <h3 className="mt-2 text-[20px] leading-[26px] lg:text-[22px] lg:leading-[28px]">
          Notifications sous forme d'alertes
        </h3>
        <p className="mt-1.5 text-[13px] leading-[19px] text-[var(--hero-muted)] lg:text-[14px] lg:leading-[20px]">
          Tu vas recevoir des notifications sous forme d'alertes pour tes
          objectifs à venir, tes dépenses et ta découverte quotidienne sans
          avoir à tout vérifier manuellement.
        </p>
      </article>

      <article
        style={stagger(1)}
        className={`${CARD} ${fade} flex items-center gap-3 p-4 lg:p-5`}
      >
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--pending-bg)] text-[var(--pending-text)]">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-[var(--accent-primary)]">
            Exemple d'alerte · Aujourd'hui 18:00
          </p>
          <p className="text-[14px] leading-[20px]">
            Alerte : il te reste 2 objectifs aujourd'hui et ton budget du jour
            est dans le vert.
          </p>
        </div>
      </article>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page 2 : titre + cards                                             */
/*  Mêmes dimensions de police que le hero (page 1) sur mobile & desktop */
/* ------------------------------------------------------------------ */
const SECTION_TITLE =
  "min-w-0 text-center text-balance text-[clamp(30px,9vw,40px)] leading-[1.08] tracking-tight md:text-[34px] md:leading-[40px] lg:max-w-[760px] lg:text-left lg:text-[56px] lg:leading-[62px]";

const SECTION_TEXT =
  "mx-auto min-w-0 max-w-[64ch] text-center text-pretty text-[clamp(14px,4vw,16px)] leading-[1.45] text-[var(--text-muted)] md:text-[15px] md:leading-[22px] lg:mx-0 lg:text-left lg:text-[17px] lg:leading-[26px]";

function SectionIntro({ title, text, as = "h2" }) {
  const HeadingTag = as === "h1" ? motion.h1 : motion.h2;

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
      <HeadingTag variants={heroStepVariants} className={SECTION_TITLE}>
        {title}
      </HeadingTag>
      {text ? (
        <motion.p variants={heroStepVariants} className={SECTION_TEXT}>
          {text}
        </motion.p>
      ) : null}
    </div>
  );
}

const FEATURES_TITLE = "Tout ce qu'il te faut au quotidien";
const FEATURES_TEXT =
  "Une seule interface pour suivre tes objectifs, maîtriser ton budget, personnaliser tes widgets et recevoir des alertes utiles au bon moment.";

function FeatureCard({ Icon, title, text, className = "" }) {
  return (
    <motion.article
      variants={featureCardVariants}
      className={`${CARD} flex flex-col justify-between gap-3 p-5 lg:p-6 ${className}`}
    >
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--container-high)] text-[var(--accent-primary)] lg:h-12 lg:w-12">
        <Icon className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-[16px] leading-[22px] lg:text-[20px] lg:leading-[26px]">
          {title}
        </h3>
        <p className="mt-1 text-[13px] leading-[19px] text-[var(--text-muted)] lg:text-[15px] lg:leading-[22px]">
          {text}
        </p>
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Corps du hero (page 1 + page 2)                                    */
/* ------------------------------------------------------------------ */
function HeroBody({ initialTheme, onLoginClick }) {
  const [themeKey, setThemeKey] = useState(initialTheme === "B" ? "B" : "A");
  const [showAlerts, setShowAlerts] = useState(false);
  const [distance, setDistance] = useState(0);

  const distanceRef = useRef(0);
  const page2Ref = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const mobileWidgetsRef = useRef(null);

  const { scrollY } = useScroll();

  const { scrollYProgress: page2Progress } = useScroll({
    target: page2Ref,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(page2Progress, (p) => {
    const t = Math.min(1, Math.max(0, (p - 0.1) / 0.8));
    return -distanceRef.current * t;
  });
  const x = useSpring(rawX, { stiffness: 140, damping: 26, mass: 0.5 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const measure = () => {
      const last = track.lastElementChild;
      if (!last) return;
      const d = Math.max(
        0,
        last.offsetLeft + last.offsetWidth - track.clientWidth
      );
      distanceRef.current = d;
      setDistance(d);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => {
      const page2 = page2Ref.current;
      const sticky = stickyRef.current;
      if (!page2 || !sticky) return;
      const boundary = page2.getBoundingClientRect().top;
      const box = sticky.getBoundingClientRect();
      setShowAlerts(boundary < box.top + box.height / 2);
    };

    update();
    const unsubscribe = scrollY.on("change", update);
    window.addEventListener("resize", update);
    return () => {
      unsubscribe();
      window.removeEventListener("resize", update);
    };
  }, [scrollY]);

  const toggleTheme = () => {
    setThemeKey((prev) => (prev === "A" ? "B" : "A"));
  };

  const scrollToDiscover = () => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const target = isDesktop ? page2Ref.current : mobileWidgetsRef.current;
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;

  const runway = Math.round(distance * 1.4) + 240;

  return (
    <section
      data-theme={themeKey}
      aria-label="RemindMe"
      className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-4 px-4 py-4 pb-8 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-6 lg:px-8 lg:pb-0">
        {/* ---------- Barre haute ---------- */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_SMOOTH }}
          className="flex min-w-0 items-center justify-between gap-2"
        >
          <a href="#top" className="inline-flex shrink-0 items-center">
            <img
              src={activeIcon}
              alt="RemindMe!"
              className="h-11 w-11 object-contain lg:hidden"
            />
          </a>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={scrollToDiscover}
              className={`hidden h-11 items-center rounded-full px-4 text-[14px] text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--accent-primary)] lg:inline-flex ${FOCUS}`}
            >
              Découvrir les widgets
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`}
              aria-pressed={themeKey === "B"}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}
            >
              <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
            </button>

            <button
              type="button"
              onClick={onLoginClick}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3.5 text-[12px] text-[var(--hero-text)] transition-colors duration-200 hover:opacity-90 lg:h-11 lg:px-5 lg:text-[14px] ${FOCUS}`}
            >
              <LogIn className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
              <span>Connexion</span>
            </button>
          </div>
        </motion.header>

        {/* ---------- Corps ---------- */}
        <main className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-x-8">
          {/* ===== Colonne gauche ===== */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1">
            {/* --- PAGE 1 --- */}
            <div className="flex min-h-[calc(100dvh-116px)] flex-col justify-center pb-8 pt-16 lg:grid lg:min-h-[max(calc(100dvh_-_116px),560px)] lg:items-center lg:pb-0 lg:pt-0">
              <motion.div
                variants={heroContainerVariants}
                initial="hidden"
                animate="visible"
                className="flex w-full min-w-0 -translate-y-2 flex-col justify-center gap-3.5 px-0.5 text-[var(--text-primary)] lg:min-h-[520px] lg:-translate-y-10 lg:gap-5 lg:px-8 lg:py-8"
              >
                <motion.div
                  variants={heroStepVariants}
                  className="flex min-w-0 flex-col gap-0"
                >
                  <img
                    src={activeLogo}
                    alt="RemindMe!"
                    className="mx-auto -mb-1 h-auto w-full max-w-[280px] object-contain sm:max-w-[330px] lg:mx-0 lg:-mb-2 lg:h-32 lg:w-auto lg:max-w-full lg:self-start"
                  />

                  <span className="self-center rounded-full border border-[var(--border-color)] bg-[var(--container-high)] px-3.5 py-1 text-[13px] text-[var(--accent-primary)] transition-colors duration-200 lg:self-start lg:px-3.5 lg:py-1.5 lg:text-[16px]">
                    Bien plus qu'une to-do list
                  </span>
                </motion.div>

                <motion.h1
                  variants={heroStepVariants}
                  className={SECTION_TITLE}
                >
                  Pilote tes objectifs, ton budget et ta curiosité.
                </motion.h1>

                <motion.p variants={heroStepVariants} className={SECTION_TEXT}>
                  RemindMe centralise ce que tu veux accomplir, où va ton argent
                  et une dose de culture générale chaque jour. Ajoute tes
                  widgets, ajuste leur taille et construis l'écran qui te
                  ressemble.
                </motion.p>

                <motion.div
                  variants={heroStepVariants}
                  className="flex w-full min-w-0 flex-col gap-2 pt-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3"
                >
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-[14px] text-[var(--hero-text)] transition-all duration-150 hover:opacity-90 active:scale-[0.98] lg:min-h-[48px] lg:w-auto ${FOCUS}`}
                  >
                    <span>Se connecter</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={scrollToDiscover}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] px-6 text-[14px] text-[var(--accent-primary)] transition-all duration-150 hover:bg-[var(--container-high)] active:scale-[0.98] lg:min-h-[48px] lg:w-auto ${FOCUS}`}
                  >
                    Découvrir les widgets
                  </button>
                </motion.div>
              </motion.div>
            </div>

            {/* --- PAGE 2 (desktop) --- */}
            <div
              ref={page2Ref}
              id="features-desktop"
              className="relative hidden lg:block"
              style={{ height: `calc(100dvh + ${runway}px)` }}
            >
              <div className="sticky top-0 flex h-dvh flex-col justify-center px-8 pb-6 pt-[92px]">
                <motion.div
                  variants={heroContainerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_DESKTOP}
                  className="flex min-w-0 flex-col gap-[clamp(24px,4.5dvh,40px)]"
                >
                  <SectionIntro title={FEATURES_TITLE} text={FEATURES_TEXT} />

                  <motion.div
                    variants={featureGridVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT_DESKTOP}
                    className="-my-5 overflow-hidden py-5 pr-4 [-webkit-mask-image:linear-gradient(to_right,transparent_0,#000_24px,#000_calc(100%_-_24px),transparent_100%)] [mask-image:linear-gradient(to_right,transparent_0,#000_24px,#000_calc(100%_-_24px),transparent_100%)]"
                  >
                    <motion.div
                      ref={trackRef}
                      style={{ x }}
                      className="relative flex gap-5 px-1 will-change-transform"
                    >
                      {FEATURES.map(({ Icon, title, text }) => (
                        <FeatureCard
                          key={title}
                          Icon={Icon}
                          title={title}
                          text={text}
                          className="min-h-[clamp(185px,30dvh,230px)] shrink-0 basis-[calc((100%_-_1.25rem)_/_2)]"
                        />
                      ))}
                    </motion.div>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* ===== Colonne droite (desktop) : la card sticky ===== */}
          <aside
            id="widgets-preview-desktop"
            aria-label="Aperçu des widgets"
            className="hidden min-w-0 lg:col-span-5 lg:col-start-8 lg:block"
          >
            <div ref={stickyRef} className={STICKY_BOX}>
              <motion.div
                variants={widgetGroupVariants}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_DESKTOP}
                className="w-full min-w-0"
              >
                <div className="flex flex-col gap-4 rounded-[24px] border border-[var(--border-color)] bg-[var(--container-high)] p-6 [box-shadow:var(--hero-shadow)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-[var(--accent-primary)]">
                      Aperçu en direct
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5"
                      aria-hidden="true"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--container-soft)]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-secondary)]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
                    </span>
                  </div>

                  <div className="grid">
                    <div
                      aria-hidden={showAlerts}
                      className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out ${
                        showAlerts
                          ? "pointer-events-none -translate-y-3 opacity-0"
                          : "translate-y-0 opacity-100"
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-4">
                        <GoalsWidget />
                        <BudgetWidget />
                        <FactWidget />
                      </div>
                    </div>

                    <div
                      aria-hidden={!showAlerts}
                      className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out ${
                        showAlerts
                          ? "translate-y-0 opacity-100"
                          : "pointer-events-none translate-y-3 opacity-0"
                      }`}
                    >
                      <AlertsExplanationPanel active={showAlerts} />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </aside>

          {/* ===== MOBILE : aperçu des widgets ===== */}
          <motion.section
            ref={mobileWidgetsRef}
            id="widgets-preview-mobile"
            aria-label="Aperçu des widgets"
            variants={widgetGroupVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_MOBILE}
            className="flex min-h-dvh min-w-0 scroll-mt-4 flex-col justify-center gap-6 py-8 lg:hidden"
          >
            <SectionIntro title="Tes widgets en un coup d'œil" />

            <div className="flex min-w-0 flex-col gap-3 rounded-[24px] border border-[var(--border-color)] bg-[var(--container-high)] p-5 [box-shadow:var(--hero-shadow)]">
              <GoalsWidget />
              <BudgetWidget />
              <FactWidget />
            </div>
          </motion.section>

          {/* ===== MOBILE : page 2 (titre, alertes, cards) ===== */}
          <section
            aria-label="Fonctionnalités clés"
            className="flex min-w-0 flex-col gap-8 pb-12 pt-8 lg:hidden"
          >
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_MOBILE}
            >
              <SectionIntro title={FEATURES_TITLE} text={FEATURES_TEXT} />
            </motion.div>

            <motion.div
              variants={heroStepVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_MOBILE}
              className="min-w-0 rounded-[24px] border border-[var(--border-color)] bg-[var(--container-high)] p-5 [box-shadow:var(--hero-shadow)]"
            >
              <AlertsExplanationPanel />
            </motion.div>

            <motion.div
              variants={featureGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_MOBILE}
              className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4"
            >
              {FEATURES.map(({ Icon, title, text }) => (
                <FeatureCard
                  key={title}
                  Icon={Icon}
                  title={title}
                  text={text}
                  className="min-h-[170px]"
                />
              ))}
            </motion.div>
          </section>
        </main>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero : intro des logos puis corps                                  */
/* ------------------------------------------------------------------ */
function Hero({ initialTheme = "A", onLoginClick }) {
  const [screenIndex, setScreenIndex] = useState(0);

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

  if (screenIndex < screens.length) {
    const screen = screens[screenIndex];
    return (
      <MotionConfig reducedMotion="user">
        <section
          className={`flex h-dvh w-full items-center justify-center transition-colors duration-300 ${screen.background}`}
        >
          <motion.img
            key={screenIndex}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.36, ease: EASE_SMOOTH }}
            className="w-[min(72vw,850px)]"
            src={screen.logo}
            alt="RemindMe!"
          />
        </section>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <HeroBody initialTheme={initialTheme} onLoginClick={onLoginClick} />
    </MotionConfig>
  );
}

export default Hero;
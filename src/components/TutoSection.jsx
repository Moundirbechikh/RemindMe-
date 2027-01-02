import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  Flag,
  LayoutDashboard,
  Move,
  PieChart,
  Plus,
  Repeat2,
  Scaling,
  Target,
  Wallet,
} from "lucide-react";

import dashboardPCA from "../assets/dashbordPC.png";
import dashboardPhoneA from "../assets/DashbordPHONE.jpg";
import objectifsPCA from "../assets/ObjectifsPC.png";
import objectifsPhoneA from "../assets/ObjectifsPHONE.jpg";
import soldePCA from "../assets/SoldePC.png";
import soldePhoneA from "../assets/SoldePHONE.jpg";

import dashboardPCB from "../assets/DashbordPC1.png";
import dashboardPhoneB from "../assets/DashbordPHONE1.jpg";
import objectifsPCB from "../assets/ObjectifsPC1.png";
import objectifsPhoneB from "../assets/ObjectifsPHONE1.jpg";
import soldePCB from "../assets/SoldePC1.png";
import soldePhoneB from "../assets/SoldePHONE1.jpg";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const MEDIA_BY_THEME = {
  A: {
    dashboard: { desktop: dashboardPCA, phone: dashboardPhoneA },
    objectifs: { desktop: objectifsPCA, phone: objectifsPhoneA },
    solde: { desktop: soldePCA, phone: soldePhoneA },
  },
  B: {
    dashboard: { desktop: dashboardPCB, phone: dashboardPhoneB },
    objectifs: { desktop: objectifsPCB, phone: objectifsPhoneB },
    solde: { desktop: soldePCB, phone: soldePhoneB },
  },
};

const TUTOS = [
  {
    id: "dashboard",
    Icon: LayoutDashboard,
    label: "Dashboard",
    introLines: ["Votre Dashboard"],
    introDesktop: "Votre Dashboard",
    tagline: "Un écran modulaire pensé pour ta journée.",
    title: "Compose ton écran à ta façon",
    text: "Ton tableau de bord réunit ta journée en un coup d’œil. Choisis parmi plus de dix widgets : objectifs, solde, alertes, graphiques et bien plus.",
    steps: [
      { Icon: Plus, title: "Ajouter", text: "Touche le crayon, puis le bouton + pour ouvrir le catalogue." },
      { Icon: Move, title: "Déplacer", text: "Sur ordinateur, glisse un widget pour le placer où tu veux." },
      { Icon: Scaling, title: "Redimensionner", text: "Tire le coin en bas à droite pour l’agrandir ou le réduire." },
    ],
  },
  {
    id: "objectifs",
    Icon: Target,
    label: "Objectifs",
    introLines: ["Gestion", "de vos", "objectifs"],
    introDesktop: "Gestion de vos objectifs",
    tagline: "Des habitudes claires, un suivi régulier.",
    title: "Avance un jour après l’autre",
    text: "Crée tes habitudes et tes tâches, puis suis tes progrès dans le temps.",
    steps: [
      { Icon: Repeat2, title: "Choisir le rythme", text: "Chaque jour, semaine, mois ou une seule fois." },
      { Icon: Flag, title: "Fixer la priorité", text: "De basse à critique, avec une échéance si tu veux." },
      { Icon: CalendarDays, title: "Suivre", text: "Le calendrier garde l’historique de tes réalisations." },
    ],
  },
  {
    id: "solde",
    Icon: Wallet,
    label: "Solde",
    introLines: ["Gérez", "votre", "solde"],
    introDesktop: "Gérez votre solde",
    tagline: "Tes entrées, dépenses et bilans sans friction.",
    title: "Sache où va ton argent",
    text: "Note tes entrées et tes sorties, et garde ton solde sous les yeux.",
    steps: [
      { Icon: ArrowLeftRight, title: "Enregistrer", text: "Ajoute une entrée ou une dépense avec sa catégorie." },
      { Icon: PieChart, title: "Analyser", text: "Compare par semaine, mois ou année avec les graphiques." },
      { Icon: Wallet, title: "Retrouver", text: "Cherche et modifie chaque opération dans le journal." },
    ],
  },
];

const fade = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -18 },
  transition: { duration: 0.28, ease: EASE_SMOOTH },
};

function progressToIndex(value, count) {
  if (value >= 0.66) return Math.min(count - 1, 2);
  if (value >= 0.33) return Math.min(count - 1, 1);
  return 0;
}

function Description({ title, text, steps, className = "", compact = false }) {
  return (
    <div className={`flex flex-col ${compact ? "gap-2" : "gap-3.5"} ${className}`}>
      <h3
        className={
          compact
            ? "text-[22px] leading-[26px] tracking-tight"
            : "text-[28px] leading-[34px] tracking-tight lg:text-[34px] lg:leading-[40px]"
        }
      >
        {title}
      </h3>
      <p
        className={
          compact
            ? "line-clamp-2 text-[12.5px] leading-[18px] text-[var(--text-muted)]"
            : "text-[14px] leading-[22px] text-[var(--text-muted)] lg:text-[15px]"
        }
      >
        {text}
      </p>
      <ol className={`flex flex-col ${compact ? "gap-1.5" : "gap-2.5"}`}>
        {steps.map((step) => (
          <li
            key={step.title}
            className={`flex items-center gap-2.5 rounded-[16px] border border-[var(--border-color)]/80 bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)] ${
              compact ? "px-2.5 py-2" : "rounded-[20px] p-3"
            }`}
          >
            <span
              className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] ${
                compact ? "h-8 w-8" : "h-9 w-9"
              }`}
            >
              <step.Icon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className={`block leading-snug ${compact ? "text-[13px]" : "text-[14px]"}`}>{step.title}</span>
              <span
                className={`block text-[var(--text-muted)] ${
                  compact ? "line-clamp-1 text-[11px] leading-[15px]" : "text-[12px] leading-[17px]"
                }`}
              >
                {step.text}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Captures({ label, desktop, phone }) {
  return (
    <div className="relative pb-7 pr-4">
      <img
        src={desktop}
        alt={`${label} sur ordinateur`}
        className="w-full rounded-[24px] border border-[var(--border-color)]/80 [box-shadow:var(--card-shadow)]"
      />
      <img
        src={phone}
        alt={`${label} sur téléphone`}
        className="absolute bottom-0 right-0 aspect-[9/17] w-[23%] rotate-6 rounded-[18px] border-4 border-[var(--text-primary)] object-cover object-top shadow-2xl transition-transform duration-300 hover:rotate-2"
      />
    </div>
  );
}

function MobileScrollHint({ index, total }) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const nextLabel = TUTOS[index + 1]?.label;
  const HintIcon = isFirst ? ArrowDown : isLast ? ArrowUp : ArrowUpDown;
  const text = isFirst
    ? `Scroll down · ${nextLabel}`
    : isLast
      ? "Scroll up pour revenir"
      : `Scroll up / down · ${nextLabel}`;

  return (
    <motion.p
      animate={{ y: isFirst ? [0, 3, 0] : isLast ? [0, -3, 0] : 0 }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      className="mt-2 inline-flex items-center justify-center gap-1.5 text-[11.5px] leading-tight text-[var(--text-muted)]"
    >
      <HintIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
      <span>{text}</span>
    </motion.p>
  );
}

export default function TutoSection({ themeKey = "A" }) {
  const ref = useRef(null);
  const mobileRef = useRef(null);

  const [desktopIndex, setDesktopIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);

  const mediaSet = MEDIA_BY_THEME[themeKey === "B" ? "B" : "A"];

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  const { scrollYProgress: mobileProgress } = useScroll({ target: mobileRef, offset: ["start start", "end end"] });
  const smoothMobileProgress = useSpring(mobileProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = progressToIndex(value, TUTOS.length);
    setDesktopIndex((prev) => (prev === next ? prev : next));
  });

  useMotionValueEvent(mobileProgress, "change", (value) => {
    const next = progressToIndex(value, TUTOS.length);
    setMobileIndex((prev) => (prev === next ? prev : next));
  });

  const tuto = TUTOS[desktopIndex];
  const tutoMedia = mediaSet[tuto.id];

  const mobileTuto = TUTOS[mobileIndex];
  const mobileMedia = mediaSet[mobileTuto.id];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="tutos"
        data-theme={themeKey}
        aria-label="Découvrir RemindMe"
        className="righteous-regular w-full bg-[var(--page-bg)] text-[var(--text-primary)]"
      >
        {/* Ordinateur : écran fixe, transition directe entre les pages au scroll */}
        <div ref={ref} className="relative hidden lg:block" style={{ height: `${TUTOS.length * 100}vh` }}>
          <div className="sticky top-0 flex h-dvh flex-col justify-start overflow-hidden pt-10">
            <div className="mx-auto mb-6 h-1 w-full max-w-[1280px] overflow-hidden rounded-full bg-[var(--container-high)]/70 px-8">
              <motion.div
                style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
                className="h-full w-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>

            <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-8 pb-10">
              <div className="flex flex-1 flex-col justify-center pt-6">
                <AnimatePresence mode="wait">
                  <motion.div key={`${themeKey}-${tuto.id}`} {...fade} className="flex flex-col gap-5 pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <h2 className="text-[56px] leading-[1.06] tracking-tighter text-[var(--accent-primary)] xl:text-[85px]">
                        {tuto.introDesktop}
                      </h2>
                      <span className="text-[14px] text-[var(--text-muted)]">{tuto.tagline}</span>
                    </div>
                    <div className="grid grid-cols-12 items-start gap-10">
                      <div className="col-span-5 -mt-1">
                        <Description {...tuto} />
                      </div>
                      <div className="col-span-7">
                        <Captures label={tuto.label} desktop={tutoMedia.desktop} phone={tutoMedia.phone} />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Téléphone et tablette : scroll natif piloté par useScroll, 1 écran visible */}
        <div ref={mobileRef} className="relative lg:hidden" style={{ height: `${TUTOS.length * 100}vh` }}>
          <div className="sticky top-0 mx-auto flex h-dvh max-h-dvh w-full max-w-[760px] flex-col justify-between overflow-hidden px-4 py-5">
            {/* Fine barre de progression de scroll */}
            <div className="h-1 w-full shrink-0 overflow-hidden rounded-full bg-[var(--container-high)]/70">
              <motion.div
                style={{ scaleX: smoothMobileProgress, transformOrigin: "0% 50%" }}
                className="h-full w-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={`${themeKey}-${mobileTuto.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                className="flex min-h-0 flex-1 flex-col justify-center gap-5 py-3"
              >
                {/* En-tête : intro centrée à gauche, capture téléphone pivotée à droite */}
                <div className="flex shrink-0 items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                    <span className="mb-1 inline-flex items-center gap-1.5 text-[15px] tracking-tight text-[var(--accent-primary)]">
                      <mobileTuto.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{mobileTuto.label}</span>
                    </span>
                    <h2 className="text-[30px] leading-[1.03] tracking-tight sm:text-[36px]">
                      {mobileTuto.introLines.map((line, i) => (
                        <span key={line} className="block">
                          {line}
                          {i < mobileTuto.introLines.length - 1 ? <br /> : null}
                        </span>
                      ))}
                    </h2>
                    <MobileScrollHint index={mobileIndex} total={TUTOS.length} />
                  </div>

                  <div className="shrink-0 pr-1">
                    <img
                      src={mobileMedia.phone}
                      alt={`${mobileTuto.label} sur téléphone`}
                      className="h-[190px] w-[104px] rotate-6 rounded-[18px] border-[3px] border-[var(--text-primary)] object-cover object-top shadow-xl sm:h-[220px] sm:w-[120px]"
                    />
                  </div>
                </div>

                <div className="min-h-0">
                  <Description {...mobileTuto} compact />
                </div>
              </motion.article>
            </AnimatePresence>

            {/* Indicateurs de section (non cliquables) */}
            <div className="flex shrink-0 items-center justify-center gap-1.5 pb-1" aria-hidden="true">
              {TUTOS.map((item, i) => (
                <span
                  key={item.id}
                  className={`h-1.5 rounded-full transition-all ${
                    i === mobileIndex ? "w-6 bg-[var(--accent-primary)]" : "w-1.5 bg-[var(--container-high)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
import { useEffect, useId, useRef, useState } from "react";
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
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Circle,
  Flame,
  PieChart,
  RotateCcw,
} from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import Footer from "./Footer";
import { useTheme } from "../context/ThemeContext";

/* ------------------------------------------------------------------ */
/*  Données                                                            */
/* ------------------------------------------------------------------ */
const FEATURES = [
  {
    Icon: Target,
    title: "Objectifs centralisés",
    text: "Suis tes habitudes et tâches quotidiennes au même endroit sans rien oublier.",
    mobileText: "Habitudes et tâches réunies.",
  },
  {
    Icon: Wallet,
    title: "Suivi d'argent clair",
    text: "Visualise instantanément tes entrées, sorties et l'évolution de ton solde.",
    mobileText: "Entrées, sorties et solde.",
  },
  {
    Icon: LayoutGrid,
    title: "Dashboard 100 % modulable",
    text: "Redimensionne et agence tes widgets librement selon ton rythme.",
    mobileText: "Taille et place des widgets libres.",
  },
  {
    Icon: Lightbulb,
    title: "1 info par jour",
    text: "Une anecdote simple et captivante chaque matin pour nourrir ta curiosité.",
    mobileText: "Une info rapide chaque matin.",
  },
];

const GOALS_DONE = 7;
const GOALS_TOTAL = 9;
const RING_RADIUS = 46;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const GOALS_RATIO = GOALS_DONE / GOALS_TOTAL;
const GOALS_PERCENT = Math.round(GOALS_RATIO * 100);

const BUDGET_BARS = [
  { value: 7, color: "bg-[var(--bar-default)]" },
  { value: 10, color: "bg-[var(--bar-default)]" },
  { value: 8, color: "bg-[var(--accent-secondary)]" },
  { value: 14, color: "bg-[var(--bar-active)]" },
];

/* Données de démonstration des widgets mobiles (mêmes widgets que le dashboard) */
const DAYS_SHORT = ["L", "M", "M", "J", "V", "S", "D"];
const DEMO_WEEK = [60, 75, 50, 100, 80, null, null];
const DEMO_WEEK_TODAY = 4;
const DEMO_WEEK_AVG = Math.round(
  DEMO_WEEK.filter((v) => v !== null).reduce((a, b) => a + b, 0) /
    DEMO_WEEK.filter((v) => v !== null).length
);
const DEMO_BALANCE = [9920, 10260, 10090, 10730, 10590, 11010, 11420];
const DEMO_SPENDING = [
  { name: "Alimentation", value: 1600 },
  { name: "Transport", value: 1000 },
  { name: "Loisirs", value: 760 },
  { name: "Autre", value: 640 },
];
const DEMO_SPENDING_TOTAL = DEMO_SPENDING.reduce((s, d) => s + d.value, 0);
const CHART_COLORS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--container-soft)",
  "var(--pending-text)",
];

/* Styles partagés */
const CARD =
  "min-w-0 rounded-[20px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const STICKY_BOX =
  "sticky top-[92px] flex h-[max(calc(100dvh_-_116px),560px)] items-center";

/* Hauteur FIXE de la zone des widgets dans la carte desktop (même hauteur
   pour la scène des widgets et pour la scène des alertes) */
const PLAYGROUND_H = "h-[clamp(380px,50dvh,440px)]";

/* Mobile : chaque section occupe exactement un écran (svh = hauteur stable,
   sans saut quand la barre du navigateur apparaît/disparaît). */
const MOBILE_SCREEN = "h-[100svh] min-h-[620px]";
const MOBILE_WIDGET_H = "h-[clamp(280px,42svh,340px)]";
const MOBILE_FEATURE_H = "h-[clamp(240px,38svh,300px)]";

/* Carte desktop : grille de 3 widgets redimensionnables */
const GAP = 12;
const SPLIT_DEFAULT = { x: 58, y: 62 };
const SPLIT_LIMITS = { xMin: 34, xMax: 66, yMin: 40, yMax: 72 };

/* Largeur moyenne d'un caractère en "em" pour Righteous */
const CHAR_W = 0.66;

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
/*  Utilitaires                                                        */
/* ------------------------------------------------------------------ */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/* Plus grande taille de police (px) qui tient dans availW sans déborder */
function fitFont(text, availW, maxPx, minPx = 12, extraEm = 0) {
  const em = Math.max(1, String(text).length) * CHAR_W + extraEm;
  return clamp(Math.floor(availW / em), minPx, maxPx);
}

/* Courbe lisse passant par tous les points */
function smoothPath(pts, yMin, yMax) {
  if (pts.length < 2) return "";
  const t = 0.2;
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c1y = clamp(p1.y + (p2.y - p0.y) * t, yMin, yMax);
    const c2y = clamp(p2.y - (p3.y - p1.y) * t, yMin, yMax);
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

const formatDa = (value) => Math.round(value).toLocaleString("fr-FR");

/* ------------------------------------------------------------------ */
/*  Widgets de la carte desktop : leur contenu s'adapte à la taille     */
/*  que l'utilisateur leur donne (w / h en pixels)                      */
/* ------------------------------------------------------------------ */
function PlayGoals({ w, h }) {
  const pad = clamp(Math.round(Math.min(w, h) * 0.09), 10, 20);
  const innerW = Math.max(60, w - pad * 2);
  const innerH = Math.max(60, h - pad * 2);
  const badge = clamp(Math.round(innerW * 0.075), 11, 14);
  const side = innerW >= 250;
  const ring = side
    ? clamp(Math.round(Math.min(innerH - badge * 3, innerW * 0.34)), 44, 124)
    : clamp(
        Math.round(Math.min(innerW * 0.55, innerH - badge * 2 - 62)),
        40,
        124
      );
  const text = `${GOALS_DONE}/${GOALS_TOTAL} faits`;
  const big = fitFont(
    text,
    side ? innerW - ring - 16 : innerW,
    clamp(Math.round(innerH * 0.17), 16, 30),
    14
  );
  const showCaption = innerH >= 150;

  const ringEl = (
    <div
      style={{ width: ring, height: ring }}
      className="relative flex shrink-0 items-center justify-center"
    >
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
      <span
        style={{ fontSize: Math.max(11, Math.round(ring * 0.2)) }}
        className="absolute tabular-nums"
      >
        {GOALS_PERCENT}%
      </span>
    </div>
  );

  const textEl = (
    <div className="min-w-0">
      <p
        style={{ fontSize: big, lineHeight: 1.1 }}
        className="whitespace-nowrap tabular-nums"
      >
        {text}
      </p>
      {showCaption ? (
        <p
          style={{ fontSize: clamp(Math.round(innerW * 0.05), 11, 13) }}
          className="mt-0.5 text-[var(--hero-muted)]"
        >
          Progression du jour
        </p>
      ) : null}
    </div>
  );

  return (
    <div
      style={{ padding: pad }}
      className="flex h-full w-full flex-col justify-between overflow-hidden text-[var(--hero-text)]"
    >
      <span
        style={{ fontSize: badge }}
        className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-2.5 py-0.5 leading-tight text-[var(--hero-badge-text)]"
      >
        <Target style={{ width: badge + 4, height: badge + 4 }} aria-hidden="true" />
        Objectifs
      </span>

      {side ? (
        <div className="flex min-h-0 flex-1 items-center justify-between gap-4">
          {textEl}
          {ringEl}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 text-center">
          {ringEl}
          {textEl}
        </div>
      )}
    </div>
  );
}

function PlayFact({ w, h }) {
  const pad = clamp(Math.round(Math.min(w, h) * 0.09), 10, 20);
  const innerW = Math.max(60, w - pad * 2);
  const innerH = Math.max(60, h - pad * 2);
  const icon = clamp(Math.round(Math.min(w, h) * 0.2), 28, 46);
  const label = clamp(Math.round(innerW * 0.045), 10, 13);
  const text = "Les pieuvres possèdent trois cœurs et du sang bleu.";
  const textH = Math.max(30, innerH - icon - label * 1.8 - 12);
  const size = clamp(
    Math.floor(Math.sqrt((innerW * textH) / (text.length * 1.1))),
    12,
    24
  );

  return (
    <div
      style={{ padding: pad }}
      className="flex h-full w-full flex-col justify-between overflow-hidden"
    >
      <span
        style={{ width: icon, height: icon }}
        className="inline-flex shrink-0 items-center justify-center rounded-[14px] bg-[var(--pending-bg)] text-[var(--pending-text)]"
      >
        <Lightbulb
          style={{ width: Math.round(icon * 0.52), height: Math.round(icon * 0.52) }}
          aria-hidden="true"
        />
      </span>
      <div className="min-w-0">
        <p style={{ fontSize: label }} className="text-[var(--accent-primary)]">
          Le saviez-vous ? · Science
        </p>
        <p style={{ fontSize: size, lineHeight: 1.3, marginTop: 4 }}>{text}</p>
      </div>
    </div>
  );
}

function PlayBudget({ w, h }) {
  const pad = clamp(Math.round(Math.min(w, h) * 0.12), 10, 20);
  const innerW = Math.max(60, w - pad * 2);
  const innerH = Math.max(40, h - pad * 2);
  const badge = clamp(Math.round(innerH * 0.11), 11, 14);
  const barsH = clamp(Math.round(innerH * 0.72), 28, 120);
  const barW = clamp(Math.round(barsH * 0.16), 8, 16);
  const barsW = BUDGET_BARS.length * barW + (BUDGET_BARS.length - 1) * 6;
  const showBars = innerW >= 240 && innerH >= 64;
  const textW = innerW - (showBars ? barsW + 16 : 0);
  const main = fitFont(
    "+1500",
    textW,
    clamp(Math.round(innerH * 0.3), 18, 40),
    16,
    4.9
  );
  const sub = fitFont(
    "Solde : 11 420 Da",
    textW,
    clamp(Math.round(main * 0.5), 11, 16),
    10
  );

  return (
    <div
      style={{ padding: pad }}
      className="flex h-full w-full items-center justify-between gap-4 overflow-hidden"
    >
      <div className="flex min-w-0 flex-col justify-center" style={{ gap: 4 }}>
        <span
          style={{ fontSize: badge }}
          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-0.5 leading-tight text-[var(--accent-primary)]"
        >
          <TrendingUp style={{ width: badge, height: badge }} aria-hidden="true" />
          Budget
        </span>
        <p
          style={{ fontSize: main, lineHeight: 1.05 }}
          className="whitespace-nowrap tabular-nums"
        >
          +1500 Da <span style={{ fontSize: "0.55em" }}>ce mois</span>
        </p>
        <p
          style={{ fontSize: sub }}
          className="whitespace-nowrap text-[var(--text-muted)]"
        >
          Solde : 11 420 Da
        </p>
      </div>

      {showBars ? (
        <div
          style={{ height: barsH, gap: 6 }}
          className="flex shrink-0 items-end"
          aria-hidden="true"
        >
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
              style={{
                width: barW,
                height: `${(bar.value / 14) * 100}%`,
                transformOrigin: "bottom",
              }}
              className={`rounded-full ${bar.color}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* Poignée de redimensionnement (barre verticale, barre horizontale ou point central) */
function PlayHandle({ axis, style, dragging, label, onPointerDown, onKeyDown }) {
  const sizes =
    axis === "x"
      ? "h-14 w-3.5 cursor-col-resize"
      : axis === "y"
        ? "h-3.5 w-14 cursor-row-resize"
        : "h-6 w-6 cursor-move";
  const grip =
    axis === "x"
      ? "h-6 w-0.5 rounded-full bg-current opacity-60"
      : axis === "y"
        ? "h-0.5 w-6 rounded-full bg-current opacity-60"
        : "h-1.5 w-1.5 rounded-full bg-current";

  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      style={style}
      className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] shadow-md transition-transform hover:scale-110 ${sizes} ${
        dragging ? "scale-110 ring-2 ring-[var(--accent-primary)]" : ""
      } ${FOCUS}`}
    >
      <span className={grip} />
    </button>
  );
}

/* Carte « jeu » : 3 widgets que l'on redimensionne avec les poignées.
   Les tailles sont des parts de la grille ? impossible de sortir de la carte. */
function WidgetPlayground({ split, onChange }) {
  const gridRef = useRef(null);
  const [box, setBox] = useState({ w: 470, h: 410 });
  const [dragging, setDragging] = useState(null);
  const { xMin, xMax, yMin, yMax } = SPLIT_LIMITS;

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBox({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const startDrag = (axis) => (e) => {
    const el = gridRef.current;
    if (!el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    setDragging(axis);

    const onMove = (ev) => {
      onChange({
        x:
          axis === "y"
            ? undefined
            : clamp(
                ((ev.clientX - rect.left - GAP / 2) / (rect.width - GAP)) * 100,
                xMin,
                xMax
              ),
        y:
          axis === "x"
            ? undefined
            : clamp(
                ((ev.clientY - rect.top - GAP / 2) / (rect.height - GAP)) * 100,
                yMin,
                yMax
              ),
      });
    };
    const onUp = () => {
      setDragging(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onKey = (axis) => (e) => {
    const step = e.shiftKey ? 6 : 3;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[e.key];
    if (!move) return;
    if ((axis === "x" && move[0] === 0) || (axis === "y" && move[1] === 0)) return;
    e.preventDefault();
    onChange({
      x: axis === "y" ? undefined : clamp(split.x + move[0], xMin, xMax),
      y: axis === "x" ? undefined : clamp(split.y + move[1], yMin, yMax),
    });
  };

  const innerW = Math.max(120, box.w - GAP);
  const innerH = Math.max(120, box.h - GAP);
  const wGoals = (innerW * split.x) / 100;
  const wFact = innerW - wGoals;
  const hTop = (innerH * split.y) / 100;
  const hBottom = innerH - hTop;

  const xPos = `calc((100% - ${GAP}px) * ${split.x / 100} + ${GAP / 2}px)`;
  const yPos = `calc((100% - ${GAP}px) * ${split.y / 100} + ${GAP / 2}px)`;
  const yMid = `calc((100% - ${GAP}px) * ${split.y / 200})`;

  return (
    <div
      ref={gridRef}
      className={`relative h-full w-full ${dragging ? "select-none" : ""}`}
    >
      <div
        style={{
          gap: GAP,
          gridTemplateColumns: `minmax(0, ${split.x}fr) minmax(0, ${100 - split.x}fr)`,
          gridTemplateRows: `minmax(0, ${split.y}fr) minmax(0, ${100 - split.y}fr)`,
        }}
        className="grid h-full w-full"
      >
        <motion.div
          variants={widgetItemVariants}
          className="min-h-0 min-w-0 overflow-hidden rounded-[22px] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)]"
        >
          <PlayGoals w={wGoals} h={hTop} />
        </motion.div>

        <motion.div
          variants={widgetItemVariants}
          className={`${CARD} min-h-0 overflow-hidden rounded-[22px]`}
        >
          <PlayFact w={wFact} h={hTop} />
        </motion.div>

        <motion.div
          variants={widgetItemVariants}
          className={`${CARD} col-span-2 min-h-0 overflow-hidden rounded-[22px]`}
        >
          <PlayBudget w={box.w} h={hBottom} />
        </motion.div>
      </div>

      <PlayHandle
        axis="x"
        label="Ajuster la largeur des widgets du haut (flèches gauche et droite)"
        dragging={dragging === "x"}
        onPointerDown={startDrag("x")}
        onKeyDown={onKey("x")}
        style={{ left: xPos, top: yMid }}
      />
      {[14, 86].map((left) => (
        <PlayHandle
          key={left}
          axis="y"
          label="Ajuster la hauteur des widgets (flèches haut et bas)"
          dragging={dragging === "y"}
          onPointerDown={startDrag("y")}
          onKeyDown={onKey("y")}
          style={{ left: `${left}%`, top: yPos }}
        />
      ))}
      <PlayHandle
        axis="xy"
        label="Ajuster la largeur et la hauteur ensemble (flèches)"
        dragging={dragging === "xy"}
        onPointerDown={startDrag("xy")}
        onKeyDown={onKey("xy")}
        style={{ left: xPos, top: yPos }}
      />
    </div>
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
    <div className="relative h-full min-h-0 min-w-0">
      <article
        style={stagger(0)}
        className={`${fade} relative flex h-[calc(100%-118px)] min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-[24px] pr-7 pt-7 pb-7 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)]`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[var(--hero-ring-fill)]/15 blur-xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-2 pl-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--hero-badge-bg)] px-3.5 py-1.5 text-[13px] text-[var(--hero-badge-text)]">
            <BellRing className="h-4 w-4 text-[var(--hero-ring-fill)]" aria-hidden="true" />
            Alertes
          </span>
        </div>

        <div className="relative z-10 my-auto pl-7 py-2">
          <h3 className="max-w-[88%] text-[24px] leading-[31px] lg:text-[28px] lg:leading-[35px]">
            Notifications sous forme d'alertes
          </h3>
          <p className="mt-2.5 max-w-[88%] text-[14px] leading-[21px] text-[var(--hero-muted)] lg:text-[15px] lg:leading-[23px]">
            Sois informé des objectifs, dépenses et découvertes du jour, sans
            vérifier ton écran manuellement.
          </p>
        </div>
      </article>

      <article
        style={stagger(1)}
        className={`${CARD} ${fade} absolute bottom-4 right-3 z-20 flex min-h-[145px] w-[60%] items-center gap-3 overflow-hidden rounded-[22px] p-3.5 pl-4 lg:p-6`}
      >
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--container-high)] text-[var(--accent-primary)]">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] tracking-wide text-[var(--accent-primary)] lg:text-[12px]">
            Aujourd'hui · 18:00
          </p>
          <p className="mt-1 text-[13px] leading-[18px] lg:text-[14px] lg:leading-[20px] pb-2">
            Il te reste 2 objectifs aujourd'hui et ton budget est dans le vert.
          </p>
        </div>
      </article>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page 2 : titre + cards                                             */
/* ------------------------------------------------------------------ */
const SECTION_TITLE =
  "min-w-0 text-center text-balance text-[clamp(28px,8.5vw,38px)] leading-[1.08] tracking-tight md:text-[34px] md:leading-[40px] lg:max-w-[760px] lg:text-center lg:text-[56px] lg:leading-[62px]";

const MOBILE_SECTION_TITLE =
  "min-w-0 text-center text-balance text-[clamp(30px,9vw,40px)] leading-[1.06] tracking-tight md:text-[42px] md:leading-[46px]";

const SECTION_TEXT =
  "mx-auto min-w-0 max-w-[64ch] text-center text-pretty text-[clamp(14px,3.8vw,15px)] leading-[1.45] text-[var(--text-muted)] md:text-[15px] md:leading-[22px] lg:text-center lg:text-[17px] lg:leading-[26px]";

function SectionIntro({
  title,
  desktopText,
  mobileText,
  as = "h2",
  largeMobileTitle = false,
  inverseMobile = false,
}) {
  const HeadingTag = as === "h1" ? motion.h1 : motion.h2;
  const titleClass = largeMobileTitle
    ? `${MOBILE_SECTION_TITLE} lg:max-w-[760px] lg:text-center lg:text-[56px] lg:leading-[62px]`
    : SECTION_TITLE;
  const mobileTextColor = inverseMobile
    ? "text-[var(--hero-muted)]"
    : "text-[var(--text-muted)]";

  return (
    <div className="flex min-w-0 flex-col items-center gap-3.5 lg:gap-5">
      <HeadingTag variants={heroStepVariants} className={titleClass}>
        {title}
      </HeadingTag>
      {desktopText ? (
        <motion.p
          variants={heroStepVariants}
          className={`${SECTION_TEXT} hidden lg:block`}
        >
          {desktopText}
        </motion.p>
      ) : null}
      {mobileText ? (
        <motion.p
          variants={heroStepVariants}
          className={`mx-auto min-w-0 max-w-[64ch] text-center text-pretty text-[clamp(14px,3.8vw,15px)] leading-[1.45] ${mobileTextColor} md:text-[15px] md:leading-[22px] lg:hidden`}
        >
          {mobileText}
        </motion.p>
      ) : null}
    </div>
  );
}

const FEATURES_TITLE = "Tout ce qu'il te faut au quotidien";
const FEATURES_TEXT =
  "Une seule interface pour suivre tes objectifs, maîtriser ton budget, personnaliser tes widgets et recevoir des alertes utiles au bon moment.";
const FEATURES_MOBILE_TEXT =
  "Objectifs, budget, widgets modulables et alertes utiles au bon moment.";

function FeatureCard({ Icon, title, text, mobileText, className = "" }) {
  return (
    <motion.article
      variants={featureCardVariants}
      className={`relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-6 [box-shadow:var(--card-shadow)] lg:p-7 ${className}`}
    >


      <div className="flex items-center">
        <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-[var(--container-high)] text-[var(--accent-primary)]">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>
      </div>

      <div className="min-w-0 space-y-2">
        <h3 className="text-[22px] leading-[28px] lg:text-[26px] lg:leading-[32px]">
          {title}
        </h3>
        <p className="hidden text-[15px] leading-[22px] text-[var(--text-muted)] lg:block lg:text-[16px] lg:leading-[24px]">
          {text}
        </p>
        <p className="text-[14px] leading-[20px] text-[var(--text-muted)] lg:hidden">
          {mobileText || text}
        </p>
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Corps du hero (page 1 + page 2)                                    */
/* ------------------------------------------------------------------ */
function HeroBody({ onLoginClick, onDashboardClick }) {
  const { theme: themeKey, toggleTheme } = useTheme();
  const [showAlerts, setShowAlerts] = useState(false);
  const [distance, setDistance] = useState(0);
  const [split, setSplit] = useState(SPLIT_DEFAULT);
  const [splitTouched, setSplitTouched] = useState(false);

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

  /* Mobile : léger aimant de défilement pour que chaque section se pose
     exactement sur un écran (désactivé sur desktop, nettoyé au démontage). */
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const root = document.documentElement;
    const apply = () => {
      root.style.scrollSnapType = query.matches ? "y proximity" : "";
    };
    apply();
    query.addEventListener("change", apply);
    return () => {
      query.removeEventListener("change", apply);
      root.style.scrollSnapType = "";
    };
  }, []);

  const changeSplit = (next) => {
    setSplit((current) => ({
      x: next.x ?? current.x,
      y: next.y ?? current.y,
    }));
    setSplitTouched(true);
  };

  const resetSplit = () => {
    setSplit(SPLIT_DEFAULT);
    setSplitTouched(false);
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
      {/* Mobile : en-tête (56px) + espace (10px) = 66px, puis la page 1 prend
          exactement le reste de l'écran (100svh - 66px). Tablette : 74px. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-2.5 px-4 pb-6 pt-0 md:max-w-[760px] md:px-6 md:py-5 lg:max-w-[1280px] lg:gap-6 lg:px-6 lg:pb-0">
        {/* ---------- Barre haute ---------- */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_SMOOTH }}
          className="flex min-w-0 snap-start items-center justify-between gap-2 pt-3 md:pt-0 lg:justify-end"
        >
          <a href="#top" className="inline-flex shrink-0 items-center lg:hidden">
            <img
              src={activeIcon}
              alt="RemindMe!"
              className="h-11 w-11 object-contain"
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
        <main className="grid min-w-0 grid-cols-1 gap-0 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-5">
          {/* ===== Colonne gauche ===== */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1">
            {/* --- PAGE 1 --- */}
            <div className="relative flex h-[calc(100svh-66px)] min-h-[540px] flex-col items-center justify-center pb-12 pt-2 md:h-[calc(100svh-74px)] lg:grid lg:h-auto lg:min-h-[max(calc(100dvh_-_116px),580px)] lg:items-center lg:py-0">
              <motion.div
                variants={heroContainerVariants}
                initial="hidden"
                animate="visible"
                className="flex w-full min-w-0 flex-col items-center justify-center gap-3 px-1 text-center text-[var(--text-primary)] lg:-translate-y-10 lg:gap-4 lg:pr-12"
              >
                <motion.div
                  variants={heroStepVariants}
                  className="flex min-w-0 flex-col items-center"
                >
                  <img
                    src={activeLogo}
                    alt="RemindMe!"
                    className="mx-auto h-auto w-full max-w-[270px] object-contain sm:max-w-[320px] lg:h-40 lg:w-auto lg:max-w-full"
                  />
                </motion.div>

                <motion.h1
                  variants={heroStepVariants}
                  className={SECTION_TITLE}
                >
                  Pilote tes objectifs, ton budget et ta curiosité.
                </motion.h1>

                <motion.p variants={heroStepVariants} className={SECTION_TEXT}>
                  <span className="lg:hidden">
                    Objectifs, budget et info du jour. Personnalise tes widgets
                    et ton écran.
                  </span>
                  <span className="hidden lg:inline">
                    RemindMe centralise ce que tu veux accomplir, où va ton
                    argent et une dose de culture générale chaque jour. Ajoute
                    tes widgets, ajuste leur taille et construis l'écran qui te
                    ressemble.
                  </span>
                </motion.p>

                <motion.div
                  variants={heroStepVariants}
                  className="flex w-full min-w-0 flex-col items-center gap-2 pt-1 lg:flex-row lg:flex-wrap lg:justify-center lg:gap-3"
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

              {/* Mobile : indice pour descendre vers la section suivante */}
              <button
                type="button"
                onClick={scrollToDiscover}
                aria-label="Descendre vers les widgets"
                className={`absolute bottom-3 left-1/2 inline-flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] lg:hidden ${FOCUS}`}
              >
                <ChevronDown
                  className="h-5 w-5 motion-safe:animate-bounce"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* --- PAGE 2 (desktop) --- */}
            <div
              ref={page2Ref}
              id="features-desktop"
              className="relative hidden border-t border-[var(--border-color)]/70 lg:block"
              style={{ height: `calc(100dvh + ${runway}px)` }}
            >
              <div className="sticky top-0 flex h-dvh flex-col justify-center pr-12 pb-6 pt-[92px]">
                <motion.img
                  variants={heroStepVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_DESKTOP}
                  src={activeIcon}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-32 w-32 object-contain xl:left-1 xl:top-5 xl:h-32 xl:w-32"
                />

                <motion.div
                  variants={heroContainerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_DESKTOP}
                  className="flex min-w-0 flex-col gap-[clamp(24px,4.5dvh,40px)]"
                >
                  <SectionIntro
                    title={FEATURES_TITLE}
                    desktopText={FEATURES_TEXT}
                  />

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
                      className="relative flex h-[calc(clamp(300px,42dvh,380px)-1px)] items-stretch gap-5 px-1 will-change-transform"
                    >
                      {FEATURES.map(({ Icon, title, text, mobileText }) => (
                        <FeatureCard
                          key={title}
                          Icon={Icon}
                          title={title}
                          text={text}
                          mobileText={mobileText}
                          className="h-full shrink-0 basis-[calc((100%_-_1.25rem)_/_2)]"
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
            aria-label="Widgets RemindMe"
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
                  {/* En-tête : consigne (ou bouton de remise à zéro) + pastilles */}
                  <div className="flex h-8 items-center justify-between gap-3">
                    <div
                      className={`min-w-0 transition-opacity duration-300 ${
                        showAlerts ? "pointer-events-none opacity-0" : "opacity-100"
                      }`}
                    >
                      {splitTouched ? (
                        <button
                          type="button"
                          onClick={resetSplit}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] px-3 text-[12px] text-[var(--accent-primary)] transition-colors hover:bg-[var(--container-soft)]/40 ${FOCUS}`}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Réinitialiser
                        </button>
                      ) : (
                        <span className="text-[12px] text-[var(--accent-primary)]">
                          Glisse les poignées pour ajuster
                        </span>
                      )}
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5"
                      aria-hidden="true"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--container-soft)]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-secondary)]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]" />
                    </span>
                  </div>

                  {/* Zone de hauteur fixe : widgets OU alertes (même taille) */}
                  <div
                    className={`grid [grid-template-rows:minmax(0,1fr)] ${PLAYGROUND_H}`}
                  >
                    <div
                      aria-hidden={showAlerts}
                      className={`col-start-1 row-start-1 min-h-0 transition-[opacity,transform] duration-500 ease-out ${
                        showAlerts
                          ? "pointer-events-none -translate-y-3 opacity-0"
                          : "translate-y-0 opacity-100"
                      }`}
                    >
                      <WidgetPlayground split={split} onChange={changeSplit} />
                    </div>

                    <div
                      aria-hidden={!showAlerts}
                      className={`col-start-1 row-start-1 min-h-0 transition-[opacity,transform] duration-500 ease-out ${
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

          {/* ===== MOBILE : widgets du dashboard (couleur inversée + 1 écran exact) ===== */}
          <motion.section
            ref={mobileWidgetsRef}
            id="widgets-preview-mobile"
            aria-label="Aperçu des widgets"
            variants={widgetGroupVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_MOBILE}
            className={`-mx-4 flex snap-start flex-col justify-center gap-6 px-4 py-8 text-[var(--hero-text)] [background:var(--hero-bg)] md:-mx-6 md:px-6 lg:hidden ${MOBILE_SCREEN}`}
          >
            <SectionIntro
              title="Tes widgets en un coup d'œil"
              mobileText="Chaque élément est un widget indépendant : tu peux choisir son emplacement et organiser ton écran comme tu veux."
              largeMobileTitle
              inverseMobile
            />

            <MobileCarousel
              label="Widgets du dashboard"
              inverse
              itemVariants={widgetItemVariants}
              items={[
                { key: "goals", node: <MobileGoalsCard /> },
                { key: "week", node: <MobileWeekCard /> },
                { key: "balance", node: <MobileBalanceCard /> },
                { key: "spending", node: <MobileSpendingCard /> },
                { key: "streak", node: <MobileStreakCard /> },
              ]}
            />
          </motion.section>

          {/* ===== MOBILE : Tout ce qu'il te faut au quotidien (1 écran exact) ===== */}
          <section
            aria-label="Fonctionnalités clés"
            className={`flex snap-start flex-col justify-center gap-6 py-8 lg:hidden ${MOBILE_SCREEN}`}
          >
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_MOBILE}
            >
              <SectionIntro
                title={FEATURES_TITLE}
                mobileText={FEATURES_MOBILE_TEXT}
                largeMobileTitle
              />
            </motion.div>

            <motion.div
              variants={featureGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_MOBILE}
            >
              <MobileCarousel
                label="Fonctionnalités clés"
                itemVariants={featureCardVariants}
                items={[
                  { key: "alerts", node: <MobileAlertCard /> },
                  ...FEATURES.map(({ Icon, title, text }) => ({
                    key: title,
                    node: <MobileFeatureCard Icon={Icon} title={title} text={text} />,
                  })),
                ]}
              />
            </motion.div>
          </section>
        </main>
      </div>
      <Footer
        themeKey={themeKey}
        onLoginClick={onLoginClick}
        onDiscoverClick={scrollToDiscover}
        onDashboardClick={onDashboardClick}
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero : intro des logos puis corps                                  */
/* ------------------------------------------------------------------ */
function Hero({ onLoginClick, onDashboardClick }) {
  return (
    <MotionConfig reducedMotion="user">
      <HeroBody
        onLoginClick={onLoginClick}
        onDashboardClick={onDashboardClick}
      />
    </MotionConfig>
  );
}

export default Hero;

/* ------------------------------------------------------------------ */
/*  Carrousel mobile : cartes à taille fixe + pagination                */
/* ------------------------------------------------------------------ */
function MobileCarousel({ items, label, itemVariants, inverse = false }) {
  const scrollerRef = useRef(null);
  const [active, setActive] = useState(0);

  const stepOf = () => {
    const first = scrollerRef.current?.firstElementChild;
    return first ? first.getBoundingClientRect().width + 16 : 0;
  };

  const onScroll = () => {
    const step = stepOf();
    if (!step) return;
    setActive(
      clamp(Math.round(scrollerRef.current.scrollLeft / step), 0, items.length - 1)
    );
  };

  const goTo = (index) => {
    scrollerRef.current?.scrollTo({ left: index * stepOf(), behavior: "smooth" });
  };

  return (
    <div className="min-w-0">
      <div className="-mr-4 min-w-0 md:-mr-6">
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          aria-label={label}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pr-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map(({ key, node }) => (
            <motion.div
              key={key}
              variants={itemVariants}
              className="w-[82vw] max-w-[340px] shrink-0 snap-start"
            >
              {node}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-2.5" role="group" aria-label="Pagination">
        {items.map(({ key }, index) => {
          const isActive = active === index;
          const tone = inverse
            ? isActive
              ? "bg-[var(--hero-text)]"
              : "bg-[var(--hero-ring-track)]"
            : isActive
              ? "bg-[var(--accent-primary)]"
              : "bg-[var(--container-soft)]";
          return (
            <button
              key={key}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Carte ${index + 1} sur ${items.length}`}
              aria-current={isActive}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                isActive ? "w-6" : "w-2.5"
              } ${tone} ${FOCUS}`}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cartes mobiles : les widgets du dashboard (données de démonstration) */
/* ------------------------------------------------------------------ */
const MOBILE_CARD = `flex w-full flex-col justify-between gap-3 rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-5 text-[var(--text-primary)] [box-shadow:var(--card-shadow)] ${MOBILE_WIDGET_H}`;

function LandingBadge({ Icon, children }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--container-high)] px-3 py-1 text-[14px] leading-tight text-[var(--accent-primary)]">
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </span>
  );
}

function CardHeader({ Icon, title, right }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <LandingBadge Icon={Icon}>{title}</LandingBadge>
      {right ? (
        <span className="min-w-0 truncate text-[12px] tabular-nums text-[var(--text-muted)]">
          {right}
        </span>
      ) : null}
    </div>
  );
}

/* Barres de la semaine (HTML, s'étirent sur la hauteur disponible) */
function MiniBars() {
  return (
    <div className="flex h-full w-full items-stretch gap-1.5">
      {DEMO_WEEK.map((value, index) => (
        <div
          key={index}
          className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
        >
          <div className="relative w-full flex-1 overflow-hidden rounded-full bg-[var(--container-high)]">
            {value !== null ? (
              <motion.div
                initial={{ height: "0%" }}
                whileInView={{ height: `${value}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 + index * 0.05, ease: EASE_SMOOTH }}
                style={{ opacity: index === DEMO_WEEK_TODAY ? 1 : 0.45 }}
                className="absolute inset-x-0 bottom-0 rounded-full bg-[var(--accent-primary)]"
              />
            ) : null}
          </div>
          <span
            className={`text-[11px] leading-none ${
              index === DEMO_WEEK_TODAY
                ? "text-[var(--accent-primary)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {DAYS_SHORT[index]}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Courbe du solde (SVG étiré + point final en HTML pour ne pas être déformé) */
function MiniLine({ values }) {
  const gid = `m${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const pts = values.map((v, i) => ({
    x: (i * 100) / (values.length - 1),
    y: 35 - ((v - lo) / range) * 29,
  }));
  const line = smoothPath(pts, 0, 40);
  const last = pts[pts.length - 1];

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0.3 }} />
            <stop offset="100%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <path d={`${line} L100,40 L0,40 Z`} fill={`url(#${gid})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        style={{ left: `${last.x}%`, top: `${(last.y / 40) * 100}%` }}
        className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--card-bg,#FFFFFF)] bg-[var(--accent-primary)]"
      />
    </div>
  );
}

function MiniDonut() {
  const C = 2 * Math.PI * 40;
  let acc = 0;
  const segs = DEMO_SPENDING.map((d, i) => {
    const frac = d.value / DEMO_SPENDING_TOTAL;
    const len = Math.max(0, frac * C - 1.5);
    const seg = { len, offset: acc, color: CHART_COLORS[i % CHART_COLORS.length] };
    acc += frac * C;
    return seg;
  });

  return (
    <div className="flex h-full min-h-0 items-center gap-4">
      <svg
        viewBox="0 0 100 100"
        className="h-full max-h-[110px] w-auto shrink-0 -rotate-90 aspect-square"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--container-high)" strokeWidth="16" />
        {segs.map((s, i) => (
          <circle
            key={DEMO_SPENDING[i].name}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={s.color}
            strokeWidth="16"
            strokeDasharray={`${s.len} ${C - s.len}`}
            strokeDashoffset={-s.offset}
          />
        ))}
      </svg>
      <ul className="flex min-w-0 flex-1 flex-col gap-1.5 text-[12px]">
        {DEMO_SPENDING.map((d, i) => (
          <li key={d.name} className="flex min-w-0 items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5">
              <i
                style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                className="h-2 w-2 shrink-0 rounded-full"
              />
              <span className="truncate">{d.name}</span>
            </span>
            <span className="shrink-0 tabular-nums text-[var(--text-muted)]">
              {Math.round((d.value / DEMO_SPENDING_TOTAL) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileGoalsCard() {
  const tasks = [
    { label: "Boire 2L d'eau", done: true },
    { label: "Lire 15 pages", done: false },
  ];

  return (
    <article className={MOBILE_CARD}>
      <CardHeader Icon={Target} title="Objectifs" right={`${GOALS_DONE}/${GOALS_TOTAL}`} />

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[34px] leading-[38px] tabular-nums">{GOALS_PERCENT}%</p>
          <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-muted)]">
            objectifs atteints aujourd'hui
          </p>
        </div>

        <div className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
          <svg className="h-full w-full" viewBox="0 0 112 112" aria-hidden="true">
            <circle
              cx="56"
              cy="56"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="9"
              stroke="var(--bar-track)"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              stroke="var(--accent-primary)"
              strokeDasharray={RING_LENGTH}
              initial={{ strokeDashoffset: RING_LENGTH }}
              whileInView={{ strokeDashoffset: RING_LENGTH * (1 - GOALS_RATIO) }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, delay: 0.2, ease: EASE_SMOOTH }}
              transform="rotate(-90 56 56)"
            />
          </svg>
          <Target className="absolute h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        </div>
      </div>

      <ul className="flex flex-col gap-1.5">
        {tasks.map((task) => (
          <li
            key={task.label}
            className="flex items-center gap-2 rounded-[14px] bg-[var(--container-high)] px-3 py-2 text-[13px]"
          >
            {task.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
            )}
            <span className={`min-w-0 truncate ${task.done ? "line-through opacity-70" : ""}`}>
              {task.label}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function MobileWeekCard() {
  return (
    <article className={MOBILE_CARD}>
      <CardHeader Icon={CalendarDays} title="Semaine" right="3/4 aujourd'hui" />
      <div>
        <p className="text-[34px] leading-[38px] tabular-nums">{DEMO_WEEK_AVG}%</p>
        <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-muted)]">
          de tes actions quotidiennes réalisées cette semaine
        </p>
      </div>
      <div className="min-h-[72px] flex-1">
        <MiniBars />
      </div>
    </article>
  );
}

function MobileBalanceCard() {
  return (
    <article className={MOBILE_CARD}>
      <CardHeader Icon={Wallet} title="Solde" right="+15 % · 7 jours" />
      <div>
        <p className="whitespace-nowrap text-[32px] leading-[36px] tabular-nums">
          {formatDa(DEMO_BALANCE[DEMO_BALANCE.length - 1])}{" "}
          <span className="text-[16px] opacity-60">Da</span>
        </p>
        <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-muted)]">
          solde actuel · +1 500 Da sur 7 jours
        </p>
      </div>
      <div className="min-h-[72px] flex-1">
        <MiniLine values={DEMO_BALANCE} />
      </div>
    </article>
  );
}

function MobileSpendingCard() {
  return (
    <article className={MOBILE_CARD}>
      <CardHeader Icon={PieChart} title="Dépenses" right="4 catégories" />
      <div>
        <p className="whitespace-nowrap text-[32px] leading-[36px] tabular-nums">
          {formatDa(DEMO_SPENDING_TOTAL)}{" "}
          <span className="text-[16px] opacity-60">Da</span>
        </p>
        <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-muted)]">
          dépensés ce mois-ci · surtout en Alimentation
        </p>
      </div>
      <div className="min-h-[80px] flex-1">
        <MiniDonut />
      </div>
    </article>
  );
}

function MobileStreakCard() {
  return (
    <article className={MOBILE_CARD}>
      <CardHeader Icon={Flame} title="Série" right="fait aujourd'hui" />
      <div>
        <p className="text-[34px] leading-[38px] tabular-nums">12j</p>
        <p className="mt-1 text-[13px] leading-[18px] text-[var(--text-muted)]">
          jours d'affilée avec au moins une action
        </p>
      </div>
      <div className="flex items-end justify-between" aria-label="Activité des 7 derniers jours">
        {DAYS_SHORT.map((day, index) => (
          <div key={index} className="flex flex-col items-center gap-1.5">
            <span className="h-7 w-7 rounded-full bg-[var(--accent-primary)]" />
            <span className="text-[11px] leading-none text-[var(--text-muted)]">{day}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

function MobileAlertCard() {
  return (
    <article
      className={`flex w-full flex-col justify-center gap-5 rounded-[28px] p-6 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] ${MOBILE_FEATURE_H}`}
    >
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--hero-badge-bg)] px-3 py-1 text-[13px] text-[var(--hero-badge-text)]">
        <BellRing className="h-4 w-4" aria-hidden="true" />
        Alertes
      </span>
      <div>
        <h3 className="text-[24px] leading-[31px]">Notifications sous forme d'alertes</h3>
        <p className="mt-3 text-[14px] leading-[21px] text-[var(--hero-muted)]">
          Reçois au bon moment les objectifs à venir, tes dépenses et ta découverte du jour.
        </p>
      </div>
    </article>
  );
}

function MobileFeatureCard({ Icon, title, text }) {
  return (
    <article
      className={`flex w-full flex-col justify-between rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-6 text-center [box-shadow:var(--hero-shadow)] ${MOBILE_FEATURE_H}`}
    >
      <span className="mx-auto inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-[var(--container-high)] text-[var(--accent-primary)]">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-[22px] leading-[28px]">{title}</h3>
        <p className="mt-2 text-[15px] leading-[22px] text-[var(--text-muted)]">
          {text}
        </p>
      </div>
    </article>
  );
}
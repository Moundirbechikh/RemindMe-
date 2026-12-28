import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Flame,
  Layers,
  Pencil,
  PieChart,
  Plus,
  Target,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import { useTheme } from "../context/ThemeContext";
import { useUserData } from "../context/UserDataContext";
import SidebarNav from "./SidebarNav";
import { getDashboardLayout, getFactOfDay, saveDashboardLayout } from "../services/appsScriptApi";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const RING_RADIUS = 40;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/* Largeur moyenne d'un caractère en "em" pour Righteous (large) : sert à
   calculer la plus grande police qui tient dans la largeur disponible. */
const CHAR_W = 0.66;

/* Hauteur commune des champs et boutons de formulaire dans les widgets */
const FORM_H = 36;

/* Espace entre widgets (lignes, colonnes empilées) : valeur unique pour que
   la hauteur d'une pile soit calculable exactement. */
const GRID_GAP = 12;

/* Marge réservée dans une ligne pour le cadre du mode édition (bordure + padding) :
   on calcule toujours avec elle pour que rien ne bouge quand on active le crayon. */
const ROW_PAD = 20;

const FACT_REFRESH_INTERVAL_MS = 2 * 60 * 1000;
const FACT_FALLBACK = "L'information du jour sera bientôt disponible.";

const DAYS_LONG = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

/* Mêmes couleurs que le graphique « Où part ton argent ? » de la page Solde */
const CHART_COLORS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--container-soft)",
  "var(--pending-text)",
  "var(--hero-ring-fill)",
  "var(--text-muted)",
];

function DashboardLoadingScreen({ logo, icon }) {
  const [showLogo, setShowLogo] = useState(true);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setShowLogo((current) => !current);
    }, 1200);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        role="status"
        aria-label="Préparation de ton espace RemindMe"
        className="fixed inset-0 z-100 flex min-h-dvh items-center justify-center bg-white text-slate-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: EASE_SMOOTH }}
      >
        <div className="flex flex-col items-center gap-7">
          <div className="flex h-32 w-[min(72vw,360px)] items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={showLogo ? "logo" : "icon"}
                src={showLogo ? logo : icon}
                alt="RemindMe!"
                className={showLogo ? "h-24 w-full object-contain" : "h-24 w-24 object-contain"}
                initial={{ opacity: 0, scale: 0.8, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.9, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              />
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium tracking-wide text-slate-600">Préparation de ton espace...</p>
            <motion.span
              aria-hidden="true"
              className="h-1 w-12 origin-left rounded-full bg-slate-300"
              animate={{ scaleX: [0.35, 1, 0.35], opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}

/* Bornes Min / Max très compactes dès 105x105px pour loger 2 à 3 widgets sur une même ligne.
   Chaque widget est relié à une page : Objectifs, Solde ou Alertes. */
const WIDGET_SPECS = {
  goals: {
    type: "goals",
    title: "Objectifs du jour",
    subtitle: "Progression & liste · page Objectifs",
    Icon: Target,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 560,
    defaultW: 140,
    defaultH: 140,
  },
  week: {
    type: "week",
    title: "Rythme de la semaine",
    subtitle: "Actions réalisées jour par jour · page Objectifs",
    Icon: CalendarDays,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 210,
  },
  streak: {
    type: "streak",
    title: "Série active",
    subtitle: "Jours d'affilée avec une action · page Objectifs",
    Icon: Flame,
    minW: 105,
    maxW: 720,
    minH: 105,
    maxH: 340,
    defaultW: 140,
    defaultH: 130,
  },
  budget: {
    type: "budget",
    title: "Budget & Solde",
    subtitle: "Excédent du mois & ajout rapide · page Solde",
    Icon: TrendingUp,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 140,
    defaultH: 140,
  },
  balance: {
    type: "balance",
    title: "Évolution du solde",
    subtitle: "Solde des 7 derniers jours · page Solde",
    Icon: Wallet,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 210,
  },
  flow: {
    type: "flow",
    title: "Entrées & sorties",
    subtitle: "Comparaison sur 7 jours · page Solde",
    Icon: BarChart3,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 210,
  },
  spending: {
    type: "spending",
    title: "Dépenses par catégorie",
    subtitle: "Où part ton argent ce mois-ci · page Solde",
    Icon: PieChart,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 210,
  },
  alerts: {
    type: "alerts",
    title: "Alertes utiles",
    subtitle: "Rappels automatiques · page Alertes",
    Icon: BellRing,
    minW: 115,
    maxW: 1120,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 150,
  },
};

const CATALOG_LIST = Object.values(WIDGET_SPECS);

/* Structure du tableau :
   rows  → lignes (côte à côte, centrées)
   cells → colonnes d'une ligne
   items → widgets empilés verticalement dans une colonne

   Exemple de la maquette : 1 ligne, 2 colonnes
   - colonne 1 : 2 widgets carrés empilés
   - colonne 2 : 1 widget vertical (il prend automatiquement la hauteur de la pile)
*/
const INITIAL_ROWS = [
  {
    id: "row-1",
    cells: [
      {
        id: "cell-1",
        items: [{ id: "w-goals", type: "goals", width: 145, height: 145 }],
      },
      {
        id: "cell-2",
        items: [{ id: "w-budget", type: "budget", width: 145, height: 145 }],
      },
    ],
  },
  {
    id: "row-2",
    cells: [
      {
        id: "cell-3",
        items: [{ id: "w-week", type: "week", width: 320, height: 210 }],
      },
    ],
  },
  {
    id: "row-3",
    cells: [
      {
        id: "cell-4",
        items: [{ id: "w-balance", type: "balance", width: 320, height: 210 }],
      },
    ],
  },
  {
    id: "row-4",
    cells: [
      {
        id: "cell-5",
        items: [{ id: "w-alerts", type: "alerts", width: 320, height: 150 }],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Utilitaires                                                        */
/* ------------------------------------------------------------------ */

function formatUsername(userEmail) {
  if (!userEmail) return "Moundir";
  const raw = userEmail.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  if (!raw) return "Moundir";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function toKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function fmt(value) {
  return Math.round(value).toLocaleString("fr-FR");
}

/* Plus grande taille de police (px) qui tient dans availW sans déborder */
function fitFont(text, availW, maxPx, minPx = 12, extraEm = 0) {
  const em = Math.max(1, String(text).length) * CHAR_W + extraEm;
  return clamp(Math.floor(availW / em), minPx, maxPx);
}

/* Toutes les mesures typographiques et d'espacement d'un widget,
   déduites de sa largeur et de sa hauteur.
   La taille du texte grandit doucement (×1.55 maximum) pour rester
   raisonnable même sur un très grand widget. */
function getMetrics(width, height, isPreview) {
  if (isPreview) {
    return {
      mini: false,
      medium: false,
      large: false,
      pad: 16,
      gap: 10,
      hero: 30,
      label: 12,
      body: 13,
      ring: 54,
    };
  }

  const raw = Math.min(width / 190, height / 150);
  const fs = raw <= 1 ? clamp(raw, 0.82, 1) : Math.min(1.55, 1 + (raw - 1) * 0.38);

  /* "Mini" = petit carré ou bande très basse. Un widget haut et étroit
     garde son contenu complet. */
  const mini = height <= 145 || (width <= 155 && height <= 175);
  const medium = !mini && (width >= 250 || height >= 210);
  const large = !mini && width >= 360 && height >= 230;

  return {
    mini,
    medium,
    large,
    pad: mini ? 8 : clamp(Math.round(12 + fs * 4), 14, 22),
    gap: mini ? 4 : clamp(Math.round(6 + fs * 3), 8, 12),
    hero: Math.min(Math.round(26 * fs), Math.round(height * 0.26), 42),
    label: clamp(Math.round(11 * fs), 10, 15),
    body: clamp(Math.round(12 * fs), 11, 16),
    ring: clamp(Math.round(46 * fs), 44, 76),
  };
}

/* ---- Structure lignes / colonnes ---- */

function cellWidth(cell) {
  return Math.max(...cell.items.map((it) => it.width));
}

function cellHeight(cell) {
  return (
    cell.items.reduce((sum, it) => sum + it.height, 0) +
    GRID_GAP * (cell.items.length - 1)
  );
}

/* Hauteur de la plus haute pile (colonne de 2+ widgets) d'une ligne, 0 s'il n'y en a pas */
function rowStackHeight(row) {
  return row.cells.reduce(
    (max, cell) => (cell.items.length > 1 ? Math.max(max, cellHeight(cell)) : max),
    0
  );
}

/* Largeur minimale (en dessous de laquelle les widgets ne peuvent plus rétrécir) d'une ligne */
function rowMinWidth(row) {
  const mins = row.cells.map((c) =>
    Math.max(
      ...c.items.map((it) => (WIDGET_SPECS[it.type] || WIDGET_SPECS.goals).minW)
    )
  );
  return mins.reduce((a, b) => a + b, 0) + GRID_GAP * (row.cells.length - 1);
}

/* Fait rentrer une ligne dans la largeur disponible en rétrécissant les colonnes
   (proportionnellement à leur marge avant leur taille minimale).
   → autant de colonnes qu'on veut, même sur téléphone, tant que les minimums tiennent. */
function fitRowToWidth(row, availW) {
  const gaps = GRID_GAP * (row.cells.length - 1);
  const widths = row.cells.map(cellWidth);
  const total = widths.reduce((a, b) => a + b, 0) + gaps;
  if (total <= availW) return row;

  const mins = row.cells.map((c) =>
    Math.max(
      ...c.items.map((it) => (WIDGET_SPECS[it.type] || WIDGET_SPECS.goals).minW)
    )
  );
  if (mins.reduce((a, b) => a + b, 0) + gaps > availW) return row;

  const excess = total - availW;
  const slack = widths.reduce((s, w, i) => s + (w - mins[i]), 0);
  const ratio = slack > 0 ? Math.min(1, excess / slack) : 0;
  const nextWidths = widths.map((w, i) =>
    Math.floor(w - (w - mins[i]) * ratio)
  );

  return {
    ...row,
    cells: row.cells.map((c, i) => ({
      ...c,
      items: c.items.map((it) => ({ ...it, width: nextWidths[i] })),
    })),
  };
}

function pruneRows(rows) {
  return rows
    .map((r) => ({ ...r, cells: r.cells.filter((c) => c.items.length > 0) }))
    .filter((r) => r.cells.length > 0);
}

function removeFromRows(rows, id) {
  return pruneRows(
    rows.map((r) => ({
      ...r,
      cells: r.cells.map((c) => ({
        ...c,
        items: c.items.filter((it) => it.id !== id),
      })),
    }))
  );
}

function findInRows(rows, id) {
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < rows[r].cells.length; c += 1) {
      const i = rows[r].cells[c].items.findIndex((it) => it.id === id);
      if (i >= 0) return { rowIdx: r, cellIdx: c, itemIdx: i };
    }
  }
  return null;
}

/* Zone visée pendant un glisser-déposer sur un widget :
   bord gauche / droit / haut / bas, ou centre (= échange) */
function getDropZone(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / Math.max(1, rect.width);
  const fy = (e.clientY - rect.top) / Math.max(1, rect.height);
  const [zone, dist] = [
    ["left", fx],
    ["right", 1 - fx],
    ["top", fy],
    ["bottom", 1 - fy],
  ].reduce((a, b) => (b[1] < a[1] ? b : a));
  return dist <= 0.28 ? zone : "center";
}

function zoneOverlayStyle(zone) {
  const inset = 4;
  switch (zone) {
    case "left":
      return { left: inset, top: inset, bottom: inset, width: `calc(50% - ${inset}px)` };
    case "right":
      return { right: inset, top: inset, bottom: inset, width: `calc(50% - ${inset}px)` };
    case "top":
      return { top: inset, left: inset, right: inset, height: `calc(50% - ${inset}px)` };
    case "bottom":
      return { bottom: inset, left: inset, right: inset, height: `calc(50% - ${inset}px)` };
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Graphiques SVG (aucune dépendance, dimensions exactes du widget)    */
/* ------------------------------------------------------------------ */

/* Initiales si les jours ne tiennent pas en entier */
function axisLabels(labels, slot, font) {
  return slot >= font * 2.8 ? labels : labels.map((l) => l.charAt(0));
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

/* Barres de la semaine : % d'actions quotidiennes réalisées, jour par jour */
function WeekBars({ w, h, values, labels, titles, todayIdx, font, avg, showAvg }) {
  const n = values.length;
  const slot = w / n;
  const lab = axisLabels(labels, slot, font);
  const labelH = font + 8;
  const top = 2;
  const plotH = Math.max(12, h - labelH - top);
  const bw = clamp(slot * 0.58, 8, 36);
  const r = Math.min(bw / 2, 8);
  const avgY = top + plotH * (1 - avg / 100);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full"
      role="img"
      aria-label="Part des actions quotidiennes réalisées, jour par jour cette semaine"
    >
      {values.map((v, i) => {
        const x = i * slot + (slot - bw) / 2;
        const bh = v === null ? 0 : Math.max(4, (plotH * v) / 100);
        return (
          <g key={labels[i] + i}>
            <rect
              x={x}
              y={top}
              width={bw}
              height={plotH}
              rx={r}
              fill="var(--container-high)"
            />
            {v !== null ? (
              <rect
                x={x}
                y={top + plotH - bh}
                width={bw}
                height={bh}
                rx={r}
                fill="var(--accent-primary)"
                opacity={i === todayIdx ? 1 : 0.45}
              >
                <title>{`${labels[i]} : ${v}% (${titles[i]})`}</title>
              </rect>
            ) : null}
            <text
              x={i * slot + slot / 2}
              y={h - 2}
              textAnchor="middle"
              fontSize={font}
              fill={i === todayIdx ? "var(--accent-primary)" : "var(--text-muted)"}
            >
              {lab[i]}
            </text>
          </g>
        );
      })}
      {showAvg && plotH >= 60 ? (
        <line
          x1="0"
          x2={w}
          y1={avgY}
          y2={avgY}
          stroke="var(--text-muted)"
          strokeOpacity="0.55"
          strokeDasharray="3 4"
        />
      ) : null}
    </svg>
  );
}

/* Courbe avec aire dégradée (évolution du solde) */
function LineArea({ w, h, values, labels, font }) {
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const n = values.length;
  if (n < 2) return null;

  const padX = 14;
  const labelH = font + 8;
  const y0 = 10;
  const y1 = Math.max(y0 + 12, h - labelH - 2);
  const hiRaw = Math.max(...values);
  const loRaw = Math.min(...values);
  const range = hiRaw - loRaw || Math.max(1, Math.abs(hiRaw) * 0.1);
  const lo = loRaw - range * 0.15;
  const hi = hiRaw + range * 0.15;
  const xAt = (i) => padX + (i * (w - padX * 2)) / Math.max(1, n - 1);
  const yAt = (v) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const pts = values.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const line = smoothPath(pts, y0, y1);
  const last = pts[pts.length - 1];
  const area = `${line} L${last.x.toFixed(1)},${y1} L${pts[0].x.toFixed(1)},${y1} Z`;
  const lab = axisLabels(labels, (w - padX * 2) / (n - 1), font);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full"
      role="img"
      aria-label="Évolution du solde sur les 7 derniers jours"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0.32 }} />
          <stop offset="100%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {h >= 90
        ? [y0, (y0 + y1) / 2, y1].map((y) => (
            <line
              key={y}
              x1="0"
              x2={w}
              y1={y}
              y2={y}
              stroke="var(--border-color)"
              strokeOpacity="0.7"
              strokeDasharray="3 4"
            />
          ))
        : null}
      <path d={area} fill={`url(#${gid})`} />
      <path
        d={line}
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === n - 1 ? 0 : 2.5} fill="var(--accent-primary)">
          <title>{`${labels[i]} : ${fmt(values[i])} Da`}</title>
        </circle>
      ))}
      <circle
        cx={last.x}
        cy={last.y}
        r="5"
        fill="var(--accent-primary)"
        stroke="var(--card-bg, #FFFFFF)"
        strokeWidth="2.5"
      />
      {lab.map((l, i) => (
        <text
          key={i}
          x={i === 0 ? 2 : i === n - 1 ? w - 2 : xAt(i)}
          y={h - 2}
          textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
          fontSize={font}
          fill={i === n - 1 ? "var(--accent-primary)" : "var(--text-muted)"}
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

/* Barres jumelées : entrées (couleur d'accent) et sorties (grisé) */
function GroupedBars({ w, h, ins, outs, labels, font }) {
  const n = ins.length;
  const slot = w / n;
  const lab = axisLabels(labels, slot, font);
  const labelH = font + 8;
  const top = 2;
  const plotH = Math.max(12, h - labelH - top);
  const maxV = Math.max(1, ...ins, ...outs);
  const bw = clamp(slot * 0.26, 5, 16);
  const gap = 3;
  const r = Math.min(bw / 2, 5);
  const bar = (value, x, color, name, i) => {
    if (value <= 0) return null;
    const bh = Math.max(3, (plotH * value) / maxV);
    return (
      <rect
        x={x}
        y={top + plotH - bh}
        width={bw}
        height={bh}
        rx={r}
        fill={color}
        opacity={i === n - 1 ? 1 : 0.75}
      >
        <title>{`${labels[i]} · ${name} : ${fmt(value)} Da`}</title>
      </rect>
    );
  };

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full"
      role="img"
      aria-label="Entrées et sorties d'argent sur les 7 derniers jours"
    >
      <line
        x1="0"
        x2={w}
        y1={top + plotH}
        y2={top + plotH}
        stroke="var(--border-color)"
      />
      {ins.map((value, i) => {
        const cx = slot * i + slot / 2;
        return (
          <g key={labels[i] + i}>
            {bar(value, cx - bw - gap / 2, "var(--accent-primary)", "Entrées", i)}
            {bar(outs[i], cx + gap / 2, "var(--text-muted)", "Sorties", i)}
            <text
              x={cx}
              y={h - 2}
              textAnchor="middle"
              fontSize={font}
              fill={i === n - 1 ? "var(--accent-primary)" : "var(--text-muted)"}
            >
              {lab[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* Anneau de répartition des dépenses (même palette que la page Solde) */
function Donut({ w, h, data, total, font }) {
  if (!data.length) {
    return (
      <div
        style={{ width: w, height: h, fontSize: font }}
        className="flex items-center justify-center text-center text-[var(--text-muted)]"
      >
        Aucune dépense enregistrée ce mois-ci.
      </div>
    );
  }

  const size = Math.max(40, Math.min(w, h));
  const showLegend = w - size >= 96;
  const C = 2 * Math.PI * 40;
  let acc = 0;
  const segs = data.map((d, i) => {
    const frac = total ? d.value / total : 0;
    const len = Math.max(0, frac * C - (data.length > 1 ? 1.5 : 0));
    const seg = { len, offset: acc, color: CHART_COLORS[i % CHART_COLORS.length] };
    acc += frac * C;
    return seg;
  });

  return (
    <div
      style={{ width: w, height: h, gap: 12 }}
      className="flex items-center justify-center"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="shrink-0 -rotate-90"
        role="img"
        aria-label="Répartition des dépenses du mois par catégorie"
      >
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="var(--container-high)"
          strokeWidth="16"
        />
        {segs.map((s, i) =>
          s.len > 0 ? (
            <circle
              key={data[i].name}
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${s.len} ${C - s.len}`}
              strokeDashoffset={-s.offset}
            >
              <title>{`${data[i].name} : ${fmt(data[i].value)} Da`}</title>
            </circle>
          ) : null
        )}
      </svg>

      {showLegend ? (
        <ul
          style={{ fontSize: font, gap: Math.max(4, Math.round(font * 0.5)) }}
          className="flex min-w-0 flex-1 flex-col"
        >
          {data.slice(0, 4).map((d, i) => (
            <li key={d.name} className="flex min-w-0 items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <i
                  style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                  className="h-2 w-2 shrink-0 rounded-full"
                />
                <span className="truncate">{d.name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-[var(--text-muted)]">
                {total ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* Mini courbe pour les petits widgets */
function Sparkline({ w, h, values }) {
  if (!values || values.length < 2) return null;
  const pad = 3;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const pts = values.map((v, i) => ({
    x: pad + (i * (w - pad * 2)) / (values.length - 1),
    y: h - pad - ((v - lo) / range) * (h - pad * 2),
  }));
  const last = pts[pts.length - 1];

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block max-w-full" aria-hidden="true">
      <path
        d={smoothPath(pts, 0, h)}
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx={last.x} cy={last.y} r="2.8" fill="var(--accent-primary)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Petits composants de présentation                                  */
/* ------------------------------------------------------------------ */

function Badge({ Icon, children, tone = "light", size = 11 }) {
  const tones = {
    dark: "bg-[var(--hero-badge-bg)] text-[var(--hero-badge-text)]",
    light: "bg-[var(--container-high)] text-[var(--accent-primary)]",
    warm: "bg-[var(--pending-bg)] text-[var(--pending-text)]",
  };

  return (
    <span
      style={{
        fontSize: size,
        paddingInline: Math.round(size * 0.75),
        paddingBlock: Math.round(size * 0.3),
      }}
      className={`inline-flex w-fit shrink-0 items-center gap-[0.4em] rounded-full leading-none ${tones[tone]}`}
    >
      <Icon style={{ width: size + 1, height: size + 1 }} aria-hidden="true" />
      {children}
    </span>
  );
}

/* Widget au format minimum : valeur centrée + petite phrase qui l'explique */
function MiniValue({
  size,
  caption = null,
  captionSize = 10,
  icon = null,
  extra = null,
  children,
}) {
  return (
    <div
      style={{ gap: 3 }}
      className="flex h-full w-full flex-col items-center justify-center text-center"
    >
      {icon}
      <p
        style={{ fontSize: size, lineHeight: 1 }}
        className="max-w-full whitespace-nowrap tabular-nums tracking-tight"
      >
        {children}
      </p>
      {caption ? (
        <p
          style={{ fontSize: captionSize, lineHeight: 1.2 }}
          className="line-clamp-2 max-w-full break-words opacity-70"
        >
          {caption}
        </p>
      ) : null}
      {extra}
    </div>
  );
}

function Unit({ children }) {
  return (
    <span className="ml-[0.2em] text-[0.5em] tracking-normal opacity-60">
      {children}
    </span>
  );
}

/* Poignée d'angle discrète (deux traits diagonaux) */
function CornerGrip({ className = "" }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 3 3 11M11 7.5 7.5 11"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function DashboardPage({ userEmail, firstName, token, onLogoutClick }) {
  const { theme: themeKey, toggleTheme, canSwitchTheme } = useTheme();
  const { goals: storedGoals, transactions, loading: dataLoading, error: dataError, updateGoal, addGoal, addTransaction } = useUserData();

  /* Données métiers partagées entre les pages et chargées depuis le compte connecté */
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [addingQuickGoal, setAddingQuickGoal] = useState(false);
  const [addingQuickTransaction, setAddingQuickTransaction] = useState(false);
  const [dailyFact, setDailyFact] = useState("");
  const [factError, setFactError] = useState("");
  const [factLoading, setFactLoading] = useState(true);

  /* État des lignes, du bloc Bonjour modulable sur desktop, et de l'édition */
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [headerDesktopWidgets, setHeaderDesktopWidgets] = useState([]); // widgets placés à droite du Bonjour sur desktop
  const [layoutReady, setLayoutReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const [editMode, setEditMode] = useState(false);
  const [catalogScreenOpen, setCatalogScreenOpen] = useState(false);
  const [draggedMeta, setDraggedMeta] = useState(null); // { widgetId, source: "row" | "headerRight", rowId? }
  const [dragOverTarget, setDragOverTarget] = useState(null); // { widgetId, zone } | { rowId } | { zone: "headerRight" }
  const [resizingId, setResizingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const [showFullLogoDesktop, setShowFullLogoDesktop] = useState(false);
  const boardRef = useRef(null);

  const pushNotice = (text, tone = "info") => {
    setNotice({ id: Date.now(), text, tone });
  };

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    let fetchingFact = false;

    const refreshFact = async (forceNew = false) => {
      if (fetchingFact) return;
      fetchingFact = true;
      try {
        const fact = await getFactOfDay(token, { forceNew });
        if (!active) return;
        setDailyFact(fact);
        setFactError("");
      } catch (error) {
        if (!active) return;
        setFactError(error.message || "Impossible de charger l'information du jour.");
        if (/session expirée/i.test(error.message || "")) onLogoutClick?.();
      } finally {
        if (active) setFactLoading(false);
        fetchingFact = false;
      }
    };

    refreshFact();
    const interval = window.setInterval(() => refreshFact(true), FACT_REFRESH_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [token, onLogoutClick]);

  useEffect(() => {
    let cancelled = false;

    const loadLayout = async () => {
      try {
        const result = await getDashboardLayout(token);
        if (cancelled) return;

        const saved = result.layout;
        const valid = saved
          && Array.isArray(saved.rows)
          && Array.isArray(saved.headerDesktopWidgets)
          && saved.rows.every((row) => row && Array.isArray(row.cells)
            && row.cells.every((cell) => cell && Array.isArray(cell.items)
              && cell.items.every((item) => item && typeof item.id === "string"
                && WIDGET_SPECS[item.type]
                && Number.isFinite(item.width) && Number.isFinite(item.height))))
          && saved.headerDesktopWidgets.every((item) => item && typeof item.id === "string"
            && WIDGET_SPECS[item.type]
            && Number.isFinite(item.width) && Number.isFinite(item.height));

        if (valid) {
          setRows(saved.rows);
          setHeaderDesktopWidgets(saved.headerDesktopWidgets);
        } else if (saved) {
          setNotice({ id: Date.now(), text: "La disposition sauvegardée est invalide. La disposition par défaut est utilisée.", tone: "warn" });
        }

        setLayoutReady(true);
      } catch (error) {
        if (cancelled) return;
        setNotice({ id: Date.now(), text: error.message || "Impossible de charger la disposition.", tone: "warn" });
        if (/session expirée/i.test(error.message || "")) onLogoutClick?.();
        setLayoutReady(true);
      }
    };

    if (token) loadLayout();
    return () => { cancelled = true; };
  }, [token, onLogoutClick]);

  useEffect(() => {
    if (!token || !layoutReady) return undefined;

    const timer = window.setTimeout(async () => {
      try {
        await saveDashboardLayout(token, {
          version: 1,
          rows,
          headerDesktopWidgets,
        });
      } catch (error) {
        setNotice({ id: Date.now(), text: error.message || "Impossible de sauvegarder la disposition.", tone: "warn" });
        if (/session expirée/i.test(error.message || "")) onLogoutClick?.();
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [token, layoutReady, rows, headerDesktopWidgets, onLogoutClick]);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const t = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowFullLogoDesktop(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;
   const username = firstName || formatUsername(userEmail);

  /* ---------------- Dates ---------------- */
  const currentDate = new Date();
  const currentDateKey = toKey(currentDate);
  const weekStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekKeys = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return toKey(date);
  });
  const todayIdx = (currentDate.getDay() + 6) % 7;
  const monthPrefix = currentDateKey.slice(0, 7);

  /* Les 7 derniers jours (aujourd'hui inclus) : utilisés par les graphiques du solde */
  const last7 = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    date.setDate(date.getDate() - 6 + index);
    return { key: toKey(date), label: DAYS_LONG[(date.getDay() + 6) % 7] };
  });

  /* ---------------- Objectifs & alertes ---------------- */
  const getPeriodCount = (goal) => {
    if (goal.frequency === "once") return Number(Boolean(goal.done));
    const keys = goal.frequency === "weekly"
      ? weekKeys
      : goal.frequency === "monthly"
        ? Object.keys(goal.logs || {}).filter((key) => key.startsWith(monthPrefix))
        : [currentDateKey];
    return keys.reduce((total, key) => total + (goal.logs?.[key] || 0), 0);
  };
  const goals = storedGoals.map((goal) => ({
    ...goal,
    done: getPeriodCount(goal) >= goal.target,
  }));
  const alerts = storedGoals.flatMap((goal) => {
    const count = getPeriodCount(goal);
    const remaining = Math.max(0, goal.target - count);
    const isCritical = goal.priority === "Critique" || goal.priority === "Haute";
    const periodLabel = goal.frequency === "weekly" ? "cette semaine" : goal.frequency === "monthly" ? "ce mois-ci" : "aujourd'hui";
    const reminders = [];

    if (goal.frequency !== "once" && remaining > 0) {
      reminders.push({
        id: `${goal.frequency}-${goal.id}-${currentDateKey}`,
        time: isCritical ? "Prioritaire" : goal.time || (goal.frequency === "daily" ? "Aujourd'hui" : goal.frequency === "weekly" ? "Cette semaine" : "Ce mois"),
        message: `${goal.title} : ${count}/${goal.target} réalisation${goal.target > 1 ? "s" : ""} validée${count > 1 ? "s" : ""}, ${remaining} restante${remaining > 1 ? "s" : ""} ${periodLabel}.`,
        priority: isCritical ? 0 : 1,
      });
    }

    if (goal.frequency === "once" && !goal.done && goal.deadline) {
      const [year, month, day] = goal.deadline.split("-").map(Number);
      const deadline = new Date(year, month - 1, day);
      const today = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      const remainingDays = Math.ceil((deadline - today) / 86400000);
      if (remainingDays <= 3) {
        reminders.push({
          id: `deadline-${goal.id}-${goal.deadline}`,
          time: remainingDays < 0 ? "En retard" : remainingDays === 0 ? "Aujourd'hui" : `Dans ${remainingDays} j`,
          message: `${goal.title} : ${remainingDays < 0 ? "échéance dépassée" : "échéance proche"}${isCritical ? " · objectif critique" : ""}.`,
          priority: remainingDays < 0 || isCritical ? 0 : 1,
        });
      }
    }

    return reminders;
  });
  alerts.sort((left, right) => left.priority - right.priority);
  const criticalAlerts = alerts.filter((alert) => alert.priority === 0).length;

  const doneCount = goals.filter((g) => g.done).length;
  const totalCount = goals.length;
  const ratio = totalCount > 0 ? doneCount / totalCount : 0;
  const percent = Math.round(ratio * 100);

  /* Rythme de la semaine : même calcul que le graphique de la page Objectifs
     (actions des habitudes quotidiennes, en % de l'objectif du jour) */
  const dailyGoals = storedGoals.filter((goal) => goal.frequency === "daily");
  const dailyTarget = dailyGoals.reduce((sum, goal) => sum + goal.target, 0);
  const actionsOn = (key) =>
    dailyGoals.reduce((sum, goal) => sum + (goal.logs?.[key] || 0), 0);
  const todayActions = actionsOn(currentDateKey);
  const weekActions = weekKeys.map((key, index) =>
    index > todayIdx ? null : actionsOn(key)
  );
  const weekSeries = weekActions.map((value) =>
    value === null
      ? null
      : dailyTarget
        ? Math.min(100, Math.round((value / dailyTarget) * 100))
        : 0
  );
  const weekElapsed = weekSeries.filter((value) => value !== null);
  const weekAvg = weekElapsed.length
    ? Math.round(weekElapsed.reduce((a, b) => a + b, 0) / weekElapsed.length)
    : 0;
  const weekTitles = weekActions.map((value) =>
    value === null ? "à venir" : `${value}/${dailyTarget} action${dailyTarget > 1 ? "s" : ""}`
  );

  /* Série : jours d'affilée avec au moins une réalisation (tous objectifs confondus).
     Si rien n'est encore fait aujourd'hui, on compte à partir d'hier. */
  const activeDays = new Set();
  storedGoals.forEach((goal) => {
    Object.entries(goal.logs || {}).forEach(([key, value]) => {
      if (value > 0) activeDays.add(key);
    });
    if (goal.doneDate) activeDays.add(goal.doneDate);
  });
  const todayActive = activeDays.has(currentDateKey);
  const streakCursor = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  if (!todayActive) streakCursor.setDate(streakCursor.getDate() - 1);
  let streakDays = 0;
  while (activeDays.has(toKey(streakCursor)) && streakDays < 3650) {
    streakDays += 1;
    streakCursor.setDate(streakCursor.getDate() - 1);
  }
  const streakDots = last7.map((day) => ({ ...day, active: activeDays.has(day.key) }));

  /* ---------------- Solde ---------------- */
  const balance = transactions.reduce((acc, item) => acc + item.amount, 0);
  const monthlyDelta = transactions
    .filter((item) => item.date?.startsWith(monthPrefix))
    .reduce((acc, item) => acc + item.amount, 0);

  const balanceAt = (key) =>
    transactions
      .filter((item) => (item.date || "") <= key)
      .reduce((sum, item) => sum + item.amount, 0);
  const balanceSeries = last7.map((day) => balanceAt(day.key));
  const balanceLabels = last7.map((day) => day.label);
  const balanceDelta = balanceSeries[6] - balanceSeries[0];
  const balancePct = balanceSeries[0]
    ? Math.round((balanceDelta / Math.abs(balanceSeries[0])) * 100)
    : 0;

  const flowIns = last7.map((day) =>
    transactions
      .filter((item) => item.date === day.key && item.amount > 0)
      .reduce((sum, item) => sum + item.amount, 0)
  );
  const flowOuts = last7.map((day) =>
    transactions
      .filter((item) => item.date === day.key && item.amount < 0)
      .reduce((sum, item) => sum - item.amount, 0)
  );
  const weekIn = flowIns.reduce((a, b) => a + b, 0);
  const weekOut = flowOuts.reduce((a, b) => a + b, 0);

  const categoryTotals = transactions
    .filter((item) => item.amount < 0 && (item.date || "").startsWith(monthPrefix))
    .reduce((result, item) => {
      const name = item.category || "Autre";
      return { ...result, [name]: (result[name] || 0) + Math.abs(item.amount) };
    }, {});
  const categoryData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const monthExpenseTotal = categoryData.reduce((sum, item) => sum + item.value, 0);

  /* Actions données */
  const toggleGoal = async (id) => {
    const goal = storedGoals.find((item) => item.id === String(id));
    if (!goal) return;
    let changes;
    if (goal.frequency === "once") {
      changes = { done: !goal.done, doneDate: !goal.done ? currentDateKey : "" };
    } else {
      const logs = { ...(goal.logs || {}) };
      const currentCount = logs[currentDateKey] || 0;
      const periodCount = getPeriodCount({ ...goal, logs });
      const nextCount = periodCount >= goal.target ? Math.max(0, currentCount - 1) : currentCount + 1;
      if (nextCount) logs[currentDateKey] = nextCount;
      else delete logs[currentDateKey];
      if (nextCount === currentCount) return;
      changes = { logs };
    }
    try { await updateGoal(goal.id, changes); } catch { /* Erreur affichée via dataError. */ }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (addingQuickGoal) return;
    const trimmed = newGoalTitle.trim();
    if (!trimmed) return;
    setAddingQuickGoal(true);
    try {
      await addGoal({
        title: trimmed,
        category: "Personnel",
        priority: "Normale",
        frequency: "once",
        target: 1,
        done: false,
        doneDate: "",
        logs: {},
        deadline: "",
        time: "",
      });
      setNewGoalTitle("");
    } catch {
      // L'échec est annoncé par la notification globale.
    } finally {
      setAddingQuickGoal(false);
    }
  };

  const handleAddTransaction = async (type) => {
    if (addingQuickTransaction) return;
    const numeric = Number(amountInput);
    if (!numeric || Number.isNaN(numeric) || numeric <= 0) return;
    const signed = type === "in" ? numeric : -numeric;
    setAddingQuickTransaction(true);
    try {
      await addTransaction({
        label: type === "in" ? "Entrée rapide" : "Dépense rapide",
        amount: signed,
        type,
        category: "Autre",
        date: currentDateKey,
      });
      setAmountInput("");
    } catch {
      // L'échec est annoncé par la notification globale.
    } finally {
      setAddingQuickTransaction(false);
    }
  };

  const getBoardWidth = () => {
    const el = boardRef.current;
    if (!el) return 960;
    return Math.max(220, el.getBoundingClientRect().width);
  };

  /* Ajoute un widget sur une nouvelle ligne */
  const addWidgetToBoard = (type, customSize = null) => {
    const spec = WIDGET_SPECS[type];
    if (!spec) return;

    const boardW = getBoardWidth();
    const reqW = customSize?.width ?? spec.defaultW;
    const reqH = customSize?.height ?? spec.defaultH;

    if (reqW > boardW + 16) {
      pushNotice(
        `Largeur (${reqW}px) supérieure à l'espace disponible (${Math.round(
          boardW
        )}px).`,
        "warn"
      );
      return;
    }

    const newItem = {
      id: `w-${type}-${Date.now()}`,
      type,
      width: clamp(reqW, spec.minW, Math.min(spec.maxW, boardW)),
      height: clamp(reqH, spec.minH, spec.maxH),
    };

    setRows((prev) => [
      ...prev,
      { id: uid("row"), cells: [{ id: uid("cell"), items: [newItem] }] },
    ]);

    pushNotice(`"${spec.title}" ajouté sur une nouvelle ligne.`, "info");
  };

  /* Supprime un widget (jamais le bloc Bonjour) */
  const removeWidgetFromBoard = (widgetId) => {
    setRows((prev) => removeFromRows(prev, widgetId));
    setHeaderDesktopWidgets((prev) => prev.filter((it) => it.id !== widgetId));
    pushNotice("Widget retiré.", "info");
  };

  /* Redimensionne un widget : droite/bas = agrandir, gauche/haut = rétrécir.
     - dans une pile, la largeur est commune à toute la colonne
     - un widget qui prend la hauteur de la pile ne change que de largeur */
  const startResizeWidget = (e, item, size) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();

    const spec = WIDGET_SPECS[item.type] || WIDGET_SPECS.goals;
    const startX = e.clientX;
    const startY = e.clientY;
    const baseW = size?.width ?? item.width;
    const baseH = size?.height ?? item.height;
    const stretched = !!size?.stretched;
    const boardW = getBoardWidth();

    /* Largeur maximale = place restante sur la ligne (les autres colonnes restent visibles) */
    const rowPos = findInRows(rows, item.id);
    let maxByRow = boardW;
    if (rowPos) {
      const row = rows[rowPos.rowIdx];
      const others = row.cells.reduce(
        (sum, c, i) => (i === rowPos.cellIdx ? sum : sum + cellWidth(c) + GRID_GAP),
        0
      );
      maxByRow = boardW - ROW_PAD - others;
    }

    let hitMsg = "";
    setResizingId(item.id);

    const onMove = (moveEv) => {
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;

      const rawW = Math.round(baseW + dx);
      const rawH = Math.round(baseH + dy);
      const effectiveMaxW = Math.min(spec.maxW, boardW, Math.max(spec.minW, maxByRow));

      const nextW = clamp(rawW, spec.minW, effectiveMaxW);
      const nextH = clamp(rawH, spec.minH, spec.maxH);

      if (rawW < spec.minW) {
        hitMsg = `Largeur min (${spec.minW}px) atteinte.`;
      } else if (rawW > effectiveMaxW) {
        hitMsg = `Largeur max (${effectiveMaxW}px) atteinte.`;
      } else if (!stretched && rawH < spec.minH) {
        hitMsg = `Hauteur min (${spec.minH}px) atteinte.`;
      } else if (!stretched && rawH > spec.maxH) {
        hitMsg = `Hauteur max (${spec.maxH}px) atteinte.`;
      } else {
        hitMsg = "";
      }

      setRows((prev) =>
        prev.map((r) => ({
          ...r,
          cells: r.cells.map((c) => {
            if (!c.items.some((it) => it.id === item.id)) return c;
            const isStack = c.items.length > 1;
            return {
              ...c,
              items: c.items.map((it) => {
                if (it.id === item.id) {
                  return {
                    ...it,
                    width: nextW,
                    height: stretched ? it.height : nextH,
                  };
                }
                if (isStack) {
                  const sp = WIDGET_SPECS[it.type] || WIDGET_SPECS.goals;
                  return { ...it, width: clamp(nextW, sp.minW, sp.maxW) };
                }
                return it;
              }),
            };
          }),
        }))
      );

      setHeaderDesktopWidgets((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, width: nextW, height: nextH } : it
        )
      );
    };

    const onUp = () => {
      setResizingId(null);
      if (hitMsg) pushNotice(hitMsg, "warn");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  /* Déplacement / échange de widgets */
  const handleWidgetDragStart = (e, widgetId, source, rowId = null) => {
    if (!editMode) {
      e.preventDefault();
      return;
    }
    setDraggedMeta({ widgetId, source, rowId });
    e.dataTransfer.setData("text/plain", widgetId);
    e.dataTransfer.effectAllowed = "move";
  };

  const resetDrag = () => {
    setDraggedMeta(null);
    setDragOverTarget(null);
  };

  const extractWidgetById = (id) => {
    const pos = findInRows(rows, id);
    if (pos) return rows[pos.rowIdx].cells[pos.cellIdx].items[pos.itemIdx];
    return headerDesktopWidgets.find((it) => it.id === id) || null;
  };

  /* Place `moving` contre un bord de `target` :
     - haut / bas  → il rejoint la colonne du widget (pile verticale)
     - gauche / droite → nouvelle colonne dans la même ligne (ou nouvelle ligne si ça ne tient pas) */
  const placeNextTo = (moving, target, zone) => {
    /* Cible dans la zone à droite du bloc Bonjour (desktop) */
    if (headerDesktopWidgets.some((it) => it.id === target.id)) {
      const before = zone === "left" || zone === "top";
      const rest = headerDesktopWidgets.filter((it) => it.id !== moving.id);
      const idx = rest.findIndex((it) => it.id === target.id);
      const next = [...rest];
      next.splice(before ? idx : idx + 1, 0, moving);
      setRows((prev) => removeFromRows(prev, moving.id));
      setHeaderDesktopWidgets(next);
      return;
    }

    const cleaned = removeFromRows(rows, moving.id);
    const pos = findInRows(cleaned, target.id);
    if (!pos) return;

    const next = cleaned.map((r) => ({
      ...r,
      cells: r.cells.map((c) => ({ ...c, items: [...c.items] })),
    }));
    const { rowIdx, cellIdx, itemIdx } = pos;
    const row = next[rowIdx];
    const cell = row.cells[cellIdx];

    const availW = getBoardWidth() - ROW_PAD;

    if (zone === "top" || zone === "bottom") {
      cell.items.splice(zone === "top" ? itemIdx : itemIdx + 1, 0, moving);
      next[rowIdx] = fitRowToWidth(row, availW);
      setRows(next);
    } else {
      const candidate = { ...row, cells: [...row.cells] };
      candidate.cells.splice(zone === "left" ? cellIdx : cellIdx + 1, 0, {
        id: uid("cell"),
        items: [moving],
      });

      if (rowMinWidth(candidate) <= availW) {
        /* Ça tient : les colonnes se serrent pour faire de la place */
        next[rowIdx] = fitRowToWidth(candidate, availW);
      } else {
        /* Même au minimum ça ne tient pas : nouvelle ligne */
        next.splice(rowIdx + 1, 0, {
          id: uid("row"),
          cells: [{ id: uid("cell"), items: [moving] }],
        });
      }
      setRows(next);
    }

    setHeaderDesktopWidgets((prev) => prev.filter((it) => it.id !== moving.id));
  };

  const handleDropOnWidget = (e, targetWidgetId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();

    const zone = getDropZone(e);
    const srcItem = extractWidgetById(draggedMeta.widgetId);
    const dstItem = extractWidgetById(targetWidgetId);

    if (!srcItem || !dstItem || srcItem.id === dstItem.id) {
      resetDrag();
      return;
    }

    if (zone === "center") {
      const swapFn = (it) => {
        if (it.id === srcItem.id) return dstItem;
        if (it.id === dstItem.id) return srcItem;
        return it;
      };

      setRows((prev) =>
        prev.map((r) => ({
          ...r,
          cells: r.cells.map((c) => ({ ...c, items: c.items.map(swapFn) })),
        }))
      );
      setHeaderDesktopWidgets((prev) => prev.map(swapFn));
      pushNotice("Widgets échangés.", "info");
    } else {
      placeNextTo(srcItem, dstItem, zone);
      pushNotice("Widget déplacé.", "info");
    }

    resetDrag();
  };

  /* Déposer dans une ligne existante (nouvelle colonne si la place le permet, sinon nouvelle ligne) */
  const handleDropOnRow = (e, targetRowId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();

    const movingItem = extractWidgetById(draggedMeta.widgetId);
    if (!movingItem) return;

    const targetRow = rows.find((r) => r.id === targetRowId);
    if (!targetRow) return;

    const alreadyInTarget = targetRow.cells.some((c) =>
      c.items.some((it) => it.id === movingItem.id)
    );
    if (alreadyInTarget) {
      resetDrag();
      return;
    }

    const availW = getBoardWidth() - ROW_PAD;
    const cleaned = removeFromRows(rows, movingItem.id);
    const cleanedTarget = cleaned.find((r) => r.id === targetRowId);
    const candidate = cleanedTarget
      ? {
          ...cleanedTarget,
          cells: [
            ...cleanedTarget.cells,
            { id: uid("cell"), items: [movingItem] },
          ],
        }
      : null;
    const fits = !!candidate && rowMinWidth(candidate) <= availW;
    let next;

    if (fits) {
      next = cleaned.map((r) =>
        r.id === targetRowId ? fitRowToWidth(candidate, availW) : r
      );
    } else {
      const idx = cleaned.findIndex((r) => r.id === targetRowId);
      next = [...cleaned];
      next.splice(Math.max(0, idx + 1), 0, {
        id: uid("row"),
        cells: [{ id: uid("cell"), items: [movingItem] }],
      });
    }

    setRows(next);
    setHeaderDesktopWidgets((prev) =>
      prev.filter((it) => it.id !== movingItem.id)
    );
    resetDrag();
  };

  /* Déposer à droite du bloc Bonjour sur desktop */
  const handleDropOnHeaderRightDesktop = (e) => {
    if (!editMode || !draggedMeta || !isDesktop) return;
    e.preventDefault();
    e.stopPropagation();

    const movingItem = extractWidgetById(draggedMeta.widgetId);
    if (!movingItem) return;

    if (headerDesktopWidgets.some((it) => it.id === movingItem.id)) {
      resetDrag();
      return;
    }

    setRows((prev) => removeFromRows(prev, movingItem.id));
    setHeaderDesktopWidgets((prev) => [...prev, movingItem]);

    resetDrag();
  };

  /* ---------------------------------------------------------------- */
  /*  Contenu d'un widget : toutes les tailles dérivent de width/height */
  /* ---------------------------------------------------------------- */
  const renderWidgetInner = (type, width, height, isPreview = false) => {
    const m = getMetrics(width, height, isPreview);
    const innerW = width - m.pad * 2;
    const canForm = !isPreview && m.medium && height >= 175 && width >= 210;

    /* Format minimum : valeur proportionnelle au plus petit côté (plafonnée) +
       une petite phrase d'explication dessous */
    const miniMax = clamp(Math.round(Math.min(width, height) * 0.27), 14, 36);
    const miniCap = clamp(Math.round(Math.min(width, height) * 0.095), 10, 13);
    const miniSize = (text, extraEm = 0) =>
      fitFont(text, innerW, miniMax, 14, extraEm);

    /* Gabarit commun des widgets-graphiques :
       - mini     → valeur + explication (+ mini courbe si la hauteur le permet)
       - large et bas → valeur à gauche, graphique à droite
       - sinon    → valeur puis graphique pleine largeur */
    const chartWidget = ({
      Icon,
      badge,
      right = null,
      heroText,
      unit = null,
      caption,
      miniCaption = null,
      spark = null,
      draw,
    }) => {
      const extraEm = unit ? 0.9 : 0;

      if (m.mini) {
        const sparkH = clamp(Math.round(height * 0.17), 18, 30);
        const showSpark =
          !isPreview && spark && spark.length > 1 && height >= 125 && width >= 120;
        return (
          <MiniValue
            size={miniSize(heroText, extraEm)}
            caption={miniCaption || caption}
            captionSize={miniCap}
            extra={showSpark ? <Sparkline w={innerW} h={sparkH} values={spark} /> : null}
          >
            {heroText}
            {unit ? <Unit>{unit}</Unit> : null}
          </MiniValue>
        );
      }

      const headerH = Math.round(m.label * 1.8);
      const header = (
        <div className="flex items-center justify-between gap-2">
          <Badge Icon={Icon} size={m.label}>
            {badge}
          </Badge>
          {right}
        </div>
      );
      const heroBlock = (heroSize, maxLines) => (
        <div className="min-w-0">
          <p
            style={{ fontSize: heroSize, lineHeight: 1 }}
            className="whitespace-nowrap tabular-nums tracking-tight"
          >
            {heroText}
            {unit ? <Unit>{unit}</Unit> : null}
          </p>
          <p
            style={{
              fontSize: m.label,
              lineHeight: 1.25,
              marginTop: Math.round(m.label * 0.4),
            }}
            className={`text-[var(--text-muted)] ${
              maxLines >= 3 ? "line-clamp-3" : "line-clamp-2"
            }`}
          >
            {caption}
          </p>
        </div>
      );

      /* Large et bas : valeur à gauche, graphique à droite */
      if (!isPreview && width >= 250 && height < 200) {
        const leftW = clamp(Math.round(innerW * 0.36), 92, 160);
        const chartW = innerW - leftW - m.gap;
        const chartH = Math.max(40, height - m.pad * 2 - headerH - m.gap);
        const heroSize = fitFont(heroText, leftW, m.hero, 14, extraEm);

        return (
          <>
            {header}
            <div style={{ gap: m.gap }} className="flex min-h-0 flex-1 items-center">
              <div style={{ width: leftW }} className="shrink-0">
                {heroBlock(heroSize, 3)}
              </div>
              <div className="min-w-0 flex-1">{draw(chartW, chartH)}</div>
            </div>
          </>
        );
      }

      /* Valeur puis graphique pleine largeur */
      const heroSize = fitFont(heroText, innerW, m.hero, 16, extraEm);
      const capLines = Math.min(
        2,
        Math.ceil((caption.length * m.label * 0.6) / Math.max(1, innerW))
      );
      const heroBlockH = heroSize + Math.round(m.label * (0.4 + 1.25 * capLines));
      const chartH = clamp(
        height - m.pad * 2 - headerH - heroBlockH - m.gap * 2,
        0,
        320
      );

      return (
        <>
          {header}
          {heroBlock(heroSize, 2)}
          {chartH >= 44 ? <div className="min-h-0">{draw(innerW, chartH)}</div> : null}
        </>
      );
    };

    const mutedRight = (text) => (
      <span
        style={{ fontSize: m.label }}
        className="min-w-0 truncate tabular-nums text-[var(--text-muted)]"
      >
        {text}
      </span>
    );

    /* ---------------- OBJECTIFS DU JOUR ---------------- */
    if (type === "goals") {
      const percentText = `${percent}%`;

      if (m.mini) {
        return (
          <MiniValue
            size={miniSize(percentText)}
            caption="objectifs atteints"
            captionSize={miniCap}
          >
            {percentText}
          </MiniValue>
        );
      }

      const heroSize = fitFont(
        percentText,
        innerW - m.ring - m.gap,
        m.hero,
        16
      );
      const rowH = Math.round(m.body * 2.2);
      const fixed =
        m.pad * 2 +
        Math.round(m.label * 2) +
        Math.max(m.ring, Math.round(heroSize * 1.1 + m.label * 1.4)) +
        m.gap * 2 +
        (canForm ? FORM_H + m.gap : 0);
      const visibleGoals = isPreview
        ? 0
        : clamp(Math.floor((height - fixed + 4) / (rowH + 4)), 0, goals.length);

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={Target} tone="dark" size={m.label}>
              Objectifs
            </Badge>
            <span
              style={{ fontSize: m.label }}
              className="tabular-nums text-[var(--hero-muted)]"
            >
              {doneCount}/{totalCount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p
                style={{ fontSize: heroSize, lineHeight: 1 }}
                className="whitespace-nowrap tabular-nums tracking-tight"
              >
                {percentText}
              </p>
              <p
                style={{ fontSize: m.label, marginTop: Math.round(m.label * 0.4) }}
                className="text-[var(--hero-muted)]"
              >
                objectifs atteints
              </p>
            </div>

            <div
              style={{ width: m.ring, height: m.ring }}
              className="relative flex shrink-0 items-center justify-center"
            >
              <svg
                className="h-full w-full"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="8"
                  stroke="var(--hero-ring-track)"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  stroke="var(--hero-ring-fill)"
                  strokeDasharray={RING_LENGTH}
                  animate={{ strokeDashoffset: RING_LENGTH * (1 - ratio) }}
                  transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <Target
                style={{
                  width: Math.round(m.ring * 0.3),
                  height: Math.round(m.ring * 0.3),
                }}
                className="absolute text-[var(--hero-ring-fill)]"
                aria-hidden="true"
              />
            </div>
          </div>

          {!isPreview && visibleGoals > 0 ? (
            <ul style={{ gap: 4 }} className="flex flex-col">
              {goals.slice(0, visibleGoals).map((goal) => (
                <li key={goal.id}>
                  <button
                    type="button"
                    onClick={() => toggleGoal(goal.id)}
                    style={{
                      fontSize: m.body,
                      paddingBlock: Math.round(m.body * 0.5),
                      paddingInline: Math.round(m.body * 0.8),
                      gap: Math.round(m.body * 0.55),
                    }}
                    className={`flex w-full items-center rounded-[14px] bg-[var(--hero-badge-bg)] text-left transition-opacity hover:opacity-90 ${FOCUS}`}
                  >
                    {goal.done ? (
                      <CheckCircle2
                        style={{ width: m.body + 2, height: m.body + 2 }}
                        className="shrink-0 text-[var(--hero-ring-fill)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        style={{ width: m.body + 2, height: m.body + 2 }}
                        className="shrink-0 text-[var(--hero-muted)]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`min-w-0 truncate ${
                        goal.done ? "line-through opacity-75" : ""
                      }`}
                    >
                      {goal.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {canForm ? (
            <form
              onSubmit={handleAddGoal}
              style={{ gap: 6 }}
              className="flex"
            >
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Nouvel objectif..."
                style={{ fontSize: m.body, height: FORM_H }}
                className={`min-w-0 flex-1 rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-3.5 text-[var(--hero-text)] placeholder:text-[var(--hero-muted)] ${FOCUS}`}
              />
              <button
                type="submit"
                disabled={dataLoading || addingQuickGoal || !newGoalTitle.trim()}
                aria-label="Ajouter"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--hero-text)] text-[var(--text-primary)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : null}
        </>
      );
    }

    /* ---------------- RYTHME DE LA SEMAINE (page Objectifs) ---------------- */
    if (type === "week") {
      return chartWidget({
        Icon: CalendarDays,
        badge: "Semaine",
        right: mutedRight(`${todayActions}/${dailyTarget} aujourd'hui`),
        heroText: `${weekAvg}%`,
        caption: dailyTarget
          ? "de tes actions quotidiennes réalisées en moyenne cette semaine"
          : "Ajoute une habitude quotidienne dans Objectifs",
        miniCaption: dailyTarget
          ? "d'actions réalisées cette semaine"
          : "aucune habitude quotidienne",
        spark: weekElapsed,
        draw: (w, h) => (
          <WeekBars
            w={w}
            h={h}
            values={weekSeries}
            labels={DAYS_LONG}
            titles={weekTitles}
            todayIdx={todayIdx}
            font={Math.max(9, m.label - 1)}
            avg={weekAvg}
            showAvg={dailyTarget > 0}
          />
        ),
      });
    }

    /* ---------------- SÉRIE (page Objectifs) ---------------- */
    if (type === "streak") {
      const streakText = `${streakDays}j`;

      if (m.mini) {
        return (
          <MiniValue
            size={miniSize(streakText)}
            caption="jours d'affilée avec une action"
            captionSize={miniCap}
          >
            {streakText}
          </MiniValue>
        );
      }

      const heroSize = fitFont(streakText, innerW, m.hero, 16);
      const dotSize = clamp(Math.floor((innerW - 6 * 6) / 7), 12, 28);
      const dotFont = Math.max(9, m.label - 2);
      const dotsH = dotSize + dotFont + 6;
      const used =
        m.pad * 2 +
        Math.round(m.label * 1.8) +
        heroSize +
        Math.round(m.label * 1.7) +
        m.gap * 3;
      const showDots = isPreview || height - used >= dotsH;

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={Flame} tone="dark" size={m.label}>
              Série
            </Badge>
            <span
              style={{ fontSize: m.label }}
              className="min-w-0 truncate text-[var(--hero-muted)]"
            >
              {todayActive ? "fait aujourd'hui" : "à faire aujourd'hui"}
            </span>
          </div>

          <div className="min-w-0">
            <p
              style={{ fontSize: heroSize, lineHeight: 1 }}
              className="whitespace-nowrap tabular-nums tracking-tight"
            >
              {streakText}
            </p>
            <p
              style={{
                fontSize: m.label,
                lineHeight: 1.25,
                marginTop: Math.round(m.label * 0.4),
              }}
              className="line-clamp-2 text-[var(--hero-muted)]"
            >
              jours d'affilée avec au moins une action
            </p>
          </div>

          {showDots ? (
            <div className="flex items-end justify-between" aria-label="Activité des 7 derniers jours">
              {streakDots.map((day) => (
                <div key={day.key} className="flex flex-col items-center" style={{ gap: 3 }}>
                  <span
                    title={`${day.label} : ${day.active ? "action réalisée" : "aucune action"}`}
                    style={{ width: dotSize, height: dotSize }}
                    className={`rounded-full ${
                      day.active
                        ? "bg-[var(--hero-ring-fill)]"
                        : "bg-[var(--hero-ring-track)]"
                    }`}
                  />
                  <span
                    style={{ fontSize: dotFont }}
                    className="text-[var(--hero-muted)]"
                  >
                    {day.label.charAt(0)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </>
      );
    }

    /* ---------------- BUDGET & SOLDE (page Solde) ---------------- */
    if (type === "budget") {
      const main = monthlyDelta >= 0 ? `+${monthlyDelta}` : `${monthlyDelta}`;
      const meaning = monthlyDelta >= 0 ? "d'excédent" : "de déficit";

      if (m.mini) {
        return (
          <MiniValue
            size={miniSize(main, 0.9)}
            caption={`${monthlyDelta >= 0 ? "excédent" : "déficit"} ce mois-ci`}
            captionSize={miniCap}
          >
            {main}
            <Unit>Da</Unit>
          </MiniValue>
        );
      }

      const heroSize = fitFont(main, innerW, m.hero, 16, 0.9);

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={TrendingUp} size={m.label}>
              Budget
            </Badge>
            {mutedRight(`Solde ${fmt(balance)} Da`)}
          </div>

          <div>
            <p
              style={{ fontSize: heroSize, lineHeight: 1 }}
              className="whitespace-nowrap tabular-nums tracking-tight"
            >
              {main}
              <Unit>Da</Unit>
            </p>
            <p
              style={{
                fontSize: m.label,
                lineHeight: 1.25,
                marginTop: Math.round(m.label * 0.5),
              }}
              className="line-clamp-2 text-[var(--text-muted)]"
            >
              {meaning} ce mois-ci (entrées − sorties)
            </p>
          </div>

          {canForm ? (
            <div style={{ gap: 6 }} className="flex">
              <input
                type="number"
                min="1"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Montant"
                style={{ fontSize: m.body, height: FORM_H }}
                className={`min-w-0 flex-1 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3.5 text-[var(--text-primary)] ${FOCUS}`}
              />
              <button
                type="button"
                onClick={() => handleAddTransaction("in")}
                disabled={dataLoading || addingQuickTransaction || !amountInput}
                aria-label="Ajouter une entrée"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}
              >
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleAddTransaction("out")}
                disabled={dataLoading || addingQuickTransaction || !amountInput}
                aria-label="Ajouter une dépense"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--container-high)] text-[var(--accent-primary)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </>
      );
    }

    /* ---------------- ÉVOLUTION DU SOLDE (page Solde) ---------------- */
    if (type === "balance") {
      return chartWidget({
        Icon: Wallet,
        badge: "Solde",
        right: (
          <span
            style={{ fontSize: m.label }}
            className={`inline-flex shrink-0 items-center gap-1 tabular-nums ${
              balanceDelta >= 0
                ? "text-[var(--accent-primary)]"
                : "text-[var(--pending-text)]"
            }`}
          >
            <TrendingUp
              style={{ width: m.label + 1, height: m.label + 1 }}
              className={balanceDelta < 0 ? "-scale-y-100" : ""}
              aria-hidden="true"
            />
            {balancePct > 0 ? "+" : ""}
            {balancePct}%
          </span>
        ),
        heroText: fmt(balance),
        unit: "Da",
        caption: `solde actuel · ${balanceDelta >= 0 ? "+" : "−"}${fmt(
          Math.abs(balanceDelta)
        )} Da sur 7 jours`,
        miniCaption: "solde actuel",
        spark: balanceSeries,
        draw: (w, h) => (
          <LineArea
            w={w}
            h={h}
            values={balanceSeries}
            labels={balanceLabels}
            font={Math.max(9, m.label - 1)}
          />
        ),
      });
    }

    /* ---------------- ENTRÉES & SORTIES (page Solde) ---------------- */
    if (type === "flow") {
      const legendFont = Math.max(9, m.label - 1);
      return chartWidget({
        Icon: BarChart3,
        badge: "Flux",
        right:
          width >= 230 ? (
            <span
              style={{ fontSize: legendFont }}
              className="flex min-w-0 items-center gap-2 text-[var(--text-muted)]"
            >
              <span className="flex items-center gap-1">
                <i className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                Entrées
              </span>
              <span className="flex items-center gap-1">
                <i className="h-2 w-2 rounded-full bg-[var(--text-muted)]" />
                Sorties
              </span>
            </span>
          ) : null,
        heroText: fmt(weekOut),
        unit: "Da",
        caption: `dépensés sur 7 jours · entrées : +${fmt(weekIn)} Da`,
        miniCaption: "dépensés sur 7 jours",
        spark: flowOuts,
        draw: (w, h) => (
          <GroupedBars
            w={w}
            h={h}
            ins={flowIns}
            outs={flowOuts}
            labels={balanceLabels}
            font={Math.max(9, m.label - 1)}
          />
        ),
      });
    }

    /* ---------------- DÉPENSES PAR CATÉGORIE (page Solde) ---------------- */
    if (type === "spending") {
      const top = categoryData[0];
      return chartWidget({
        Icon: PieChart,
        badge: "Dépenses",
        right: mutedRight(
          `${categoryData.length} catégorie${categoryData.length > 1 ? "s" : ""}`
        ),
        heroText: fmt(monthExpenseTotal),
        unit: "Da",
        caption: top
          ? `dépensés ce mois-ci · surtout en ${top.name} (${Math.round(
              (top.value / monthExpenseTotal) * 100
            )}%)`
          : "aucune dépense enregistrée ce mois-ci",
        miniCaption: "dépensés ce mois-ci",
        draw: (w, h) => (
          <Donut
            w={w}
            h={h}
            data={categoryData}
            total={monthExpenseTotal}
            font={Math.max(10, m.label)}
          />
        ),
      });
    }

    /* ---------------- ALERTES (page Alertes) ---------------- */
    if (type === "alerts") {
      if (m.mini) {
        const count = String(alerts.length);
        const iconSize = clamp(Math.round(height * 0.17), 13, 20);
        return (
          <MiniValue
            size={Math.min(30, miniSize(count))}
            caption={
              criticalAlerts
                ? `alertes dont ${criticalAlerts} prioritaire${criticalAlerts > 1 ? "s" : ""}`
                : "alertes à traiter"
            }
            captionSize={miniCap}
            icon={
              <BellRing
                style={{ width: iconSize, height: iconSize }}
                className="text-[var(--accent-primary)]"
                aria-hidden="true"
              />
            }
          >
            {count}
          </MiniValue>
        );
      }

      const lines = m.large ? 3 : 2;
      const itemPad = Math.round(m.body * 0.75);
      const alertH = Math.round(
        m.body * 1.35 * lines + m.label * 1.4 + itemPad * 2
      );
      const fixed = m.pad * 2 + Math.round(m.label * 2) + m.gap;
      const visibleAlerts = isPreview
        ? 1
        : clamp(
            Math.floor((height - fixed + m.gap) / (alertH + m.gap)),
            1,
            Math.max(1, alerts.length)
          );

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={BellRing} size={m.label}>
              Alertes
            </Badge>
            {mutedRight(
              criticalAlerts
                ? `${alerts.length} à traiter · ${criticalAlerts} prioritaire${criticalAlerts > 1 ? "s" : ""}`
                : `${alerts.length} à traiter`
            )}
          </div>

          {alerts.length ? (
            <div style={{ gap: m.gap }} className="flex min-h-0 flex-col">
              {alerts.slice(0, visibleAlerts).map((alert) => (
                <div
                  key={alert.id}
                  style={{ fontSize: m.body, padding: itemPad }}
                  className="rounded-[16px] bg-[var(--page-bg)] leading-[1.35]"
                >
                  <p
                    style={{ fontSize: m.label, marginBottom: 2 }}
                    className={`tabular-nums ${
                      alert.priority === 0
                        ? "text-[var(--pending-text)]"
                        : "text-[var(--accent-primary)]"
                    }`}
                  >
                    {alert.time}
                  </p>
                  <p
                    className={`break-words text-[var(--text-primary)] ${
                      lines === 3 ? "line-clamp-3" : "line-clamp-2"
                    }`}
                  >
                    {alert.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p
              style={{ fontSize: m.body }}
              className="text-[var(--text-muted)]"
            >
              Tout est à jour : aucune alerte pour le moment.
            </p>
          )}
        </>
      );
    }

    return null;
  };

  /* ---------------------------------------------------------------- */
  /*  Carte widget : épurée en mode normal, poignées discrètes en édition */
  /*  `size` = dimensions réellement affichées (pile / hauteur de ligne)  */
  /* ---------------------------------------------------------------- */
  const renderWidgetCard = (item, source, rowId = null, size = null) => {
    const spec = WIDGET_SPECS[item.type] || WIDGET_SPECS.goals;
    const width = size?.width ?? item.width;
    const height = size?.height ?? item.height;
    const stretched = !!size?.stretched;
    const m = getMetrics(width, height, false);
    const isDarkCard = item.type === "goals" || item.type === "streak";
    const isResizing = resizingId === item.id;
    const dropZone =
      editMode && dragOverTarget?.widgetId === item.id
        ? dragOverTarget.zone
        : null;
    const overlayStyle = dropZone ? zoneOverlayStyle(dropZone) : null;
    const radiusClass =
      m.mini || !m.medium ? "rounded-[24px]" : "rounded-[28px]";

    return (
      <motion.article
        key={item.id}
        data-widget-type={item.type}
        layout={!isResizing}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.24, ease: EASE_SMOOTH }}
        draggable={editMode && !isResizing}
        onDragStart={(e) => handleWidgetDragStart(e, item.id, source, rowId)}
        onDragOver={(e) => {
          if (!editMode) return;
          e.preventDefault();
          e.stopPropagation();
          const zone = getDropZone(e);
          setDragOverTarget((prev) =>
            prev?.widgetId === item.id && prev.zone === zone
              ? prev
              : { widgetId: item.id, zone }
          );
        }}
        onDrop={(e) => handleDropOnWidget(e, item.id)}
        onDragEnd={resetDrag}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          minWidth: `${spec.minW}px`,
          maxWidth: "100%",
          minHeight: `${spec.minH}px`,
          maxHeight: stretched ? undefined : `${spec.maxH}px`,
        }}
        className={`relative shrink-0 transition-shadow ${radiusClass} ${
          isDarkCard
            ? "text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)]"
            : "border border-[var(--border-color)]/60 bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]"
        } ${
          editMode
            ? "cursor-grab outline outline-1 outline-dashed outline-offset-[3px] outline-[var(--accent-primary)]/35 active:cursor-grabbing"
            : ""
        } ${
          dropZone === "center" || isResizing
            ? "ring-2 ring-[var(--accent-primary)]"
            : ""
        }`}
      >
        {/* Contenu (clippé aux coins arrondis) */}
        <div
          style={{ padding: m.pad, gap: m.gap }}
          className={`flex h-full w-full flex-col overflow-hidden rounded-[inherit] ${
            m.mini ? "justify-center" : "justify-between"
          }`}
        >
          {renderWidgetInner(item.type, width, height, false)}
        </div>

        {/* Aperçu de la zone de dépôt : moitié de la carte du côté visé */}
        {overlayStyle ? (
          <div
            aria-hidden="true"
            style={overlayStyle}
            className="pointer-events-none absolute z-30 rounded-[18px] border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)]/20"
          />
        ) : null}

        {/* Poignées du mode édition */}
        {editMode ? (
          <>
            {/* Repère de déplacement : petite barre en haut au centre */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-1 w-7 -translate-x-1/2 rounded-full bg-[color-mix(in_srgb,currentColor_28%,transparent)]"
            />

            {/* Suppression : pastille posée sur l'angle haut-droit */}
            <button
              type="button"
              onClick={() => removeWidgetFromBoard(item.id)}
              aria-label={`Supprimer ${spec.title}`}
              className={`absolute -right-2 -top-2 z-20 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--page-bg)] shadow-md transition-transform hover:scale-110 ${FOCUS}`}
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>

            {/* Taille affichée uniquement pendant le redimensionnement */}
            {isResizing ? (
              <span className="pointer-events-none absolute bottom-2 left-3 z-10 text-[10px] tabular-nums opacity-70">
                {Math.round(width)}×{Math.round(height)}
              </span>
            ) : null}

            {/* Redimensionnement : glyphe d'angle bas-droit */}
            <button
              type="button"
              onPointerDown={(e) => startResizeWidget(e, item, size)}
              aria-label={`Redimensionner ${spec.title}`}
              title="Glisser droite/bas pour agrandir, gauche/haut pour rétrécir"
              className={`touch-none absolute bottom-0 right-0 z-20 inline-flex h-7 w-7 cursor-nwse-resize items-end justify-end p-[5px] transition-opacity ${
                isResizing
                  ? "text-[var(--accent-primary)] opacity-100"
                  : "opacity-60 hover:opacity-100"
              } ${FOCUS}`}
            >
              <CornerGrip className="h-2.5 w-2.5" />
            </button>
          </>
        ) : null}
      </motion.article>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="dashboard-top"
        data-theme={themeKey}
        aria-label="Tableau de bord RemindMe"
        className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
      >
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-5 px-4 py-4 pb-12 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-6 lg:px-6 lg:pl-[108px]">
          {/* ---------- Barre haute ---------- */}
          <header className="flex min-w-0 items-center justify-between gap-2">
            <a href="#top" className="inline-flex shrink-0 items-center">
              <img
                src={activeIcon}
                alt="RemindMe!"
                className="h-11 w-11 object-contain lg:hidden"
              />

              {/* Logo agrandi sur desktop (mobile inchangé) */}
              <div className="relative hidden h-[72px] min-w-[250px] items-center lg:flex">
                <motion.img
                  src={activeIcon}
                  alt="RemindMe!"
                  initial={false}
                  animate={{
                    opacity: showFullLogoDesktop ? 0 : 1,
                    scale: showFullLogoDesktop ? 0.85 : 1,
                  }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="pointer-events-none absolute left-0 h-16 w-16 object-contain"
                />
                <motion.img
                  src={activeLogo}
                  alt="RemindMe!"
                  initial={false}
                  animate={{
                    opacity: showFullLogoDesktop ? 1 : 0,
                    x: showFullLogoDesktop ? 0 : 8,
                  }}
                  transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                  className="h-16 w-auto object-contain"
                />
              </div>
            </a>

            <div className="flex shrink-0 items-center gap-2">
              <AnimatePresence>
                {editMode ? (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setCatalogScreenOpen(true)}
                    aria-label="Ajouter un widget"
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] shadow-sm transition-transform hover:scale-105 lg:h-11 lg:w-11 ${FOCUS}`}
                  >
                    <Plus className="h-4 w-4 lg:h-5 lg:w-5" aria-hidden="true" />
                  </motion.button>
                ) : null}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => setEditMode((prev) => !prev)}
                aria-label={
                  editMode
                    ? "Terminer la modification"
                    : "Modifier et déplacer les widgets"
                }
                aria-pressed={editMode}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] transition-colors lg:h-11 lg:w-11 ${
                  editMode
                    ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                    : "bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] hover:bg-[var(--container-high)]"
                } ${FOCUS}`}
              >
                {editMode ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {canSwitchTheme ? (
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`}
                  aria-pressed={themeKey === "B"}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}
                >
                  <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
                </button>
              ) : null}

              <SidebarNav
                onLogoutClick={onLogoutClick}
                mobileInHeader
              />
            </div>
          </header>

          {dataLoading ? (
            <p role="status" className="text-center text-[13px] text-[var(--text-muted)]">
              Chargement de tes données…
            </p>
          ) : null}
          {dataError ? (
            <p role="alert" className="rounded-xl bg-[var(--pending-bg)] px-4 py-3 text-[13px] text-[var(--pending-text)]">
              {dataError}
            </p>
          ) : null}

          {/* ---------- Message de retour ---------- */}
          <AnimatePresence>
            {notice ? (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                role="status"
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px] ${
                  notice.tone === "warn"
                    ? "border-[var(--pending-text)]/40 bg-[var(--pending-bg)] text-[var(--pending-text)]"
                    : "border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{notice.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label="Fermer"
                  className="shrink-0 opacity-70 hover:opacity-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* ---------- Bande haute : accueil et zone widgets desktop en 60/40 ---------- */}
          <div
            onDragOver={(e) => {
              if (!editMode || !isDesktop) return;
              e.preventDefault();
              setDragOverTarget({ zone: "headerRight" });
            }}
            onDrop={handleDropOnHeaderRightDesktop}
            className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-stretch lg:gap-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              style={
                isDesktop
                  ? {
                      width:
                        headerDesktopWidgets.length > 0 || editMode
                          ? "60%"
                          : "100%",
                      flexShrink: 0,
                      containerType: "inline-size",
                    }
                  : undefined
              }
              className={`relative flex min-h-[220px] w-full min-w-0 flex-col items-center justify-center gap-3 rounded-[28px] px-2 py-4 text-center lg:min-h-[240px] lg:gap-5 lg:py-6 ${
                editMode && isDesktop
                  ? "border border-dashed border-[var(--border-color)] px-6 pb-9"
                  : ""
              }`}
            >
              {/* Taille fixe sur desktop pour conserver le rendu initial; mobile inchangé. */}
              <h1
                style={
                  isDesktop
                    ? { fontSize: "78px", lineHeight: 1.08 }
                    : undefined
                }
                className="text-center text-[42px] leading-[46px] tracking-tight [text-wrap:balance] sm:text-[48px] sm:leading-[52px]"
              >
                <span className="lg:hidden">
                  Bonjour
                  <br />
                  {username},
                  <br />
                  savais-tu ?
                </span>
                <span className="hidden lg:inline">
                  Bonjour {username}, savais-tu ?
                </span>
              </h1>

              <p
                style={
                  isDesktop
                    ? { fontSize: "32px", lineHeight: 1.35 }
                    : undefined
                }
                className="max-w-[30ch] text-center text-[19px] leading-[27px] text-[var(--text-muted)] [text-wrap:pretty] sm:max-w-[42ch] lg:max-w-[40ch]"
              >
                {dailyFact || (factError ? FACT_FALLBACK : "Chargement de l'information du jour…")}
              </p>
            </motion.div>

            {/* Zone droite desktop si des widgets sont placés à côté du texte */}
            {isDesktop &&
            (headerDesktopWidgets.length > 0 || editMode) ? (
              <div
                style={{ width: "40%", gap: GRID_GAP }}
                className={`flex min-w-0 flex-wrap items-center justify-center rounded-[28px] transition-colors ${
                  editMode && headerDesktopWidgets.length === 0
                    ? "border border-dashed border-[var(--border-color)] p-3 text-center text-[12px] text-[var(--text-muted)]"
                    : ""
                } ${
                  dragOverTarget?.zone === "headerRight"
                    ? "ring-2 ring-[var(--accent-primary)]"
                    : ""
                }`}
              >
                {headerDesktopWidgets.length > 0
                  ? headerDesktopWidgets.map((item) =>
                      renderWidgetCard(item, "headerRight")
                    )
                  : "Déposer un widget ici"}
              </div>
            ) : null}
          </div>

          {/* ---------- Tableau modulable : lignes → colonnes → widgets empilés ---------- */}
          <motion.main
            ref={boardRef}
            layout
            style={{ gap: GRID_GAP }}
            className="flex flex-col"
          >
            <AnimatePresence mode="popLayout">
              {rows.map((row) => {
                const isRowDropTarget =
                  editMode && dragOverTarget?.rowId === row.id;
                const stackH = rowStackHeight(row);

                return (
                  <motion.div
                    key={row.id}
                    layout
                    onDragOver={(e) => {
                      if (!editMode) return;
                      e.preventDefault();
                      setDragOverTarget({ rowId: row.id });
                    }}
                    onDrop={(e) => handleDropOnRow(e, row.id)}
                    style={{ gap: GRID_GAP }}
                    className={`flex w-full flex-wrap items-center justify-center rounded-[28px] transition-colors ${
                      editMode
                        ? "border border-dashed border-[var(--border-color)]/70 bg-[var(--card-bg,#FFFFFF)]/30 p-2"
                        : ""
                    } ${
                      isRowDropTarget
                        ? "bg-[var(--container-high)]/30 ring-2 ring-[var(--accent-primary)]"
                        : ""
                    }`}
                  >
                    {row.cells.map((cell) => {
                      const inStack = cell.items.length > 1;
                      const cw = cellWidth(cell);

                      return (
                        <div
                          key={cell.id}
                          style={{ gap: GRID_GAP }}
                          className="flex max-w-full shrink-0 flex-col items-center justify-center"
                        >
                          {cell.items.map((item) => {
                            const spec =
                              WIDGET_SPECS[item.type] || WIDGET_SPECS.goals;
                            /* Un widget seul à côté d'une pile prend la hauteur de la pile */
                            const stretched = !inStack && stackH > 0;
                            const size = {
                              width: inStack ? cw : item.width,
                              height: stretched
                                ? Math.max(spec.minH, stackH)
                                : item.height,
                              stretched,
                              inStack,
                            };

                            return renderWidgetCard(item, "row", row.id, size);
                          })}
                        </div>
                      );
                    })}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {rows.length === 0 && headerDesktopWidgets.length === 0 ? (
              <div className="flex min-h-[190px] flex-col items-center justify-center gap-3 rounded-[28px] border-2 border-dashed border-[var(--border-color)] p-8 text-center">
                <p className="text-[16px]">Aucun widget sur le tableau</p>
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(true);
                    setCatalogScreenOpen(true);
                  }}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[13px] text-[var(--hero-text)] ${FOCUS}`}
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Voir les widgets disponibles</span>
                </button>
              </div>
            ) : null}
          </motion.main>
        </div>

        {/* ============================================================ */}
        {/*  ÉCRAN COMPLET DÉDIÉ : Aperçu réel de chaque widget & tailles */}
        {/* ============================================================ */}
        <AnimatePresence>
          {catalogScreenOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 overflow-y-auto bg-[var(--page-bg)]/95 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label="Catalogue complet des widgets"
            >
              <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
                  <div>
                    <p className="text-[12px] text-[var(--accent-primary)]">
                      Bibliothèque visuelle · {CATALOG_LIST.length} widgets
                    </p>
                    <h2 className="text-[24px] leading-[30px] lg:text-[32px] lg:leading-[38px]">
                      Choisis un widget et sa taille
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCatalogScreenOpen(false)}
                    aria-label="Fermer l'écran des widgets"
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] ${FOCUS}`}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {CATALOG_LIST.map((spec) => {
                    const isDarkCard =
                      spec.type === "goals" || spec.type === "streak";

                    return (
                      <div
                        key={spec.type}
                        className="flex flex-col justify-between gap-4 rounded-[28px] border border-[var(--border-color)]/60 bg-[var(--card-bg,#FFFFFF)] p-4 [box-shadow:var(--card-shadow)]"
                      >
                        <div>
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-[16px] leading-[22px]">
                                {spec.title}
                              </h3>
                              <p className="text-[12px] text-[var(--text-muted)]">
                                {spec.subtitle}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[11px] tabular-nums text-[var(--accent-primary)]">
                              {spec.minW}×{spec.minH} → {spec.maxW}×{spec.maxH}
                            </span>
                          </div>

                          <div
                            className={`flex min-h-[170px] flex-col justify-between gap-2.5 rounded-[24px] p-4 ${
                              isDarkCard
                                ? "text-[var(--hero-text)] [background:var(--hero-bg)]"
                                : "border border-[var(--border-color)]/60 bg-[var(--page-bg)]"
                            }`}
                          >
                            {renderWidgetInner(spec.type, 280, 200, true)}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                addWidgetToBoard(spec.type, {
                                  width: spec.minW,
                                  height: spec.minH,
                                });
                                setCatalogScreenOpen(false);
                              }}
                              className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] ${FOCUS}`}
                            >
                              Min ({spec.minW}×{spec.minH})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                addWidgetToBoard(spec.type, {
                                  width: Math.min(
                                    spec.maxW,
                                    spec.defaultW + 240
                                  ),
                                  height: Math.min(
                                    spec.maxH,
                                    spec.defaultH + 110
                                  ),
                                });
                                setCatalogScreenOpen(false);
                              }}
                              className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] ${FOCUS}`}
                            >
                              Grand
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              addWidgetToBoard(spec.type);
                              setCatalogScreenOpen(false);
                            }}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[12px] text-[var(--hero-text)] ${FOCUS}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ajouter</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
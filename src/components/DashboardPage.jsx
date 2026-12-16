import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BellRing,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Layers,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Smile,
  StickyNote,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import { useTheme } from "../context/ThemeContext";
import SidebarNav from "./SidebarNav";
import usePersistentState from "../hooks/usePersistentState";
import { createInitialGoals } from "../data/goalData";
import { createInitialTransactions } from "../data/financeData";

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

const DAILY_FACT = "Les pieuvres possèdent trois cœurs et du sang bleu.";

/* Bornes Min / Max très compactes dès 105x105px pour loger 2 à 3 widgets sur une même ligne */
const WIDGET_SPECS = {
  goals: {
    type: "goals",
    title: "Objectifs du jour",
    subtitle: "Progression & liste de tâches",
    Icon: Target,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 560,
    defaultW: 140,
    defaultH: 140,
  },
  budget: {
    type: "budget",
    title: "Budget & Solde",
    subtitle: "Solde, entrées & sorties rapides",
    Icon: TrendingUp,
    minW: 105,
    maxW: 960,
    minH: 105,
    maxH: 520,
    defaultW: 140,
    defaultH: 140,
  },
  alerts: {
    type: "alerts",
    title: "Alertes utiles",
    subtitle: "Rappels et notifications du jour",
    Icon: BellRing,
    minW: 115,
    maxW: 1120,
    minH: 105,
    maxH: 520,
    defaultW: 320,
    defaultH: 150,
  },
  focus: {
    type: "focus",
    title: "Minuteur Focus",
    subtitle: "Chrono 25 min pour concentration",
    Icon: Clock,
    minW: 105,
    maxW: 720,
    minH: 105,
    maxH: 360,
    defaultW: 150,
    defaultH: 130,
  },
  note: {
    type: "note",
    title: "Mémo rapide",
    subtitle: "Bloc-notes instantané",
    Icon: StickyNote,
    minW: 115,
    maxW: 840,
    minH: 110,
    maxH: 420,
    defaultW: 220,
    defaultH: 170,
  },
  streak: {
    type: "streak",
    title: "Série active",
    subtitle: "Régularité des jours consécutifs",
    Icon: Flame,
    minW: 105,
    maxW: 720,
    minH: 105,
    maxH: 340,
    defaultW: 140,
    defaultH: 130,
  },
  mood: {
    type: "mood",
    title: "Humeur du jour",
    subtitle: "Suivi rapide de ton énergie",
    Icon: Smile,
    minW: 110,
    maxW: 720,
    minH: 105,
    maxH: 360,
    defaultW: 170,
    defaultH: 145,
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
        items: [{ id: "w-alerts", type: "alerts", width: 320, height: 150 }],
      },
    ],
  },
  {
    id: "row-3",
    cells: [
      {
        id: "cell-4",
        items: [{ id: "w-focus", type: "focus", width: 165, height: 135 }],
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
      stack: false,
      pad: 16,
      gap: 10,
      hero: 30,
      label: 12,
      body: 13,
      ring: 54,
      ctl: 30,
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
    stack: !mini && height >= 190,
    pad: mini ? 8 : clamp(Math.round(12 + fs * 4), 14, 22),
    gap: mini ? 4 : clamp(Math.round(6 + fs * 3), 8, 12),
    hero: Math.min(Math.round(26 * fs), Math.round(height * 0.26), 42),
    label: clamp(Math.round(11 * fs), 10, 15),
    body: clamp(Math.round(12 * fs), 11, 16),
    ring: clamp(Math.round(46 * fs), 44, 76),
    ctl: clamp(Math.round(28 * fs), 28, 40),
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

/* Valeur unique, centrée, pour les widgets au format minimum */
function MiniValue({ size, children }) {
  return (
    <div className="flex h-full w-full items-center justify-center text-center">
      <p
        style={{ fontSize: size, lineHeight: 1 }}
        className="whitespace-nowrap tabular-nums tracking-tight"
      >
        {children}
      </p>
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

export default function DashboardPage({ userEmail, onLogoutClick }) {
  const { theme: themeKey, toggleTheme } = useTheme();

  /* Données métiers */
  const [storedGoals, setGoals] = usePersistentState(
    "remindme-goals-v2",
    createInitialGoals
  );
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [transactions, setTransactions] = usePersistentState(
    "remindme-transactions-v2",
    createInitialTransactions
  );
  const [amountInput, setAmountInput] = useState("");

  /* Widgets bonus */
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [quickNote, setQuickNote] = useState(
    "Tester l'agencement libre et la taille dynamique du texte."
  );
  const [streakDays, setStreakDays] = useState(12);
  const [streakCheckedToday, setStreakCheckedToday] = useState(false);
  const [selectedMood, setSelectedMood] = useState("Motivé");

  /* État des lignes, du bloc Bonjour modulable sur desktop, et de l'édition */
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [headerDesktopWidthPct, setHeaderDesktopWidthPct] = useState(100); // min 50%, max 100%
  const [headerDesktopWidgets, setHeaderDesktopWidgets] = useState([]); // widgets placés à droite du Bonjour sur desktop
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
  const headerBandRef = useRef(null);

  const pushNotice = (text, tone = "info") => {
    setNotice({ id: Date.now(), text, tone });
  };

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

  useEffect(() => {
    if (!focusRunning) return undefined;
    const interval = window.setInterval(() => {
      setFocusSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [focusRunning]);

  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;
  const username = formatUsername(userEmail);

  const currentDate = new Date();
  const currentDateKey = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
  const weekStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekKeys = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
  const monthPrefix = currentDateKey.slice(0, 7);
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

  const doneCount = goals.filter((g) => g.done).length;
  const totalCount = goals.length;
  const ratio = totalCount > 0 ? doneCount / totalCount : 0;
  const percent = Math.round(ratio * 100);

  const balance =
    11420 + transactions.reduce((acc, item) => acc + item.amount, 0);
  const currentMonthKey = currentDateKey.slice(0, 7);
  const monthlyDelta = transactions
    .filter((item) => item.date?.startsWith(currentMonthKey))
    .reduce((acc, item) => acc + item.amount, 0);

  const formattedFocus = `${String(Math.floor(focusSeconds / 60)).padStart(
    2,
    "0"
  )}:${String(focusSeconds % 60).padStart(2, "0")}`;

  /* Actions données */
  const toggleGoal = (id) => {
    setGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== id) return goal;
        if (goal.frequency === "once") return { ...goal, done: !goal.done };
        const logs = { ...(goal.logs || {}) };
        const currentCount = logs[currentDateKey] || 0;
        const periodCount = getPeriodCount({ ...goal, logs });
        const nextCount = periodCount >= goal.target
          ? Math.max(0, currentCount - 1)
          : currentCount + 1;
        if (nextCount) logs[currentDateKey] = nextCount;
        else delete logs[currentDateKey];
        if (nextCount === currentCount) return goal;
        return { ...goal, logs };
      })
    );
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const trimmed = newGoalTitle.trim();
    if (!trimmed) return;
    setGoals((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: trimmed,
        category: "Personnel",
        priority: "Normale",
        frequency: "once",
        target: 1,
        done: false,
        logs: {},
      },
    ]);
    setNewGoalTitle("");
  };

  const handleAddTransaction = (type) => {
    const numeric = Number(amountInput);
    if (!numeric || Number.isNaN(numeric) || numeric <= 0) return;
    const signed = type === "in" ? numeric : -numeric;
    setTransactions((prev) => [
      {
        id: Date.now(),
        label: type === "in" ? "Entrée rapide" : "Dépense rapide",
        amount: signed,
        type,
        category: "Autre",
        date: currentDateKey,
      },
      ...prev,
    ]);
    setAmountInput("");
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

  /* Redimensionne le bloc "Bonjour Moundir, savais-tu ?" sur DESKTOP uniquement (min 50%, max 100%) */
  const startResizeHeaderDesktop = (e) => {
    if (!editMode || !isDesktop) return;
    e.preventDefault();
    e.stopPropagation();

    const bandEl = headerBandRef.current;
    const bandW = bandEl ? bandEl.getBoundingClientRect().width : 960;
    const startX = e.clientX;
    const startPct = headerDesktopWidthPct;

    setResizingId("header-bonjour");

    const onMove = (moveEv) => {
      const dx = moveEv.clientX - startX;
      const deltaPct = (dx / Math.max(1, bandW)) * 100;
      const nextPct = clamp(Math.round(startPct + deltaPct), 50, 100);
      setHeaderDesktopWidthPct(nextPct);
    };

    const onUp = () => {
      setResizingId(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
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

    /* Si le bloc Bonjour était à 100%, on le passe à 50% pour laisser la place à droite */
    if (headerDesktopWidthPct > 80) {
      setHeaderDesktopWidthPct(50);
    }

    resetDrag();
  };

  /* ---------------------------------------------------------------- */
  /*  Contenu d'un widget : toutes les tailles dérivent de width/height */
  /* ---------------------------------------------------------------- */
  const renderWidgetInner = (type, width, height, isPreview = false) => {
    const m = getMetrics(width, height, isPreview);
    const innerW = width - m.pad * 2;
    const canForm = !isPreview && m.medium && height >= 175 && width >= 210;

    /* Taille de la valeur unique d'un widget minimum : proportionnelle au
       plus petit côté, plafonnée pour rester raisonnable */
    const miniMax = clamp(Math.round(Math.min(width, height) * 0.3), 14, 40);
    const miniSize = (text, extraEm = 0) =>
      fitFont(text, innerW, miniMax, 14, extraEm);

    /* ---------------- OBJECTIFS ---------------- */
    if (type === "goals") {
      const percentText = `${percent}%`;

      if (m.mini) {
        return <MiniValue size={miniSize(percentText)}>{percentText}</MiniValue>;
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
                Progression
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
                aria-label="Ajouter"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--hero-text)] text-[var(--text-primary)] ${FOCUS}`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : null}
        </>
      );
    }

    /* ---------------- BUDGET ---------------- */
    if (type === "budget") {
      const main = monthlyDelta >= 0 ? `+${monthlyDelta}` : `${monthlyDelta}`;

      if (m.mini) {
        return (
          <MiniValue size={miniSize(main, 0.9)}>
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
            <span
              style={{ fontSize: m.label }}
              className="min-w-0 truncate tabular-nums text-[var(--text-muted)]"
            >
              {balance.toLocaleString("fr-FR")} Da
            </span>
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
              style={{ fontSize: m.label, marginTop: Math.round(m.label * 0.5) }}
              className="text-[var(--text-muted)]"
            >
              Ce mois-ci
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
                aria-label="Ajouter une entrée"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] ${FOCUS}`}
              >
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleAddTransaction("out")}
                aria-label="Ajouter une dépense"
                style={{ width: FORM_H, height: FORM_H }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--container-high)] text-[var(--accent-primary)] ${FOCUS}`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </>
      );
    }

    /* ---------------- ALERTES ---------------- */
    if (type === "alerts") {
      if (m.mini) {
        const count = String(alerts.length);
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <BellRing
              style={{
                width: clamp(Math.round(height * 0.2), 14, 24),
                height: clamp(Math.round(height * 0.2), 14, 24),
              }}
              className="text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <p
              style={{ fontSize: miniSize(count), lineHeight: 1 }}
              className="tabular-nums"
            >
              {count}
            </p>
          </div>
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
            alerts.length
          );

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={BellRing} size={m.label}>
              Alertes
            </Badge>
            <span
              style={{ fontSize: m.label }}
              className="tabular-nums text-[var(--text-muted)]"
            >
              {alerts.length}
            </span>
          </div>

          <div style={{ gap: m.gap }} className="flex min-h-0 flex-col">
            {alerts.slice(0, visibleAlerts).map((alert) => (
              <div
                key={alert.id}
                style={{ fontSize: m.body, padding: itemPad }}
                className="rounded-[16px] bg-[var(--page-bg)] leading-[1.35]"
              >
                <p
                  style={{ fontSize: m.label, marginBottom: 2 }}
                  className="tabular-nums text-[var(--accent-primary)]"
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
        </>
      );
    }

    /* ---------------- FOCUS ---------------- */
    if (type === "focus") {
      if (m.mini) {
        return (
          <MiniValue size={miniSize(formattedFocus)}>{formattedFocus}</MiniValue>
        );
      }

      const ctlIcon = Math.round(m.ctl * 0.42);
      const ctlsW = m.ctl * 2 + 6;
      const timeSize = m.stack
        ? fitFont(
            formattedFocus,
            innerW,
            Math.min(Math.round(m.hero * 1.3), Math.round(height * 0.28), 52),
            18
          )
        : fitFont(
            formattedFocus,
            isPreview ? innerW : innerW - ctlsW - m.gap,
            m.hero,
            16
          );

      const controls = !isPreview ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFocusRunning((p) => !p)}
            aria-label={focusRunning ? "Pause" : "Démarrer"}
            style={{ width: m.ctl, height: m.ctl }}
            className={`inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] ${FOCUS}`}
          >
            {focusRunning ? (
              <Pause
                style={{ width: ctlIcon, height: ctlIcon }}
                aria-hidden="true"
              />
            ) : (
              <Play
                style={{ width: ctlIcon, height: ctlIcon }}
                aria-hidden="true"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setFocusRunning(false);
              setFocusSeconds(25 * 60);
            }}
            aria-label="Réinitialiser"
            style={{ width: m.ctl, height: m.ctl }}
            className={`inline-flex items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] text-[var(--accent-primary)] ${FOCUS}`}
          >
            <RotateCcw
              style={{ width: ctlIcon, height: ctlIcon }}
              aria-hidden="true"
            />
          </button>
        </div>
      ) : null;

      return (
        <>
          <Badge Icon={Clock} size={m.label}>
            Focus
          </Badge>
          {m.stack ? (
            <div
              style={{ gap: m.gap }}
              className="flex min-h-0 flex-1 flex-col items-center justify-center"
            >
              <p
                style={{ fontSize: timeSize, lineHeight: 1 }}
                className="whitespace-nowrap tabular-nums tracking-tight"
              >
                {formattedFocus}
              </p>
              {controls}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p
                style={{ fontSize: timeSize, lineHeight: 1 }}
                className="whitespace-nowrap tabular-nums tracking-tight"
              >
                {formattedFocus}
              </p>
              {controls}
            </div>
          )}
        </>
      );
    }

    /* ---------------- MÉMO ---------------- */
    if (type === "note") {
      if (m.mini) {
        return (
          <div className="flex h-full w-full items-center justify-center text-center">
            <p
              style={{ fontSize: Math.max(11, m.body), lineHeight: 1.3 }}
              className="line-clamp-4 break-words text-[var(--text-muted)]"
            >
              {quickNote}
            </p>
          </div>
        );
      }

      return (
        <>
          <Badge Icon={StickyNote} tone="warm" size={m.label}>
            Mémo
          </Badge>
          {isPreview ? (
            <p
              style={{ fontSize: m.body, lineHeight: 1.4 }}
              className="line-clamp-2 break-words text-[var(--text-muted)]"
            >
              {quickNote}
            </p>
          ) : (
            <textarea
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              style={{
                fontSize: m.body,
                lineHeight: 1.4,
                padding: Math.round(m.body * 0.7),
              }}
              className={`min-h-0 w-full flex-1 resize-none rounded-[16px] bg-[var(--page-bg)] text-[var(--text-primary)] ${FOCUS}`}
            />
          )}
        </>
      );
    }

    /* ---------------- SÉRIE ---------------- */
    if (type === "streak") {
      const streakText = `${streakDays}j`;

      if (m.mini) {
        return <MiniValue size={miniSize(streakText)}>{streakText}</MiniValue>;
      }

      const btnW = Math.round(m.label * 4.4);
      const heroSize = fitFont(
        streakText,
        isPreview ? innerW : innerW - btnW - m.gap,
        m.hero,
        16
      );

      return (
        <>
          <Badge Icon={Flame} tone="dark" size={m.label}>
            Série
          </Badge>
          <div className="flex items-end justify-between gap-2">
            <p
              style={{ fontSize: heroSize, lineHeight: 1 }}
              className="whitespace-nowrap tabular-nums tracking-tight"
            >
              {streakText}
            </p>
            {!isPreview ? (
              <button
                type="button"
                disabled={streakCheckedToday}
                onClick={() => {
                  setStreakDays((d) => d + 1);
                  setStreakCheckedToday(true);
                }}
                style={{
                  fontSize: m.label,
                  paddingInline: Math.round(m.label * 1.1),
                  paddingBlock: Math.round(m.label * 0.55),
                }}
                className={`shrink-0 rounded-full bg-[var(--hero-text)] leading-none text-[var(--text-primary)] disabled:opacity-60 ${FOCUS}`}
              >
                {streakCheckedToday ? "OK" : "+1j"}
              </button>
            ) : null}
          </div>
        </>
      );
    }

    /* ---------------- HUMEUR ---------------- */
    if (type === "mood") {
      const moods = ["Motivé", "Calme", "Focus", "Zen"];

      if (m.mini) {
        return (
          <MiniValue size={miniSize(selectedMood)}>{selectedMood}</MiniValue>
        );
      }

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <Badge Icon={Smile} size={m.label}>
              Humeur
            </Badge>
            <span
              style={{ fontSize: m.label }}
              className="min-w-0 truncate text-[var(--text-muted)]"
            >
              {selectedMood}
            </span>
          </div>
          {!isPreview ? (
            <div
              style={{
                gap: Math.max(4, Math.round(m.gap / 2)),
                gridTemplateColumns: `repeat(${
                  width >= 320 ? 4 : 2
                }, minmax(0, 1fr))`,
              }}
              className="grid"
            >
              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setSelectedMood(mood)}
                  style={{
                    fontSize: m.body,
                    paddingBlock: Math.round(m.body * 0.55),
                  }}
                  className={`truncate rounded-[14px] px-1.5 transition-colors ${
                    selectedMood === mood
                      ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                      : "bg-[var(--page-bg)] text-[var(--text-muted)]"
                  } ${FOCUS}`}
                >
                  {mood}
                </button>
              ))}
            </div>
          ) : null}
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

  /* Calcule la largeur du bloc Bonjour sur desktop :
     - Minimum 50%
     - S'il y a des widgets à droite sur desktop (ex: 20%), le texte prend l'espace restant (jusqu'à 80% ou 100%)
  */
  const desktopRightUsedPct =
    isDesktop && headerDesktopWidgets.length > 0
      ? Math.min(
          50,
          Math.round(
            (headerDesktopWidgets.reduce((s, it) => s + it.width, 0) /
              Math.max(1, getBoardWidth())) *
              100
          )
        )
      : 0;

  const effectiveHeaderWidthPct = isDesktop
    ? Math.max(50, Math.min(100, headerDesktopWidthPct, 100 - desktopRightUsedPct))
    : 100;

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

              <div className="relative hidden h-12 min-w-[160px] items-center lg:flex">
                <motion.img
                  src={activeIcon}
                  alt="RemindMe!"
                  initial={false}
                  animate={{
                    opacity: showFullLogoDesktop ? 0 : 1,
                    scale: showFullLogoDesktop ? 0.85 : 1,
                  }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="pointer-events-none absolute left-0 h-11 w-11 object-contain"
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
                  className="h-11 w-auto object-contain"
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

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`}
                aria-pressed={themeKey === "B"}
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}
              >
                <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
              </button>

              <SidebarNav
                onLogoutClick={onLogoutClick}
                mobileInHeader
              />
            </div>
          </header>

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

          {/* ---------- Bande haute : "Bonjour Moundir, savais-tu ?" modulable uniquement sur desktop (min 50%, texte centré) ---------- */}
          <div
            ref={headerBandRef}
            onDragOver={(e) => {
              if (!editMode || !isDesktop) return;
              e.preventDefault();
              setDragOverTarget({ zone: "headerRight" });
            }}
            onDrop={handleDropOnHeaderRightDesktop}
            className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-stretch lg:justify-between"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              style={
                isDesktop
                  ? {
                      width: `${effectiveHeaderWidthPct}%`,
                      minWidth: "50%",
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
              {/* Sur desktop, le texte grandit avec la largeur du bloc (cqw) :
                  grand à 100 %, toujours lisible à 50 %. Mobile inchangé. */}
              <h1
                style={
                  isDesktop
                    ? { fontSize: "clamp(44px, 6.4cqw, 78px)", lineHeight: 1.08 }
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
                    ? { fontSize: "clamp(22px, 2.4cqw, 32px)", lineHeight: 1.35 }
                    : undefined
                }
                className="max-w-[30ch] text-center text-[19px] leading-[27px] text-[var(--text-muted)] [text-wrap:pretty] sm:max-w-[42ch] lg:max-w-[40ch]"
              >
                {DAILY_FACT}
              </p>

              {/* Poignée de redimensionnement horizontal : active UNIQUEMENT sur desktop en mode crayon */}
              {editMode && isDesktop ? (
                <button
                  type="button"
                  onPointerDown={startResizeHeaderDesktop}
                  aria-label="Redimensionner la largeur du message d'accueil"
                  title="Glisser droite/gauche pour ajuster (min 50%)"
                  className={`touch-none absolute bottom-0 right-0 z-20 inline-flex h-8 w-8 cursor-ew-resize items-end justify-end p-[7px] text-[var(--accent-primary)] transition-opacity ${
                    resizingId === "header-bonjour"
                      ? "opacity-100"
                      : "opacity-60 hover:opacity-100"
                  } ${FOCUS}`}
                >
                  <CornerGrip className="h-3 w-3" />
                </button>
              ) : null}
            </motion.div>

            {/* Zone droite desktop si des widgets sont placés à côté du texte */}
            {isDesktop &&
            (headerDesktopWidgets.length > 0 ||
              (editMode && effectiveHeaderWidthPct < 100)) ? (
              <div
                style={{ width: `${100 - effectiveHeaderWidthPct}%`, gap: GRID_GAP }}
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
                            {renderWidgetInner(spec.type, 280, 150, true)}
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
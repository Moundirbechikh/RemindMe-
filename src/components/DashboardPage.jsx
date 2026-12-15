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
  GripVertical,
  Layers,
  Maximize2,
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

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const RING_RADIUS = 40;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

const DAILY_FACT = "Les pieuvres possèdent trois cœurs et du sang bleu.";

const INITIAL_GOALS = [
  { id: 1, title: "Réviser le projet React", done: true },
  { id: 2, title: "Boire 2L d'eau", done: true },
  { id: 3, title: "Noter les dépenses du jour", done: true },
  { id: 4, title: "Lire 15 pages", done: false },
];

const INITIAL_TRANSACTIONS = [
  { id: 1, label: "Projet freelance", amount: 2500, type: "in" },
  { id: 2, label: "Transport & café", amount: -1000, type: "out" },
];

const INITIAL_ALERTS = [
  {
    id: 1,
    time: "18:00",
    message: "Il te reste 1 objectif aujourd'hui et ton budget est dans le vert.",
  },
  {
    id: 2,
    time: "08:30",
    message: "Pense à vérifier tes objectifs prioritaires avant ce soir.",
  },
];

/* Bornes Min / Max en pixels : autorise des formats carrés compacts dès 135x135px */
const WIDGET_SPECS = {
  goals: {
    type: "goals",
    title: "Objectifs du jour",
    subtitle: "Progression & liste de tâches",
    Icon: Target,
    minW: 135,
    maxW: 960,
    minH: 135,
    maxH: 560,
    defaultW: 165,
    defaultH: 165,
  },
  budget: {
    type: "budget",
    title: "Budget & Solde",
    subtitle: "Solde, entrées & sorties rapides",
    Icon: TrendingUp,
    minW: 135,
    maxW: 960,
    minH: 135,
    maxH: 520,
    defaultW: 165,
    defaultH: 165,
  },
  alerts: {
    type: "alerts",
    title: "Alertes utiles",
    subtitle: "Rappels et notifications du jour",
    Icon: BellRing,
    minW: 145,
    maxW: 1120,
    minH: 130,
    maxH: 520,
    defaultW: 360,
    defaultH: 160,
  },
  focus: {
    type: "focus",
    title: "Minuteur Focus",
    subtitle: "Chrono 25 min pour concentration",
    Icon: Clock,
    minW: 135,
    maxW: 720,
    minH: 135,
    maxH: 360,
    defaultW: 190,
    defaultH: 155,
  },
  note: {
    type: "note",
    title: "Mémo rapide",
    subtitle: "Bloc-notes instantané",
    Icon: StickyNote,
    minW: 145,
    maxW: 840,
    minH: 135,
    maxH: 420,
    defaultW: 260,
    defaultH: 190,
  },
  streak: {
    type: "streak",
    title: "Série active",
    subtitle: "Régularité des jours consécutifs",
    Icon: Flame,
    minW: 135,
    maxW: 720,
    minH: 135,
    maxH: 340,
    defaultW: 170,
    defaultH: 155,
  },
  mood: {
    type: "mood",
    title: "Humeur du jour",
    subtitle: "Suivi rapide de ton énergie",
    Icon: Smile,
    minW: 140,
    maxW: 720,
    minH: 135,
    maxH: 360,
    defaultW: 210,
    defaultH: 170,
  },
};

const CATALOG_LIST = Object.values(WIDGET_SPECS);

/* Structure par lignes (rows) :
   - Ligne 1 : 2 widgets carrés côte à côte (Objectifs + Budget)
   - Ligne 2 : Alertes
   - Ligne 3 : Chrono centré (largeur non maximale)
   Par défaut, `topRightSlot: false` sur desktop pour garder la zone top-right vide et laisser le titre prendre toute la largeur.
*/
const INITIAL_ROWS = [
  {
    id: "row-1",
    slot: "main",
    items: [
      { id: "w-goals", type: "goals", width: 165, height: 165 },
      { id: "w-budget", type: "budget", width: 165, height: 165 },
    ],
  },
  {
    id: "row-2",
    slot: "main",
    items: [{ id: "w-alerts", type: "alerts", width: 360, height: 160 }],
  },
  {
    id: "row-3",
    slot: "main",
    items: [{ id: "w-focus", type: "focus", width: 190, height: 155 }],
  },
];

function formatUsername(userEmail) {
  if (!userEmail) return "Moundir";
  const raw = userEmail.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  if (!raw) return "Moundir";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export default function DashboardPage({ userEmail, onLogoutClick }) {
  const { theme: themeKey, toggleTheme } = useTheme();

  /* Données métiers */
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [amountInput, setAmountInput] = useState("");
  const [alerts] = useState(INITIAL_ALERTS);

  /* Widgets bonus */
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [quickNote, setQuickNote] = useState(
    "Tester l'agencement par lignes et la taille dynamique du texte."
  );
  const [streakDays, setStreakDays] = useState(12);
  const [streakCheckedToday, setStreakCheckedToday] = useState(false);
  const [selectedMood, setSelectedMood] = useState("Motivé");

  /* État des lignes, de l'édition et du catalogue */
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [editMode, setEditMode] = useState(false);
  const [catalogScreenOpen, setCatalogScreenOpen] = useState(false);
  const [draggedMeta, setDraggedMeta] = useState(null); // { widgetId, fromRowId }
  const [dragOverTarget, setDragOverTarget] = useState(null); // { rowId, widgetId? }
  const [resizingId, setResizingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const [activeTab, setActiveTab] = useState("home");
  const [showFullLogoDesktop, setShowFullLogoDesktop] = useState(false);
  const mainBoardRef = useRef(null);

  const pushNotice = (text, tone = "info") => {
    setNotice({ id: Date.now(), text, tone });
  };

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

  const doneCount = goals.filter((g) => g.done).length;
  const totalCount = goals.length;
  const ratio = totalCount > 0 ? doneCount / totalCount : 0;
  const percent = Math.round(ratio * 100);

  const balance =
    11420 + transactions.reduce((acc, item) => acc + item.amount, 0);
  const monthlyDelta = transactions.reduce((acc, item) => acc + item.amount, 0);

  const formattedFocus = `${String(Math.floor(focusSeconds / 60)).padStart(
    2,
    "0"
  )}:${String(focusSeconds % 60).padStart(2, "0")}`;

  /* Actions données */
  const toggleGoal = (id) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g))
    );
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const trimmed = newGoalTitle.trim();
    if (!trimmed) return;
    setGoals((prev) => [
      ...prev,
      { id: Date.now(), title: trimmed, done: false },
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
      },
      ...prev,
    ]);
    setAmountInput("");
  };

  const getBoardWidth = () => {
    const el = mainBoardRef.current;
    if (!el) return 900;
    return Math.max(240, el.getBoundingClientRect().width);
  };

  /* Ajoute un widget dans une nouvelle ligne dédiée */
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
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        slot: "main",
        items: [newItem],
      },
    ]);

    pushNotice(`"${spec.title}" ajouté sur une nouvelle ligne.`, "info");
  };

  /* Supprime un widget et nettoie la ligne si elle devient vide */
  const removeWidgetFromBoard = (rowId, widgetId) => {
    setRows((prev) =>
      prev
        .map((r) =>
          r.id === rowId
            ? { ...r, items: r.items.filter((it) => it.id !== widgetId) }
            : r
        )
        .filter((r) => r.items.length > 0)
    );
    pushNotice("Widget retiré.", "info");
  };

  /* Redimensionnement libre : droite/bas = agrandir, gauche/haut = rétrécir */
  const startResizePointer = (e, rowId, item) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();

    const spec = WIDGET_SPECS[item.type] || WIDGET_SPECS.goals;
    const startX = e.clientX;
    const startY = e.clientY;
    const baseW = item.width;
    const baseH = item.height;
    const boardW = getBoardWidth();

    let hitMsg = "";
    setResizingId(item.id);

    const onMove = (moveEv) => {
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;

      const rawW = Math.round(baseW + dx);
      const rawH = Math.round(baseH + dy);
      const effectiveMaxW = Math.min(spec.maxW, boardW);

      const nextW = clamp(rawW, spec.minW, effectiveMaxW);
      const nextH = clamp(rawH, spec.minH, spec.maxH);

      if (rawW < spec.minW) {
        hitMsg = `Largeur min (${spec.minW}px) atteinte.`;
      } else if (rawW > effectiveMaxW) {
        hitMsg = `Largeur max (${effectiveMaxW}px) atteinte.`;
      } else if (rawH < spec.minH) {
        hitMsg = `Hauteur min (${spec.minH}px) atteinte.`;
      } else if (rawH > spec.maxH) {
        hitMsg = `Hauteur max (${spec.maxH}px) atteinte.`;
      } else {
        hitMsg = "";
      }

      setRows((prev) =>
        prev.map((r) => {
          if (r.id !== rowId) return r;
          return {
            ...r,
            items: r.items.map((it) =>
              it.id === item.id ? { ...it, width: nextW, height: nextH } : it
            ),
          };
        })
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

  /* Déplacement fluide : échanger avec un widget (même ligne ou autre ligne) ou placer dans une ligne */
  const handleWidgetDragStart = (e, widgetId, fromRowId) => {
    if (!editMode) {
      e.preventDefault();
      return;
    }
    setDraggedMeta({ widgetId, fromRowId });
    e.dataTransfer.setData("text/plain", widgetId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropOnWidget = (e, targetRowId, targetWidgetId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();

    const { widgetId: srcId, fromRowId: srcRowId } = draggedMeta;
    if (srcId === targetWidgetId) {
      setDraggedMeta(null);
      setDragOverTarget(null);
      return;
    }

    setRows((prev) => {
      let srcItem = null;
      let targetItem = null;

      for (const r of prev) {
        for (const it of r.items) {
          if (it.id === srcId) srcItem = it;
          if (it.id === targetWidgetId) targetItem = it;
        }
      }

      if (!srcItem || !targetItem) return prev;

      /* Échange (swap) fluide entre les deux widgets */
      return prev.map((r) => ({
        ...r,
        items: r.items.map((it) => {
          if (it.id === srcId) return targetItem;
          if (it.id === targetWidgetId) return srcItem;
          return it;
        }),
      }));
    });

    setDraggedMeta(null);
    setDragOverTarget(null);
    pushNotice("Widgets échangés.", "info");
  };

  /* Déposer un widget dans une ligne (ou côte à côte si la place le permet) */
  const handleDropOnRow = (e, targetRowId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();

    const { widgetId: srcId, fromRowId: srcRowId } = draggedMeta;
    const boardW = getBoardWidth();

    setRows((prev) => {
      const srcRow = prev.find((r) => r.id === srcRowId);
      const targetRow = prev.find((r) => r.id === targetRowId);
      if (!srcRow || !targetRow) return prev;

      const movingItem = srcRow.items.find((it) => it.id === srcId);
      if (!movingItem) return prev;

      if (srcRowId === targetRowId) return prev;

      const targetUsedW = targetRow.items.reduce((acc, it) => acc + it.width, 0);
      const gapCost = targetRow.items.length * 16;

      /* Si la ligne cible a assez de place, on place côte à côte ; sinon on crée une nouvelle ligne */
      if (targetUsedW + gapCost + movingItem.width <= boardW) {
        return prev
          .map((r) => {
            if (r.id === srcRowId) {
              return { ...r, items: r.items.filter((it) => it.id !== srcId) };
            }
            if (r.id === targetRowId) {
              return { ...r, items: [...r.items, movingItem] };
            }
            return r;
          })
          .filter((r) => r.items.length > 0);
      }

      const remaining = prev
        .map((r) =>
          r.id === srcRowId
            ? { ...r, items: r.items.filter((it) => it.id !== srcId) }
            : r
        )
        .filter((r) => r.items.length > 0);

      const targetIdx = remaining.findIndex((r) => r.id === targetRowId);
      const newRow = {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        slot: targetRow.slot || "main",
        items: [movingItem],
      };

      const copy = [...remaining];
      copy.splice(Math.max(0, targetIdx + 1), 0, newRow);
      return copy;
    });

    setDraggedMeta(null);
    setDragOverTarget(null);
  };

  /* Déplacer un widget vers le slot top-right sur desktop */
  const handleDropTopRightSlot = (e) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();

    const { widgetId: srcId, fromRowId: srcRowId } = draggedMeta;

    setRows((prev) => {
      const srcRow = prev.find((r) => r.id === srcRowId);
      const movingItem = srcRow?.items.find((it) => it.id === srcId);
      if (!movingItem) return prev;

      const withoutSrc = prev
        .map((r) =>
          r.id === srcRowId
            ? { ...r, items: r.items.filter((it) => it.id !== srcId) }
            : r
        )
        .filter((r) => r.items.length > 0);

      const existingTop = withoutSrc.find((r) => r.slot === "topRight");
      if (existingTop) {
        return withoutSrc.map((r) =>
          r.slot === "topRight"
            ? { ...r, items: [...r.items, movingItem] }
            : r
        );
      }

      return [
        {
          id: `row-topright-${Date.now()}`,
          slot: "topRight",
          items: [movingItem],
        },
        ...withoutSrc,
      ];
    });

    setDraggedMeta(null);
    setDragOverTarget(null);
  };

  const handleSelectTab = (id) => {
    setActiveTab(id);
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.querySelector(`[data-widget-type="${id}"]`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  /* Contenu et taille d'écriture proportionnels à width & height */
  const renderWidgetInner = (type, width, height, isPreview = false) => {
    const scale = isPreview
      ? 1
      : clamp(Math.min(width / 220, height / 170), 0.72, 1.55);

    const heroFontSize = isPreview ? 24 : Math.round(24 * scale);
    const labelFontSize = isPreview ? 11 : Math.max(10, Math.round(11 * scale));
    const bodyFontSize = isPreview ? 12 : Math.max(11, Math.round(12 * scale));

    const isTinySquare = !isPreview && width <= 185 && height <= 185;
    const isMedium = !isPreview && !isTinySquare && (width >= 260 || height >= 220);

    /* 1. OBJECTIFS */
    if (type === "goals") {
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="opacity-80"
            >
              Objectifs
            </span>
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.05 }}
              className="tabular-nums"
            >
              {percent}%
            </p>
          </div>
        );
      }

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-2.5 py-1 text-[var(--hero-badge-text)]"
            >
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              Objectifs
            </span>
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="tabular-nums text-[var(--hero-muted)]"
            >
              {doneCount}/{totalCount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p
                style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.1 }}
                className="tabular-nums"
              >
                {percent}%
              </p>
              <p
                style={{ fontSize: `${labelFontSize}px` }}
                className="text-[var(--hero-muted)]"
              >
                Progression
              </p>
            </div>

            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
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
              <span className="absolute text-[10px] tabular-nums">
                {percent}%
              </span>
            </div>
          </div>

          {!isPreview ? (
            <>
              <ul className="flex flex-col gap-1.5">
                {(isMedium ? goals : goals.slice(0, 2)).map((goal) => (
                  <li key={goal.id}>
                    <button
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      style={{ fontSize: `${bodyFontSize}px` }}
                      className={`flex w-full items-center gap-2 rounded-2xl bg-[var(--hero-badge-bg)] px-3 py-1.5 text-left transition-opacity hover:opacity-90 ${FOCUS}`}
                    >
                      {goal.done ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[var(--hero-ring-fill)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-3.5 w-3.5 shrink-0 text-[var(--hero-muted)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`truncate ${
                          goal.done ? "line-through opacity-75" : ""
                        }`}
                      >
                        {goal.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {isMedium ? (
                <form onSubmit={handleAddGoal} className="flex gap-1.5">
                  <input
                    type="text"
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    placeholder="Nouvel objectif..."
                    style={{ fontSize: `${bodyFontSize}px` }}
                    className={`h-8 min-w-0 flex-1 rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-3 text-[var(--hero-text)] placeholder:text-[var(--hero-muted)] ${FOCUS}`}
                  />
                  <button
                    type="submit"
                    aria-label="Ajouter"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--hero-text)] text-[var(--text-primary)] ${FOCUS}`}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              ) : null}
            </>
          ) : null}
        </>
      );
    }

    /* 2. BUDGET — affiche uniquement le prix au milieu en format carré compact */
    if (type === "budget") {
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="text-[var(--text-muted)]"
            >
              Budget
            </span>
            <p
              style={{ fontSize: `${Math.max(18, heroFontSize - 2)}px`, lineHeight: 1.05 }}
              className="tabular-nums"
            >
              {monthlyDelta >= 0 ? `+${monthlyDelta}` : monthlyDelta} Da
            </p>
          </div>
        );
      }

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[var(--accent-primary)]"
            >
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Budget
            </span>
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="truncate text-[var(--text-muted)]"
            >
              Solde : {balance.toLocaleString("fr-FR")} Da
            </span>
          </div>

          <div>
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.1 }}
              className="tabular-nums"
            >
              {monthlyDelta >= 0 ? `+${monthlyDelta}` : monthlyDelta} Da
            </p>
            <p
              style={{ fontSize: `${labelFontSize}px` }}
              className="mt-0.5 text-[var(--text-muted)]"
            >
              Ce mois-ci
            </p>
          </div>

          {!isPreview && isMedium ? (
            <div className="flex flex-wrap gap-1.5">
              <input
                type="number"
                min="1"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Montant"
                style={{ fontSize: `${bodyFontSize}px` }}
                className={`h-8 min-w-[80px] flex-1 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 text-[var(--text-primary)] ${FOCUS}`}
              />
              <button
                type="button"
                onClick={() => handleAddTransaction("in")}
                className={`inline-flex h-8 items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 text-[11px] text-[var(--hero-text)] ${FOCUS}`}
              >
                <ArrowDownLeft className="h-3 w-3" aria-hidden="true" />
                <span>+</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddTransaction("out")}
                className={`inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--container-high)] px-2.5 text-[11px] text-[var(--accent-primary)] ${FOCUS}`}
              >
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                <span>-</span>
              </button>
            </div>
          ) : null}
        </>
      );
    }

    /* 3. ALERTES */
    if (type === "alerts") {
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <BellRing
              className="h-5 w-5 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.1 }}
              className="tabular-nums"
            >
              {alerts.length}
            </p>
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="text-[var(--text-muted)]"
            >
              Alertes
            </span>
          </div>
        );
      }

      return (
        <>
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[var(--accent-primary)]"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              Alertes
            </span>
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="tabular-nums text-[var(--text-muted)]"
            >
              {alerts.length} actives
            </span>
          </div>

          <div
            className={`grid gap-2 ${
              !isPreview && width >= 480 ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {(isPreview ? alerts.slice(0, 1) : alerts).map((alert) => (
              <div
                key={alert.id}
                style={{ fontSize: `${bodyFontSize}px` }}
                className="rounded-2xl bg-[var(--page-bg)] p-2.5 leading-[1.4]"
              >
                <p
                  style={{ fontSize: `${labelFontSize}px` }}
                  className="text-[var(--accent-primary)]"
                >
                  {alert.time}
                </p>
                <p className="mt-0.5 text-[var(--text-primary)]">
                  {alert.message}
                </p>
              </div>
            ))}
          </div>
        </>
      );
    }

    /* 4. MINUTEUR FOCUS — chrono centré si petit */
    if (type === "focus") {
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="text-[var(--text-muted)]"
            >
              Focus
            </span>
            <p
              style={{ fontSize: `${Math.max(18, heroFontSize - 2)}px`, lineHeight: 1.05 }}
              className="tabular-nums"
            >
              {formattedFocus}
            </p>
          </div>
        );
      }

      return (
        <>
          <span
            style={{ fontSize: `${labelFontSize}px` }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[var(--accent-primary)]"
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Focus
          </span>
          <div className="flex items-center justify-between gap-2">
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.1 }}
              className="tabular-nums"
            >
              {formattedFocus}
            </p>
            {!isPreview ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFocusRunning((p) => !p)}
                  aria-label={focusRunning ? "Pause" : "Démarrer"}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] ${FOCUS}`}
                >
                  {focusRunning ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusSeconds(25 * 60);
                  }}
                  aria-label="Réinitialiser"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] text-[var(--accent-primary)] ${FOCUS}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        </>
      );
    }

    /* 5. MÉMO RAPIDE */
    if (type === "note") {
      return (
        <>
          <span
            style={{ fontSize: `${labelFontSize}px` }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--pending-bg)] px-2.5 py-1 text-[var(--pending-text)]"
          >
            <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
            Mémo
          </span>
          {isPreview ? (
            <p
              style={{ fontSize: `${bodyFontSize}px` }}
              className="line-clamp-2 text-[var(--text-muted)]"
            >
              {quickNote}
            </p>
          ) : (
            <textarea
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              style={{ fontSize: `${bodyFontSize}px` }}
              className={`w-full flex-1 resize-none rounded-xl bg-[var(--page-bg)] p-2.5 leading-[1.4] text-[var(--text-primary)] ${FOCUS}`}
            />
          )}
        </>
      );
    }

    /* 6. SÉRIE ACTIVE */
    if (type === "streak") {
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="opacity-80"
            >
              Série
            </span>
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.05 }}
              className="tabular-nums"
            >
              {streakDays}j
            </p>
          </div>
        );
      }

      return (
        <>
          <span
            style={{ fontSize: `${labelFontSize}px` }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--hero-badge-bg)] px-2.5 py-1 text-[var(--hero-badge-text)]"
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            Série
          </span>
          <div className="flex items-end justify-between gap-2">
            <p
              style={{ fontSize: `${heroFontSize}px`, lineHeight: 1.1 }}
              className="tabular-nums"
            >
              {streakDays} jours
            </p>
            {!isPreview ? (
              <button
                type="button"
                disabled={streakCheckedToday}
                onClick={() => {
                  setStreakDays((d) => d + 1);
                  setStreakCheckedToday(true);
                }}
                className={`rounded-full bg-[var(--hero-text)] px-3 py-1.5 text-[11px] text-[var(--text-primary)] disabled:opacity-60 ${FOCUS}`}
              >
                {streakCheckedToday ? "OK" : "+1j"}
              </button>
            ) : null}
          </div>
        </>
      );
    }

    /* 7. HUMEUR DU JOUR */
    if (type === "mood") {
      const moods = ["Motivé", "Calme", "Focus", "Zen"];
      if (isTinySquare) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="text-[var(--text-muted)]"
            >
              Humeur
            </span>
            <p style={{ fontSize: `${Math.max(16, heroFontSize - 4)}px` }}>
              {selectedMood}
            </p>
          </div>
        );
      }

      return (
        <>
          <div className="flex items-center justify-between gap-1">
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[var(--accent-primary)]"
            >
              <Smile className="h-3.5 w-3.5" aria-hidden="true" />
              Humeur
            </span>
            <span
              style={{ fontSize: `${labelFontSize}px` }}
              className="text-[var(--text-muted)]"
            >
              {selectedMood}
            </span>
          </div>
          {!isPreview ? (
            <div className="grid grid-cols-2 gap-1.5">
              {moods.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMood(m)}
                  style={{ fontSize: `${bodyFontSize}px` }}
                  className={`rounded-xl py-1.5 transition-colors ${
                    selectedMood === m
                      ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                      : "bg-[var(--page-bg)] text-[var(--text-muted)]"
                  } ${FOCUS}`}
                >
                  {m}
                </button>
              ))}
            </div>
          ) : null}
        </>
      );
    }

    return null;
  };

  const renderWidgetCard = (rowId, item) => {
    const spec = WIDGET_SPECS[item.type] || WIDGET_SPECS.goals;
    const isDarkCard = item.type === "goals" || item.type === "streak";
    const isDropTarget =
      editMode && dragOverTarget?.widgetId === item.id;
    const isResizing = resizingId === item.id;

    return (
      <motion.article
        key={item.id}
        data-widget-type={item.type}
        layout={!isResizing}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
        draggable={editMode && !isResizing}
        onDragStart={(e) => handleWidgetDragStart(e, item.id, rowId)}
        onDragOver={(e) => {
          if (!editMode) return;
          e.preventDefault();
          e.stopPropagation();
          setDragOverTarget({ rowId, widgetId: item.id });
        }}
        onDrop={(e) => handleDropOnWidget(e, rowId, item.id)}
        onDragEnd={() => {
          setDraggedMeta(null);
          setDragOverTarget(null);
        }}
        style={{
          width: `${item.width}px`,
          height: `${item.height}px`,
          minWidth: `${spec.minW}px`,
          maxWidth: "100%",
          minHeight: `${spec.minH}px`,
          maxHeight: `${spec.maxH}px`,
        }}
        className={`relative flex shrink-0 flex-col justify-between gap-2 overflow-hidden rounded-[24px] p-3.5 transition-shadow ${
          editMode ? "pb-9" : "pb-3.5"
        } ${
          isDarkCard
            ? "text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)]"
            : "border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]"
        } ${isDropTarget ? "ring-2 ring-[var(--accent-primary)]" : ""} ${
          isResizing ? "ring-2 ring-[var(--accent-primary)]" : ""
        }`}
      >
        {/* Contrôles visibles UNIQUEMENT en mode crayon */}
        {editMode ? (
          <div className="flex items-center justify-between gap-1 text-[10px] opacity-75">
            <span className="inline-flex cursor-grab items-center gap-0.5 active:cursor-grabbing">
              <GripVertical className="h-3 w-3" aria-hidden="true" />
              <span>
                {Math.round(item.width)}×{Math.round(item.height)}
              </span>
            </span>

            <button
              type="button"
              onClick={() => removeWidgetFromBoard(rowId, item.id)}
              aria-label={`Supprimer ${spec.title}`}
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/10 hover:opacity-80 ${FOCUS}`}
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Contenu adaptatif */}
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
          {renderWidgetInner(item.type, item.width, item.height, false)}
        </div>

        {/* Poignée coin bas-droit : droite/bas = agrandir, gauche/haut = rétrécir */}
        {editMode ? (
          <button
            type="button"
            onPointerDown={(e) => startResizePointer(e, rowId, item)}
            aria-label={`Redimensionner ${spec.title}`}
            title="Glisser droite/bas pour agrandir, gauche/haut pour rétrécir"
            className={`touch-none absolute bottom-2 right-2 z-20 inline-flex h-7 w-7 cursor-nwse-resize items-center justify-center rounded-full border border-current/15 backdrop-blur-sm transition-transform active:scale-95 ${
              isResizing
                ? "scale-110 bg-[var(--accent-primary)] text-[var(--hero-text)]"
                : "bg-black/10 hover:scale-105"
            } ${FOCUS}`}
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
          </button>
        ) : null}
      </motion.article>
    );
  };

  const topRightRow = rows.find((r) => r.slot === "topRight");
  const mainRows = rows.filter((r) => r.slot !== "topRight");
  const hasTopRightWidgets = Boolean(topRightRow && topRightRow.items.length > 0);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="dashboard-top"
        data-theme={themeKey}
        aria-label="Tableau de bord RemindMe"
        className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
      >
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-6 px-4 py-4 pb-12 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-6 lg:px-6 lg:pl-[108px]">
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
              {/* Bouton + visible uniquement lorsque le crayon est activé */}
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

              {/* Bouton Crayon */}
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
                activeTab={activeTab}
                onSelectTab={handleSelectTab}
                onLogoutClick={onLogoutClick}
                mobileInHeader
              />
            </div>
          </header>

          {/* ---------- Message de retour (limites min/max, ajout, déplacement) ---------- */}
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

          {/* ---------- Zone haute : Titre + zone top-right optionnelle sur desktop ---------- */}
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6">
            {/* Si aucun widget n'est placé en top-right sur desktop, le titre prend toute la largeur (lg:col-span-12) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              className={`flex min-h-[240px] flex-col items-center justify-center gap-3 py-4 text-center lg:min-h-[175px] lg:items-start lg:justify-center lg:py-2 lg:text-left ${
                hasTopRightWidgets ? "lg:col-span-6" : "lg:col-span-12"
              }`}
            >
              <h1 className="text-[44px] leading-[48px] tracking-tight sm:text-[50px] sm:leading-[54px] lg:text-[48px] lg:leading-[52px]">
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
                className={`text-[20px] leading-[28px] text-[var(--text-muted)] lg:text-[22px] lg:leading-[30px] ${
                  hasTopRightWidgets ? "max-w-[540px]" : "max-w-[820px]"
                }`}
              >
                {DAILY_FACT}
              </p>
            </motion.div>

            {/* Zone top-right desktop : reste vide par défaut, active au drop en mode édition ou si un widget y est placé */}
            {editMode || hasTopRightWidgets ? (
              <div
                onDragOver={(e) => {
                  if (!editMode) return;
                  e.preventDefault();
                  setDragOverTarget({ rowId: "topRight" });
                }}
                onDrop={handleDropTopRightSlot}
                className={`hidden min-h-[175px] flex-wrap items-center justify-center gap-3 rounded-[24px] lg:col-span-6 lg:flex ${
                  editMode && !hasTopRightWidgets
                    ? "border-2 border-dashed border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)]/50 p-4 text-[12px] text-[var(--text-muted)]"
                    : ""
                } ${
                  dragOverTarget?.rowId === "topRight"
                    ? "ring-2 ring-[var(--accent-primary)]"
                    : ""
                }`}
              >
                {hasTopRightWidgets
                  ? topRightRow.items.map((item) =>
                      renderWidgetCard(topRightRow.id, item)
                    )
                  : "Glisser un widget ici (50% haut droit)"}
              </div>
            ) : null}
          </div>

          {/* ---------- Lignes modulables du Dashboard ---------- */}
          <motion.main
            ref={mainBoardRef}
            layout
            className="flex flex-col gap-4 lg:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {mainRows.map((row) => {
                const isSingleItem = row.items.length === 1;
                const singleItem = isSingleItem ? row.items[0] : null;
                const singleSpec = singleItem
                  ? WIDGET_SPECS[singleItem.type]
                  : null;
                /* Si un widget est seul sur sa ligne et que sa largeur n'est pas maximale, on le centre */
                const shouldCenterSingle =
                  isSingleItem &&
                  singleSpec &&
                  singleItem.width < singleSpec.maxW - 40 &&
                  singleItem.width < getBoardWidth() - 40;

                const isRowDropTarget =
                  editMode &&
                  dragOverTarget?.rowId === row.id &&
                  !dragOverTarget?.widgetId;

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
                    className={`flex flex-wrap items-center gap-4 rounded-[26px] transition-all lg:gap-5 ${
                      shouldCenterSingle ? "justify-center" : "justify-start"
                    } ${
                      editMode
                        ? "border border-dashed border-[var(--border-color)]/80 bg-[var(--card-bg,#FFFFFF)]/40 p-2.5"
                        : ""
                    } ${
                      isRowDropTarget
                        ? "ring-2 ring-[var(--accent-primary)] bg-[var(--container-high)]/30"
                        : ""
                    }`}
                  >
                    {row.items.map((item) => renderWidgetCard(row.id, item))}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {mainRows.length === 0 && !hasTopRightWidgets ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-[26px] border-2 border-dashed border-[var(--border-color)] p-8 text-center">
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
                      Bibliothèque visuelle · 7 widgets
                    </p>
                    <h2 className="text-[24px] leading-[30px] lg:text-[32px] lg:leading-[38px]">
                      Choisis un widget et sa taille
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCatalogScreenOpen(false)}
                    aria-label="Fermer l'écran des widgets"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] ${FOCUS}`}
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
                        className="flex flex-col justify-between gap-4 rounded-[26px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-4 [box-shadow:var(--card-shadow)]"
                      >
                        <div>
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <div>
                              <h3 className="text-[16px] leading-[22px]">
                                {spec.title}
                              </h3>
                              <p className="text-[12px] text-[var(--text-muted)]">
                                {spec.subtitle}
                              </p>
                            </div>
                            <span className="rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[11px] tabular-nums text-[var(--accent-primary)]">
                              W {spec.minW}–{spec.maxW} · H {spec.minH}–
                              {spec.maxH}
                            </span>
                          </div>

                          <div
                            className={`flex min-h-[160px] flex-col justify-between gap-2 rounded-[20px] p-4 ${
                              isDarkCard
                                ? "text-[var(--hero-text)] [background:var(--hero-bg)]"
                                : "border border-[var(--border-color)] bg-[var(--page-bg)]"
                            }`}
                          >
                            {renderWidgetInner(
                              spec.type,
                              spec.defaultW,
                              spec.defaultH,
                              true
                            )}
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
                              className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-2.5 py-1.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] ${FOCUS}`}
                            >
                              Min ({spec.minW}×{spec.minH})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                addWidgetToBoard(spec.type, {
                                  width: Math.min(
                                    spec.maxW,
                                    spec.defaultW + 260
                                  ),
                                  height: Math.min(
                                    spec.maxH,
                                    spec.defaultH + 120
                                  ),
                                });
                                setCatalogScreenOpen(false);
                              }}
                              className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-2.5 py-1.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] ${FOCUS}`}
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
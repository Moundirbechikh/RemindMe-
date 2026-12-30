import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import ExtraWidget, { CATALOG_LIST, getWidgetMetrics, WIDGET_SPECS } from "./ExtraWidget";
import { AlertCircle, Check, Layers, Pencil, Plus, X } from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import { useTheme } from "../context/ThemeContext";
import { useUserData } from "../context/UserDataContext";
import SidebarNav from "./SidebarNav";
import { getDashboardLayout, getFactOfDay, saveDashboardLayout } from "../services/appsScriptApi";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const GRID_GAP = 12;
const ROW_PAD = 20;
const FACT_REFRESH_INTERVAL_MS = 2 * 60 * 1000;
const FACT_FALLBACK = "L'information du jour sera bientôt disponible.";
const DAYS_LONG = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const INITIAL_ROWS = [
  { id: "row-1", cells: [{ id: "cell-1", items: [{ id: "w-goals", type: "goals", width: 145, height: 145 }] }, { id: "cell-2", items: [{ id: "w-budget", type: "budget", width: 145, height: 145 }] }] },
  { id: "row-2", cells: [{ id: "cell-3", items: [{ id: "w-week", type: "week", width: 320, height: 210 }] }] },
  { id: "row-3", cells: [{ id: "cell-4", items: [{ id: "w-balance", type: "balance", width: 320, height: 210 }] }] },
  { id: "row-4", cells: [{ id: "cell-5", items: [{ id: "w-alerts", type: "alerts", width: 320, height: 150 }] }] },
];

function DashboardLoadingScreen({ logo, icon }) {
  const [showLogo, setShowLogo] = useState(true);
  useEffect(() => {
    const interval = window.setInterval(() => setShowLogo((current) => !current), 1200);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.section role="status" aria-label="Préparation de ton espace RemindMe" className="fixed inset-0 z-100 flex min-h-dvh items-center justify-center bg-white text-slate-500" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: EASE_SMOOTH }}>
        <div className="flex flex-col items-center gap-7">
          <div className="flex h-32 w-[min(72vw,360px)] items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img key={showLogo ? "logo" : "icon"} src={showLogo ? logo : icon} alt="RemindMe!" className={showLogo ? "h-24 w-full object-contain" : "h-24 w-24 object-contain"} initial={{ opacity: 0, scale: 0.8, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 0.9, y: -10, filter: "blur(6px)" }} transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }} />
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium tracking-wide text-slate-600">Préparation de ton espace...</p>
            <motion.span aria-hidden="true" className="h-1 w-12 origin-left rounded-full bg-slate-300" animate={{ scaleX: [0.35, 1, 0.35], opacity: [0.55, 1, 0.55] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }} />
          </div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}

function DashboardWidgetsSkeleton({ isDesktop, showHeaderSlot }) {
  return (
    <div
      role="status"
      aria-label="Chargement des widgets"
      className="flex w-full flex-col gap-3"
    >
      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        <div className="h-[145px] w-[145px] animate-pulse rounded-[24px] bg-[var(--container-high)]/75" />
        <div className="h-[145px] w-[145px] animate-pulse rounded-[24px] bg-[var(--container-high)]/75" />
      </div>
      <div className="flex w-full justify-center">
        <div className="h-[210px] w-full max-w-[320px] animate-pulse rounded-[28px] bg-[var(--container-high)]/75 lg:max-w-[680px]" />
      </div>
      <div className="flex w-full justify-center">
        <div className="h-[180px] w-full max-w-[320px] animate-pulse rounded-[28px] bg-[var(--container-high)]/60 lg:max-w-[680px]" />
      </div>
      {isDesktop && showHeaderSlot ? (
        <span className="sr-only">Chargement des widgets de l'en-tête</span>
      ) : null}
    </div>
  );
}

const formatUsername = (userEmail) => {
  if (!userEmail) return "Moundir";
  const raw = userEmail.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Moundir";
};
const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const specOf = (type) => WIDGET_SPECS[type] || WIDGET_SPECS.goals;
const cellWidth = (cell) => Math.max(...cell.items.map((it) => it.width));
const cellHeight = (cell) => cell.items.reduce((s, it) => s + it.height, 0) + GRID_GAP * (cell.items.length - 1);
const rowStackHeight = (row) => row.cells.reduce((m, c) => (c.items.length > 1 ? Math.max(m, cellHeight(c)) : m), 0);
const rowMinWidth = (row) => row.cells.map((c) => Math.max(...c.items.map((it) => specOf(it.type).minW))).reduce((a, b) => a + b, 0) + GRID_GAP * (row.cells.length - 1);
const pruneRows = (rows) => rows.map((r) => ({ ...r, cells: r.cells.filter((c) => c.items.length > 0) })).filter((r) => r.cells.length > 0);
const removeFromRows = (rows, id) => pruneRows(rows.map((r) => ({ ...r, cells: r.cells.map((c) => ({ ...c, items: c.items.filter((it) => it.id !== id) })) })));

function fitRowToWidth(row, availW) {
  const gaps = GRID_GAP * (row.cells.length - 1);
  const widths = row.cells.map(cellWidth);
  const total = widths.reduce((a, b) => a + b, 0) + gaps;
  if (total <= availW) return row;
  const mins = row.cells.map((c) => Math.max(...c.items.map((it) => specOf(it.type).minW)));
  if (mins.reduce((a, b) => a + b, 0) + gaps > availW) return row;
  const excess = total - availW;
  const slack = widths.reduce((s, w, i) => s + (w - mins[i]), 0);
  const ratio = slack > 0 ? Math.min(1, excess / slack) : 0;
  const nextWidths = widths.map((w, i) => Math.floor(w - (w - mins[i]) * ratio));
  return { ...row, cells: row.cells.map((c, i) => ({ ...c, items: c.items.map((it) => ({ ...it, width: nextWidths[i] })) })) };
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

function getDropZone(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / Math.max(1, rect.width);
  const fy = (e.clientY - rect.top) / Math.max(1, rect.height);
  const [zone, dist] = [["left", fx], ["right", 1 - fx], ["top", fy], ["bottom", 1 - fy]].reduce((a, b) => (b[1] < a[1] ? b : a));
  return dist <= 0.28 ? zone : "center";
}

function zoneOverlayStyle(zone) {
  const inset = 4;
  if (zone === "left") return { left: inset, top: inset, bottom: inset, width: `calc(50% - ${inset}px)` };
  if (zone === "right") return { right: inset, top: inset, bottom: inset, width: `calc(50% - ${inset}px)` };
  if (zone === "top") return { top: inset, left: inset, right: inset, height: `calc(50% - ${inset}px)` };
  if (zone === "bottom") return { bottom: inset, left: inset, right: inset, height: `calc(50% - ${inset}px)` };
  return null;
}

function CornerGrip({ className = "" }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" className={className} aria-hidden="true">
      <path d="M11 3 3 11M11 7.5 7.5 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function DashboardPage({ userEmail, firstName, token, onLogoutClick }) {
  const { theme: themeKey, toggleTheme, canSwitchTheme } = useTheme();
  const { goals: storedGoals, transactions, loading: dataLoading, error: dataError, updateGoal, addGoal, addTransaction } = useUserData();

  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [addingQuickGoal, setAddingQuickGoal] = useState(false);
  const [addingQuickTransaction, setAddingQuickTransaction] = useState(false);
  const [dailyFact, setDailyFact] = useState("");
  const [factError, setFactError] = useState("");

  const [rows, setRows] = useState(INITIAL_ROWS);
  const [headerDesktopWidgets, setHeaderDesktopWidgets] = useState([]);
  const [layoutReady, setLayoutReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== "undefined" ? window.innerWidth >= 1024 : true));

  const [editMode, setEditMode] = useState(false);
  const [catalogScreenOpen, setCatalogScreenOpen] = useState(false);
  const [draggedMeta, setDraggedMeta] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);
  const [resizingId, setResizingId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [showFullLogoDesktop, setShowFullLogoDesktop] = useState(false);
  const boardRef = useRef(null);

  const pushNotice = (text, tone = "info") => setNotice({ id: Date.now(), text, tone });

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
        fetchingFact = false;
      }
    };

    refreshFact();
    const interval = window.setInterval(() => refreshFact(true), FACT_REFRESH_INTERVAL_MS);
    return () => { active = false; window.clearInterval(interval); };
  }, [token, onLogoutClick]);

  useEffect(() => {
    let cancelled = false;
    const loadLayout = async () => {
      try {
        const result = await getDashboardLayout(token);
        if (cancelled) return;
        const saved = result.layout;
        const valid = saved && Array.isArray(saved.rows) && Array.isArray(saved.headerDesktopWidgets)
          && saved.rows.every((r) => r?.cells?.every((c) => c?.items?.every((it) => it && typeof it.id === "string" && WIDGET_SPECS[it.type] && Number.isFinite(it.width) && Number.isFinite(it.height))))
          && saved.headerDesktopWidgets.every((it) => it && typeof it.id === "string" && WIDGET_SPECS[it.type] && Number.isFinite(it.width) && Number.isFinite(it.height));

        if (valid) {
          setRows(saved.rows);
          setHeaderDesktopWidgets(saved.headerDesktopWidgets);
        } else if (saved) {
          pushNotice("La disposition sauvegardée est invalide. La disposition par défaut est utilisée.", "warn");
        }
        setLayoutReady(true);
      } catch (error) {
        if (cancelled) return;
        pushNotice(error.message || "Impossible de charger la disposition.", "warn");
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
        await saveDashboardLayout(token, { version: 1, rows, headerDesktopWidgets });
      } catch (error) {
        pushNotice(error.message || "Impossible de sauvegarder la disposition.", "warn");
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
    const timer = window.setTimeout(() => setShowFullLogoDesktop(true), 650);
    return () => window.clearTimeout(timer);
  }, []);

  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;
  const username = firstName || formatUsername(userEmail);

  const currentDate = new Date();
  const currentDateKey = toKey(currentDate);
  const weekStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekKeys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return toKey(d);
  });
  const todayIdx = (currentDate.getDay() + 6) % 7;
  const monthPrefix = currentDateKey.slice(0, 7);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    d.setDate(d.getDate() - 6 + i);
    return { key: toKey(d), label: DAYS_LONG[(d.getDay() + 6) % 7] };
  });

  const getPeriodCount = (goal) => {
    if (goal.frequency === "once") return Number(Boolean(goal.done));
    const keys = goal.frequency === "weekly" ? weekKeys : goal.frequency === "monthly" ? Object.keys(goal.logs || {}).filter((k) => k.startsWith(monthPrefix)) : [currentDateKey];
    return keys.reduce((total, k) => total + (goal.logs?.[k] || 0), 0);
  };
  const goals = storedGoals.map((g) => ({ ...g, done: getPeriodCount(g) >= g.target }));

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
      const [y, m, d] = goal.deadline.split("-").map(Number);
      const remainingDays = Math.ceil((new Date(y, m - 1, d) - new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())) / 86400000);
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
  }).sort((a, b) => a.priority - b.priority);
  const criticalAlerts = alerts.filter((a) => a.priority === 0).length;

  const doneCount = goals.filter((g) => g.done).length;
  const totalCount = goals.length;
  const ratio = totalCount > 0 ? doneCount / totalCount : 0;
  const percent = Math.round(ratio * 100);

  const dailyGoals = storedGoals.filter((g) => g.frequency === "daily");
  const dailyTarget = dailyGoals.reduce((s, g) => s + g.target, 0);
  const actionsOn = (k) => dailyGoals.reduce((s, g) => s + (g.logs?.[k] || 0), 0);
  const todayActions = actionsOn(currentDateKey);
  const weekSeries = weekKeys.map((k, i) => (i > todayIdx ? null : dailyTarget ? Math.min(100, Math.round((actionsOn(k) / dailyTarget) * 100)) : 0));
  const weekElapsed = weekSeries.filter((v) => v !== null);
  const weekAvg = weekElapsed.length ? Math.round(weekElapsed.reduce((a, b) => a + b, 0) / weekElapsed.length) : 0;
  const weekTitles = weekKeys.map((k, i) => (i > todayIdx ? "à venir" : `${actionsOn(k)}/${dailyTarget} action${dailyTarget > 1 ? "s" : ""}`));

  const activeDays = new Set();
  storedGoals.forEach((g) => {
    Object.entries(g.logs || {}).forEach(([k, v]) => { if (v > 0) activeDays.add(k); });
    if (g.doneDate) activeDays.add(g.doneDate);
  });
  const todayActive = activeDays.has(currentDateKey);
  const streakCursor = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  if (!todayActive) streakCursor.setDate(streakCursor.getDate() - 1);
  let streakDays = 0;
  while (activeDays.has(toKey(streakCursor)) && streakDays < 3650) {
    streakDays += 1;
    streakCursor.setDate(streakCursor.getDate() - 1);
  }
  const streakDots = last7.map((d) => ({ ...d, active: activeDays.has(d.key) }));

  const balance = transactions.reduce((acc, it) => acc + it.amount, 0);
  const monthlyDelta = transactions.filter((it) => it.date?.startsWith(monthPrefix)).reduce((acc, it) => acc + it.amount, 0);
  const balanceSeries = last7.map((d) => transactions.filter((it) => (it.date || "") <= d.key).reduce((s, it) => s + it.amount, 0));
  const balanceLabels = last7.map((d) => d.label);
  const balanceDelta = balanceSeries[6] - balanceSeries[0];
  const balancePct = balanceSeries[0] ? Math.round((balanceDelta / Math.abs(balanceSeries[0])) * 100) : 0;
  const flowIns = last7.map((d) => transactions.filter((it) => it.date === d.key && it.amount > 0).reduce((s, it) => s + it.amount, 0));
  const flowOuts = last7.map((d) => transactions.filter((it) => it.date === d.key && it.amount < 0).reduce((s, it) => s - it.amount, 0));
  const weekIn = flowIns.reduce((a, b) => a + b, 0);
  const weekOut = flowOuts.reduce((a, b) => a + b, 0);
  const categoryTotals = transactions.filter((it) => it.amount < 0 && (it.date || "").startsWith(monthPrefix)).reduce((res, it) => ({ ...res, [it.category || "Autre"]: (res[it.category || "Autre"] || 0) + Math.abs(it.amount) }), {});
  const categoryData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const monthExpenseTotal = categoryData.reduce((s, it) => s + it.value, 0);

  const toggleGoal = async (id) => {
    const goal = storedGoals.find((g) => g.id === String(id));
    if (!goal) return;
    let changes;
    if (goal.frequency === "once") changes = { done: !goal.done, doneDate: !goal.done ? currentDateKey : "" };
    else {
      const logs = { ...(goal.logs || {}) };
      const currentCount = logs[currentDateKey] || 0;
      const nextCount = getPeriodCount({ ...goal, logs }) >= goal.target ? Math.max(0, currentCount - 1) : currentCount + 1;
      if (nextCount) logs[currentDateKey] = nextCount;
      else delete logs[currentDateKey];
      if (nextCount === currentCount) return;
      changes = { logs };
    }
    try { await updateGoal(goal.id, changes); } catch {}
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (addingQuickGoal || !newGoalTitle.trim()) return;
    setAddingQuickGoal(true);
    try {
      await addGoal({ title: newGoalTitle.trim(), category: "Personnel", priority: "Normale", frequency: "once", target: 1, done: false, doneDate: "", logs: {}, deadline: "", time: "" });
      setNewGoalTitle("");
    } catch {} finally { setAddingQuickGoal(false); }
  };

  const handleAddTransaction = async (type) => {
    if (addingQuickTransaction) return;
    const numeric = Number(amountInput);
    if (!numeric || Number.isNaN(numeric) || numeric <= 0) return;
    setAddingQuickTransaction(true);
    try {
      await addTransaction({ label: type === "in" ? "Entrée rapide" : "Dépense rapide", amount: type === "in" ? numeric : -numeric, type, category: "Autre", date: currentDateKey });
      setAmountInput("");
    } catch {} finally { setAddingQuickTransaction(false); }
  };

  const widgetData = {
    goals, doneCount, totalCount, ratio, percent, newGoalTitle, addingQuickGoal, dataLoading,
    todayActions, dailyTarget, weekAvg, weekSeries, weekTitles, todayIdx,
    streakDays, todayActive, streakDots,
    monthlyDelta, balance, amountInput, addingQuickTransaction,
    balanceDelta, balancePct, balanceSeries, balanceLabels,
    flowIns, flowOuts, weekIn, weekOut, categoryData, monthExpenseTotal,
    alerts, criticalAlerts,
  };
  const widgetActions = { toggleGoal, handleAddGoal, setNewGoalTitle, setAmountInput, handleAddTransaction };

  const getBoardWidth = () => Math.max(220, boardRef.current?.getBoundingClientRect().width || 960);

  const addWidgetToBoard = (type, customSize = null) => {
    const spec = specOf(type);
    const boardW = getBoardWidth();
    const reqW = customSize?.width ?? spec.defaultW;
    const reqH = customSize?.height ?? spec.defaultH;
    if (reqW > boardW + 16) return pushNotice(`Largeur (${reqW}px) supérieure à l'espace disponible (${Math.round(boardW)}px).`, "warn");
    const newItem = { id: `w-${type}-${Date.now()}`, type, width: clamp(reqW, spec.minW, Math.min(spec.maxW, boardW)), height: clamp(reqH, spec.minH, spec.maxH) };
    setRows((prev) => [...prev, { id: uid("row"), cells: [{ id: uid("cell"), items: [newItem] }] }]);
    pushNotice(`"${spec.title}" ajouté sur une nouvelle ligne.`, "info");
  };

  const removeWidgetFromBoard = (widgetId) => {
    setRows((prev) => removeFromRows(prev, widgetId));
    setHeaderDesktopWidgets((prev) => prev.filter((it) => it.id !== widgetId));
    pushNotice("Widget retiré.", "info");
  };

  const startResizeWidget = (e, item, size) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    const spec = specOf(item.type);
    const startX = e.clientX;
    const startY = e.clientY;
    const baseW = size?.width ?? item.width;
    const baseH = size?.height ?? item.height;
    const stretched = !!size?.stretched;
    const boardW = getBoardWidth();
    const rowPos = findInRows(rows, item.id);
    const maxByRow = rowPos
      ? boardW - ROW_PAD - rows[rowPos.rowIdx].cells.reduce((sum, c, i) => (i === rowPos.cellIdx ? sum : sum + cellWidth(c) + GRID_GAP), 0)
      : boardW;
    let hitMsg = "";
    setResizingId(item.id);

    const onMove = (moveEv) => {
      const rawW = Math.round(baseW + moveEv.clientX - startX);
      const rawH = Math.round(baseH + moveEv.clientY - startY);
      const effectiveMaxW = Math.min(spec.maxW, boardW, Math.max(spec.minW, maxByRow));
      const nextW = clamp(rawW, spec.minW, effectiveMaxW);
      const nextH = clamp(rawH, spec.minH, spec.maxH);
      hitMsg = rawW < spec.minW ? `Largeur min (${spec.minW}px) atteinte.` : rawW > effectiveMaxW ? `Largeur max (${effectiveMaxW}px) atteinte.` : !stretched && rawH < spec.minH ? `Hauteur min (${spec.minH}px) atteinte.` : !stretched && rawH > spec.maxH ? `Hauteur max (${spec.maxH}px) atteinte.` : "";

      setRows((prev) => prev.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (!c.items.some((it) => it.id === item.id)) return c;
          const isStack = c.items.length > 1;
          return { ...c, items: c.items.map((it) => (it.id === item.id ? { ...it, width: nextW, height: stretched ? it.height : nextH } : isStack ? { ...it, width: clamp(nextW, specOf(it.type).minW, specOf(it.type).maxW) } : it)) };
        }),
      })));
      setHeaderDesktopWidgets((prev) => prev.map((it) => (it.id === item.id ? { ...it, width: nextW, height: nextH } : it)));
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

  const resetDrag = () => { setDraggedMeta(null); setDragOverTarget(null); };
  const extractWidgetById = (id) => {
    const pos = findInRows(rows, id);
    return pos ? rows[pos.rowIdx].cells[pos.cellIdx].items[pos.itemIdx] : headerDesktopWidgets.find((it) => it.id === id) || null;
  };

  const handleDropOnWidget = (e, targetWidgetId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();
    const zone = getDropZone(e);
    const srcItem = extractWidgetById(draggedMeta.widgetId);
    const dstItem = extractWidgetById(targetWidgetId);
    if (!srcItem || !dstItem || srcItem.id === dstItem.id) return resetDrag();

    if (zone === "center") {
      const swapFn = (it) => (it.id === srcItem.id ? dstItem : it.id === dstItem.id ? srcItem : it);
      setRows((prev) => prev.map((r) => ({ ...r, cells: r.cells.map((c) => ({ ...c, items: c.items.map(swapFn) })) })));
      setHeaderDesktopWidgets((prev) => prev.map(swapFn));
      pushNotice("Widgets échangés.", "info");
    } else if (headerDesktopWidgets.some((it) => it.id === dstItem.id)) {
      const rest = headerDesktopWidgets.filter((it) => it.id !== srcItem.id);
      const idx = rest.findIndex((it) => it.id === dstItem.id);
      const next = [...rest];
      next.splice(zone === "left" || zone === "top" ? idx : idx + 1, 0, srcItem);
      setRows((prev) => removeFromRows(prev, srcItem.id));
      setHeaderDesktopWidgets(next);
      pushNotice("Widget déplacé.", "info");
    } else {
      const cleaned = removeFromRows(rows, srcItem.id);
      const pos = findInRows(cleaned, dstItem.id);
      if (pos) {
        const next = cleaned.map((r) => ({ ...r, cells: r.cells.map((c) => ({ ...c, items: [...c.items] })) }));
        const row = next[pos.rowIdx];
        const availW = getBoardWidth() - ROW_PAD;
        if (zone === "top" || zone === "bottom") {
          row.cells[pos.cellIdx].items.splice(zone === "top" ? pos.itemIdx : pos.itemIdx + 1, 0, srcItem);
          next[pos.rowIdx] = fitRowToWidth(row, availW);
        } else {
          const candidate = { ...row, cells: [...row.cells] };
          candidate.cells.splice(zone === "left" ? pos.cellIdx : pos.cellIdx + 1, 0, { id: uid("cell"), items: [srcItem] });
          if (rowMinWidth(candidate) <= availW) next[pos.rowIdx] = fitRowToWidth(candidate, availW);
          else next.splice(pos.rowIdx + 1, 0, { id: uid("row"), cells: [{ id: uid("cell"), items: [srcItem] }] });
        }
        setRows(next);
        setHeaderDesktopWidgets((prev) => prev.filter((it) => it.id !== srcItem.id));
        pushNotice("Widget déplacé.", "info");
      }
    }
    resetDrag();
  };

  const handleDropOnRow = (e, targetRowId) => {
    if (!editMode || !draggedMeta) return;
    e.preventDefault();
    e.stopPropagation();
    const movingItem = extractWidgetById(draggedMeta.widgetId);
    const targetRow = rows.find((r) => r.id === targetRowId);
    if (!movingItem || !targetRow || targetRow.cells.some((c) => c.items.some((it) => it.id === movingItem.id))) return resetDrag();
    const availW = getBoardWidth() - ROW_PAD;
    const cleaned = removeFromRows(rows, movingItem.id);
    const cleanedTarget = cleaned.find((r) => r.id === targetRowId);
    const candidate = cleanedTarget ? { ...cleanedTarget, cells: [...cleanedTarget.cells, { id: uid("cell"), items: [movingItem] }] } : null;
    const next = candidate && rowMinWidth(candidate) <= availW
      ? cleaned.map((r) => (r.id === targetRowId ? fitRowToWidth(candidate, availW) : r))
      : (() => { const copy = [...cleaned]; copy.splice(Math.max(0, cleaned.findIndex((r) => r.id === targetRowId) + 1), 0, { id: uid("row"), cells: [{ id: uid("cell"), items: [movingItem] }] }); return copy; })();
    setRows(next);
    setHeaderDesktopWidgets((prev) => prev.filter((it) => it.id !== movingItem.id));
    resetDrag();
  };

  const renderWidgetCard = (item, source, rowId = null, size = null) => {
    const spec = specOf(item.type);
    const width = size?.width ?? item.width;
    const height = size?.height ?? item.height;
    const stretched = !!size?.stretched;
    const m = getWidgetMetrics(width, height, false);
    const isDarkCard = item.type === "goals" || item.type === "streak";
    const isResizing = resizingId === item.id;
    const dropZone = editMode && dragOverTarget?.widgetId === item.id ? dragOverTarget.zone : null;
    const overlayStyle = dropZone ? zoneOverlayStyle(dropZone) : null;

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
        onDragStart={(e) => { if (!editMode) return e.preventDefault(); setDraggedMeta({ widgetId: item.id, source, rowId }); e.dataTransfer.setData("text/plain", item.id); e.dataTransfer.effectAllowed = "move"; }}
        onDragOver={(e) => { if (!editMode) return; e.preventDefault(); e.stopPropagation(); const zone = getDropZone(e); setDragOverTarget((prev) => (prev?.widgetId === item.id && prev.zone === zone ? prev : { widgetId: item.id, zone })); }}
        onDrop={(e) => handleDropOnWidget(e, item.id)}
        onDragEnd={resetDrag}
        style={{ width: `${width}px`, height: `${height}px`, minWidth: `${spec.minW}px`, maxWidth: "100%", minHeight: `${spec.minH}px`, maxHeight: stretched ? undefined : `${spec.maxH}px` }}
        className={`relative shrink-0 transition-shadow ${m.mini || !m.medium ? "rounded-[24px]" : "rounded-[28px]"} ${isDarkCard ? "text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)]" : "border border-[var(--border-color)]/60 bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]"} ${editMode ? "cursor-grab outline outline-1 outline-dashed outline-offset-[3px] outline-[var(--accent-primary)]/35 active:cursor-grabbing" : ""} ${dropZone === "center" || isResizing ? "ring-2 ring-[var(--accent-primary)]" : ""}`}
      >
        <div style={{ padding: m.pad, gap: m.gap }} className={`flex h-full w-full flex-col overflow-hidden rounded-[inherit] ${m.mini ? "justify-center" : "justify-between"}`}>
          <ExtraWidget type={item.type} goals={storedGoals} transactions={transactions} isPreview={false} width={width} height={height} data={widgetData} actions={widgetActions} />
        </div>
        {overlayStyle ? <div aria-hidden="true" style={overlayStyle} className="pointer-events-none absolute z-30 rounded-[18px] border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)]/20" /> : null}
        {editMode ? (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-1 w-7 -translate-x-1/2 rounded-full bg-[color-mix(in_srgb,currentColor_28%,transparent)]" />
            <button type="button" onClick={() => removeWidgetFromBoard(item.id)} aria-label={`Supprimer ${spec.title}`} className={`absolute -right-2 -top-2 z-20 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--page-bg)] shadow-md transition-transform hover:scale-110 ${FOCUS}`}><X className="h-3 w-3" aria-hidden="true" /></button>
            {isResizing ? <span className="pointer-events-none absolute bottom-2 left-3 z-10 text-[10px] tabular-nums opacity-70">{Math.round(width)}×{Math.round(height)}</span> : null}
            <button type="button" onPointerDown={(e) => startResizeWidget(e, item, size)} aria-label={`Redimensionner ${spec.title}`} className={`touch-none absolute bottom-0 right-0 z-20 inline-flex h-7 w-7 cursor-nwse-resize items-end justify-end p-[5px] transition-opacity ${isResizing ? "text-[var(--accent-primary)] opacity-100" : "opacity-60 hover:opacity-100"} ${FOCUS}`}><CornerGrip className="h-2.5 w-2.5" /></button>
          </>
        ) : null}
      </motion.article>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="dashboard-top" data-theme={themeKey} aria-label="Tableau de bord RemindMe" className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300">
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-5 px-4 py-4 pb-12 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-6 lg:px-6 lg:pl-[108px]">
          <header className="flex min-w-0 items-center justify-between gap-2">
            <a href="#top" className="inline-flex shrink-0 items-center">
              <img src={activeIcon} alt="RemindMe!" className="h-11 w-11 object-contain lg:hidden" />
              <div className="relative hidden h-[72px] min-w-[250px] items-center lg:flex">
                <motion.img src={activeIcon} alt="RemindMe!" initial={false} animate={{ opacity: showFullLogoDesktop ? 0 : 1, scale: showFullLogoDesktop ? 0.85 : 1 }} transition={{ duration: 0.35, ease: EASE_SMOOTH }} className="pointer-events-none absolute left-0 h-16 w-16 object-contain" />
                <motion.img src={activeLogo} alt="RemindMe!" initial={false} animate={{ opacity: showFullLogoDesktop ? 1 : 0, x: showFullLogoDesktop ? 0 : 8 }} transition={{ duration: 0.4, ease: EASE_SMOOTH }} className="h-16 w-auto object-contain" />
              </div>
            </a>

            <div className="flex shrink-0 items-center gap-2">
              <AnimatePresence>
                {editMode ? (
                  <motion.button type="button" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }} onClick={() => setCatalogScreenOpen(true)} aria-label="Ajouter un widget" className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] shadow-sm transition-transform hover:scale-105 lg:h-11 lg:w-11 ${FOCUS}`}><Plus className="h-4 w-4 lg:h-5 lg:w-5" aria-hidden="true" /></motion.button>
                ) : null}
              </AnimatePresence>
              <button type="button" onClick={() => setEditMode((prev) => !prev)} aria-label={editMode ? "Terminer la modification" : "Modifier et déplacer les widgets"} aria-pressed={editMode} className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] transition-colors lg:h-11 lg:w-11 ${editMode ? "bg-[var(--accent-primary)] text-[var(--hero-text)]" : "bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] hover:bg-[var(--container-high)]"} ${FOCUS}`}>
                {editMode ? <Check className="h-4 w-4" aria-hidden="true" /> : <Pencil className="h-4 w-4" aria-hidden="true" />}
              </button>
              {canSwitchTheme ? (
                <button type="button" onClick={toggleTheme} aria-label={`Changer le thème, thème ${themeKey} actif`} aria-pressed={themeKey === "B"} className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}>
                  <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
                </button>
              ) : null}
              <SidebarNav onLogoutClick={onLogoutClick} mobileInHeader />
            </div>
          </header>

          {dataLoading ? <p role="status" className="text-center text-[13px] text-[var(--text-muted)]">Chargement de tes données…</p> : null}
          {dataError ? <p role="alert" className="rounded-xl bg-[var(--pending-bg)] px-4 py-3 text-[13px] text-[var(--pending-text)]">{dataError}</p> : null}

          <AnimatePresence>
            {notice ? (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} role="status" className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px] ${notice.tone === "warn" ? "border-[var(--pending-text)]/40 bg-[var(--pending-bg)] text-[var(--pending-text)]" : "border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)]"}`}>
                <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{notice.text}</span></span>
                <button type="button" onClick={() => setNotice(null)} aria-label="Fermer" className="shrink-0 opacity-70 hover:opacity-100"><X className="h-4 w-4" aria-hidden="true" /></button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div onDragOver={(e) => { if (!editMode || !isDesktop) return; e.preventDefault(); setDragOverTarget({ zone: "headerRight" }); }} onDrop={(e) => { if (!editMode || !draggedMeta || !isDesktop) return; e.preventDefault(); e.stopPropagation(); const movingItem = extractWidgetById(draggedMeta.widgetId); if (!movingItem || headerDesktopWidgets.some((it) => it.id === movingItem.id)) return resetDrag(); setRows((prev) => removeFromRows(prev, movingItem.id)); setHeaderDesktopWidgets((prev) => [...prev, movingItem]); resetDrag(); }} className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-stretch lg:gap-0">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_SMOOTH }} style={isDesktop ? { width: headerDesktopWidgets.length > 0 || editMode ? "60%" : "100%", flexShrink: 0, containerType: "inline-size" } : undefined} className={`relative flex min-h-[220px] w-full min-w-0 flex-col items-center justify-center gap-3 rounded-[28px] px-2 py-4 text-center lg:min-h-[240px] lg:gap-5 lg:py-6 ${editMode && isDesktop ? "border border-dashed border-[var(--border-color)] px-6 pb-9" : ""}`}>
              <h1 style={isDesktop ? { fontSize: "78px", lineHeight: 1.08 } : undefined} className="text-center text-[42px] leading-[46px] tracking-tight [text-wrap:balance] sm:text-[48px] sm:leading-[52px]">
                <span className="lg:hidden">Bonjour<br />{username},<br />savais-tu ?</span>
                <span className="hidden lg:inline">Bonjour {username}, savais-tu ?</span>
              </h1>
              <p style={isDesktop ? { fontSize: "32px", lineHeight: 1.35 } : undefined} className="max-w-[30ch] text-center text-[19px] leading-[27px] text-[var(--text-muted)] [text-wrap:pretty] sm:max-w-[42ch] lg:max-w-[40ch]">
                {dailyFact || (factError ? FACT_FALLBACK : "Chargement de l'information du jour…")}
              </p>
            </motion.div>

            {isDesktop && (headerDesktopWidgets.length > 0 || editMode) ? (
              <div style={{ width: "40%", gap: GRID_GAP }} className={`flex min-w-0 flex-wrap items-center justify-center rounded-[28px] transition-colors ${editMode && headerDesktopWidgets.length === 0 ? "border border-dashed border-[var(--border-color)] p-3 text-center text-[12px] text-[var(--text-muted)]" : ""} ${dragOverTarget?.zone === "headerRight" ? "ring-2 ring-[var(--accent-primary)]" : ""}`}>
                {!layoutReady ? (
                  <div className="h-[160px] w-full max-w-[260px] animate-pulse rounded-[28px] bg-[var(--container-high)]/75" />
                ) : headerDesktopWidgets.length > 0 ? (
                  headerDesktopWidgets.map((item) => renderWidgetCard(item, "headerRight"))
                ) : (
                  "Déposer un widget ici"
                )}
              </div>
            ) : null}
          </div>

          <motion.main ref={boardRef} layout style={{ gap: GRID_GAP }} className="flex flex-col">
            {!layoutReady ? (
              <DashboardWidgetsSkeleton
                isDesktop={isDesktop}
                showHeaderSlot={headerDesktopWidgets.length > 0 || editMode}
              />
            ) : (
              <>
                <AnimatePresence mode="popLayout">
                  {rows.map((row) => {
                    const isRowDropTarget = editMode && dragOverTarget?.rowId === row.id;
                    const stackH = rowStackHeight(row);
                    return (
                      <motion.div key={row.id} layout onDragOver={(e) => { if (!editMode) return; e.preventDefault(); setDragOverTarget({ rowId: row.id }); }} onDrop={(e) => handleDropOnRow(e, row.id)} style={{ gap: GRID_GAP }} className={`flex w-full flex-wrap items-center justify-center rounded-[28px] transition-colors ${editMode ? "border border-dashed border-[var(--border-color)]/70 bg-[var(--card-bg,#FFFFFF)]/30 p-2" : ""} ${isRowDropTarget ? "bg-[var(--container-high)]/30 ring-2 ring-[var(--accent-primary)]" : ""}`}>
                        {row.cells.map((cell) => {
                          const inStack = cell.items.length > 1;
                          const cw = cellWidth(cell);
                          return (
                            <div key={cell.id} style={{ gap: GRID_GAP }} className="flex max-w-full shrink-0 flex-col items-center justify-center">
                              {cell.items.map((item) => {
                                const spec = specOf(item.type);
                                const stretched = !inStack && stackH > 0;
                                return renderWidgetCard(item, "row", row.id, { width: inStack ? cw : item.width, height: stretched ? Math.max(spec.minH, stackH) : item.height, stretched, inStack });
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
                    <button type="button" onClick={() => { setEditMode(true); setCatalogScreenOpen(true); }} className={`inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[13px] text-[var(--hero-text)] ${FOCUS}`}><Layers className="h-4 w-4" aria-hidden="true" /><span>Voir les widgets disponibles</span></button>
                  </div>
                ) : null}
              </>
            )}
          </motion.main>
        </div>

        <AnimatePresence>
          {catalogScreenOpen ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="fixed inset-0 z-50 overflow-y-auto bg-[var(--page-bg)]/95 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Catalogue complet des widgets">
              <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
                  <div>
                    <p className="text-[12px] text-[var(--accent-primary)]">Bibliothèque visuelle · {CATALOG_LIST.length} widgets</p>
                    <h2 className="text-[24px] leading-[30px] lg:text-[32px] lg:leading-[38px]">Choisis un widget et sa taille</h2>
                  </div>
                  <button type="button" onClick={() => setCatalogScreenOpen(false)} aria-label="Fermer l'écran des widgets" className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] ${FOCUS}`}><X className="h-5 w-5" aria-hidden="true" /></button>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {CATALOG_LIST.map((spec) => {
                    const isDarkCard = spec.type === "goals" || spec.type === "streak";
                    return (
                      <div key={spec.type} className="flex flex-col justify-between gap-4 rounded-[28px] border border-[var(--border-color)]/60 bg-[var(--card-bg,#FFFFFF)] p-4 [box-shadow:var(--card-shadow)]">
                        <div>
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-[16px] leading-[22px]">{spec.title}</h3>
                              <p className="text-[12px] text-[var(--text-muted)]">{spec.subtitle}</p>
                            </div>
                            <span className="shrink-0 rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[11px] tabular-nums text-[var(--accent-primary)]">{spec.minW}×{spec.minH} – {spec.maxW}×{spec.maxH}</span>
                          </div>
                          <div className={`flex min-h-[170px] flex-col justify-between gap-2.5 rounded-[24px] p-4 ${isDarkCard ? "text-[var(--hero-text)] [background:var(--hero-bg)]" : "border border-[var(--border-color)]/60 bg-[var(--page-bg)]"}`}>
                            <ExtraWidget type={spec.type} goals={storedGoals} transactions={transactions} isPreview width={280} height={200} data={widgetData} actions={widgetActions} />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => { addWidgetToBoard(spec.type, { width: spec.minW, height: spec.minH }); setCatalogScreenOpen(false); }} className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] ${FOCUS}`}>Min ({spec.minW}×{spec.minH})</button>
                            <button type="button" onClick={() => { addWidgetToBoard(spec.type, { width: Math.min(spec.maxW, spec.defaultW + 240), height: Math.min(spec.maxH, spec.defaultH + 110) }); setCatalogScreenOpen(false); }} className={`rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] ${FOCUS}`}>Grand</button>
                          </div>
                          <button type="button" onClick={() => { addWidgetToBoard(spec.type); setCatalogScreenOpen(false); }} className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[12px] text-[var(--hero-text)] ${FOCUS}`}><Plus className="h-3.5 w-3.5" aria-hidden="true" /><span>Ajouter</span></button>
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
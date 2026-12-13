import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Eye,
  EyeOff,
  Lightbulb,
  Pencil,
  Plus,
  RefreshCw,
  Target,
  TrendingUp,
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

const DAILY_FACTS = [
  {
    category: "Science",
    text: "Les pieuvres possèdent trois cœurs et du sang bleu.",
  },
  {
    category: "Espace",
    text: "Une journée sur Vénus est plus longue que son année entière.",
  },
  {
    category: "Nature",
    text: "Les dauphins dorment avec un seul hémisphère du cerveau à la fois.",
  },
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
    message: "Ta découverte du jour est prête dans le widget Curiosité.",
  },
];

const DEFAULT_WIDGET_ORDER = ["goals", "budget", "fact", "alerts"];

const DEFAULT_WIDGET_SIZES = {
  goals: "normal",
  budget: "normal",
  fact: "normal",
  alerts: "normal",
};

const SIZE_OPTIONS = [
  { id: "compact", label: "Compact" },
  { id: "normal", label: "Normal" },
  { id: "large", label: "Large" },
];

const WIDGET_LABELS = {
  goals: "Objectifs",
  budget: "Budget",
  fact: "Curiosité",
  alerts: "Alertes",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.99 },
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

function formatUsername(userEmail) {
  if (!userEmail) return "Moundir";
  const raw = userEmail.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  if (!raw) return "Moundir";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function getWidgetSizeClasses(size) {
  if (size === "compact") {
    return "p-4 lg:col-span-4 lg:p-5";
  }
  if (size === "large") {
    return "p-6 lg:col-span-12 lg:p-7";
  }
  return "p-5 lg:col-span-6 lg:p-6";
}

export default function DashboardPage({ userEmail, onLogoutClick }) {
  const { theme: themeKey, toggleTheme } = useTheme();

  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [amountInput, setAmountInput] = useState("");
  const [factIndex, setFactIndex] = useState(0);
  const [alerts] = useState(INITIAL_ALERTS);

  const [widgetOrder, setWidgetOrder] = useState(DEFAULT_WIDGET_ORDER);
  const [widgetSizes, setWidgetSizes] = useState(DEFAULT_WIDGET_SIZES);
  const [hiddenWidgets, setHiddenWidgets] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [showFullLogoDesktop, setShowFullLogoDesktop] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowFullLogoDesktop(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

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

  const currentFact = DAILY_FACTS[factIndex];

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

  const cycleFact = () => {
    setFactIndex((prev) => (prev + 1) % DAILY_FACTS.length);
  };

  const moveWidget = (key, direction) => {
    setWidgetOrder((prev) => {
      const idx = prev.indexOf(key);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const setWidgetSize = (key, size) => {
    setWidgetSizes((prev) => ({ ...prev, [key]: size }));
  };

  const toggleWidgetVisibility = (key) => {
    setHiddenWidgets((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSelectTab = (id) => {
    setActiveTab(id);

    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    document.querySelector(`[data-widget="${id}"]`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const renderWidget = (key) => {
    if (hiddenWidgets.includes(key)) return null;
    const size = widgetSizes[key] || "normal";
    const sizeClass = getWidgetSizeClasses(size);
    const isCompact = size === "compact";

    if (key === "goals") {
      return (
        <motion.article
          key="goals"
          data-widget="goals"
          variants={cardVariants}
          className={`flex min-w-0 flex-col justify-between gap-5 rounded-[24px] text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] transition-all duration-300 ${sizeClass}`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--hero-badge-bg)] px-3 py-1 text-[13px] text-[var(--hero-badge-text)]">
              <Target className="h-4 w-4" aria-hidden="true" />
              Objectifs du jour
            </span>
            <span className="text-[13px] tabular-nums text-[var(--hero-muted)]">
              {doneCount}/{totalCount} faits
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[32px] leading-[38px] tabular-nums">
                {percent}%
              </p>
              <p className="mt-1 text-[13px] text-[var(--hero-muted)]">
                Progression quotidienne
              </p>
            </div>

            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg className="h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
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
                  transition={{ duration: 0.5, ease: EASE_SMOOTH }}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <span className="absolute text-[15px] tabular-nums">
                {doneCount}/{totalCount}
              </span>
            </div>
          </div>

          <ul className="flex flex-col gap-2">
            {(isCompact ? goals.slice(0, 2) : goals).map((goal) => (
              <li key={goal.id}>
                <button
                  type="button"
                  onClick={() => toggleGoal(goal.id)}
                  className={`flex w-full items-center gap-2.5 rounded-2xl bg-[var(--hero-badge-bg)] px-3.5 py-2.5 text-left text-[13px] transition-opacity hover:opacity-90 lg:text-[14px] ${FOCUS}`}
                >
                  {goal.done ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--hero-ring-fill)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 shrink-0 text-[var(--hero-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className={goal.done ? "line-through opacity-75" : ""}>
                    {goal.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddGoal} className="flex gap-2">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Ajouter un objectif..."
              className={`h-11 min-w-0 flex-1 rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-4 text-[13px] text-[var(--hero-text)] placeholder:text-[var(--hero-muted)] ${FOCUS}`}
            />
            <button
              type="submit"
              aria-label="Ajouter l'objectif"
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hero-text)] text-[var(--text-primary)] transition-transform active:scale-95 ${FOCUS}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </motion.article>
      );
    }

    if (key === "budget") {
      return (
        <motion.article
          key="budget"
          data-widget="budget"
          variants={cardVariants}
          className={`flex min-w-0 flex-col justify-between gap-5 rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)] transition-all duration-300 ${sizeClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-3 py-1 text-[13px] text-[var(--accent-primary)]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              Budget
            </span>
            <span className="text-[12px] text-[var(--text-muted)]">
              Solde : {balance.toLocaleString("fr-FR")} Da
            </span>
          </div>

          <div>
            <p className="text-[28px] leading-[34px] tabular-nums lg:text-[32px]">
              {monthlyDelta >= 0 ? `+${monthlyDelta}` : monthlyDelta} Da{" "}
              <span className="text-[14px] text-[var(--text-muted)]">
                ce mois
              </span>
            </p>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              Ajoute une entrée ou une dépense rapide.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="Montant (Da)"
              className={`h-11 min-w-0 flex-1 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ${FOCUS}`}
            />
            <button
              type="button"
              onClick={() => handleAddTransaction("in")}
              className={`inline-flex h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--accent-primary)] px-3.5 text-[12px] text-[var(--hero-text)] transition-opacity hover:opacity-90 ${FOCUS}`}
            >
              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Entrée</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddTransaction("out")}
              className={`inline-flex h-11 shrink-0 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--container-high)] px-3.5 text-[12px] text-[var(--accent-primary)] transition-opacity hover:opacity-90 ${FOCUS}`}
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sortie</span>
            </button>
          </div>

          <ul className="flex flex-col gap-2">
            {transactions.slice(0, isCompact ? 1 : 3).map((tx) => (
              <li
                key={tx.id}
                className="flex items-center justify-between rounded-2xl bg-[var(--page-bg)] px-3.5 py-2 text-[13px]"
              >
                <span className="text-[var(--text-muted)]">{tx.label}</span>
                <span className="tabular-nums text-[var(--text-primary)]">
                  {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Da
                </span>
              </li>
            ))}
          </ul>
        </motion.article>
      );
    }

    if (key === "fact") {
      return (
        <motion.article
          key="fact"
          data-widget="fact"
          variants={cardVariants}
          className={`flex min-w-0 flex-col justify-between gap-4 rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)] transition-all duration-300 ${sizeClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--pending-bg)] text-[var(--pending-text)]">
                <Lightbulb className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[12px] text-[var(--accent-primary)]">
                  Le saviez-vous ? · {currentFact.category}
                </p>
                <h2 className="text-[16px] leading-[22px]">Info du jour</h2>
              </div>
            </div>

            <button
              type="button"
              onClick={cycleFact}
              aria-label="Changer l'anecdote"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3 text-[25px] text-[var(--accent-primary)] transition-colors hover:bg-[var(--container-high)] ${FOCUS}`}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suivante</span>
            </button>
          </div>

          <p className="text-[15px] leading-[23px] text-[var(--text-primary)]">
            {currentFact.text}
          </p>
        </motion.article>
      );
    }

    if (key === "alerts") {
      return (
        <motion.article
          key="alerts"
          data-widget="alerts"
          variants={cardVariants}
          className={`flex min-w-0 flex-col justify-between gap-4 rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)] transition-all duration-300 ${sizeClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--container-high)] px-3 py-1 text-[13px] text-[var(--accent-primary)]">
              <BellRing className="h-4 w-4" aria-hidden="true" />
              Alertes
            </span>
            <span className="text-[12px] text-[var(--text-muted)]">
              {alerts.length} actives
            </span>
          </div>

          <ul className="flex flex-col gap-2.5">
            {(isCompact ? alerts.slice(0, 1) : alerts).map((alert) => (
              <li
                key={alert.id}
                className="rounded-2xl bg-[var(--page-bg)] p-3.5 text-[13px] leading-[20px]"
              >
                <p className="text-[11px] text-[var(--accent-primary)]">
                  Aujourd'hui · {alert.time}
                </p>
                <p className="mt-1 text-[var(--text-primary)]">{alert.message}</p>
              </li>
            ))}
          </ul>
        </motion.article>
      );
    }

    return null;
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="dashboard-top"
        data-theme={themeKey}
        aria-label="Tableau de bord RemindMe"
        className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
      >
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-5 px-4 py-4 pb-10 md:max-w-[760px] md:px-6 md:py-6 lg:max-w-[1280px] lg:gap-7 lg:px-6 lg:pl-[108px]">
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
              <button
                type="button"
                onClick={() => setEditMode((prev) => !prev)}
                aria-label="Personnaliser la taille et l'ordre des widgets"
                aria-pressed={editMode}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] transition-colors lg:h-11 lg:w-11 ${
                  editMode
                    ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                    : "bg-[var(--card-bg,#FFFFFF)] text-[var(--accent-primary)] hover:bg-[var(--container-high)]"
                } ${FOCUS}`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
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

          {/* ---------- Paragraphe simple au tout début ---------- */}
          <p className="text-[35px] leading-[42px] text-[var(--text-primary)] lg:text-[27px] lg:leading-[26px]">
            {username} savait tu ? {currentFact.text}
          </p>

          {/* ---------- Panneau crayon : taille et placement ---------- */}
          {editMode ? (
            <div className="rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-4 [box-shadow:var(--card-shadow)] lg:p-5">
              <p className="mb-3 text-[13px] text-[var(--accent-primary)]">
                Taille et emplacement des widgets
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {widgetOrder.map((key, index) => {
                  const isHidden = hiddenWidgets.includes(key);
                  const currentSize = widgetSizes[key] || "normal";

                  return (
                    <div
                      key={key}
                      className="flex flex-col gap-2.5 rounded-2xl bg-[var(--page-bg)] p-3.5 text-[13px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className={isHidden ? "opacity-50" : ""}>
                          {WIDGET_LABELS[key]}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveWidget(key, "up")}
                            aria-label={`Monter ${WIDGET_LABELS[key]}`}
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--container-high)] disabled:opacity-30 ${FOCUS}`}
                          >
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={index === widgetOrder.length - 1}
                            onClick={() => moveWidget(key, "down")}
                            aria-label={`Descendre ${WIDGET_LABELS[key]}`}
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--container-high)] disabled:opacity-30 ${FOCUS}`}
                          >
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWidgetVisibility(key)}
                            aria-label={
                              isHidden
                                ? `Afficher ${WIDGET_LABELS[key]}`
                                : `Masquer ${WIDGET_LABELS[key]}`
                            }
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--container-high)] ${FOCUS}`}
                          >
                            {isHidden ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-1.5">
                        {SIZE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setWidgetSize(key, opt.id)}
                            className={`flex-1 rounded-full py-1.5 text-[11px] transition-colors ${
                              currentSize === opt.id
                                ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                                : "border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            } ${FOCUS}`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* ---------- Grille des widgets ---------- */}
          <motion.main
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6"
          >
            {widgetOrder.map((key) => renderWidget(key))}
          </motion.main>
        </div>
      </section>
    </MotionConfig>
  );
}
import React, { useMemo, useState } from "react";
import {
  Home,
  CircleCheck,
  BarChart2,
  Calendar,
  User,
  Bell,
  Target,
  CheckCircle2,
  Flame,
  TrendingUp,
  Zap,
  Dumbbell,
  BookOpen,
  SquarePen,
  Moon,
  ArrowRight,
  Palette,
} from "lucide-react";

const PERIOD_STATS = {
  day: {
    caption: "Today",
    active: "9",
    activeTrend: "+2 new",
    completed: "7",
    completedTrend: "78%",
    streak: "14d",
    streakTrend: "Best: 18d",
    total: "84%",
    totalTrend: "+6%",
  },
  week: {
    caption: "This week",
    active: "24",
    activeTrend: "+4 vs last",
    completed: "20",
    completedTrend: "83%",
    streak: "14d",
    streakTrend: "Active",
    total: "83%",
    totalTrend: "+4%",
  },
  month: {
    caption: "December",
    active: "86",
    activeTrend: "+11%",
    completed: "74",
    completedTrend: "86%",
    streak: "18d",
    streakTrend: "Record",
    total: "86%",
    totalTrend: "+9%",
  },
};

const INITIAL_GOALS = [
  {
    id: "g1",
    title: "Morning deep work sprint",
    meta: "08:30 AM · Focus",
    GoalIcon: Zap,
    checked: true,
    defaultPendingLabel: "Pending",
  },
  {
    id: "g2",
    title: "Zone 2 run (5 km)",
    meta: "12:15 PM · Health",
    GoalIcon: Dumbbell,
    checked: true,
    defaultPendingLabel: "Pending",
  },
  {
    id: "g3",
    title: "Read 20 pages non-fiction",
    meta: "05:30 PM · Growth",
    GoalIcon: BookOpen,
    checked: true,
    defaultPendingLabel: "Pending",
  },
  {
    id: "g4",
    title: "Plan Friday priorities",
    meta: "08:30 PM · Planning",
    GoalIcon: SquarePen,
    checked: false,
    defaultPendingLabel: "Due 8:30 PM",
  },
  {
    id: "g5",
    title: "Evening wind down",
    meta: "09:45 PM · Wellness",
    GoalIcon: Moon,
    checked: false,
    defaultPendingLabel: "Upcoming",
  },
];

const WEEKLY_BARS = [
  { day: "Mon", height: 85, mode: "default" },
  { day: "Tue", height: 92, mode: "default" },
  { day: "Wed", height: 68, mode: "default" },
  { day: "Thu", height: 78, mode: "active" },
  { day: "Fri", height: 30, mode: "faded" },
  { day: "Sat", height: 20, mode: "faded" },
  { day: "Sun", height: 20, mode: "faded" },
];

const NAV_ITEMS = [
  { key: "home", label: "Home", Icon: Home },
  { key: "goals", label: "Goals", Icon: CircleCheck },
  { key: "statistics", label: "Statistics", Icon: BarChart2 },
  { key: "calendar", label: "Calendar", Icon: Calendar },
  { key: "profile", label: "Profile", Icon: User },
];

const AVATAR_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrB2zOep4jfQ12E4J6VBNOFsqjMGLpj1FsG_-Dnj41NtOzOJFbCadhm8cvnLZHiV9IQtEGAzICvXe7LHRAsQguYO4an-Yye9p0BC3Qe-p1XzE-p5FwWJhbz44XmYMpJgAgNWUxmUJbRDPD4g_NYbkWqb0_1E_vOueuCXQiqLQKVKnjBqaBIVy17Ck7az7t6TK2CxHZbRN3uj_HQAhYi60-hPUOemWsNlRT-0ECXBhXwTQtoJ_SyE";

const CIRCUMFERENCE = 289.03;

export default function First({ initialTheme = "A" }) {
  const [themeKey, setThemeKey] = useState(initialTheme === "B" ? "B" : "A");
  const [period, setPeriod] = useState("day");
  const [activeNav, setActiveNav] = useState("home");
  const [goals, setGoals] = useState(INITIAL_GOALS);

  const stats = PERIOD_STATS[period];
  const toggleTheme = () => setThemeKey((prev) => (prev === "A" ? "B" : "A"));

  const toggleGoal = (id) => {
    setGoals((prev) =>
      prev.map((goal) => (goal.id === id ? { ...goal, checked: !goal.checked } : goal))
    );
  };

  const { completedCount, totalGoals, percent, dashOffset } = useMemo(() => {
    const checkedInList = goals.filter((g) => g.checked).length;
    const totalCompleted = 4 + checkedInList;
    const total = 9;
    const pct = Math.round((totalCompleted / total) * 100);
    return {
      completedCount: totalCompleted,
      totalGoals: total,
      percent: pct,
      dashOffset: Number((CIRCUMFERENCE * (1 - pct / 100)).toFixed(2)),
    };
  }, [goals]);

  const ThemeSwitcher = ({ compact = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={themeKey === "B"}
      className={`inline-flex items-center gap-2 rounded-full border bg-[var(--card-bg)] text-[var(--text-primary)] border-[var(--border-color)] shadow-[var(--card-shadow)] font-medium transition-all duration-150 hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
        compact ? "h-9 px-2.5 text-[11px]" : "h-10 px-3.5 text-[12px]"
      }`}
    >
      <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-[var(--accent-primary)]" />
      <span className="whitespace-nowrap">
        {themeKey === "A" ? "Thème A · Homme" : "Thème B · Femme"}
      </span>
      <Palette className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
    </button>
  );

  const PeriodSelector = ({ mobile = false }) => (
    <div
      role="tablist"
      aria-label="Time period"
      className={`grid grid-cols-3 gap-1 p-1 rounded-full border bg-[var(--tab-list-bg)] border-[var(--border-color)] ${
        mobile ? "w-full" : ""
      }`}
    >
      {["day", "week", "month"].map((tabKey) => {
        const isSelected = period === tabKey;
        return (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => setPeriod(tabKey)}
            className={`rounded-full font-medium transition-colors duration-150 ${
              mobile ? "py-2.5 px-4 text-[12px]" : "py-2 px-5 text-[12px]"
            } ${
              isSelected
                ? "bg-[var(--tab-active-bg)] text-[var(--tab-active-text)] shadow-sm"
                : "text-[var(--tab-inactive-text)]"
            }`}
          >
            {tabKey.charAt(0).toUpperCase() + tabKey.slice(1)}
          </button>
        );
      })}
    </div>
  );

  const NotificationButton = ({ size = "desktop" }) => (
    <button
      type="button"
      aria-label="Notifications (2 unread)"
      className={`relative inline-flex items-center justify-center rounded-full border bg-[var(--card-bg)] text-[var(--text-primary)] border-[var(--border-color)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
        size === "mobile" ? "w-9 h-9" : "w-11 h-11"
      }`}
    >
      <Bell className={size === "mobile" ? "w-[19px] h-[19px]" : "w-5 h-5"} aria-hidden="true" />
      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--alert-red)] ring-2 ring-[var(--card-bg)]" />
    </button>
  );

  const HeroCard = ({ mobile = false }) => (
    <section aria-labelledby="daily-progress-heading" className={mobile ? "" : "col-span-12 lg:col-span-5"}>
      <div
        style={{ background: "var(--hero-bg)", boxShadow: "var(--hero-shadow)" }}
        className={`${
          mobile ? "rounded-[24px] p-6" : "h-full rounded-[24px] p-6 flex flex-col justify-between gap-4"
        } text-[var(--hero-text)] relative overflow-hidden transition-all duration-200`}
      >
        <div
          style={{ background: "radial-gradient(circle, var(--hero-glow) 0%, transparent 70%)" }}
          className={`pointer-events-none absolute -top-12 -right-12 rounded-full ${mobile ? "w-40 h-40" : "w-48 h-48"}`}
        />

        <div className="flex items-center justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <span
              className={`inline-flex items-center self-start rounded-full font-medium text-[12px] bg-[var(--hero-badge-bg)] text-[var(--hero-badge-text)] ${
                mobile ? "px-2.5 py-1" : "px-3 py-1"
              }`}
            >
              Daily Pulse
            </span>
            <h2 id="daily-progress-heading" className="text-[18px] leading-[24px] font-semibold tracking-[-0.2px]">
              Your daily progress
            </h2>
            <div className="flex items-baseline gap-2">
              <span className={`${mobile ? "text-[15px] leading-[20px]" : "text-[18px] leading-[24px]"} font-semibold tabular-nums`}>
                {completedCount}/{totalGoals}
              </span>
              <span className={`text-[var(--hero-muted)] ${mobile ? "text-[13px]" : "text-[14px]"}`}>
                goals completed
              </span>
            </div>
            {mobile && (
              <p className="text-[13px] leading-[18px] text-[var(--hero-muted)]">
                Two evening habits left to close out a strong Thursday.
              </p>
            )}
          </div>

          <div className={`relative shrink-0 flex items-center justify-center ${mobile ? "w-24 h-24" : "w-32 h-32"}`}>
            <svg className="w-full h-full" viewBox="0 0 112 112" aria-hidden="true">
              <circle cx="56" cy="56" r="46" fill="none" strokeWidth="9" stroke="var(--hero-ring-track)" />
              <circle
                cx="56"
                cy="56"
                r="46"
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                stroke="var(--hero-ring-fill)"
                style={{
                  transition: "stroke-dashoffset 400ms cubic-bezier(0.2, 0, 0, 1)",
                  transform: "rotate(-90deg)",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] leading-[32px] font-bold tracking-[-0.4px] tabular-nums">
                {percent}%
              </span>
            </div>
          </div>
        </div>

        {!mobile && (
          <p className="text-[14px] leading-[20px] relative z-10 text-[var(--hero-muted)]">
            Two evening habits left to close out a strong Thursday.
          </p>
        )}
      </div>
    </section>
  );

  const statCards = [
    { key: "active", StatIcon: Target, value: stats.active, trend: stats.activeTrend, isSuccess: true, label: "Active goals" },
    { key: "completed", StatIcon: CheckCircle2, value: stats.completed, trend: stats.completedTrend, isSuccess: true, label: "Completed goals" },
    { key: "streak", StatIcon: Flame, value: stats.streak, trend: stats.streakTrend, isSuccess: false, label: "Current streak" },
    { key: "total", StatIcon: TrendingUp, value: stats.total, trend: stats.totalTrend, isSuccess: true, label: "Total progress" },
  ];

  const PerformanceGrid = ({ mobile = false }) => (
    <section aria-labelledby="performance-heading" className={mobile ? "" : "col-span-12 lg:col-span-7 flex flex-col"}>
      <div className="flex items-center justify-between mb-2">
        <h2 id="performance-heading" className="text-[18px] leading-[24px] font-semibold tracking-[-0.2px]">
          Performance overview
        </h2>
        <span className="text-[12px] font-medium text-[var(--text-secondary)]">{stats.caption}</span>
      </div>

      <div className={`grid grid-cols-2 items-stretch ${mobile ? "gap-3" : "gap-4 flex-1"}`}>
        {statCards.map(({ key, StatIcon, value, trend, isSuccess, label }) => (
          <article
            key={key}
            style={{ boxShadow: "var(--card-shadow)" }}
            className="h-full rounded-[20px] p-4 border bg-[var(--card-bg)] border-[var(--border-color)] flex flex-col justify-between gap-3"
          >
            <header className="flex items-center justify-between gap-1">
              <span
                className={`${
                  mobile ? "w-9 h-9" : "w-10 h-10"
                } rounded-[16px] bg-[var(--container-high)] text-[var(--accent-primary)] inline-flex items-center justify-center shrink-0`}
              >
                <StatIcon className={mobile ? "w-[19px] h-[19px]" : "w-5 h-5"} aria-hidden="true" />
              </span>

              <span
                className={`text-[11px] font-medium rounded-full tabular-nums ${mobile ? "px-2 py-0.5" : "px-2.5 py-0.5"} ${
                  isSuccess
                    ? "text-[var(--success-text)] bg-[var(--success-bg)]"
                    : "text-[var(--pending-text)] bg-[var(--pending-bg)]"
                }`}
              >
                {trend}
              </span>
            </header>

            <div>
              <p
                className={`${
                  mobile ? "text-[22px] leading-[28px] tracking-[-0.3px]" : "text-[26px] leading-[32px] tracking-[-0.4px]"
                } font-bold tabular-nums`}
              >
                {value}
              </p>
              <p className="text-[13px] leading-[18px] mt-0.5 text-[var(--text-muted)]">{label}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );

  const GoalsList = ({ mobile = false }) => (
    <section aria-labelledby="todays-goals-heading" className={mobile ? "" : "col-span-12 lg:col-span-7 flex flex-col"}>
      <div className="flex items-center justify-between mb-2">
        <h2 id="todays-goals-heading" className="text-[18px] leading-[24px] font-semibold tracking-[-0.2px]">
          Today's goals
        </h2>
        <a
          href="#all-goals"
          onClick={(e) => e.preventDefault()}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-[8px] px-1 py-0.5"
        >
          <span>View all goals</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      <div
        style={{ boxShadow: "var(--card-shadow)" }}
        className={`${
          mobile ? "" : "flex-1"
        } rounded-[24px] border bg-[var(--card-bg)] border-[var(--border-color)] divide-y divide-[var(--border-color)] overflow-hidden`}
      >
        {goals.map(({ id, title, meta, GoalIcon, checked, defaultPendingLabel }) => (
          <label
            key={id}
            className={`flex items-center ${mobile ? "gap-3" : "gap-3.5"} p-4 cursor-pointer transition-colors duration-150 hover:opacity-95`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggleGoal(id)}
              style={{ accentColor: "var(--accent-primary)" }}
              className="w-5 h-5 rounded-[8px] shrink-0 cursor-pointer"
            />
            <span className="w-9 h-9 rounded-[16px] bg-[var(--container-high)] text-[var(--accent-primary)] inline-flex items-center justify-center shrink-0">
              <GoalIcon className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={`text-[14px] leading-[20px] truncate ${
                  checked ? "line-through text-[var(--text-muted)]" : "text-[var(--text-primary)]"
                }`}
              >
                {title}
              </p>
              <p className="text-[11px] leading-[14px] tabular-nums text-[var(--text-muted)]">{meta}</p>
            </div>
            <span
              className={`text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0 ${
                checked
                  ? "text-[var(--success-text)] bg-[var(--success-bg)]"
                  : "text-[var(--pending-text)] bg-[var(--pending-bg)]"
              }`}
            >
              {checked ? "Done" : defaultPendingLabel}
            </span>
          </label>
        ))}
      </div>
    </section>
  );

  const WeeklyActivityCard = ({ mobile = false }) => (
    <section aria-labelledby="weekly-activity-heading" className={mobile ? "" : "col-span-12 lg:col-span-5 flex flex-col"}>
      {!mobile && (
        <div className="flex items-center justify-between mb-2">
          <h2 id="weekly-activity-heading" className="text-[18px] leading-[24px] font-semibold tracking-[-0.2px]">
            Weekly activity
          </h2>
          <span className="text-[12px] font-medium px-3 py-0.5 rounded-full tabular-nums text-[var(--pending-text)] bg-[var(--pending-bg)]">
            5.8h focus
          </span>
        </div>
      )}

      <div
        style={{ boxShadow: "var(--card-shadow)" }}
        className={`${
          mobile ? "rounded-[24px] p-4" : "flex-1 rounded-[24px] p-6 flex flex-col justify-between gap-4"
        } border bg-[var(--card-bg)] border-[var(--border-color)]`}
      >
        {mobile ? (
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 id="weekly-activity-heading" className="text-[18px] leading-[24px] font-semibold tracking-[-0.2px]">
                Weekly activity
              </h2>
              <p className="text-[13px] leading-[18px] text-[var(--text-muted)]">Avg 82% completion · Mon–Sun</p>
            </div>
            <span className="text-[12px] font-medium px-3 py-1 rounded-full tabular-nums text-[var(--pending-text)] bg-[var(--pending-bg)]">
              5.8h focus
            </span>
          </div>
        ) : (
          <p className="text-[14px] leading-[20px] text-[var(--text-muted)]">
            Avg 82% daily goal completion across Monday–Sunday.
          </p>
        )}

        <div className={`grid grid-cols-7 items-end pt-2 ${mobile ? "gap-2 h-32" : "gap-3 h-52"}`}>
          {WEEKLY_BARS.map((bar) => (
            <div key={bar.day} className={`flex flex-col items-center h-full justify-end ${mobile ? "gap-2" : "gap-2.5"}`}>
              <div
                className={`w-full rounded-full flex items-end overflow-hidden bg-[var(--bar-track)] ${
                  mobile ? "max-w-[24px] h-24 p-0.5" : "max-w-[28px] h-40 p-1"
                }`}
              >
                <div
                  style={{
                    height: `${bar.height}%`,
                    backgroundColor: bar.mode === "active" ? "var(--bar-active)" : "var(--bar-default)",
                  }}
                  className={`w-full rounded-full transition-all duration-300 ${bar.mode === "faded" ? "opacity-40" : ""}`}
                />
              </div>
              <span
                className={`text-[11px] leading-[14px] font-medium ${
                  bar.mode === "active" ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
                }`}
              >
                {bar.day}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div
      data-theme={themeKey}
      className="min-h-screen w-full antialiased font-display bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-200"
    >
      {/* ==================== DESKTOP (md+) ==================== */}
      <div className="hidden md:flex min-h-screen w-full font-display">
        <aside className="w-64 shrink-0 border-r bg-[var(--card-bg)] border-[var(--border-color)] flex flex-col justify-between p-6">
          <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-[16px] bg-[var(--accent-primary)] text-[var(--hero-text)] inline-flex items-center justify-center text-[15px] font-bold">
                  P
                </span>
                <span className="text-[18px] leading-[24px] font-semibold tracking-tight">
                  PULSE
                </span>
              </div>
              <ThemeSwitcher />
            </div>

            <nav aria-label="Primary navigation">
              <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map(({ key, label, Icon }) => {
                  const isCurrent = activeNav === key;
                  return (
                    <li key={key}>
                      <a
                        href={`#${key}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setActiveNav(key);
                        }}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[16px] text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                          isCurrent
                            ? "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                        <span>{label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="pt-4 border-t border-[var(--border-color)] flex items-center gap-3">
            <img src={AVATAR_URL} alt="Alex" className="w-10 h-10 rounded-full object-cover border border-[var(--border-color)] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium truncate">Alex Mercer</p>
              <p className="text-[11px] truncate text-[var(--text-muted)]">{stats.streak} streak</p>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 p-8 max-w-[1160px] mx-auto flex flex-col gap-6">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[12px] font-medium mb-1 text-[var(--text-muted)]">Thursday, Dec 3</p>
              <h1 className="text-[36px] leading-[42px] tracking-[-0.5px] font-bold">
                Good evening, Alex
              </h1>
              <p className="text-[14px] leading-[20px] mt-1 text-[var(--text-muted)]">
                Steady momentum builds lasting habits.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <PeriodSelector />
              <NotificationButton size="desktop" />
            </div>
          </header>

          <div className="grid grid-cols-12 gap-6 items-stretch">
            <HeroCard />
            <PerformanceGrid />
          </div>

          <div className="grid grid-cols-12 gap-6 items-stretch">
            <GoalsList />
            <WeeklyActivityCard />
          </div>
        </div>
      </div>

      {/* ==================== PHONE (< md) ==================== */}
      <div className="flex md:hidden min-h-screen w-full max-w-[430px] mx-auto flex-col pb-28">
        <header className="px-5 pt-6 pb-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Thursday, Dec 3</p>
            <div className="flex items-center gap-1.5 shrink-0">
              <ThemeSwitcher compact />
              <NotificationButton size="mobile" />
              <a
                href="#profile"
                onClick={(e) => e.preventDefault()}
                aria-label="Alex profile"
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-[var(--card-bg)] shadow-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <img src={AVATAR_URL} alt="Alex" className="w-full h-full object-cover" />
              </a>
            </div>
          </div>

          <div>
            <h1 style={{ fontFamily: '"Sora", sans-serif' }} className="text-[24px] leading-[30px] tracking-[-0.3px] font-semibold">
              Good evening, Alex
            </h1>
            <p className="text-[13px] leading-[18px] mt-0.5 text-[var(--text-secondary)]">
              Steady momentum builds lasting habits.
            </p>
          </div>
        </header>

        <main className="px-5 flex flex-col gap-6">
          <HeroCard mobile />
          <PeriodSelector mobile />
          <PerformanceGrid mobile />
          <GoalsList mobile />
          <WeeklyActivityCard mobile />
        </main>

        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-0 right-0 z-40 max-w-[430px] mx-auto bg-white/95 border-t border-[var(--border-color)] px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <ul className="grid grid-cols-5 items-center">
            {NAV_ITEMS.map(({ key, label, Icon }) => {
              const isCurrent = activeNav === key;
              return (
                <li key={key}>
                  <a
                    href={`#${key}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveNav(key);
                    }}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                      isCurrent ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    <span
                      className={`px-3.5 py-1 rounded-full inline-flex items-center justify-center ${
                        isCurrent ? "bg-[var(--pending-bg)]" : ""
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] leading-[14px] font-medium">{label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Loader2,
  Pencil,
  Plus,
  Repeat2,
  Target,
  Trash2,
  X,
} from "lucide-react";
import AppPageShell from "./AppPageShell";
import ConfirmActionDialog from "./ConfirmActionDialog";
import { useUserData } from "../context/UserDataContext";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const CATEGORY_OPTIONS = [
  "Personnel",
  "Bien-être",
  "Études",
  "Travail",
  "Spirituel",
  "Finances",
];
const PRIORITIES = ["Basse", "Normale", "Haute", "Critique"];
const FREQ_LABELS = {
  daily: "Chaque jour",
  weekly: "Chaque semaine",
  monthly: "Chaque mois",
  once: "Une seule fois",
};
const MONTHS_SHORT = [
  "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
  "Juil", "Août", "Sep", "Oct", "Nov", "Déc",
];
const today = () => dateKey(new Date());
const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const startWeek = (date) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
};
const dateRange = (start, end) => {
  const dates = [];
  for (
    const cursor = new Date(start);
    cursor <= end;
    cursor.setDate(cursor.getDate() + 1)
  ) {
    dates.push(dateKey(cursor));
  }
  return dates;
};
const getPeriodKeys = (goal, date) => {
  const key = dateKey(date);
  if (goal.frequency === "daily") return [key];
  if (goal.frequency === "weekly")
    return dateRange(
      startWeek(date),
      new Date(
        startWeek(date).getFullYear(),
        startWeek(date).getMonth(),
        startWeek(date).getDate() + 6
      )
    );
  if (goal.frequency === "monthly")
    return dateRange(
      new Date(date.getFullYear(), date.getMonth(), 1),
      new Date(date.getFullYear(), date.getMonth() + 1, 0)
    );
  return goal.done ? [goal.doneDate || key] : [];
};
const goalCount = (goal, date) =>
  goal.frequency === "once"
    ? goal.done
      ? 1
      : 0
    : getPeriodKeys(goal, date).reduce(
        (sum, key) => sum + (goal.logs?.[key] || 0),
        0
      );
const shortDay = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const STATE_COLOR = {
  Réussi: "var(--accent-primary)",
  Manqué: "var(--pending-text)",
  "En cours": "var(--container-soft)",
  Prévu: "var(--border-color)",
};

const STATE_BADGE = {
  Réussi: "bg-[var(--accent-primary)] text-[var(--hero-text)]",
  Manqué: "bg-[var(--pending-bg)] text-[var(--pending-text)]",
  "En cours": "bg-[var(--container-high)] text-[var(--accent-primary)]",
  Prévu: "bg-[var(--page-bg)] text-[var(--text-muted)]",
};

export const periodState = (goal, date) => {
  const now = today();
  const count = goalCount(goal, date);
  const keys =
    goal.frequency === "once"
      ? [goal.deadline || goal.doneDate || now]
      : getPeriodKeys(goal, date);
  const first =
    [String(goal.created_at || "").slice(0, 10), ...Object.keys(goal.logs || {})]
      .filter(Boolean)
      .sort()[0] || "";
  const last = keys[keys.length - 1];
  const label =
    count >= goal.target
      ? "Réussi"
      : keys[0] > now
      ? "Prévu"
      : last >= now
      ? "En cours"
      : goal.frequency !== "once" && last < first
      ? "—"
      : "Manqué";
  return { count, label, key: keys[0] };
};

export const periodsOf = (goal, from, to) =>
  dateRange(from, to)
    .filter((k) => {
      const d = fromKey(k);
      if (goal.frequency === "weekly") return d.getDay() === 1;
      if (goal.frequency === "monthly") return d.getDate() === 1;
      if (goal.frequency === "once") return k === (goal.deadline || goal.doneDate);
      return true;
    })
    .map((k) => periodState(goal, fromKey(k)));

export const scoreOf = (goals, from, to) => {
  const list = goals
    .flatMap((g) => periodsOf(g, from, to))
    .filter((p) => p.label !== "Prévu" && p.label !== "—");
  const done = list.filter((p) => p.label === "Réussi").length;
  return {
    done,
    total: list.length,
    percent: list.length ? Math.round((done / list.length) * 100) : 0,
  };
};

function PeriodBarChart({ items }) {
  return (
    <div className="mt-3 grid grid-cols-6 gap-2 rounded-[22px] border border-[var(--border-color)]/80 bg-[var(--page-bg)]/70 p-3.5 sm:grid-cols-12 sm:gap-2.5">
      {items.map((it) => {
        const heightPct = Math.max(8, Math.min(100, it.value));
        return (
          <div
            key={it.label}
            className="flex h-36 flex-col items-center justify-end gap-1.5"
          >
            <span className="text-[10px] tabular-nums text-[var(--text-muted)]">
              {it.text || "—"}
            </span>
            <div className="flex h-full w-full items-end overflow-hidden rounded-t-[10px] bg-[var(--container-high)]/75">
              <motion.span
                initial={{ height: 0 }}
                animate={{ height: `${heightPct}%` }}
                transition={{ duration: 0.35 }}
                className="w-full rounded-t-[10px] bg-[var(--accent-primary)]"
                style={{ opacity: it.value > 0 ? 0.45 + (it.value / 100) * 0.55 : 0.2 }}
              />
            </div>
            <span className="text-[10.5px] text-[var(--text-muted)]">{it.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function SuiviPeriodes({ goals, selectedDate, onSelect }) {
  const [view, setView] = useState("Semaine");
  const date = fromKey(selectedDate);
  const y = date.getFullYear();
  const m = date.getMonth();
  const monday = startWeek(date);
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
  );
  const weekly = goals.filter((g) => g.frequency === "weekly");
  const done = weekly.filter((g) => periodState(g, date).label === "Réussi").length;
  const weeklyPct = weekly.length ? Math.round((done / weekly.length) * 100) : 0;

  const move = (dir) =>
    onSelect(
      dateKey(
        view === "Semaine"
          ? new Date(y, m, date.getDate() + 7 * dir)
          : view === "Mois"
          ? new Date(y, m + dir, 1)
          : new Date(y + dir, m, 1)
      )
    );

  const title =
    view === "Semaine"
      ? `${monday.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
        })} au ${week[6].toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
        })}`
      : view === "Mois"
      ? date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
      : String(y);

  const weekdays = shortDay.map((_, i) =>
    goals.reduce(
      (sum, g) =>
        sum +
        Object.entries(g.logs || {}).reduce(
          (s, [k, v]) =>
            s + (k.startsWith(String(y)) && (fromKey(k).getDay() + 6) % 7 === i ? v : 0),
          0
        ),
      0
    )
  );

  const monthScore = scoreOf(
    goals,
    new Date(y, m, 1),
    new Date(y, m + 1, 0)
  );

  const yearMonths = Array.from({ length: 12 }, (_, i) => {
    const s = scoreOf(goals, new Date(y, i, 1), new Date(y, i + 1, 0));
    return {
      label: MONTHS_SHORT[i],
      value: s.percent,
      text: s.total ? `${s.percent}%` : "",
    };
  });
  const yearAvg = Math.round(
    yearMonths.reduce((acc, item) => acc + item.value, 0) / 12
  );

  return (
    <section className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-6 lg:rounded-[32px] lg:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Période de suivi"
          className="inline-flex rounded-full border border-[var(--border-color)] bg-[var(--container-high)] p-1"
        >
          {["Semaine", "Mois", "Année"].map((v) => {
            const active = view === v;
            return (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(v)}
                className={`relative rounded-full px-3.5 py-1.5 text-[12px] transition-colors ${
                  active
                    ? "text-[var(--hero-text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                } ${FOCUS}`}
              >
                {active ? (
                  <motion.span
                    layoutId="suivi-period-pill"
                    transition={{ duration: 0.22 }}
                    className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                  />
                ) : null}
                <span className="relative z-10">{v}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-[14px]">
          <button
            type="button"
            aria-label="Précédent"
            onClick={() => move(-1)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] ${FOCUS}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[130px] text-center capitalize">{title}</span>
          <button
            type="button"
            aria-label="Suivant"
            onClick={() => move(1)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] ${FOCUS}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelect(today())}
            className={`ml-1 hidden h-9 rounded-full border border-[var(--border-color)] px-3 text-[12px] text-[var(--text-muted)] hover:bg-[var(--container-high)] hover:text-[var(--text-primary)] sm:inline-flex sm:items-center ${FOCUS}`}
          >
            Aujourd'hui
          </button>
        </div>
      </div>

      {view === "Semaine" && (
        <div className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-[22px] border border-[var(--border-color)]/80 bg-[var(--page-bg)]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Objectifs hebdomadaires
              </p>
              <p className="mt-0.5 text-[19px] tabular-nums">
                {done}/{weekly.length}{" "}
                <span className="text-[14px] text-[var(--text-muted)]">
                  complétés cette semaine
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3 sm:w-52">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--container-high)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${weeklyPct}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-[var(--accent-primary)]"
                />
              </div>
              <span className="text-[12px] tabular-nums text-[var(--accent-primary)]">
                {weeklyPct}%
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-[22px] border border-[var(--border-color)]">
            <table className="w-full min-w-[600px] border-collapse text-center text-[12px]">
              <thead>
                <tr className="bg-[var(--container-high)]/60 text-[var(--text-muted)]">
                  <th className="px-4 py-3 text-left font-normal">Objectif</th>
                  {week.map((d, i) => {
                    const k = dateKey(d);
                    const isSelected = k === selectedDate;
                    return (
                      <th
                        key={k}
                        className={`px-2 py-3 font-normal ${
                          isSelected ? "text-[var(--accent-primary)]" : ""
                        }`}
                      >
                        <span className="block text-[10px] uppercase">{shortDay[i]}</span>
                        <span className="text-[12px] tabular-nums">{d.getDate()}</span>
                      </th>
                    );
                  })}
                  <th className="px-4 py-3 text-right font-normal">Semaine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {goals
                  .filter((g) => g.frequency === "weekly" || g.frequency === "daily")
                  .map((g) => {
                    const p = periodState(g, date);
                    const total = week.reduce((s, d) => s + (g.logs?.[dateKey(d)] || 0), 0);
                    return (
                      <tr key={g.id} className="hover:bg-[var(--page-bg)]/60">
                        <td className="px-4 py-3 text-left">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {g.title}
                            </span>
                            <span className="rounded-full bg-[var(--container-high)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                              {g.frequency === "weekly" ? "Hebdo" : "Jour"}
                            </span>
                          </div>
                        </td>
                        {week.map((d) => {
                          const k = dateKey(d);
                          const val = g.logs?.[k] || 0;
                          const isSelected = k === selectedDate;
                          return (
                            <td key={k} className="px-1.5 py-2.5">
                              <button
                                type="button"
                                onClick={() => onSelect(k)}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl tabular-nums transition-colors ${
                                  isSelected
                                    ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                                    : val > 0
                                    ? "bg-[var(--container-high)] text-[var(--accent-primary)]"
                                    : "bg-[var(--page-bg)] text-[var(--text-muted)] hover:bg-[var(--container-high)]/70"
                                } ${FOCUS}`}
                              >
                                {val || "·"}
                              </button>
                            </td>
                          );
                        })}
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          {g.frequency === "daily" ? (
                            <span className="rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[11px] tabular-nums text-[var(--text-primary)]">
                              {total}/{g.target * 7}
                            </span>
                          ) : (
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] tabular-nums ${
                                STATE_BADGE[p.label] ||
                                "bg-[var(--container-high)] text-[var(--text-muted)]"
                              }`}
                            >
                              {p.count}/{g.target} · {p.label}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === "Mois" && (
        <div className="mt-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[var(--border-color)]/80 bg-[var(--page-bg)]/70 p-4">
            <div>
              <p className="text-[22px] tabular-nums">
                {monthScore.percent}%{" "}
                <span className="text-[14px] text-[var(--text-muted)]">
                  de réussite ({monthScore.done}/{monthScore.total})
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
              {[
                ["Réussi", "Réussi"],
                ["En cours", "En cours"],
                ["Manqué", "Manqué"],
              ].map(([label, keyName]) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <i
                    className="h-3 w-3 rounded-sm"
                    style={{ background: STATE_COLOR[keyName] }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-color)] rounded-[22px] border border-[var(--border-color)] px-4">
            {goals.map((g) => {
              const list = periodsOf(g, new Date(y, m, 1), new Date(y, m + 1, 0));
              if (!list.length) return null;
              return (
                <div
                  key={g.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13px]"
                >
                  <span className="font-medium text-[var(--text-primary)]">{g.title}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {list.map((p) => (
                      <i
                        key={p.key}
                        title={`${p.key} : ${p.label}`}
                        className="h-4 w-4 rounded-md"
                        style={{ background: STATE_COLOR[p.label] || "var(--container-high)" }}
                      />
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "Année" && (
        <div className="mt-5 flex flex-col gap-4">
          <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <span>Taux de réussite mensuel</span>
            <span className="rounded-full bg-[var(--container-high)] px-2.5 py-0.5 tabular-nums text-[var(--accent-primary)]">
              Moyenne {yearAvg}%
            </span>
          </div>
          <PeriodBarChart items={yearMonths} />
          <p className="pt-1 text-[13px] text-[var(--text-muted)]">
            Actions par jour de la semaine
          </p>
          <PeriodBarChart
            items={shortDay.map((d, i) => ({
              label: d,
              value: (weekdays[i] / Math.max(1, ...weekdays)) * 100,
              text: weekdays[i],
            }))}
          />
        </div>
      )}
    </section>
  );
}

export default function ObjectifsPage({ onLogoutClick }) {
  const { goals, loading, error, addGoal, updateGoal, removeGoal } = useUserData();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingGoalAction, setPendingGoalAction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState("Tous");
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(today());
  const [form, setForm] = useState({
    title: "",
    category: "Personnel",
    priority: "Normale",
    frequency: "daily",
    target: "1",
    deadline: "",
    time: "",
  });

  const selected = fromKey(selectedDate);
  const currentGoals = goals.filter(
    (goal) =>
      goal.frequency !== "once" ||
      !goal.deadline ||
      goal.deadline === selectedDate ||
      (!goal.done && goal.deadline < selectedDate)
  );
  const currentDone = currentGoals.filter(
    (goal) => goalCount(goal, selected) >= goal.target
  ).length;
  const completionRate = currentGoals.length
    ? Math.round((currentDone / currentGoals.length) * 100)
    : 0;
  const dailyGoals = goals.filter((goal) => goal.frequency === "daily");
  const todayTarget = dailyGoals.reduce((sum, goal) => sum + goal.target, 0);
  const todayDone = dailyGoals.reduce(
    (sum, goal) => sum + goalCount(goal, new Date()),
    0
  );
  const monthlyTarget = goals
    .filter((goal) => goal.frequency === "monthly")
    .reduce((sum, goal) => sum + goal.target, 0);
  const monthlyDone = goals
    .filter((goal) => goal.frequency === "monthly")
    .reduce((sum, goal) => sum + goalCount(goal, new Date()), 0);

  const filteredGoals = useMemo(
    () =>
      goals.filter((goal) => {
        if (filter === "Critiques") return goal.priority === "Critique";
        if (filter === "Quotidiens") return goal.frequency === "daily";
        if (filter === "En cours") return goalCount(goal, selected) < goal.target;
        return true;
      }),
    [filter, goals, selectedDate]
  );

  const chartData = useMemo(() => {
    const monday = startWeek(fromKey(selectedDate));
    return shortDay.map((label, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const key = dateKey(date);
      const completed = dailyGoals.reduce(
        (sum, goal) => sum + (goal.logs?.[key] || 0),
        0
      );
      const target = dailyGoals.reduce((sum, goal) => sum + goal.target, 0);
      return {
        label,
        completed,
        remaining: Math.max(target - completed, 0),
        date: key,
      };
    });
  }, [dailyGoals, goals, selectedDate]);

  const calendarDays = useMemo(() => {
    const first = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1
    );
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [calendarMonth]);

  const updateForm = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  const openNewGoal = () => {
    setEditingId(null);
    setForm({
      title: "",
      category: "Personnel",
      priority: "Normale",
      frequency: "daily",
      target: "1",
      deadline: "",
      time: "",
    });
    setFormOpen(true);
  };

  const openDatedGoal = () => {
    openNewGoal();
    setForm((f) => ({ ...f, frequency: "once", deadline: selectedDate }));
  };
  const openEditGoal = (goal) => {
    setEditingId(goal.id);
    setForm({
      title: goal.title,
      category: goal.category,
      priority: goal.priority,
      frequency: goal.frequency,
      target: String(goal.target),
      deadline: goal.deadline || "",
      time: goal.time || "",
    });
    setFormOpen(true);
  };
  const saveGoal = async (event) => {
    event.preventDefault();
    if (saving) return;
    const title = form.title.trim();
    if (!title) return;
    const next = {
      title,
      category: form.category,
      priority: form.priority,
      frequency: form.frequency,
      target:
        form.frequency === "once" ? 1 : Math.max(1, Number(form.target) || 1),
      deadline: form.deadline,
      time: form.time.trim(),
    };
    setSaving(true);
    try {
      if (editingId) await updateGoal(editingId, next);
      else await addGoal({ ...next, logs: {}, done: false, doneDate: "" });
      setFormOpen(false);
      setEditingId(null);
    } catch {
      // Le résultat est également annoncé par la notification globale.
    } finally {
      setSaving(false);
    }
  };
  const logCompletion = async (
    goal,
    direction,
    mode = direction > 0 ? "inc" : "dec"
  ) => {
    if (pendingGoalAction?.id === goal.id || deleting) return;
    const currentTotal = goalCount(goal, selected);
    if (direction < 0 && currentTotal <= 0) return;
    if (goal.frequency !== "once" && direction > 0 && currentTotal >= goal.target)
      return;

    let changes;
    if (goal.frequency === "once") {
      const nextDone = direction > 0;
      changes = { done: nextDone, doneDate: nextDone ? selectedDate : "" };
    } else {
      const logs = { ...(goal.logs || {}) };
      let day = selectedDate;
      if (direction < 0 && !logs[day]) {
        day = getPeriodKeys(goal, selected)
          .filter((k) => logs[k])
          .pop();
      }
      if (!day) return;
      const count = Math.max(0, (logs[day] || 0) + direction);
      if (count) logs[day] = count;
      else delete logs[day];
      changes = { logs };
    }

    setPendingGoalAction({ id: goal.id, mode });
    try {
      await updateGoal(goal.id, changes);
    } catch {
      // Erreur affichée par le contexte.
    } finally {
      setPendingGoalAction((current) =>
        current?.id === goal.id ? null : current
      );
    }
  };
  const deleteGoal = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await removeGoal(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // Le résultat est également annoncé par la notification globale.
    } finally {
      setDeleting(false);
    }
  };
  const monthLabel = calendarMonth.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <AppPageShell onLogoutClick={onLogoutClick}>
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-5 pb-10 lg:max-w-[1280px] lg:gap-7 lg:pb-14">
        {error ? (
          <p
            role="alert"
            className="rounded-xl bg-[var(--pending-bg)] px-4 py-3 text-sm text-[var(--pending-text)]"
          >
            {error}
          </p>
        ) : null}
        {loading ? (
          <p role="status" className="text-sm text-[var(--text-muted)]">
            Chargement de tes objectifs et transactions…
          </p>
        ) : null}
        <section
          className="flex flex-col gap-1 lg:flex-row lg:items-end lg:justify-between lg:gap-6"
          aria-labelledby="goals-page-title"
        >
          <div className="flex flex-col gap-1 lg:gap-2">
            <div className="flex items-center gap-2 text-[11px] text-[var(--accent-primary)] lg:text-[13px] lg:tracking-wide">
              <Target className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
              SUIVI DES OBJECTIFS
            </div>
            <h1
              id="goals-page-title"
              className="text-[25px] sm:text-[30px] lg:text-[42px] lg:leading-[48px]"
            >
              Objectifs & habitudes
            </h1>
            <p className="max-w-[62ch] text-[11px] leading-5 text-[var(--text-muted)] lg:max-w-[68ch] lg:text-[15px] lg:leading-6">
              Organise tes objectifs, suis tes répétitions dans le calendrier et
              ajuste facilement tes priorités et tes échéances.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewGoal}
            className={`hidden h-11 shrink-0 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-[13px] text-[var(--hero-text)] shadow-sm transition-transform hover:scale-[1.02] lg:inline-flex ${FOCUS}`}
          >
            <Plus className="h-4 w-4" />
            Nouvel objectif
          </button>
        </section>

        <section
          className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5"
          aria-label="Résumé des objectifs"
        >
          {[
            {
              label: "Aujourd'hui",
              value: `${todayDone}/${todayTarget}`,
              note: "actions réalisées",
            },
            {
              label: "Objectifs suivis",
              value: String(goals.length),
              note: "toutes fréquences",
            },
            {
              label: "Ce mois",
              value: `${monthlyDone}/${monthlyTarget}`,
              note: "jalons mensuels",
            },
            {
              label: "À terminer",
              value: String(
                goals.filter((goal) => goalCount(goal, new Date()) < goal.target)
                  .length
              ),
              note: "restent en cours",
            },
          ].map((stat, index) => (
            <motion.article
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.045 }}
              className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[28px] lg:p-6"
            >
              <p className="text-[11px] text-[var(--text-muted)] sm:text-[12px] lg:text-[14px]">
                {stat.label}
              </p>
              <p className="mt-1 text-[25px] tabular-nums sm:text-[30px] lg:mt-1.5 lg:text-[38px] lg:leading-[44px]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] text-[var(--text-muted)] sm:text-[11px] lg:mt-1 lg:text-[13px]">
                {stat.note}
              </p>
            </motion.article>
          ))}
        </section>

        <SuiviPeriodes
          goals={goals}
          selectedDate={selectedDate}
          onSelect={(k) => {
            setSelectedDate(k);
            const d = fromKey(k);
            setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
          }}
        />

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.95fr)] xl:gap-7">
          <div className="flex min-w-0 flex-col gap-5 lg:gap-7">
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--hero-shadow)] sm:p-6 lg:rounded-[32px] lg:p-7"
              aria-labelledby="calendar-title"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="calendar-title"
                    className="text-[23px] sm:text-[27px] lg:text-[30px] lg:leading-[36px]"
                  >
                    Calendrier d'activité
                  </h2>
                  <p className="mt-1 text-[12px] text-[var(--text-muted)] lg:text-[14px]">
                    Choisis un jour pour consulter ou modifier tes
                    accomplissements.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                    aria-label="Mois précédent"
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] lg:h-10 lg:w-10 ${FOCUS}`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date();
                      setCalendarMonth(
                        new Date(date.getFullYear(), date.getMonth(), 1)
                      );
                      setSelectedDate(today());
                    }}
                    className={`hidden h-9 items-center rounded-full border border-[var(--border-color)] px-3 text-[11px] sm:inline-flex lg:h-10 lg:px-4 lg:text-[13px] ${FOCUS}`}
                  >
                    Aujourd'hui
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                    aria-label="Mois suivant"
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] lg:h-10 lg:w-10 ${FOCUS}`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between lg:mt-5">
                <p className="text-[16px] capitalize lg:text-[19px]">
                  {monthLabel}
                </p>
                <span className="inline-flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[12px]">
                  <i className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                  activité enregistrée
                </span>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-1 text-center lg:mt-4 lg:gap-2">
                {shortDay.map((day) => (
                  <span
                    key={day}
                    className="py-2 text-[10px] text-[var(--text-muted)] sm:text-[11px] lg:text-[13px]"
                  >
                    {day}
                  </span>
                ))}
                {calendarDays.map((date) => {
                  const key = dateKey(date);
                  const inMonth = date.getMonth() === calendarMonth.getMonth();
                  const completions = goals.reduce(
                    (sum, goal) =>
                      sum +
                      (goal.logs?.[key] || 0) +
                      (goal.frequency === "once" && goal.doneDate === key
                        ? 1
                        : 0),
                    0
                  );
                  const selectedDay = key === selectedDate;
                  const planned = goals.some(
                    (g) =>
                      g.frequency === "once" &&
                      !g.done &&
                      g.deadline === key
                  );
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDate(key)}
                      aria-pressed={selectedDay}
                      aria-label={`${date.toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                      })}, ${completions} accomplissement(s)`}
                      className={`relative mx-auto flex aspect-square w-full max-w-[48px] flex-col items-center justify-center rounded-[14px] text-[12px] transition-colors sm:rounded-[16px] sm:text-[13px] lg:max-w-[56px] lg:rounded-[18px] lg:text-[15px] ${
                        selectedDay
                          ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                          : inMonth
                          ? "text-[var(--text-primary)] hover:bg-[var(--container-high)]"
                          : "text-[var(--text-muted)]/45 hover:bg-[var(--container-high)]"
                      } ${
                        planned && !selectedDay
                          ? "ring-1 ring-[var(--accent-primary)]"
                          : ""
                      } ${FOCUS}`}
                    >
                      <span>{date.getDate()}</span>
                      {completions > 0 ? (
                        <span
                          className={`mt-0.5 h-1 w-1 rounded-full lg:h-1.5 lg:w-1.5 ${
                            selectedDay
                              ? "bg-[var(--hero-ring-fill)]"
                              : "bg-[var(--accent-primary)]"
                          }`}
                        />
                      ) : (
                        <span className="mt-0.5 h-1 lg:h-1.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[18px] bg-[var(--container-high)]/55 px-4 py-3 lg:mt-5 lg:rounded-[22px] lg:px-5 lg:py-3.5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--accent-primary)] lg:h-5 lg:w-5" />
                  <p className="text-[12px] lg:text-[14px]">
                    {selected.toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openDatedGoal}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[11px] text-[var(--hero-text)] lg:h-10 lg:px-5 lg:text-[13px] ${FOCUS}`}
                >
                  <Plus className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  Ajouter
                </button>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--hero-shadow)] sm:p-6 lg:rounded-[32px] lg:p-7"
              aria-labelledby="goal-list-title"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2
                    id="goal-list-title"
                    className="text-[21px] lg:text-[26px] lg:leading-[32px]"
                  >
                    Objectifs & habitudes
                  </h2>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] lg:text-[14px]">
                    Coche une fois par action. Les habitudes gardent un
                    historique par date.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewGoal}
                  className={`inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-[12px] text-[var(--hero-text)] lg:h-11 lg:px-5 lg:text-[13px] ${FOCUS}`}
                >
                  <Plus className="h-4 w-4" />
                  Nouvel objectif
                </button>
              </div>

              <div className="mt-4 flex gap-1 overflow-x-auto rounded-full bg-[var(--container-high)] p-1 lg:gap-1.5 lg:p-1.5 [scrollbar-width:none]">
                {["Tous", "En cours", "Quotidiens", "Critiques"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={filter === item}
                    className={`shrink-0 rounded-full px-3 py-2 text-[10px] transition-colors sm:text-[11px] lg:px-4 lg:py-2 lg:text-[13px] ${
                      filter === item
                        ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    } ${FOCUS}`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="mt-3 divide-y divide-[var(--border-color)] lg:mt-4">
                <AnimatePresence initial={false}>
                  {filteredGoals.map((goal) => {
                    const count = goalCount(goal, selected);
                    const ratio = Math.min(1, count / goal.target);
                    const complete = count >= goal.target;
                    const isBusy = pendingGoalAction?.id === goal.id;
                    const pendingMode = isBusy ? pendingGoalAction.mode : null;
                    return (
                      <motion.article
                        key={goal.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        aria-busy={isBusy}
                        className="py-4 first:pt-2 last:pb-1 lg:py-5"
                      >
                        <div className="flex items-start gap-3 lg:gap-4">
                          <button
                            type="button"
                            disabled={isBusy || deleting}
                            onClick={() =>
                              logCompletion(goal, complete ? -1 : 1, "toggle")
                            }
                            aria-label={
                              isBusy && pendingMode === "toggle"
                                ? `Mise à jour en cours : ${goal.title}`
                                : complete
                                ? `Annuler une réalisation : ${goal.title}`
                                : `Enregistrer une réalisation : ${goal.title}`
                            }
                            className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors disabled:cursor-wait disabled:opacity-75 lg:h-10 lg:w-10 ${
                              complete
                                ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                                : "border border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-primary)]"
                            } ${FOCUS}`}
                          >
                            {isBusy && pendingMode === "toggle" ? (
                              <Loader2
                                className="h-4 w-4 animate-spin lg:h-4.5 lg:w-4.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <AnimatePresence mode="wait" initial={false}>
                                {complete ? (
                                  <motion.span
                                    key="done"
                                    initial={{ scale: 0.5 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0.5 }}
                                  >
                                    <Check className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    key="todo"
                                    initial={{ scale: 0.5 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0.5 }}
                                  >
                                    <Plus className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-[14px] lg:text-[17px] lg:leading-[24px]">
                                {goal.title}
                              </h3>
                              {goal.priority === "Critique" ? (
                                <span className="rounded-full bg-[var(--pending-bg)] px-2 py-0.5 text-[9px] text-[var(--pending-text)] lg:px-2.5 lg:text-[11px]">
                                  Critique
                                </span>
                              ) : null}
                              <span className="rounded-full bg-[var(--container-high)] px-2 py-0.5 text-[9px] text-[var(--accent-primary)] lg:px-2.5 lg:text-[11px]">
                                {FREQ_LABELS[goal.frequency]}
                              </span>
                            </div>

                            <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                              {goal.category}
                              {goal.time ? ` · ${goal.time}` : ""}
                              {goal.deadline
                                ? ` · Échéance ${fromKey(
                                    goal.deadline
                                  ).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "short",
                                  })}`
                                : ""}
                            </p>

                            {goal.frequency !== "once" ? (
                              <>
                                <div className="mt-2 flex items-center gap-2 lg:mt-3 lg:gap-3">
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--container-high)] lg:h-2">
                                    <motion.div
                                      initial={false}
                                      animate={{ width: `${ratio * 100}%` }}
                                      transition={{ duration: 0.3 }}
                                      className="h-full rounded-full bg-[var(--accent-primary)]"
                                    />
                                  </div>
                                  <span className="min-w-[42px] text-right text-[10px] tabular-nums text-[var(--text-muted)] lg:min-w-[52px] lg:text-[13px]">
                                    {count}/{goal.target}
                                  </span>
                                </div>

                                <div className="mt-2 flex items-center gap-1.5 lg:mt-2.5">
                                  <button
                                    type="button"
                                    onClick={() => logCompletion(goal, -1, "dec")}
                                    disabled={isBusy || deleting || count === 0}
                                    aria-label={`Retirer une réalisation pour ${goal.title}`}
                                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-color)] text-[13px] disabled:cursor-not-allowed disabled:opacity-40 lg:h-8 lg:w-8 lg:text-[14px] ${FOCUS}`}
                                  >
                                    {isBusy && pendingMode === "dec" ? (
                                      <Loader2
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      "-"
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => logCompletion(goal, 1, "inc")}
                                    disabled={isBusy || deleting || complete}
                                    aria-label={`Ajouter une réalisation pour ${goal.title}`}
                                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--container-high)] text-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-40 lg:h-8 lg:w-8 ${FOCUS}`}
                                  >
                                    {isBusy && pendingMode === "inc" ? (
                                      <Loader2
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      "+"
                                    )}
                                  </button>
                                  <span className="ml-1 text-[9px] text-[var(--text-muted)] lg:text-[12px]">
                                    {isBusy
                                      ? "Mise à jour en cours…"
                                      : goal.frequency === "daily"
                                      ? "réalisations pour ce jour"
                                      : goal.frequency === "weekly"
                                      ? "cette semaine"
                                      : "ce mois"}
                                  </span>
                                </div>
                              </>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            disabled={isBusy || deleting}
                            onClick={() => openEditGoal(goal)}
                            aria-label={`Modifier ${goal.title}`}
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--container-high)] disabled:cursor-not-allowed disabled:opacity-40 lg:h-9 lg:w-9 ${FOCUS}`}
                          >
                            <Pencil className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || deleting}
                            onClick={() => setDeleteTarget(goal)}
                            aria-label={`Supprimer ${goal.title}`}
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--pending-bg)] disabled:cursor-not-allowed disabled:opacity-40 lg:h-9 lg:w-9 ${FOCUS}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
                {!filteredGoals.length ? (
                  <p className="py-8 text-center text-[12px] text-[var(--text-muted)] lg:text-[14px]">
                    Aucun objectif dans cette catégorie.
                  </p>
                ) : null}
              </div>
            </motion.section>
          </div>

          <aside className="flex min-w-0 flex-col gap-5 lg:gap-7">
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="rounded-[28px] p-5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] sm:p-6 lg:rounded-[32px] lg:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[var(--hero-muted)] lg:text-[13px]">
                    Vue du jour
                  </p>
                  <h2 className="mt-1 text-[20px] lg:text-[25px]">
                    Progression globale
                  </h2>
                </div>
                <Target className="h-5 w-5 text-[var(--hero-ring-fill)] lg:h-6 lg:w-6" />
              </div>

              <div className="mt-5 flex items-center gap-4 lg:mt-6 lg:gap-6">
                <div className="relative h-[86px] w-[86px] shrink-0 lg:h-[104px] lg:w-[104px]">
                  <svg
                    viewBox="0 0 100 100"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="var(--hero-ring-track)"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="var(--hero-ring-fill)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 42}
                      initial={false}
                      animate={{
                        strokeDashoffset:
                          2 * Math.PI * 42 * (1 - completionRate / 100),
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[18px] tabular-nums lg:text-[22px]">
                    {completionRate}%
                  </span>
                </div>

                <div>
                  <p className="text-[25px] tabular-nums lg:text-[34px] lg:leading-[40px]">
                    {currentDone}
                    <span className="text-[14px] text-[var(--hero-muted)] lg:text-[18px]">
                      /{currentGoals.length}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--hero-muted)] lg:text-[13px]">
                    objectifs atteints le{" "}
                    {selected.toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-between border-t border-[var(--hero-ring-track)] pt-4 lg:mt-6 lg:pt-5">
                <div>
                  <p className="text-[18px] tabular-nums lg:text-[24px]">
                    {todayDone}
                  </p>
                  <p className="text-[9px] text-[var(--hero-muted)] lg:text-[12px]">
                    actions faites
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[18px] tabular-nums lg:text-[24px]">
                    {Math.max(0, todayTarget - todayDone)}
                  </p>
                  <p className="text-[9px] text-[var(--hero-muted)] lg:text-[12px]">
                    actions restantes
                  </p>
                </div>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[32px] lg:p-6"
              aria-labelledby="weekly-chart-title"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2
                    id="weekly-chart-title"
                    className="text-[17px] lg:text-[21px]"
                  >
                    Rythme de la semaine
                  </h2>
                  <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    Actions quotidiennes réalisées
                  </p>
                </div>
                <span className="rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[9px] text-[var(--accent-primary)] lg:px-3 lg:text-[12px]">
                  7 jours
                </span>
              </div>

              <div className="mt-4 h-[190px] w-full lg:h-[235px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border-color)"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--container-high)", opacity: 0.4 }}
                      contentStyle={{
                        background: "var(--card-bg)",
                        borderColor: "var(--border-color)",
                        borderRadius: 14,
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="completed"
                      name="Fait"
                      stackId="progress"
                      radius={[4, 4, 0, 0]}
                    >
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.date}
                          fill={
                            entry.date === selectedDate
                              ? "var(--accent-secondary)"
                              : "var(--accent-primary)"
                          }
                        />
                      ))}
                    </Bar>
                    <Bar
                      dataKey="remaining"
                      name="À faire"
                      stackId="progress"
                      fill="var(--container-high)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 flex items-center gap-4 text-[9px] text-[var(--text-muted)] lg:mt-3 lg:text-[12px]">
                <span className="flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[var(--accent-primary)] lg:h-2.5 lg:w-2.5" />
                  Réalisé
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[var(--container-soft)] lg:h-2.5 lg:w-2.5" />
                  Restant
                </span>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 lg:rounded-[28px] lg:p-6"
            >
              <div className="flex items-center gap-2">
                <Repeat2 className="h-4 w-4 text-[var(--accent-primary)] lg:h-5 lg:w-5" />
                <h2 className="text-[14px] lg:text-[17px]">Règles de suivi</h2>
              </div>

              <div className="mt-3 space-y-3 text-[10px] leading-4 text-[var(--text-muted)] lg:space-y-3.5 lg:text-[13px] lg:leading-5">
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Quotidien :
                  </strong>{" "}
                  les actions se réinitialisent chaque date, leur historique
                  reste dans le calendrier.
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Hebdomadaire / mensuel :
                  </strong>{" "}
                  chaque ajout compte dans la période en cours.
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Une fois :
                  </strong>{" "}
                  coche l'objectif pour le terminer définitivement.
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-[16px] bg-[var(--container-high)]/55 px-3 py-2 text-[10px] text-[var(--accent-primary)] lg:mt-5 lg:rounded-[18px] lg:px-4 lg:py-3 lg:text-[13px]">
                <Clock3 className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                Les alertes de retards sont générées automatiquement.
              </div>
            </motion.section>
          </aside>
        </div>

        <AnimatePresence>
          {formOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-end justify-center bg-black/35 p-0 backdrop-blur-sm sm:items-center sm:p-4"
              onMouseDown={(event) => {
                if (saving) return;
                if (event.target === event.currentTarget) setFormOpen(false);
              }}
            >
              <motion.section
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                className="max-h-[92dvh] w-full max-w-[640px] overflow-y-auto rounded-t-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-5 [box-shadow:var(--hero-shadow)] sm:rounded-[28px] sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[var(--accent-primary)] lg:text-[12px]">
                      Planification simple
                    </p>
                    <h2 className="mt-1 text-[23px] lg:text-[26px]">
                      {editingId ? "Modifier l'objectif" : "Créer un objectif"}
                    </h2>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                      Choisis le rythme et le nombre de fois à réaliser.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setFormOpen(false)}
                    aria-label="Fermer"
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] disabled:opacity-50 ${FOCUS}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={saveGoal}
                  className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] sm:col-span-2 lg:text-[13px]">
                    Nom de l'objectif
                    <input
                      autoFocus
                      required
                      value={form.title}
                      onChange={(event) =>
                        updateForm("title", event.target.value)
                      }
                      placeholder="Ex. Prière, lire, sport..."
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                    Répétition
                    <select
                      value={form.frequency}
                      onChange={(event) =>
                        updateForm("frequency", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    >
                      <option value="daily">Chaque jour</option>
                      <option value="weekly">Chaque semaine</option>
                      <option value="monthly">Chaque mois</option>
                      <option value="once">Une seule fois</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                    Catégorie
                    <select
                      value={form.category}
                      onChange={(event) =>
                        updateForm("category", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    >
                      {CATEGORY_OPTIONS.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  {form.frequency !== "once" ? (
                    <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                      Nombre de fois par{" "}
                      {form.frequency === "daily"
                        ? "jour"
                        : form.frequency === "weekly"
                        ? "semaine"
                        : "mois"}
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={form.target}
                        onChange={(event) =>
                          updateForm("target", event.target.value)
                        }
                        className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] tabular-nums text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                      />
                    </label>
                  ) : null}
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                    Priorité
                    <select
                      value={form.priority}
                      onChange={(event) =>
                        updateForm("priority", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    >
                      {PRIORITIES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] lg:text-[13px]">
                    {form.frequency === "once"
                      ? "Date de l'objectif"
                      : "Échéance (facultatif)"}
                    <input
                      type="date"
                      required={form.frequency === "once"}
                      value={form.deadline}
                      onChange={(event) =>
                        updateForm("deadline", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] sm:col-span-2 lg:text-[13px]">
                    Moment / notes (facultatif)
                    <input
                      value={form.time}
                      onChange={(event) =>
                        updateForm("time", event.target.value)
                      }
                      placeholder="Ex. matin, après le travail, avant vendredi"
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setFormOpen(false)}
                      className={`h-11 rounded-full border border-[var(--border-color)] px-5 text-[12px] disabled:opacity-50 lg:text-[13px] ${FOCUS}`}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={saving || loading}
                      className={`inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-[12px] text-[var(--hero-text)] disabled:cursor-wait disabled:opacity-75 lg:text-[13px] ${FOCUS}`}
                    >
                      {saving ? (
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      {saving
                        ? "Enregistrement…"
                        : editingId
                        ? "Enregistrer"
                        : "Créer l'objectif"}
                    </button>
                  </div>
                </form>
              </motion.section>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {deleteTarget ? (
            <ConfirmActionDialog
              title="Supprimer cet objectif ?"
              description={`« ${deleteTarget.title} » sera supprimé définitivement de ton compte.`}
              busy={deleting}
              onCancel={() => {
                if (!deleting) setDeleteTarget(null);
              }}
              onConfirm={deleteGoal}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </AppPageShell>
  );
}
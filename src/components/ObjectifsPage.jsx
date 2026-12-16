import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Pencil, Plus, Repeat2, Target, Trash2, X } from "lucide-react";
import AppPageShell from "./AppPageShell";
import usePersistentState from "../hooks/usePersistentState";
import { createInitialGoals } from "../data/goalData";

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const CATEGORY_OPTIONS = ["Personnel", "Bien-être", "Études", "Travail", "Spirituel", "Finances"];
const PRIORITIES = ["Basse", "Normale", "Haute", "Critique"];
const FREQ_LABELS = { daily: "Chaque jour", weekly: "Chaque semaine", monthly: "Chaque mois", once: "Une seule fois" };
const today = () => dateKey(new Date());
const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fromKey = (key) => { const [year, month, day] = key.split("-").map(Number); return new Date(year, month - 1, day); };
const startWeek = (date) => { const result = new Date(date.getFullYear(), date.getMonth(), date.getDate()); result.setDate(result.getDate() - ((result.getDay() + 6) % 7)); return result; };
const dateRange = (start, end) => { const dates = []; for (const cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) dates.push(dateKey(cursor)); return dates; };
const getPeriodKeys = (goal, date) => {
  const key = dateKey(date);
  if (goal.frequency === "daily") return [key];
  if (goal.frequency === "weekly") return dateRange(startWeek(date), new Date(startWeek(date).getFullYear(), startWeek(date).getMonth(), startWeek(date).getDate() + 6));
  if (goal.frequency === "monthly") return dateRange(new Date(date.getFullYear(), date.getMonth(), 1), new Date(date.getFullYear(), date.getMonth() + 1, 0));
  return goal.done ? [goal.doneDate || key] : [];
};
const goalCount = (goal, date) => goal.frequency === "once" ? (goal.done ? 1 : 0) : getPeriodKeys(goal, date).reduce((sum, key) => sum + (goal.logs?.[key] || 0), 0);
const shortDay = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export default function ObjectifsPage({ onLogoutClick }) {
  const [goals, setGoals] = usePersistentState("remindme-goals-v2", createInitialGoals);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("Tous");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today());
  const [form, setForm] = useState({ title: "", category: "Personnel", priority: "Normale", frequency: "daily", target: "1", deadline: "", time: "" });

  const selected = fromKey(selectedDate);
  const currentGoals = goals.filter((goal) => goal.frequency !== "once" || !goal.deadline || goal.deadline >= selectedDate || goal.done);
  const currentDone = currentGoals.filter((goal) => goalCount(goal, selected) >= goal.target).length;
  const completionRate = currentGoals.length ? Math.round((currentDone / currentGoals.length) * 100) : 0;
  const dailyGoals = goals.filter((goal) => goal.frequency === "daily");
  const todayTarget = dailyGoals.reduce((sum, goal) => sum + goal.target, 0);
  const todayDone = dailyGoals.reduce((sum, goal) => sum + goalCount(goal, new Date()), 0);
  const monthlyTarget = goals.filter((goal) => goal.frequency === "monthly").reduce((sum, goal) => sum + goal.target, 0);
  const monthlyDone = goals.filter((goal) => goal.frequency === "monthly").reduce((sum, goal) => sum + goalCount(goal, new Date()), 0);

  const filteredGoals = useMemo(() => goals.filter((goal) => {
    if (filter === "Critiques") return goal.priority === "Critique";
    if (filter === "Quotidiens") return goal.frequency === "daily";
    if (filter === "En cours") return goalCount(goal, selected) < goal.target;
    return true;
  }), [filter, goals, selectedDate]);

  const chartData = useMemo(() => {
    const monday = startWeek(fromKey(selectedDate));
    return shortDay.map((label, index) => {
      const date = new Date(monday); date.setDate(monday.getDate() + index);
      const key = dateKey(date);
      const completed = dailyGoals.reduce((sum, goal) => sum + (goal.logs?.[key] || 0), 0);
      const target = dailyGoals.reduce((sum, goal) => sum + goal.target, 0);
      return { label, completed, remaining: Math.max(target - completed, 0), date: key };
    });
  }, [dailyGoals, goals, selectedDate]);

  const calendarDays = useMemo(() => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first); start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date; });
  }, [calendarMonth]);

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const openNewGoal = () => { setEditingId(null); setForm({ title: "", category: "Personnel", priority: "Normale", frequency: "daily", target: "1", deadline: "", time: "" }); setFormOpen(true); };
  const openEditGoal = (goal) => { setEditingId(goal.id); setForm({ title: goal.title, category: goal.category, priority: goal.priority, frequency: goal.frequency, target: String(goal.target), deadline: goal.deadline || "", time: goal.time || "" }); setFormOpen(true); };
  const saveGoal = (event) => {
    event.preventDefault();
    const title = form.title.trim(); if (!title) return;
    const next = { title, category: form.category, priority: form.priority, frequency: form.frequency, target: form.frequency === "once" ? 1 : Math.max(1, Number(form.target) || 1), deadline: form.deadline, time: form.time.trim() };
    if (editingId) setGoals((current) => current.map((goal) => goal.id === editingId ? { ...goal, ...next } : goal));
    else setGoals((current) => [{ ...next, id: `${Date.now()}-${Math.random()}`, logs: {}, done: false }, ...current]);
    setFormOpen(false); setEditingId(null);
  };
  const logCompletion = (goal, direction) => setGoals((current) => current.map((item) => {
    if (item.id !== goal.id) return item;
    if (item.frequency === "once") return { ...item, done: direction > 0, doneDate: direction > 0 ? selectedDate : "" };
    const logs = { ...(item.logs || {}) };
    const count = Math.min(item.target, Math.max(0, (logs[selectedDate] || 0) + direction));
    if (count) logs[selectedDate] = count; else delete logs[selectedDate];
    return { ...item, logs };
  }));
  const deleteGoal = (id) => setGoals((current) => current.filter((goal) => goal.id !== id));
  const monthLabel = calendarMonth.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <AppPageShell onLogoutClick={onLogoutClick}>
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-5 pb-10">
        <section className="flex flex-col gap-1" aria-labelledby="goals-page-title">
          <div className="flex items-center gap-2 text-[11px] text-[var(--accent-primary)]"><Target className="h-4 w-4" />SUIVI DES OBJECTIFS</div>
          <h1 id="goals-page-title" className="text-[25px] sm:text-[30px]">Objectifs & habitudes</h1>
          <p className="max-w-[62ch] text-[11px] leading-5 text-[var(--text-muted)]">Organise tes objectifs, suis tes répétitions dans le calendrier et ajuste facilement tes priorités et tes échéances.</p>
        </section>
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Résumé des objectifs">
          { [
            { label: "Aujourd'hui", value: `${todayDone}/${todayTarget}`, note: "actions réalisées" },
            { label: "Objectifs suivis", value: String(goals.length), note: "toutes fréquences" },
            { label: "Ce mois", value: `${monthlyDone}/${monthlyTarget}`, note: "jalons mensuels" },
            { label: "À terminer", value: String(goals.filter((goal) => goalCount(goal, new Date()) < goal.target).length), note: "restent en cours" },
          ].map((stat, index) => <motion.article key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.045 }} className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5"><p className="text-[11px] text-[var(--text-muted)] sm:text-[12px]">{stat.label}</p><p className="mt-1 text-[25px] tabular-nums sm:text-[30px]">{stat.value}</p><p className="mt-0.5 text-[10px] text-[var(--text-muted)] sm:text-[11px]">{stat.note}</p></motion.article>) }
        </section>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-6" aria-labelledby="calendar-title">
              <div className="flex items-center justify-between gap-3"><div><h1 id="calendar-title" className="text-[23px] sm:text-[27px]">Calendrier d'activité</h1><p className="mt-1 text-[12px] text-[var(--text-muted)]">Choisis un jour pour consulter ou modifier tes accomplissements.</p></div><div className="flex items-center gap-1"><button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} aria-label="Mois précédent" className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] ${FOCUS}`}><ChevronLeft className="h-4 w-4" /></button><button type="button" onClick={() => { const date = new Date(); setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1)); setSelectedDate(today()); }} className={`hidden h-9 items-center rounded-full border border-[var(--border-color)] px-3 text-[11px] sm:inline-flex ${FOCUS}`}>Aujourd'hui</button><button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} aria-label="Mois suivant" className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] hover:bg-[var(--container-high)] ${FOCUS}`}><ChevronRight className="h-4 w-4" /></button></div></div>
              <div className="mt-4 flex items-center justify-between"><p className="text-[16px] capitalize">{monthLabel}</p><span className="text-[10px] text-[var(--text-muted)]">● activité enregistrée</span></div>
              <div className="mt-3 grid grid-cols-7 gap-1 text-center">{shortDay.map((day) => <span key={day} className="py-2 text-[10px] text-[var(--text-muted)] sm:text-[11px]">{day}</span>)}
                {calendarDays.map((date) => {
                  const key = dateKey(date); const inMonth = date.getMonth() === calendarMonth.getMonth();
                  const completions = goals.reduce((sum, goal) => sum + (goal.logs?.[key] || 0) + (goal.frequency === "once" && goal.doneDate === key ? 1 : 0), 0);
                  const selectedDay = key === selectedDate;
                  return <button key={key} type="button" onClick={() => setSelectedDate(key)} aria-pressed={selectedDay} aria-label={`${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}, ${completions} accomplissement(s)`} className={`relative mx-auto flex aspect-square w-full max-w-[48px] flex-col items-center justify-center rounded-[14px] text-[12px] transition-colors sm:rounded-[16px] sm:text-[13px] ${selectedDay ? "bg-[var(--accent-primary)] text-[var(--hero-text)]" : inMonth ? "text-[var(--text-primary)] hover:bg-[var(--container-high)]" : "text-[var(--text-muted)]/45 hover:bg-[var(--container-high)]"} ${FOCUS}`}><span>{date.getDate()}</span>{completions > 0 ? <span className={`mt-0.5 h-1 w-1 rounded-full ${selectedDay ? "bg-[var(--hero-ring-fill)]" : "bg-[var(--accent-primary)]"}`} /> : <span className="mt-0.5 h-1" />}</button>;
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[18px] bg-[var(--container-high)]/55 px-4 py-3"><div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" /><p className="text-[12px]">{selected.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p></div><button type="button" onClick={openNewGoal} className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[11px] text-[var(--hero-text)] ${FOCUS}`}><Plus className="h-3.5 w-3.5" />Ajouter</button></div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-6" aria-labelledby="goal-list-title">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 id="goal-list-title" className="text-[21px]">Objectifs & habitudes</h2><p className="mt-1 text-[11px] text-[var(--text-muted)]">Coche une fois par action. Les habitudes gardent un historique par date.</p></div><button type="button" onClick={openNewGoal} className={`inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-[12px] text-[var(--hero-text)] ${FOCUS}`}><Plus className="h-4 w-4" />Nouvel objectif</button></div>
              <div className="mt-4 flex gap-1 overflow-x-auto rounded-full bg-[var(--container-high)] p-1 [scrollbar-width:none]">{["Tous", "En cours", "Quotidiens", "Critiques"].map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`shrink-0 rounded-full px-3 py-2 text-[10px] transition-colors sm:text-[11px] ${filter === item ? "bg-[var(--accent-primary)] text-[var(--hero-text)]" : "text-[var(--text-muted)]"} ${FOCUS}`}>{item}</button>)}</div>
              <div className="mt-3 divide-y divide-[var(--border-color)]">
                <AnimatePresence initial={false}>{filteredGoals.map((goal) => {
                  const count = goalCount(goal, selected); const ratio = Math.min(1, count / goal.target); const complete = count >= goal.target;
                  return <motion.article key={goal.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="py-4 first:pt-2 last:pb-1">
                    <div className="flex items-start gap-3"><button type="button" onClick={() => logCompletion(goal, complete ? -1 : 1)} aria-label={complete ? `Annuler une réalisation : ${goal.title}` : `Enregistrer une réalisation : ${goal.title}`} className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${complete ? "bg-[var(--accent-primary)] text-[var(--hero-text)]" : "border border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent-primary)]"} ${FOCUS}`}><AnimatePresence mode="wait" initial={false}>{complete ? <motion.span key="done" initial={{ scale: .5 }} animate={{ scale: 1 }} exit={{ scale: .5 }}><Check className="h-4 w-4" /></motion.span> : <motion.span key="todo" initial={{ scale: .5 }} animate={{ scale: 1 }} exit={{ scale: .5 }}><Plus className="h-4 w-4" /></motion.span>}</AnimatePresence></button>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-[14px]">{goal.title}</h3>{goal.priority === "Critique" ? <span className="rounded-full bg-[var(--pending-bg)] px-2 py-0.5 text-[9px] text-[var(--pending-text)]">Critique</span> : null}<span className="rounded-full bg-[var(--container-high)] px-2 py-0.5 text-[9px] text-[var(--accent-primary)]">{FREQ_LABELS[goal.frequency]}</span></div><p className="mt-1 text-[10px] text-[var(--text-muted)]">{goal.category}{goal.time ? ` · ${goal.time}` : ""}{goal.deadline ? ` · Échéance ${fromKey(goal.deadline).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}` : ""}</p>
                        {goal.frequency !== "once" ? <><div className="mt-2 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--container-high)]"><motion.div initial={false} animate={{ width: `${ratio * 100}%` }} transition={{ duration: .3 }} className="h-full rounded-full bg-[var(--accent-primary)]" /></div><span className="min-w-[42px] text-right text-[10px] tabular-nums text-[var(--text-muted)]">{count}/{goal.target}</span></div><div className="mt-2 flex items-center gap-1"><button type="button" onClick={() => logCompletion(goal, -1)} disabled={count === 0} aria-label={`Retirer une réalisation pour ${goal.title}`} className={`h-7 w-7 rounded-full border border-[var(--border-color)] text-[13px] disabled:opacity-40 ${FOCUS}`}>−</button><button type="button" onClick={() => logCompletion(goal, 1)} aria-label={`Ajouter une réalisation pour ${goal.title}`} className={`h-7 w-7 rounded-full bg-[var(--container-high)] text-[var(--accent-primary)] ${FOCUS}`}>+</button><span className="ml-1 text-[9px] text-[var(--text-muted)]">{goal.frequency === "daily" ? "réalisations pour ce jour" : goal.frequency === "weekly" ? "cette semaine" : "ce mois"}</span></div></> : null}
                      </div><button type="button" onClick={() => openEditGoal(goal)} aria-label={`Modifier ${goal.title}`} className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--container-high)] ${FOCUS}`}><Pencil className="h-3.5 w-3.5" /></button><button type="button" onClick={() => deleteGoal(goal.id)} aria-label={`Supprimer ${goal.title}`} className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--pending-bg)] ${FOCUS}`}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </motion.article>;
                })}</AnimatePresence>
                {!filteredGoals.length ? <p className="py-8 text-center text-[12px] text-[var(--text-muted)]">Aucun objectif dans cette catégorie.</p> : null}
              </div>
            </motion.section>
          </div>

          <aside className="flex min-w-0 flex-col gap-5">
            <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="rounded-[28px] p-5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] text-[var(--hero-muted)]">Vue du jour</p><h2 className="mt-1 text-[20px]">Progression globale</h2></div><Target className="h-5 w-5 text-[var(--hero-ring-fill)]" /></div><div className="mt-5 flex items-center gap-4"><div className="relative h-[86px] w-[86px] shrink-0"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--hero-ring-track)" strokeWidth="8" /><motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--hero-ring-fill)" strokeWidth="8" strokeLinecap="round" strokeDasharray={2 * Math.PI * 42} initial={false} animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - completionRate / 100) }} transition={{ duration: .5 }} /></svg><span className="absolute inset-0 flex items-center justify-center text-[18px] tabular-nums">{completionRate}%</span></div><div><p className="text-[25px] tabular-nums">{currentDone}<span className="text-[14px] text-[var(--hero-muted)]">/{currentGoals.length}</span></p><p className="text-[10px] text-[var(--hero-muted)]">objectifs atteints le {selected.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</p></div></div><div className="mt-5 flex justify-between border-t border-[var(--hero-ring-track)] pt-4"><div><p className="text-[18px] tabular-nums">{todayDone}</p><p className="text-[9px] text-[var(--hero-muted)]">actions faites</p></div><div className="text-right"><p className="text-[18px] tabular-nums">{Math.max(0, todayTarget - todayDone)}</p><p className="text-[9px] text-[var(--hero-muted)]">actions restantes</p></div></div></motion.section>

            <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5" aria-labelledby="weekly-chart-title"><div className="flex items-center justify-between gap-2"><div><h2 id="weekly-chart-title" className="text-[17px]">Rythme de la semaine</h2><p className="mt-1 text-[10px] text-[var(--text-muted)]">Actions quotidiennes réalisées</p></div><span className="rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[9px] text-[var(--accent-primary)]">7 jours</span></div><div className="mt-4 h-[190px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 2, left: -28, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border-color)" strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "var(--text-muted)", fontSize: 9 }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: "var(--container-high)", opacity: .4 }} contentStyle={{ background: "var(--card-bg)", borderColor: "var(--border-color)", borderRadius: 14, fontSize: 11 }} /><Bar dataKey="completed" name="Fait" stackId="progress" radius={[4, 4, 0, 0]}>{chartData.map((entry) => <Cell key={entry.date} fill={entry.date === selectedDate ? "var(--accent-secondary)" : "var(--accent-primary)"} />)}</Bar><Bar dataKey="remaining" name="À faire" stackId="progress" fill="var(--container-high)" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="mt-2 flex items-center gap-4 text-[9px] text-[var(--text-muted)]"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />Réalisé</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--container-soft)]" />Restant</span></div></motion.section>

            <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4"><div className="flex items-center gap-2"><Repeat2 className="h-4 w-4 text-[var(--accent-primary)]" /><h2 className="text-[14px]">Règles de suivi</h2></div><div className="mt-3 space-y-3 text-[10px] leading-4 text-[var(--text-muted)]"><p><strong className="text-[var(--text-primary)]">Quotidien :</strong> les actions se réinitialisent chaque date, leur historique reste dans le calendrier.</p><p><strong className="text-[var(--text-primary)]">Hebdomadaire / mensuel :</strong> chaque ajout compte dans la période en cours.</p><p><strong className="text-[var(--text-primary)]">Une fois :</strong> coche l'objectif pour le terminer définitivement.</p></div><div className="mt-4 flex items-center gap-2 rounded-[16px] bg-[var(--container-high)]/55 px-3 py-2 text-[10px] text-[var(--accent-primary)]"><Clock3 className="h-3.5 w-3.5" />Les alertes de retards sont générées automatiquement.</div></motion.section>
          </aside>
        </div>

        <AnimatePresence>
          {formOpen ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-end justify-center bg-black/35 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}><motion.section initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .98 }} className="max-h-[92dvh] w-full max-w-[640px] overflow-y-auto rounded-t-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-5 [box-shadow:var(--hero-shadow)] sm:rounded-[28px] sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] text-[var(--accent-primary)]">Planification simple</p><h2 className="mt-1 text-[23px]">{editingId ? "Modifier l'objectif" : "Créer un objectif"}</h2><p className="mt-1 text-[11px] text-[var(--text-muted)]">Choisis le rythme et le nombre de fois à réaliser.</p></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Fermer" className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] ${FOCUS}`}><X className="h-4 w-4" /></button></div><form onSubmit={saveGoal} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] sm:col-span-2">Nom de l'objectif<input autoFocus required value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="Ex. Prière, lire, sport..." className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`} /></label><label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)]">Répétition<select value={form.frequency} onChange={(event) => updateForm("frequency", event.target.value)} className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`}><option value="daily">Chaque jour</option><option value="weekly">Chaque semaine</option><option value="monthly">Chaque mois</option><option value="once">Une seule fois</option></select></label><label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)]">Catégorie<select value={form.category} onChange={(event) => updateForm("category", event.target.value)} className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`}>{CATEGORY_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select></label>{form.frequency !== "once" ? <label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)]">Nombre de fois par {form.frequency === "daily" ? "jour" : form.frequency === "weekly" ? "semaine" : "mois"}<input type="number" min="1" max="100" value={form.target} onChange={(event) => updateForm("target", event.target.value)} className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] tabular-nums text-[var(--text-primary)] ${FOCUS}`} /></label> : null}<label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)]">Priorité<select value={form.priority} onChange={(event) => updateForm("priority", event.target.value)} className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`}>{PRIORITIES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)]">Échéance (facultatif)<input type="date" value={form.deadline} onChange={(event) => updateForm("deadline", event.target.value)} className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`} /></label><label className="flex flex-col gap-1.5 text-[11px] text-[var(--text-muted)] sm:col-span-2">Moment / notes (facultatif)<input value={form.time} onChange={(event) => updateForm("time", event.target.value)} placeholder="Ex. matin, après le travail, avant vendredi" className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[13px] text-[var(--text-primary)] ${FOCUS}`} /></label><div className="mt-2 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setFormOpen(false)} className={`h-11 rounded-full border border-[var(--border-color)] px-5 text-[12px] ${FOCUS}`}>Annuler</button><button type="submit" className={`inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-[12px] text-[var(--hero-text)] ${FOCUS}`}><Check className="h-4 w-4" />{editingId ? "Enregistrer" : "Créer l'objectif"}</button></div></form></motion.section></motion.div> : null}
        </AnimatePresence>
      </div>
    </AppPageShell>
  );
}

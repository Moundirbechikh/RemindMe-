import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BellRing,
  CalendarClock,
  Check,
  Clock3,
  RotateCcw,
  Target,
  X,
} from "lucide-react";
import AppPageShell from "./AppPageShell";
import { useUserData } from "../context/UserDataContext";
import { listAlertStates, setAlertState } from "../services/appsScriptApi";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const startWeek = (date) => {
  const value = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
  return value;
};
const periodKeys = (goal, date) => {
  const key = dateKey(date);
  if (goal.frequency === "daily") return [key];
  if (goal.frequency === "weekly") {
    const start = startWeek(date);
    return Array.from({ length: 7 }, (_, index) => {
      const item = new Date(start);
      item.setDate(start.getDate() + index);
      return dateKey(item);
    });
  }
  if (goal.frequency === "monthly")
    return Array.from(
      { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
      (_, index) => dateKey(new Date(date.getFullYear(), date.getMonth(), index + 1))
    );
  return [];
};
const currentCount = (goal, date) =>
  goal.frequency === "once"
    ? Number(goal.done)
    : periodKeys(goal, date).reduce(
        (sum, key) => sum + (goal.logs?.[key] || 0),
        0
      );
const makeAutomaticAlerts = (goals) => {
  const now = new Date();
  const todayKey = dateKey(now);
  const alerts = [];
  goals.forEach((goal) => {
    const count = currentCount(goal, now);
    const remaining = Math.max(0, goal.target - count);
    const isCritical = goal.priority === "Critique";
    const isHighPriority = goal.priority === "Haute";
    if (goal.frequency === "once" && !goal.done && goal.deadline) {
      const remainingDays = Math.ceil(
        (fromKey(goal.deadline) -
          new Date(now.getFullYear(), now.getMonth(), now.getDate())) /
          86400000
      );
      if (remainingDays < 0)
        alerts.push({
          id: `late-${goal.id}-${goal.deadline}`,
          title: "Échéance dépassée",
          message: `« ${goal.title} » aurait dû être terminé(e) le ${fromKey(
            goal.deadline
          ).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`,
          priority: "Critique",
          source: "Échéance",
          goalId: goal.id,
          kind: "deadline",
          date: goal.deadline,
          action: "Revoir l'échéance ou terminer l'objectif.",
        });
      else if (remainingDays <= 3)
        alerts.push({
          id: `soon-${goal.id}-${goal.deadline}`,
          title: remainingDays === 0 ? "À faire aujourd'hui" : "Échéance proche",
          message: `« ${goal.title} » arrive à échéance ${
            remainingDays === 0
              ? "aujourd'hui"
              : `dans ${remainingDays} jour${remainingDays > 1 ? "s" : ""}`
          } et n'est pas encore terminé(e).`,
          priority: isCritical ? "Critique" : "À surveiller",
          source: "Échéance",
          goalId: goal.id,
          kind: "deadline",
          date: goal.deadline,
          action: "Planifie un petit créneau pour avancer.",
        });
    }
    if (remaining > 0 && goal.frequency === "daily")
      alerts.push({
        id: `daily-${goal.id}-${todayKey}`,
        title: isCritical
          ? "Objectif critique incomplet"
          : "Habitude du jour à poursuivre",
        message: `« ${goal.title} » : ${count}/${goal.target} réalisation${
          goal.target > 1 ? "s" : ""
        } validée${
          count > 1 ? "s" : ""
        }, il en reste ${remaining} pour aujourd'hui.`,
        priority: isCritical
          ? "Critique"
          : isHighPriority
          ? "À surveiller"
          : "Aujourd'hui",
        source: "Quotidien",
        goalId: goal.id,
        kind: "daily",
        date: todayKey,
        action: goal.time
          ? `Repère : ${goal.time}.`
          : "Ajoute une réalisation depuis la page Objectifs.",
      });
    if (remaining > 0 && goal.frequency === "weekly")
      alerts.push({
        id: `weekly-${goal.id}-${dateKey(startWeek(now))}`,
        title: isCritical
          ? "Priorité de la semaine"
          : "Objectif hebdomadaire en cours",
        message: `« ${goal.title} » : ${count}/${goal.target} réalisation${
          goal.target > 1 ? "s" : ""
        } cette semaine.`,
        priority: isCritical
          ? "Critique"
          : isHighPriority
          ? "À surveiller"
          : "Cette semaine",
        source: "Hebdomadaire",
        goalId: goal.id,
        kind: "weekly",
        date: todayKey,
        action: `${remaining} réalisation${
          remaining > 1 ? "s" : ""
        } restante${remaining > 1 ? "s" : ""} avant lundi prochain.`,
      });
    if (remaining > 0 && goal.frequency === "monthly")
      alerts.push({
        id: `monthly-${goal.id}-${todayKey.slice(0, 7)}`,
        title: "Progression mensuelle",
        message: `« ${goal.title} » : ${count}/${goal.target} jalon${
          goal.target > 1 ? "s" : ""
        } ce mois-ci.`,
        priority: isCritical
          ? "Critique"
          : isHighPriority
          ? "À surveiller"
          : "Ce mois",
        source: "Mensuel",
        goalId: goal.id,
        kind: "monthly",
        date: todayKey,
        action: `${remaining} jalon${remaining > 1 ? "s" : ""} encore à valider.`,
      });
  });
  const priorityRank = {
    Critique: 0,
    "À surveiller": 1,
    "Aujourd'hui": 2,
    "Cette semaine": 3,
    "Ce mois": 4,
  };
  return alerts.sort(
    (a, b) => (priorityRank[a.priority] ?? 5) - (priorityRank[b.priority] ?? 5)
  );
};

export default function AlertesPage({ token, onLogoutClick }) {
  const { goals, loading, error: dataError } = useUserData();
  const [alertStates, setAlertStates] = useState([]);
  const [statesLoading, setStatesLoading] = useState(true);
  const [stateError, setStateError] = useState("");
  const [filter, setFilter] = useState("Tout");
  const alerts = useMemo(() => makeAutomaticAlerts(goals), [goals]);
  const stateById = useMemo(
    () => Object.fromEntries(alertStates.map((state) => [String(state.alert_id), state])),
    [alertStates]
  );
  const isRead = (alertId) => stateById[String(alertId)]?.is_read === true || stateById[String(alertId)]?.is_read === "true";
  const isDismissed = (alertId) => stateById[String(alertId)]?.is_dismissed === true || stateById[String(alertId)]?.is_dismissed === "true";
  const activeAlerts = alerts.filter((alert) => !isDismissed(alert.id));
  const visibleAlerts = activeAlerts.filter(
    (alert) =>
      filter === "Tout" ||
      (filter === "Critiques"
        ? alert.priority === "Critique"
        : filter === "Échéances"
        ? alert.kind === "deadline"
        : alert.kind === filter.toLowerCase())
  );
  const criticalCount = activeAlerts.filter(
    (alert) => alert.priority === "Critique"
  ).length;
  const unreadCount = activeAlerts.filter((alert) => !isRead(alert.id)).length;

  useEffect(() => {
    let active = true;
    setStatesLoading(true);
    setStateError("");
    listAlertStates(token)
      .then((items) => { if (active) setAlertStates(items); })
      .catch((loadError) => {
        if (!active) return;
        setStateError(loadError.message || "Impossible de charger l'état des alertes.");
        if (/session expirée/i.test(loadError.message || "")) onLogoutClick?.();
      })
      .finally(() => { if (active) setStatesLoading(false); });
    return () => { active = false; };
  }, [token, onLogoutClick]);

  const saveAlertState = async (id, changes) => {
    setStateError("");
    try {
      await setAlertState(token, id, changes);
      setAlertStates((current) => {
        const existing = current.find((state) => String(state.alert_id) === String(id));
        if (existing) return current.map((state) => String(state.alert_id) === String(id) ? { ...state, ...changes } : state);
        return [...current, { alert_id: String(id), is_read: false, is_dismissed: false, ...changes }];
      });
    } catch (saveError) {
      setStateError(saveError.message || "Impossible d'enregistrer l'état de l'alerte.");
      if (/session expirée/i.test(saveError.message || "")) onLogoutClick?.();
    }
  };
  const markRead = (id) => saveAlertState(id, { is_read: true });
  const markAllRead = async () => {
    for (const alert of activeAlerts.filter((item) => !isRead(item.id))) {
      await saveAlertState(alert.id, { is_read: true });
    }
  };
  const dismissAlert = (id) => saveAlertState(id, { is_dismissed: true });
  const resetRead = async () => {
    for (const state of alertStates.filter((item) => isRead(item.alert_id) || isDismissed(item.alert_id))) {
      await saveAlertState(state.alert_id, { is_read: false, is_dismissed: false });
    }
  };

  return (
    <AppPageShell onLogoutClick={onLogoutClick}>
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-5 pb-10 lg:max-w-[1280px] lg:gap-7 lg:pb-14">
        {dataError || stateError ? <p role="alert" className="rounded-xl bg-[var(--pending-bg)] px-4 py-3 text-sm text-[var(--pending-text)]">{stateError || dataError}</p> : null}
        {loading || statesLoading ? <p role="status" className="text-sm text-[var(--text-muted)]">Chargement de tes alertes…</p> : null}
        {/* En-tête : mobile intact, typographie & boutons agrandis sur desktop */}
        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end lg:gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--accent-primary)] lg:text-[13px] lg:tracking-wide">
              <BellRing className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
              SUIVI AUTOMATIQUE
            </div>
            <h1 className="mt-1 text-[25px] sm:text-[30px] lg:text-[42px] lg:leading-[48px]">
              Alertes sur tes objectifs
            </h1>
            <p className="mt-1 max-w-[62ch] text-[11px] leading-5 text-[var(--text-muted)] lg:max-w-[68ch] lg:text-[15px] lg:leading-6">
              Ces rappels sont calculés depuis tes objectifs, leur fréquence,
              leurs priorités et leurs échéances. Aucun rappel manuel à créer.
            </p>
          </div>

          <div className="flex shrink-0 gap-2 lg:gap-2.5">
            <button
              type="button"
              onClick={markAllRead}
              disabled={!unreadCount}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] px-4 text-[10px] disabled:opacity-50 lg:h-11 lg:px-5 lg:text-[13px] ${FOCUS}`}
            >
              <Check className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              Tout marquer lu
            </button>
            <button
              type="button"
              onClick={resetRead}
              aria-label="Réafficher toutes les alertes comme non lues"
              title="Réinitialiser les alertes lues"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] lg:h-11 lg:w-11 ${FOCUS}`}
            >
              <RotateCcw className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            </button>
          </div>
        </section>

        {/* Cartes d'état */}
        <section
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5"
          aria-label="État des alertes automatiques"
        >
          {[
            { label: "Alertes détectées", value: activeAlerts.length, icon: BellRing },
            {
              label: "Priorité critique",
              value: criticalCount,
              icon: AlertCircle,
            },
            { label: "À consulter", value: unreadCount, icon: Clock3 },
            { label: "Objectifs suivis", value: goals.length, icon: Target },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] lg:rounded-[28px] lg:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] text-[var(--text-muted)] sm:text-[10px] lg:text-[13px]">
                    {item.label}
                  </span>
                  <Icon className="h-4 w-4 text-[var(--accent-primary)] lg:h-5 lg:w-5" />
                </div>
                <p className="mt-2 text-[25px] tabular-nums lg:mt-2.5 lg:text-[36px] lg:leading-[42px]">
                  {item.value}
                </p>
              </motion.article>
            );
          })}
        </section>

        {/* Contenu principal + colonne latérale */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.8fr)] lg:gap-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-w-0 rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[32px] lg:p-7"
            aria-labelledby="automatic-alerts-title"
          >
            <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center lg:gap-4">
              <div className="min-w-0">
                <h2
                  id="automatic-alerts-title"
                  className="text-[18px] lg:text-[26px] lg:leading-[32px]"
                >
                  À suivre maintenant
                </h2>
                <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[14px]">
                  L'état change automatiquement quand tu valides tes objectifs.
                </p>
              </div>
              <div className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-[var(--container-high)] p-1 sm:flex sm:w-fit sm:rounded-full lg:p-1.5">
                {[
                  "Tout",
                  "Critiques",
                  "Échéances",
                  "daily",
                  "weekly",
                  "monthly",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={filter === item}
                    className={`min-w-0 rounded-full px-1.5 py-1.5 text-[9px] transition-colors sm:px-2.5 lg:px-3.5 lg:py-2 lg:text-[12px] ${
                      filter === item
                        ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    } ${FOCUS}`}
                  >
                    {item === "daily"
                      ? "Jour"
                      : item === "weekly"
                      ? "Semaine"
                      : item === "monthly"
                      ? "Mois"
                      : item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3 lg:mt-6 lg:space-y-4">
              <AnimatePresence initial={false}>
                {visibleAlerts.map((alert) => {
                  const read = isRead(alert.id);
                  const critical = alert.priority === "Critique";
                  return (
                    <motion.article
                      key={alert.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className={`rounded-[22px] border p-4 transition-opacity sm:p-5 lg:rounded-[26px] lg:p-6 ${
                        critical
                          ? "border-[var(--pending-text)]/25 bg-[var(--pending-bg)]/55"
                          : "border-[var(--border-color)] bg-[var(--page-bg)]"
                      } ${read ? "opacity-65" : ""}`}
                    >
                      <div className="flex items-start gap-3 lg:gap-4">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full lg:h-12 lg:w-12 ${
                            critical
                              ? "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                              : "bg-[var(--container-high)] text-[var(--accent-primary)]"
                          }`}
                        >
                          {critical ? (
                            <AlertCircle className="h-5 w-5 lg:h-6 lg:w-6" />
                          ) : (
                            <CalendarClock className="h-5 w-5 lg:h-6 lg:w-6" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[13px] lg:text-[17px] lg:leading-[24px]">
                              {alert.title}
                            </h3>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] lg:px-2.5 lg:py-0.5 lg:text-[11px] ${
                                critical
                                  ? "bg-[var(--pending-text)] text-[var(--hero-text)]"
                                  : "bg-[var(--container-high)] text-[var(--accent-primary)]"
                              }`}
                            >
                              {alert.priority}
                            </span>
                            <span className="rounded-full bg-[var(--card-bg)] px-2 py-0.5 text-[9px] text-[var(--text-muted)] lg:px-2.5 lg:py-0.5 lg:text-[11px]">
                              {alert.source}
                            </span>
                          </div>
                          <p className="mt-2 text-[11px] leading-5 text-[var(--text-primary)] lg:text-[14px] lg:leading-6">
                            {alert.message}
                          </p>
                          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                            <Target className="h-3 w-3 shrink-0 lg:h-4 lg:w-4" />
                            {alert.action}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => markRead(alert.id)}
                          disabled={read}
                          aria-label={
                            read
                              ? "Alerte déjà lue"
                              : "Marquer cette alerte comme lue"
                          }
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--accent-primary)] disabled:opacity-50 lg:h-10 lg:w-10 ${FOCUS}`}
                        >
                          <Check className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissAlert(alert.id)}
                          aria-label="Masquer cette alerte"
                          title="Masquer cette alerte"
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-muted)] lg:h-10 lg:w-10 ${FOCUS}`}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border-color)]/70 pt-2 text-[9px] text-[var(--text-muted)] lg:mt-4 lg:pt-3 lg:text-[12px]">
                        <span>
                          Détectée automatiquement ·{" "}
                          {fromKey(alert.date).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span>{read ? "Consultée" : "Non lue"}</span>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>

              {!visibleAlerts.length ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center rounded-[22px] border border-dashed border-[var(--border-color)] px-5 py-10 text-center lg:rounded-[28px] lg:py-14"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--container-high)] text-[var(--accent-primary)] lg:h-14 lg:w-14">
                    <Check className="h-6 w-6 lg:h-7 lg:w-7" />
                  </span>
                  <h3 className="mt-3 text-[15px] lg:text-[20px]">
                    Tout est à jour
                  </h3>
                  <p className="mt-1 max-w-[42ch] text-[10px] leading-5 text-[var(--text-muted)] lg:max-w-[48ch] lg:text-[14px] lg:leading-6">
                    Aucun objectif ne déclenche de rappel pour ce filtre. Les
                    alertes apparaîtront automatiquement selon ta progression.
                  </p>
                </motion.div>
              ) : null}
            </div>
          </motion.div>

          {/* Colonne latérale */}
          <aside className="flex flex-col gap-4 lg:gap-6">
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-[28px] p-5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] lg:rounded-[32px] lg:p-7"
            >
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-[var(--hero-ring-fill)] lg:h-5 lg:w-5" />
                <h2 className="text-[15px] lg:text-[21px]">Comment ça marche</h2>
              </div>
              <div className="mt-4 space-y-3 lg:mt-5 lg:space-y-4">
                {[
                  [
                    "Priorité critique",
                    "Les habitudes critiques non terminées ressortent en premier.",
                  ],
                  [
                    "Répétitions",
                    "Les objectifs du jour, de la semaine et du mois indiquent ce qu'il reste à faire.",
                  ],
                  [
                    "Échéances",
                    "Les objectifs ponctuels sont signalés avant la date limite et après un retard.",
                  ],
                ].map(([title, text], index) => (
                  <div key={title} className="flex gap-3 lg:gap-3.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--hero-badge-bg)] text-[10px] text-[var(--hero-badge-text)] lg:h-7 lg:w-7 lg:text-[12px]">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-[10px] lg:text-[14px]">{title}</h3>
                      <p className="mt-0.5 text-[9px] leading-4 text-[var(--hero-muted)] lg:mt-1 lg:text-[13px] lg:leading-5">
                        {text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.13 }}
              className="rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 lg:rounded-[28px] lg:p-6"
            >
              <div className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-[var(--accent-primary)] lg:h-5 lg:w-5" />
                <h2 className="text-[13px] lg:text-[17px]">
                  Fréquence des vérifications
                </h2>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-[var(--text-muted)] lg:mt-3 lg:text-[13px] lg:leading-6">
                Cette liste se recalcule à chaque ouverture et chaque mise à
                jour des objectifs. Les alertes lues restent masquées comme
                nouvelles jusqu'au prochain jour, semaine ou mois.
              </p>
              <div className="mt-3 flex items-start gap-2 rounded-[16px] bg-[var(--container-high)]/55 p-3 text-[9px] leading-4 text-[var(--accent-primary)] lg:mt-4 lg:rounded-[18px] lg:p-4 lg:text-[13px] lg:leading-5">
                <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" />
                Pour ajuster les rappels, modifie la fréquence ou la priorité
                depuis la page Objectifs.
              </div>
            </motion.section>
          </aside>
        </section>
      </div>
    </AppPageShell>
  );
}
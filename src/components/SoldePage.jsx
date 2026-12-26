import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import AppPageShell from "./AppPageShell";
import ConfirmActionDialog from "./ConfirmActionDialog";
import { useUserData } from "../context/UserDataContext";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const CATEGORIES = [
  "Salaire",
  "Freelance",
  "Alimentation",
  "Transport",
  "Logement",
  "Loisirs",
  "Santé",
  "Éducation",
  "Autre",
];
const CHART_COLORS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--container-soft)",
  "var(--pending-text)",
  "var(--hero-ring-fill)",
  "var(--text-muted)",
];
const today = () => new Date();
const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
const money = (value) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
    Math.abs(value)
  );
const formatDa = (value) =>
  `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
    value
  )} Da`;
const getRange = (period, delta = 0) => {
  const now = today();
  if (period === "week") {
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - ((now.getDay() + 6) % 7) + delta * 7
    );
    const end = new Date(monday);
    end.setDate(monday.getDate() + 6);
    return [dateKey(monday), dateKey(end)];
  }
  if (period === "year")
    return [`${now.getFullYear() + delta}-01-01`, `${now.getFullYear() + delta}-12-31`];
  const start = new Date(now.getFullYear(), now.getMonth() + delta, 1);
  return [
    dateKey(start),
    dateKey(new Date(start.getFullYear(), start.getMonth() + 1, 0)),
  ];
};
const insideRange = (transaction, range) =>
  transaction.date >= range[0] && transaction.date <= range[1];
const totalFor = (transactions, type) =>
  transactions.reduce(
    (sum, item) =>
      sum +
      (type === "income"
        ? Math.max(item.amount, 0)
        : Math.max(-item.amount, 0)),
    0
  );

export default function SoldePage({ onLogoutClick }) {
  const { transactions, loading, error, addTransaction, updateTransaction, removeTransaction } = useUserData();
  const [period, setPeriod] = useState("month");
  const [filter, setFilter] = useState("Tout");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    label: "",
    amount: "",
    category: "Alimentation",
    type: "expense",
    date: dateKey(today()),
  });

  const currentRange = getRange(period, 0);
  const previousRange = getRange(period, -1);
  const currentTransactions = useMemo(
    () => transactions.filter((item) => insideRange(item, currentRange)),
    [transactions, currentRange[0], currentRange[1]]
  );
  const previousTransactions = useMemo(
    () => transactions.filter((item) => insideRange(item, previousRange)),
    [transactions, previousRange[0], previousRange[1]]
  );
  const currentIncome = totalFor(currentTransactions, "income");
  const currentExpense = totalFor(currentTransactions, "expense");
  const previousIncome = totalFor(previousTransactions, "income");
  const previousExpense = totalFor(previousTransactions, "expense");
  const net = currentIncome - currentExpense;
  const balance = transactions.reduce((sum, item) => sum + item.amount, 0);
  const percentChange = (current, previous) =>
    previous
      ? Math.round(((current - previous) / previous) * 100)
      : current
      ? 100
      : 0;

  const chartData = useMemo(() => {
    if (period === "week")
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + index);
        const key = dateKey(date);
        const items = currentTransactions.filter((item) => item.date === key);
        return {
          label: date.toLocaleDateString("fr-FR", { weekday: "short" }),
          income: totalFor(items, "income"),
          expense: totalFor(items, "expense"),
        };
      });
    const count = period === "year" ? 12 : 6;
    return Array.from({ length: count }, (_, index) => {
      const offset = period === "year" ? index - 11 : index - 5;
      const date =
        period === "year"
          ? new Date(today().getFullYear(), index, 1)
          : new Date(today().getFullYear(), today().getMonth() + offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      const items = transactions.filter((item) => item.date.startsWith(key));
      return {
        label: date.toLocaleDateString("fr-FR", { month: "short" }),
        income: totalFor(items, "income"),
        expense: totalFor(items, "expense"),
      };
    });
  }, [currentTransactions, period, transactions]);

  const categoryData = useMemo(() => {
    const totals = currentTransactions
      .filter((item) => item.amount < 0)
      .reduce(
        (result, item) => ({
          ...result,
          [item.category]: (result[item.category] || 0) + Math.abs(item.amount),
        }),
        {}
      );
    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [currentTransactions]);

  const filteredTransactions = useMemo(
    () =>
      [...transactions]
        .filter(
          (item) =>
            (filter === "Tout" ||
              (filter === "Entrées" ? item.amount > 0 : item.amount < 0)) &&
            `${item.label} ${item.category}`
              .toLowerCase()
              .includes(query.toLowerCase())
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, filter, query]
  );

  const openNew = () => {
    setEditingId(null);
    setForm({
      label: "",
      amount: "",
      category: "Alimentation",
      type: "expense",
      date: dateKey(today()),
    });
    setFormOpen(true);
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      label: item.label,
      amount: String(Math.abs(item.amount)),
      category: item.category,
      type: item.amount > 0 ? "income" : "expense",
      date: item.date,
    });
    setFormOpen(true);
  };
  const saveTransaction = async (event) => {
    event.preventDefault();
    if (saving) return;
    const amount = Number(form.amount);
    const label = form.label.trim();
    if (!label || !Number.isFinite(amount) || amount <= 0) return;
    const transaction = {
      label,
      category: form.category,
      date: form.date,
      amount: form.type === "income" ? amount : -amount,
    };
    setSaving(true);
    try {
      if (editingId) await updateTransaction(editingId, transaction);
      else await addTransaction(transaction);
      setFormOpen(false);
      setEditingId(null);
    } catch {
      // Le résultat est également annoncé par la notification globale.
    } finally {
      setSaving(false);
    }
  };
  const deleteTransaction = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await removeTransaction(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // Le résultat est également annoncé par la notification globale.
    } finally {
      setDeleting(false);
    }
  };
  const changeForm = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  const labelPeriod =
    period === "week"
      ? "cette semaine"
      : period === "year"
      ? "cette année"
      : "ce mois";
  const comparisonLabel =
    period === "week"
      ? "vs semaine précédente"
      : period === "year"
      ? "vs année précédente"
      : "vs mois précédent";

  return (
    <AppPageShell onLogoutClick={onLogoutClick}>
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-5 pb-10 lg:max-w-[1280px] lg:gap-7 lg:pb-14">
        {error ? <p role="alert" className="rounded-xl bg-[var(--pending-bg)] px-4 py-3 text-sm text-[var(--pending-text)]">{error}</p> : null}
        {loading ? <p role="status" className="text-sm text-[var(--text-muted)]">Chargement de tes données financières…</p> : null}
        {/* En-tête : mobile conservé, hiérarchie desktop agrandie */}
        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end lg:gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--accent-primary)] lg:text-[13px] lg:tracking-wide">
              <Wallet className="h-4 w-4 lg:h-4.5 lg:w-4.5" />
              SUIVI FINANCIER
            </div>
            <h1 className="mt-1 text-[25px] sm:text-[30px] lg:text-[42px] lg:leading-[48px]">
              Vue d'ensemble
            </h1>
            <p className="mt-1 text-[11px] text-[var(--text-muted)] lg:text-[15px] lg:leading-6">
              Solde, flux, comparaisons et habitudes de dépenses.
            </p>
          </div>
          <div
            className="flex w-fit rounded-full bg-[var(--container-high)] p-1 lg:gap-1 lg:p-1.5"
            role="group"
            aria-label="Période d'analyse"
          >
            {[
              { id: "week", label: "Semaine" },
              { id: "month", label: "Mois" },
              { id: "year", label: "Année" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                aria-pressed={period === item.id}
                className={`rounded-full px-3 py-2 text-[10px] transition-colors sm:px-4 sm:text-[11px] lg:px-5 lg:py-2 lg:text-[13px] ${
                  period === item.id
                    ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                } ${FOCUS}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Cartes KPI : solde disponible + entrées & sorties */}
        <section
          className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4"
          aria-label="Résumé financier"
        >
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-2 flex min-h-[150px] flex-col justify-between rounded-[26px] p-5 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] sm:min-h-[170px] sm:p-6 lg:min-h-[205px] lg:rounded-[32px] lg:p-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] text-[var(--hero-muted)] lg:text-[14px]">
                  Solde disponible
                </p>
                <p className="mt-2 text-[32px] leading-none tabular-nums sm:text-[40px] lg:mt-3 lg:text-[52px]">
                  {money(balance)}{" "}
                  <span className="text-[16px] text-[var(--hero-muted)] lg:text-[24px]">
                    Da
                  </span>
                </p>
              </div>
              <Wallet className="h-5 w-5 text-[var(--hero-ring-fill)] lg:h-7 lg:w-7" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--hero-badge-bg)] px-3 py-1.5 text-[9px] text-[var(--hero-badge-text)] lg:px-4 lg:py-1.5 lg:text-[12px]">
                Calculé depuis l'historique
              </span>
              <span className="text-[10px] text-[var(--hero-muted)] lg:text-[13px]">
                {transactions.length} mouvements
              </span>
            </div>
          </motion.article>

          {[
            {
              title: "Entrées",
              value: currentIncome,
              previous: previousIncome,
              icon: TrendingUp,
              positive: true,
            },
            {
              title: "Sorties",
              value: currentExpense,
              previous: previousExpense,
              icon: TrendingDown,
              positive: false,
            },
          ].map((item, index) => {
            const Icon = item.icon;
            const change = percentChange(item.value, item.previous);
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + index * 0.05 }}
                className="flex flex-col justify-between rounded-[26px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[32px] lg:p-7"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    {item.title} · {labelPeriod}
                  </span>
                  <Icon
                    className={`h-4 w-4 lg:h-5 lg:w-5 ${
                      item.positive
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--pending-text)]"
                    }`}
                  />
                </div>
                <p className="mt-3 text-[22px] tabular-nums sm:text-[25px] lg:mt-4 lg:text-[34px] lg:leading-[40px]">
                  {item.positive ? "+" : "−"}
                  {money(item.value)}{" "}
                  <span className="text-[11px] lg:text-[16px]">Da</span>
                </p>
                <p className="mt-2 inline-flex flex-wrap items-center gap-1.5 text-[9px] text-[var(--text-muted)] lg:mt-3 lg:text-[12px]">
                  <span
                    className={`rounded-full px-1.5 py-0.5 lg:px-2.5 lg:py-0.5 ${
                      item.positive
                        ? "bg-[var(--container-high)] text-[var(--accent-primary)]"
                        : "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                    }`}
                  >
                    {change > 0 ? "+" : ""}
                    {change}%
                  </span>
                  <span>{comparisonLabel}</span>
                </p>
              </motion.article>
            );
          })}
        </section>

        {/* Graphiques principaux : flux + répartition */}
        <section className="grid grid-cols-1 gap-4 lg:gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.85fr)]">
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[32px] lg:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] lg:text-[24px] lg:leading-[30px]">
                  Entrées & sorties
                </h2>
                <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[14px]">
                  Évolution comparée ·{" "}
                  {period === "week"
                    ? "jours"
                    : period === "year"
                    ? "mois de l'année"
                    : "6 derniers mois"}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[9px] lg:px-3.5 lg:py-1.5 lg:text-[12px] ${
                  net >= 0
                    ? "bg-[var(--container-high)] text-[var(--accent-primary)]"
                    : "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                }`}
              >
                Net {net >= 0 ? "+" : "−"}
                {money(net)} Da
              </span>
            </div>
            <div className="mt-4 h-[230px] w-full lg:mt-6 lg:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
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
                    tickFormatter={(value) =>
                      value >= 1000 ? `${Math.round(value / 1000)}k` : value
                    }
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [formatDa(value), ""]}
                    contentStyle={{
                      background: "var(--card-bg)",
                      borderColor: "var(--border-color)",
                      borderRadius: 14,
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="income"
                    name="Entrées"
                    fill="var(--accent-primary)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Sorties"
                    fill="var(--container-soft)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex gap-4 text-[9px] text-[var(--text-muted)] lg:mt-4 lg:gap-6 lg:text-[13px]">
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full bg-[var(--accent-primary)] lg:h-2.5 lg:w-2.5" />
                Entrées
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full bg-[var(--container-soft)] lg:h-2.5 lg:w-2.5" />
                Sorties
              </span>
            </div>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.13 }}
            className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--card-shadow)] sm:p-5 lg:rounded-[32px] lg:p-7"
          >
            <div>
              <h2 className="text-[17px] lg:text-[24px] lg:leading-[30px]">
                Où part ton argent ?
              </h2>
              <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[14px]">
                Répartition des dépenses · {labelPeriod}
              </p>
            </div>
            {categoryData.length ? (
              <>
                <div className="relative mx-auto mt-2 h-[190px] w-full max-w-[270px] lg:mt-4 lg:h-[225px] lg:max-w-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {categoryData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatDa(value)}
                        contentStyle={{
                          background: "var(--card-bg)",
                          borderColor: "var(--border-color)",
                          borderRadius: 14,
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-[var(--text-muted)] lg:text-[12px]">
                      Total sorties
                    </span>
                    <span className="text-[16px] tabular-nums lg:text-[22px]">
                      {money(currentExpense)}
                    </span>
                    <span className="text-[9px] text-[var(--text-muted)] lg:text-[12px]">
                      Da
                    </span>
                  </div>
                </div>
                <div className="mt-1 space-y-2 lg:mt-3 lg:space-y-2.5">
                  {categoryData.slice(0, 4).map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 text-[10px] lg:text-[13px]"
                    >
                      <span className="flex items-center gap-2">
                        <i
                          className="h-2 w-2 rounded-full lg:h-2.5 lg:w-2.5"
                          style={{
                            background:
                              CHART_COLORS[index % CHART_COLORS.length],
                          }}
                        />
                        {item.name}
                      </span>
                      <span className="tabular-nums text-[var(--text-muted)]">
                        {money(item.value)} Da ·{" "}
                        {currentExpense
                          ? Math.round((item.value / currentExpense) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-[230px] flex-col items-center justify-center text-center lg:h-[260px]">
                <Wallet className="h-7 w-7 text-[var(--text-muted)] lg:h-8 lg:w-8" />
                <p className="mt-2 text-[11px] text-[var(--text-muted)] lg:text-[14px]">
                  Aucune dépense pour cette période.
                </p>
              </div>
            )}
          </motion.article>
        </section>

        {/* Comparaison des périodes */}
        <section
          className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5"
          aria-label="Comparaison des périodes"
        >
          <article className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 lg:rounded-[28px] lg:p-6">
            <p className="text-[10px] text-[var(--text-muted)] lg:text-[13px]">
              Résultat net · {labelPeriod}
            </p>
            <p
              className={`mt-2 text-[22px] tabular-nums lg:mt-3 lg:text-[32px] lg:leading-[38px] ${
                net >= 0
                  ? "text-[var(--accent-primary)]"
                  : "text-[var(--pending-text)]"
              }`}
            >
              {net >= 0 ? "+" : "−"}
              {money(net)} Da
            </p>
            <p className="mt-1 text-[9px] text-[var(--text-muted)] lg:mt-1.5 lg:text-[13px]">
              {net >= 0
                ? "Tes entrées couvrent tes sorties."
                : "Tes dépenses dépassent tes entrées."}
            </p>
          </article>

          <article className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 lg:rounded-[28px] lg:p-6">
            <p className="text-[10px] text-[var(--text-muted)] lg:text-[13px]">
              Épargne estimée
            </p>
            <p className="mt-2 text-[22px] tabular-nums lg:mt-3 lg:text-[32px] lg:leading-[38px]">
              {Math.max(0, net)} Da
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--container-high)] lg:mt-3 lg:h-2">
              <motion.div
                initial={false}
                animate={{
                  width: `${
                    currentIncome
                      ? Math.min(100, Math.max(0, (net / currentIncome) * 100))
                      : 0
                  }%`,
                }}
                className="h-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>
            <p className="mt-1 text-[9px] text-[var(--text-muted)] lg:mt-1.5 lg:text-[13px]">
              {currentIncome
                ? Math.max(0, Math.round((net / currentIncome) * 100))
                : 0}
              % des revenus conservés
            </p>
          </article>

          <article className="rounded-[22px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 lg:rounded-[28px] lg:p-6">
            <p className="text-[10px] text-[var(--text-muted)] lg:text-[13px]">
              Moyenne dépensée / jour
            </p>
            <p className="mt-2 text-[22px] tabular-nums lg:mt-3 lg:text-[32px] lg:leading-[38px]">
              {money(
                Math.round(
                  currentExpense /
                    (period === "week"
                      ? 7
                      : period === "year"
                      ? 365
                      : new Date().getDate())
                )
              )}{" "}
              Da
            </p>
            <p className="mt-1 text-[9px] text-[var(--text-muted)] lg:mt-1.5 lg:text-[13px]">
              Sur{" "}
              {period === "week"
                ? "7 jours"
                : period === "year"
                ? "l'année"
                : "les jours écoulés du mois"}
            </p>
          </article>
        </section>

        {/* Journal des opérations */}
        <section
          className="rounded-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-4 [box-shadow:var(--hero-shadow)] sm:p-5 lg:rounded-[32px] lg:p-7"
          aria-labelledby="transactions-title"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2
                id="transactions-title"
                className="text-[19px] lg:text-[26px] lg:leading-[32px]"
              >
                Journal des opérations
              </h2>
              <p className="mt-1 text-[10px] text-[var(--text-muted)] lg:text-[14px]">
                Historique complet, modifiable à tout moment.
              </p>
            </div>
            <button
              type="button"
              onClick={openNew}
              className={`inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-[11px] text-[var(--hero-text)] lg:h-11 lg:px-5 lg:text-[13px] ${FOCUS}`}
            >
              <Plus className="h-4 w-4" />
              Nouvelle opération
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between lg:mt-5">
            <div className="flex w-fit rounded-full bg-[var(--container-high)] p-1 lg:gap-1 lg:p-1.5">
              {["Tout", "Entrées", "Sorties"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  aria-pressed={filter === item}
                  className={`rounded-full px-3 py-1.5 text-[9px] transition-colors lg:px-4 lg:py-2 lg:text-[13px] ${
                    filter === item
                      ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  } ${FOCUS}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="relative flex h-9 items-center lg:h-10">
              <Search className="absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)] lg:left-3.5 lg:h-4 lg:w-4" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une opération"
                className={`h-full w-full rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] pl-9 pr-3 text-[10px] sm:w-[220px] lg:w-[280px] lg:pl-10 lg:text-[13px] ${FOCUS}`}
              />
            </label>
          </div>

          <div className="mt-3 divide-y divide-[var(--border-color)] lg:mt-4">
            {filteredTransactions.map((item) => {
              const income = item.amount > 0;
              const Icon = income ? ArrowDownLeft : ArrowUpRight;
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2.5 py-3 lg:gap-4 lg:py-4"
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full lg:h-11 lg:w-11 ${
                      income
                        ? "bg-[var(--container-high)] text-[var(--accent-primary)]"
                        : "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] lg:text-[15px]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[9px] text-[var(--text-muted)] lg:text-[12px]">
                      {item.category} ·{" "}
                      {new Date(`${item.date}T12:00:00`).toLocaleDateString(
                        "fr-FR",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>
                  <span className="hidden rounded-full bg-[var(--container-high)] px-2 py-1 text-[9px] text-[var(--accent-primary)] sm:inline-flex lg:px-3 lg:py-1 lg:text-[12px]">
                    {item.category}
                  </span>
                  <p
                    className={`min-w-[88px] text-right text-[11px] tabular-nums lg:min-w-[125px] lg:text-[16px] ${
                      income
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--text-primary)]"
                    }`}
                  >
                    {income ? "+" : "−"}
                    {money(item.amount)} Da
                  </p>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Modifier ${item.label}`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--container-high)] lg:h-9 lg:w-9 ${FOCUS}`}
                  >
                    <Pencil className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Supprimer ${item.label}`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--pending-bg)] lg:h-9 lg:w-9 ${FOCUS}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  </button>
                </motion.article>
              );
            })}
            {!filteredTransactions.length ? (
              <p className="py-8 text-center text-[11px] text-[var(--text-muted)] lg:text-[14px]">
                Aucune opération trouvée.
              </p>
            ) : null}
          </div>
        </section>

        {/* Modale de création / édition */}
        <AnimatePresence>
          {formOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-end justify-center bg-black/35 p-0 backdrop-blur-sm sm:items-center sm:p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setFormOpen(false);
              }}
            >
              <motion.section
                initial={{ y: 20, opacity: 0, scale: 0.98 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 16, opacity: 0, scale: 0.98 }}
                className="w-full max-w-[600px] rounded-t-[28px] border border-[var(--border-color)] bg-[var(--card-bg)] p-5 [box-shadow:var(--hero-shadow)] sm:rounded-[28px] sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] text-[var(--accent-primary)] lg:text-[12px]">
                      Gestion du budget
                    </p>
                    <h2 className="mt-1 text-[22px] lg:text-[26px]">
                      {editingId
                        ? "Modifier l'opération"
                        : "Enregistrer une opération"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    aria-label="Fermer"
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] ${FOCUS}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <form
                  onSubmit={saveTransaction}
                  className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <label className="flex flex-col gap-1.5 text-[10px] text-[var(--text-muted)] sm:col-span-2 lg:text-[13px]">
                    Libellé
                    <input
                      required
                      value={form.label}
                      onChange={(event) =>
                        changeForm("label", event.target.value)
                      }
                      placeholder="Ex. Courses du mois"
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[12px] text-[var(--text-primary)] lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    Montant (Da)
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={form.amount}
                      onChange={(event) =>
                        changeForm("amount", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[12px] tabular-nums lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    Type
                    <select
                      value={form.type}
                      onChange={(event) =>
                        changeForm("type", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[12px] lg:text-[14px] ${FOCUS}`}
                    >
                      <option value="income">Entrée (+)</option>
                      <option value="expense">Sortie (−)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    Catégorie
                    <select
                      value={form.category}
                      onChange={(event) =>
                        changeForm("category", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[12px] lg:text-[14px] ${FOCUS}`}
                    >
                      {CATEGORIES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-[10px] text-[var(--text-muted)] lg:text-[13px]">
                    Date
                    <input
                      required
                      type="date"
                      value={form.date}
                      onChange={(event) =>
                        changeForm("date", event.target.value)
                      }
                      className={`h-12 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-4 text-[12px] lg:text-[14px] ${FOCUS}`}
                    />
                  </label>
                  <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className={`h-11 rounded-full border border-[var(--border-color)] px-5 text-[11px] lg:text-[13px] ${FOCUS}`}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={saving || loading}
                      className={`inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-[11px] text-[var(--hero-text)] lg:text-[13px] ${FOCUS}`}
                    >
                      {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" /> : <Check className="h-4 w-4" />}
                      {saving ? "Enregistrement…" : editingId ? "Enregistrer" : "Ajouter"}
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
              title="Supprimer cette opération ?"
              description={`« ${deleteTarget.label} » sera supprimée définitivement de ton historique.`}
              busy={deleting}
              onCancel={() => setDeleteTarget(null)}
              onConfirm={deleteTransaction}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </AppPageShell>
  );
}
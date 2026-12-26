import { useId } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Flame,
  Lightbulb,
  PieChart,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";

export const PAL = {
  A: {
    page: "var(--page-bg)",
    ink: "var(--text-primary)",
    muted: "var(--text-muted)",
    card: "var(--tab-list-bg)",
    line: "var(--border-color)",
    accent: "var(--accent-primary)",
    goals: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-ring-track)",
    },
    week: { bg: "#FFFFFF", fg: "#101C32", sub: "#535E78", ac: "#1A3D63", tr: "#E6F2FF" },
    balance: { bg: "#FFFFFF", fg: "#101C32", sub: "#4A7FA7", ac: "#1A3D63", tr: "#D8E2FF" },
    spending: { bg: "#FFFFFF", fg: "#101C32", sub: "#535E78", ac: "#4A7FA7", tr: "#E6F2FF" },
    streak: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-badge-bg)",
    },
    budget: { bg: "#101C32", fg: "#FFFFFF", sub: "#B3CFE5", ac: "#B3CFE5", tr: "rgba(179, 207, 229, 0.22)" },
    fact: { bg: "#1A3D63", fg: "#FFFFFF", sub: "#B3CFE5", ac: "#E6F2FF", tr: "rgba(230, 242, 255, 0.16)" },
    alert: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-badge-bg)",
    },
    note: { bg: "#FFFFFF", fg: "#101C32", sub: "#535E78", ac: "#1A3D63", tr: "#E6F2FF" },
    feature: { bg: "#FFFFFF", fg: "#101C32", sub: "#535E78", ac: "#1A3D63", tr: "#E6F2FF" },
  },
  B: {
    page: "var(--page-bg)",
    ink: "var(--text-primary)",
    muted: "var(--text-muted)",
    card: "var(--tab-list-bg)",
    line: "var(--border-color)",
    accent: "var(--accent-primary)",
    goals: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-ring-track)",
    },
    week: { bg: "#FFFFFF", fg: "#190019", sub: "#522B5B", ac: "#522B5B", tr: "#FBE4D8" },
    balance: { bg: "#FFFFFF", fg: "#190019", sub: "#865F6C", ac: "#522B5B", tr: "#DFB6B2" },
    spending: { bg: "#FFFFFF", fg: "#190019", sub: "#865F6C", ac: "#522B5B", tr: "#FBE4D8" },
    streak: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-badge-bg)",
    },
    budget: { bg: "#190019", fg: "#FBE4D8", sub: "#DFB6B2", ac: "#DFB6B2", tr: "rgba(223, 182, 178, 0.24)" },
    fact: { bg: "#522B5B", fg: "#FBE4D8", sub: "#DFB6B2", ac: "#FBE4D8", tr: "rgba(251, 228, 216, 0.16)" },
    alert: {
      bg: "var(--hero-bg)",
      fg: "var(--hero-text)",
      sub: "var(--hero-muted)",
      ac: "var(--hero-ring-fill)",
      tr: "var(--hero-badge-bg)",
    },
    note: { bg: "#FFFFFF", fg: "#190019", sub: "#522B5B", ac: "#522B5B", tr: "#FBE4D8" },
    feature: { bg: "#FFFFFF", fg: "#190019", sub: "#522B5B", ac: "#522B5B", tr: "#FBE4D8" },
  },
};

const EASE = [0.22, 1, 0.36, 1];
export const U = (n) => `calc(var(--u) * ${n})`;

const DAYS = ["L", "M", "M", "J", "V", "S", "D"];
const WEEK = [60, 75, 50, 100, 80, null, null];
const TODAY = 4;
const BALANCE = [9920, 10260, 10090, 10730, 10590, 11010, 11420];
const SPENDING = [1600, 1000, 760, 640];
const FLOW_IN = [0, 1200, 0, 800, 0, 0, 1500];
const FLOW_OUT = [300, 200, 520, 150, 430, 380, 260];
const GOALS = { done: 7, total: 9 };

function Shell({ c, s = 1, border = true, children }) {
  return (
    <div
  style={{
        background: c.bg,
        color: c.fg,
        border: border ? "1px solid var(--border-color)" : "none",
        containerType: "size",
        "--u": `calc(min(1cqw, 1.6cqh) * ${s})`,
      }}
      className="absolute inset-0 overflow-hidden rounded-[inherit] transition-colors duration-300"
    >
      <div style={{ padding: U(7) }} className="flex h-full w-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

const Row = ({ children }) => (
  <div className="flex items-center justify-between gap-2">{children}</div>
);

function Badge({ c, Icon, children }) {
  return (
    <span
      style={{
        background: c.tr,
        color: c.fg,
        fontSize: U(6),
        padding: `${U(1.6)} ${U(3.4)}`,
        gap: U(1.6),
      }}
      className="inline-flex w-fit items-center rounded-full leading-none"
    >
      <Icon style={{ width: U(7), height: U(7) }} aria-hidden="true" />
      {children}
    </span>
  );
}

const Side = ({ c, children }) => (
  <span style={{ fontSize: U(5.6), color: c.sub }} className="min-w-0 truncate tabular-nums">
    {children}
  </span>
);

const Big = ({ n = 17, children }) => (
  <p style={{ fontSize: U(n), lineHeight: 1 }} className="whitespace-nowrap tabular-nums tracking-tight">
    {children}
  </p>
);

const Cap = ({ c, n = 5.4, children }) => (
  <p style={{ fontSize: U(n), lineHeight: 1.25, color: c.sub, marginTop: U(1.6) }}>
    {children}
  </p>
);

const Da = () => (
  <span style={{ fontSize: "0.5em", marginLeft: "0.2em", opacity: 0.65 }}>Da</span>
);

const fmt = (v) => Math.round(v).toLocaleString("fr-FR");

function curve(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) * 0.2},${p1[1] + (p2[1] - p0[1]) * 0.2} ${
      p2[0] - (p3[0] - p1[0]) * 0.2
    },${p2[1] - (p3[1] - p1[1]) * 0.2} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function GoalsWidget({ t }) {
  const c = PAL[t].goals;
  const R = 40;
  const L = 2 * Math.PI * R;
  const ratio = GOALS.done / GOALS.total;

  return (
    <Shell c={c} border={false}>
      <Row>
        <Badge c={c} Icon={Target}>Objectifs</Badge>
        <Side c={c}>{GOALS.done}/{GOALS.total}</Side>
      </Row>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <Big n={19}>{Math.round(ratio * 100)}%</Big>
          <Cap c={c}>objectifs atteints</Cap>
        </div>
        <div style={{ width: U(30), height: U(30) }} className="relative shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" strokeWidth="10" stroke={c.tr} />
            <motion.circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              stroke={c.ac}
              strokeDasharray={L}
              initial={{ strokeDashoffset: L }}
              animate={{ strokeDashoffset: L * (1 - ratio) }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
            />
          </svg>
          <Target
            style={{ width: U(10), height: U(10), color: c.ac }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </div>
    </Shell>
  );
}

export function WeekWidget({ t }) {
  const c = PAL[t].week;
  const vals = WEEK.filter((v) => v !== null);
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

  return (
    <Shell c={c}>
      <Row>
        <Badge c={c} Icon={CalendarDays}>Semaine</Badge>
        <Side c={c}>3/4 aujourd'hui</Side>
      </Row>
      <div>
        <Big n={17}>{avg}%</Big>
        <Cap c={c}>de tes actions réalisées cette semaine</Cap>
      </div>
      <div style={{ gap: U(2), height: "46%" }} className="flex items-stretch">
        {WEEK.map((v, i) => (
          <div key={i} style={{ gap: U(1.5) }} className="flex min-w-0 flex-1 flex-col items-center">
            <div style={{ background: c.tr }} className="relative w-full flex-1 overflow-hidden rounded-full">
              {v !== null ? (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${v}%` }}
                  transition={{ duration: 0.55, delay: 0.25 + i * 0.04, ease: EASE }}
                  style={{ background: c.ac, opacity: i === TODAY ? 1 : 0.45 }}
                  className="absolute inset-x-0 bottom-0 rounded-full"
                />
              ) : null}
            </div>
            <span style={{ fontSize: U(4.8), color: i === TODAY ? c.ac : c.sub }}>{DAYS[i]}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function BalanceWidget({ t }) {
  const c = PAL[t].balance;
  const gid = `b${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const lo = Math.min(...BALANCE);
  const range = Math.max(...BALANCE) - lo;
  const pts = BALANCE.map((v, i) => [(i * 100) / 6, 35 - ((v - lo) / range) * 29]);
  const line = curve(pts);
  const last = pts[6];

  return (
    <Shell c={c}>
      <Row>
        <Badge c={c} Icon={Wallet}>Solde</Badge>
        <Side c={c}>+15 % · 7 jours</Side>
      </Row>
      <div>
        <Big n={14}>{fmt(BALANCE[6])}<Da /></Big>
        <Cap c={c}>solde actuel · +1 500 Da sur 7 jours</Cap>
      </div>
      <div style={{ height: "42%" }} className="relative w-full">
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: c.ac, stopOpacity: 0.24 }} />
              <stop offset="100%" style={{ stopColor: c.ac, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <path d={`${line} L100,40 L0,40 Z`} fill={`url(#${gid})`} />
          <path d={line} fill="none" stroke={c.ac} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          style={{
            left: `${last[0]}%`,
            top: `${(last[1] / 40) * 100}%`,
            width: U(5),
            height: U(5),
            background: c.ac,
            border: `${U(1)} solid ${c.bg}`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      </div>
    </Shell>
  );
}

export function SpendingWidget({ t }) {
  const c = PAL[t].spending;
  const total = SPENDING.reduce((a, b) => a + b, 0);
  const C = 2 * Math.PI * 40;
  const tones = [c.ac, "var(--accent-secondary)", "var(--container-soft)", c.tr];
  let acc = 0;

  return (
    <Shell c={c}>
      <Row>
        <Badge c={c} Icon={PieChart}>Dépenses</Badge>
        <Side c={c}>4 catégories</Side>
      </Row>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <Big n={12}>{fmt(total)}<Da /></Big>
          <Cap c={c} n={4.8}>dépensés ce mois-ci</Cap>
        </div>
        <svg viewBox="0 0 100 100" style={{ width: U(26), height: U(26) }} className="shrink-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="40" fill="none" stroke={c.tr} strokeWidth="18" />
          {SPENDING.map((v, i) => {
            const len = Math.max(0, (v / total) * C - 1.5);
            const off = -acc;
            acc += (v / total) * C;
            return (
              <circle
                key={i}
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={tones[i]}
                strokeWidth="18"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={off}
              />
            );
          })}
        </svg>
      </div>
    </Shell>
  );
}

export function StreakWidget({ t }) {
  const c = PAL[t].streak;

  return (
    <Shell c={c} border={false}>
      <Row>
        <Badge c={c} Icon={Flame}>Série</Badge>
        <Side c={c}>fait aujourd'hui</Side>
      </Row>
      <div>
        <Big n={22}>12j</Big>
        <Cap c={c}>jours d'affilée avec au moins une action</Cap>
      </div>
      <div className="flex items-end justify-between" aria-label="Activité des 7 derniers jours">
        {DAYS.map((d, i) => (
          <div key={i} style={{ gap: U(1.4) }} className="flex flex-col items-center">
            <span style={{ width: U(9), height: U(9), background: i < 5 ? c.ac : c.tr }} className="rounded-full" />
            <span style={{ fontSize: U(4.4), color: c.sub }}>{d}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function BudgetWidget({ t }) {
  const c = PAL[t].budget;
  const bars = [7, 10, 8, 14];

  return (
    <Shell c={c} border={false}>
      <div className="flex h-full items-center justify-between gap-2">
        <div className="flex h-full min-w-0 flex-col justify-between">
          <Badge c={c} Icon={TrendingUp}>Budget</Badge>
          <div>
            <Big n={15}>+1500<Da /></Big>
            <Cap c={c} n={4.8}>d'excédent ce mois-ci</Cap>
          </div>
        </div>
        <div style={{ height: "78%", gap: U(2) }} className="flex shrink-0 items-end" aria-hidden="true">
          {bars.map((b, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.45, delay: 0.35 + i * 0.05, ease: EASE }}
              style={{
                width: U(5),
                height: `${(b / 14) * 100}%`,
                transformOrigin: "bottom",
                background: i === 3 ? c.ac : c.tr,
              }}
              className="rounded-full"
            />
          ))}
        </div>
      </div>
    </Shell>
  );
}

export function FactWidget({ t }) {
  const c = PAL[t].fact;

  return (
    <Shell c={c} border={false}>
      <Row>
        <Lightbulb style={{ width: U(12), height: U(12) }} aria-hidden="true" />
      </Row>
      <div style={{ borderLeft: `${U(1)} solid ${c.ac}`, paddingLeft: U(3.5) }}>
        <p style={{ fontSize: U(4.6), color: c.sub, letterSpacing: "0.04em" }} className="uppercase">
          Le saviez-vous ?
        </p>
        <p style={{ fontSize: U(6.6), lineHeight: 1.25, marginTop: U(1.2) }}>
          Les pieuvres possèdent trois cœurs et du sang bleu.
        </p>
      </div>
    </Shell>
  );
}

export function FlowWidget({ t }) {
  const c = PAL[t].balance;
  const max = Math.max(...FLOW_IN, ...FLOW_OUT);

  return (
    <Shell c={c}>
      <Row>
        <Badge c={c} Icon={BarChart3}>Flux</Badge>
        <Side c={c}>7 jours</Side>
      </Row>
      <div style={{ gap: U(2), height: "55%" }} className="flex items-end">
        {FLOW_IN.map((v, i) => (
          <div key={i} style={{ gap: U(1) }} className="flex h-full min-w-0 flex-1 items-end justify-center">
            <span style={{ height: `${(v / max) * 100}%`, background: c.ac, width: U(4) }} className="rounded-full" />
            <span style={{ height: `${(FLOW_OUT[i] / max) * 100}%`, background: c.sub, width: U(4) }} className="rounded-full" />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* Bloc Alertes page 2 : centré, sans badge ni icône, typographie agrandie */
export function AlertPanel({ t }) {
  const c = PAL[t].alert;

  return (
    <Shell c={c} s={0.68} border={false}>
      <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
        <h3 style={{ fontSize: U(14), lineHeight: 1.12 }} className="max-w-[20ch] tracking-tight">
          Notifications sous forme d'alertes
        </h3>
        <p style={{ fontSize: U(6.8), lineHeight: 1.42, color: c.sub, marginTop: U(3) }} className="max-w-[34ch]">
          Objectifs à venir, dépenses et découverte du jour au bon moment.
        </p>
      </div>
    </Shell>
  );
}

/* 3 cartes d'alertes en bento : carré + rectangle empilés à gauche, grand rectangle à droite */
export function AlertNote({ t }) {
  const c = PAL[t].note;
  const summary = t === "B"
    ? { bg: "#DFB6B2", fg: "#190019", sub: "#522B5B", accent: "#522B5B", badge: "rgba(251, 228, 216, 0.72)" }
    : { bg: "#B3CFE5", fg: "#101C32", sub: "#1A3D63", accent: "#1A3D63", badge: "rgba(255, 255, 255, 0.72)" };

  return (
    <div className="grid h-full w-full grid-cols-2 gap-3.5">
      <div className="grid h-full grid-rows-[1.25fr_0.95fr] gap-3.5">
        <article
          style={{ background: c.bg, color: c.fg, border: "1px solid var(--border-color)" }}
          className="flex flex-col justify-between rounded-[28px] p-4 [box-shadow:var(--card-shadow)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ background: c.tr, color: c.ac }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <Target className="h-4 w-4" aria-hidden="true" />
            </span>
            <span style={{ color: c.sub }} className="text-[12px] tabular-nums">18:00</span>
          </div>
          <p className="text-[15px] leading-[1.3]">
            Il te reste 2 objectifs aujourd'hui.
          </p>
        </article>

        <article
          style={{ background: t === "B" ? "#FBE4D8" : "#E6F2FF", color: c.fg, border: "1px solid var(--border-color)" }}
          className="flex flex-col justify-between rounded-[28px] p-4 [box-shadow:var(--card-shadow)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ background: c.tr, color: c.ac }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
            >
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
            </span>
            <span style={{ color: c.sub }} className="text-[12px] tabular-nums">09:00</span>
          </div>
          <p className="text-[14px] leading-[1.3]">
            Nouvelle anecdote disponible dans ton flux.
          </p>
        </article>
      </div>

      <article
        style={{ background: summary.bg, color: summary.fg, border: `1px solid ${summary.accent}` }}
        className="flex h-full flex-col justify-between rounded-[28px] p-5 [box-shadow:var(--card-shadow)]"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            style={{ background: summary.badge, color: summary.accent }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
          >
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <span style={{ color: summary.sub }} className="text-[12px] tabular-nums">14:20</span>
        </div>

        <div className="my-auto">
          <p style={{ color: summary.sub }} className="text-[12px] uppercase tracking-wide">
            Budget
          </p>
          <p className="mt-1 text-[26px] leading-tight tabular-nums">+1 500 Da</p>
          <p style={{ color: summary.sub }} className="mt-2 text-[14px] leading-[1.35]">
            Budget dans le vert ce mois-ci. Continue sur cette lancée.
          </p>
        </div>

        <div
          style={{ background: summary.badge, color: summary.accent, border: `1px solid ${summary.accent}` }}
          className="inline-flex w-fit items-center rounded-full px-3 py-1 text-[12px]"
        >
          Objectif respecté
        </div>
      </article>
    </div>
  );
}

export function FeatureTile({ t, Icon, title, text }) {
  const c = PAL[t].feature;

  return (
    <Shell c={c} s={0.64}>
      <div className="flex h-full flex-col items-center justify-center text-center" style={{ gap: U(4) }}>
        <span
          style={{ width: U(28), height: U(28), background: c.tr, color: c.ac }}
          className="inline-flex items-center justify-center rounded-[26px]"
        >
          <Icon style={{ width: U(15), height: U(15) }} aria-hidden="true" />
        </span>
        <div className="max-w-[28ch]">
          <h3 style={{ fontSize: U(10.5), lineHeight: 1.15 }}>{title}</h3>
          <p style={{ fontSize: U(5.8), lineHeight: 1.4, color: c.sub, marginTop: U(2) }}>{text}</p>
        </div>
      </div>
    </Shell>
  );
}
import { useId } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  Flame,
  Gauge,
  Grid3x3,
  ListOrdered,
  PieChart,
  Plus,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { periodState, scoreOf } from "./ObjectifsPage";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const RING_RADIUS = 40;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const CHAR_W = 0.66;
const FORM_H = 36;
const DAYS_LONG = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS_SHORT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const CHART_COLORS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--container-soft)",
  "var(--pending-text)",
  "var(--hero-ring-fill)",
  "var(--text-muted)",
];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const spec = (type, title, subtitle, Icon, opts = {}) => ({
  type,
  title,
  subtitle,
  Icon,
  minW: opts.minW ?? 140,
  maxW: opts.maxW ?? 960,
  minH: opts.minH ?? 140,
  maxH: opts.maxH ?? 520,
  defaultW: opts.defaultW ?? 260,
  defaultH: opts.defaultH ?? 220,
});

export const BASE_SPECS = {
  goals: spec("goals", "Objectifs du jour", "Progression & liste · page Objectifs", Target, {
    minW: 105, maxH: 560, defaultW: 140, defaultH: 140,
  }),
  week: spec("week", "Rythme de la semaine", "Actions réalisées jour par jour · page Objectifs", CalendarDays, {
    minW: 105, defaultW: 320, defaultH: 210,
  }),
  streak: spec("streak", "Série active", "Jours d'affilée avec une action · page Objectifs", Flame, {
    minW: 105, maxW: 720, maxH: 340, defaultW: 140, defaultH: 130,
  }),
  budget: spec("budget", "Budget & Solde", "Excédent du mois & ajout rapide · page Solde", TrendingUp, {
    minW: 105, defaultW: 140, defaultH: 140,
  }),
  balance: spec("balance", "Évolution du solde", "Solde des 7 derniers jours · page Solde", Wallet, {
    minW: 105, defaultW: 320, defaultH: 210,
  }),
  flow: spec("flow", "Entrées & sorties", "Comparaison sur 7 jours · page Solde", BarChart3, {
    minW: 105, defaultW: 320, defaultH: 210,
  }),
  spending: spec("spending", "Dépenses par catégorie", "Où part ton argent ce mois-ci · page Solde", PieChart, {
    minW: 105, defaultW: 320, defaultH: 210,
  }),
  alerts: spec("alerts", "Alertes utiles", "Rappels automatiques · page Alertes", BellRing, {
    minW: 115, maxW: 1120, defaultW: 320, defaultH: 150,
  }),
};

export const EXTRA_SPECS = {
  radar: spec("radar", "Radar d’activité", "Actions par jour de la semaine", Activity),
  gauge: spec("gauge", "Jauge d’épargne", "Part des entrées conservée ce mois-ci", Gauge),
  heatmap: spec("heatmap", "Carte de régularité", "Activité des 35 derniers jours", Grid3x3),
  priority: spec("priority", "Priorités", "Répartition de tes objectifs", ListOrdered),
  weekly: spec("weekly", "Objectifs de la semaine", "Complétés ou non", Target),
  agenda: spec("agenda", "Objectifs datés", "Pour une seule fois", ListOrdered),
  monthscore: spec("monthscore", "Bilan du mois", "Taux de réussite", CalendarDays),
  yearscore: spec("yearscore", "Bilan de l'année", "Mois par mois", BarChart3),
};

export const WIDGET_SPECS = { ...BASE_SPECS, ...EXTRA_SPECS };
export const CATALOG_LIST = Object.values(WIDGET_SPECS);

const key = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const fmt = (value) => Math.round(value).toLocaleString("fr-FR");

function fitFont(text, availW, maxPx, minPx = 12, extraEm = 0) {
  const em = Math.max(1, String(text).length) * CHAR_W + extraEm;
  return clamp(Math.floor(availW / em), minPx, maxPx);
}

export function getWidgetMetrics(width, height, isPreview) {
  if (isPreview) {
    return { mini: false, medium: false, large: false, pad: 16, gap: 10, hero: 30, label: 12, body: 13, ring: 54 };
  }
  const raw = Math.min(width / 190, height / 150);
  const fs = raw <= 1 ? clamp(raw, 0.82, 1) : Math.min(1.55, 1 + (raw - 1) * 0.38);
  const mini = height <= 145 || (width <= 155 && height <= 175);
  const medium = !mini && (width >= 250 || height >= 210);
  const large = !mini && width >= 360 && height >= 230;

  return {
    mini,
    medium,
    large,
    pad: mini ? 8 : clamp(Math.round(12 + fs * 4), 14, 22),
    gap: mini ? 4 : clamp(Math.round(6 + fs * 3), 8, 12),
    hero: Math.min(Math.round(26 * fs), Math.round(height * 0.26), 42),
    label: clamp(Math.round(11 * fs), 10, 15),
    body: clamp(Math.round(12 * fs), 11, 16),
    ring: clamp(Math.round(46 * fs), 44, 76),
  };
}

function axisLabels(labels, slot, font) {
  return slot >= font * 2.8 ? labels : labels.map((l) => l.charAt(0));
}

function smoothPath(pts, yMin, yMax) {
  if (pts.length < 2) return "";
  const t = 0.2;
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c1y = clamp(p1.y + (p2.y - p0.y) * t, yMin, yMax);
    const c2y = clamp(p2.y - (p3.y - p1.y) * t, yMin, yMax);
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

function WeekBars({ w, h, values, labels, titles, todayIdx, font, avg, showAvg }) {
  const n = values.length;
  const slot = w / n;
  const lab = axisLabels(labels, slot, font);
  const labelH = font + 8;
  const top = 2;
  const plotH = Math.max(12, h - labelH - top);
  const bw = clamp(slot * 0.58, 8, 36);
  const r = Math.min(bw / 2, 8);
  const avgY = top + plotH * (1 - avg / 100);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block max-w-full" role="img" aria-label="Part des actions quotidiennes réalisées, jour par jour cette semaine">
      {values.map((v, i) => {
        const x = i * slot + (slot - bw) / 2;
        const bh = v === null ? 0 : Math.max(4, (plotH * v) / 100);
        return (
          <g key={labels[i] + i}>
            <rect x={x} y={top} width={bw} height={plotH} rx={r} fill="var(--container-high)" />
            {v !== null ? (
              <rect x={x} y={top + plotH - bh} width={bw} height={bh} rx={r} fill="var(--accent-primary)" opacity={i === todayIdx ? 1 : 0.45}>
                <title>{`${labels[i]} : ${v}% (${titles[i]})`}</title>
              </rect>
            ) : null}
            <text x={i * slot + slot / 2} y={h - 2} textAnchor="middle" fontSize={font} fill={i === todayIdx ? "var(--accent-primary)" : "var(--text-muted)"}>
              {lab[i]}
            </text>
          </g>
        );
      })}
      {showAvg && plotH >= 60 ? (
        <line x1="0" x2={w} y1={avgY} y2={avgY} stroke="var(--text-muted)" strokeOpacity="0.55" strokeDasharray="3 4" />
      ) : null}
    </svg>
  );
}

function LineArea({ w, h, values, labels, font }) {
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const n = values.length;
  if (n < 2) return null;

  const padX = 14;
  const labelH = font + 8;
  const y0 = 10;
  const y1 = Math.max(y0 + 12, h - labelH - 2);
  const hiRaw = Math.max(...values);
  const loRaw = Math.min(...values);
  const range = hiRaw - loRaw || Math.max(1, Math.abs(hiRaw) * 0.1);
  const lo = loRaw - range * 0.15;
  const hi = hiRaw + range * 0.15;
  const xAt = (i) => padX + (i * (w - padX * 2)) / Math.max(1, n - 1);
  const yAt = (v) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const pts = values.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const line = smoothPath(pts, y0, y1);
  const last = pts[pts.length - 1];
  const area = `${line} L${last.x.toFixed(1)},${y1} L${pts[0].x.toFixed(1)},${y1} Z`;
  const lab = axisLabels(labels, (w - padX * 2) / (n - 1), font);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block max-w-full" role="img" aria-label="Évolution du solde sur les 7 derniers jours">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0.32 }} />
          <stop offset="100%" style={{ stopColor: "var(--accent-primary)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {h >= 90 ? [y0, (y0 + y1) / 2, y1].map((y) => (
        <line key={y} x1="0" x2={w} y1={y} y2={y} stroke="var(--border-color)" strokeOpacity="0.7" strokeDasharray="3 4" />
      )) : null}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === n - 1 ? 0 : 2.5} fill="var(--accent-primary)">
          <title>{`${labels[i]} : ${fmt(values[i])} Da`}</title>
        </circle>
      ))}
      <circle cx={last.x} cy={last.y} r="5" fill="var(--accent-primary)" stroke="var(--card-bg, #FFFFFF)" strokeWidth="2.5" />
      {lab.map((l, i) => (
        <text key={i} x={i === 0 ? 2 : i === n - 1 ? w - 2 : xAt(i)} y={h - 2} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize={font} fill={i === n - 1 ? "var(--accent-primary)" : "var(--text-muted)"}>
          {l}
        </text>
      ))}
    </svg>
  );
}

function GroupedBars({ w, h, ins, outs, labels, font }) {
  const n = ins.length;
  const slot = w / n;
  const lab = axisLabels(labels, slot, font);
  const labelH = font + 8;
  const top = 2;
  const plotH = Math.max(12, h - labelH - top);
  const maxV = Math.max(1, ...ins, ...outs);
  const bw = clamp(slot * 0.26, 5, 16);
  const gap = 3;
  const r = Math.min(bw / 2, 5);
  const bar = (value, x, color, name, i) => {
    if (value <= 0) return null;
    const bh = Math.max(3, (plotH * value) / maxV);
    return (
      <rect x={x} y={top + plotH - bh} width={bw} height={bh} rx={r} fill={color} opacity={i === n - 1 ? 1 : 0.75}>
        <title>{`${labels[i]} · ${name} : ${fmt(value)} Da`}</title>
      </rect>
    );
  };

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block max-w-full" role="img" aria-label="Entrées et sorties d'argent sur les 7 derniers jours">
      <line x1="0" x2={w} y1={top + plotH} y2={top + plotH} stroke="var(--border-color)" />
      {ins.map((value, i) => {
        const cx = slot * i + slot / 2;
        return (
          <g key={labels[i] + i}>
            {bar(value, cx - bw - gap / 2, "var(--accent-primary)", "Entrées", i)}
            {bar(outs[i], cx + gap / 2, "var(--text-muted)", "Sorties", i)}
            <text x={cx} y={h - 2} textAnchor="middle" fontSize={font} fill={i === n - 1 ? "var(--accent-primary)" : "var(--text-muted)"}>
              {lab[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Donut({ w, h, data, total, font }) {
  if (!data.length) {
    return (
      <div style={{ width: w, height: h, fontSize: font }} className="flex items-center justify-center text-center text-[var(--text-muted)]">
        Aucune dépense enregistrée ce mois-ci.
      </div>
    );
  }

  const size = Math.max(40, Math.min(w, h));
  const showLegend = w - size >= 96;
  const C = 2 * Math.PI * 40;
  let acc = 0;
  const segs = data.map((d, i) => {
    const frac = total ? d.value / total : 0;
    const len = Math.max(0, frac * C - (data.length > 1 ? 1.5 : 0));
    const seg = { len, offset: acc, color: CHART_COLORS[i % CHART_COLORS.length] };
    acc += frac * C;
    return seg;
  });

  return (
    <div style={{ width: w, height: h, gap: 12 }} className="flex items-center justify-center">
      <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 -rotate-90" role="img" aria-label="Répartition des dépenses du mois par catégorie">
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--container-high)" strokeWidth="16" />
        {segs.map((s, i) =>
          s.len > 0 ? (
            <circle key={data[i].name} cx="50" cy="50" r="40" fill="none" stroke={s.color} strokeWidth="16" strokeDasharray={`${s.len} ${C - s.len}`} strokeDashoffset={-s.offset}>
              <title>{`${data[i].name} : ${fmt(data[i].value)} Da`}</title>
            </circle>
          ) : null
        )}
      </svg>
      {showLegend ? (
        <ul style={{ fontSize: font, gap: Math.max(4, Math.round(font * 0.5)) }} className="flex min-w-0 flex-1 flex-col">
          {data.slice(0, 4).map((d, i) => (
            <li key={d.name} className="flex min-w-0 items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <i style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} className="h-2 w-2 shrink-0 rounded-full" />
                <span className="truncate">{d.name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-[var(--text-muted)]">
                {total ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Sparkline({ w, h, values }) {
  if (!values || values.length < 2) return null;
  const pad = 3;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const pts = values.map((v, i) => ({
    x: pad + (i * (w - pad * 2)) / (values.length - 1),
    y: h - pad - ((v - lo) / range) * (h - pad * 2),
  }));
  const last = pts[pts.length - 1];

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block max-w-full" aria-hidden="true">
      <path d={smoothPath(pts, 0, h)} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="2.8" fill="var(--accent-primary)" />
    </svg>
  );
}

function Badge({ Icon, children, tone = "light", size = 11 }) {
  const tones = {
    dark: "bg-[var(--hero-badge-bg)] text-[var(--hero-badge-text)]",
    light: "bg-[var(--container-high)] text-[var(--accent-primary)]",
    warm: "bg-[var(--pending-bg)] text-[var(--pending-text)]",
  };
  return (
    <span style={{ fontSize: size, paddingInline: Math.round(size * 0.75), paddingBlock: Math.round(size * 0.3) }} className={`inline-flex w-fit shrink-0 items-center gap-[0.4em] rounded-full leading-none ${tones[tone]}`}>
      <Icon style={{ width: size + 1, height: size + 1 }} aria-hidden="true" />
      {children}
    </span>
  );
}

function MiniValue({ size, caption = null, captionSize = 10, icon = null, extra = null, children }) {
  return (
    <div style={{ gap: 3 }} className="flex h-full w-full flex-col items-center justify-center text-center">
      {icon}
      <p style={{ fontSize: size, lineHeight: 1 }} className="max-w-full whitespace-nowrap tabular-nums tracking-tight">
        {children}
      </p>
      {caption ? (
        <p style={{ fontSize: captionSize, lineHeight: 1.2 }} className="line-clamp-2 max-w-full break-words opacity-70">
          {caption}
        </p>
      ) : null}
      {extra}
    </div>
  );
}

function Unit({ children }) {
  return <span className="ml-[0.2em] text-[0.5em] tracking-normal opacity-60">{children}</span>;
}

const SVG = "min-h-0 w-full flex-1";

function EmptyWidgetState({ Icon, message }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 rounded-[18px] border border-dashed border-[var(--border-color)] bg-[var(--page-bg)]/70 px-3 py-4 text-center">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--container-high)] text-[var(--accent-primary)]">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="text-[12px] leading-snug text-[var(--text-muted)]">{message}</p>
    </div>
  );
}

function Radar({ goals }) {
  const totals = Array(7).fill(0);
  goals.forEach((g) =>
    Object.entries(g.logs || {}).forEach(([k, v]) => {
      const [y, m, d] = k.split("-").map(Number);
      totals[(new Date(y, m - 1, d).getDay() + 6) % 7] += Number(v) || 0;
    })
  );
  const max = Math.max(1, ...totals);
  const point = (i, r) => {
    const a = (i / 7) * 2 * Math.PI - Math.PI / 2;
    return [60 + r * Math.cos(a), 60 + r * Math.sin(a)];
  };
  const ring = (values) => values.map((r, i) => point(i, r).join(",")).join(" ");

  return (
    <svg viewBox="0 0 120 120" className={SVG} role="img" aria-label="Actions par jour de la semaine">
      {[15, 30, 45].map((r) => (
        <polygon key={r} points={ring(Array(7).fill(r))} fill="none" stroke="var(--border-color)" />
      ))}
      <polygon points={ring(totals.map((v) => (v / max) * 45))} fill="var(--accent-primary)" fillOpacity="0.3" stroke="var(--accent-primary)" strokeWidth="2" />
      {["L", "M", "M", "J", "V", "S", "D"].map((label, i) => {
        const [x, y] = point(i, 54);
        return <text key={i} x={x} y={y + 3} textAnchor="middle" fontSize="8" fill="var(--text-muted)">{label}</text>;
      })}
    </svg>
  );
}

function SavingsGauge({ transactions }) {
  const month = key(new Date()).slice(0, 7);
  const items = transactions.filter((t) => t.date?.startsWith(month));
  const income = items.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const net = items.reduce((s, t) => s + t.amount, 0);
  const rate = income ? Math.max(0, Math.min(100, Math.round((net / income) * 100))) : 0;
  const arc = "M 15 65 A 45 45 0 0 1 105 65";

  return (
    <svg viewBox="0 0 120 80" className={SVG} role="img" aria-label={`Épargne : ${rate}%`}>
      <path d={arc} fill="none" stroke="var(--container-high)" strokeWidth="12" strokeLinecap="round" />
      {rate > 0 && (
        <path d={arc} fill="none" stroke="var(--accent-primary)" strokeWidth="12" strokeLinecap="round" pathLength="100" strokeDasharray={`${rate} 100`} />
      )}
      <text x="60" y="62" textAnchor="middle" fontSize="20" fill="var(--text-primary)">{income ? `${rate}%` : "—"}</text>
      <text x="60" y="76" textAnchor="middle" fontSize="7" fill="var(--text-muted)">{income ? "de tes entrées conservées" : "aucune entrée ce mois-ci"}</text>
    </svg>
  );
}

function Heatmap({ goals }) {
  const days = Array.from({ length: 35 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 34 + i);
    const k = key(d);
    return { k, count: goals.reduce((s, g) => s + (Number(g.logs?.[k]) || 0) + (g.doneDate === k ? 1 : 0), 0) };
  });
  const max = Math.max(1, ...days.map((d) => d.count));

  return (
    <svg viewBox="0 0 138 98" className={SVG} role="img" aria-label="Activité des 35 derniers jours">
      {days.map((d, i) => (
        <rect key={d.k} x={Math.floor(i / 7) * 28} y={(i % 7) * 14} width="26" height="12" rx="4"
          fill={d.count ? "var(--accent-primary)" : "var(--container-high)"}
          fillOpacity={d.count ? 0.35 + (0.65 * d.count) / max : 1}>
          <title>{`${d.k} : ${d.count} action(s)`}</title>
        </rect>
      ))}
    </svg>
  );
}

function Priorities({ goals }) {
  const levels = ["Critique", "Haute", "Normale", "Basse"];
  const counts = levels.map((level) => goals.filter((g) => g.priority === level).length);
  const max = Math.max(1, ...counts);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-2 text-[11px]">
      {levels.map((level, i) => (
        <div key={level} className="flex items-center gap-2">
          <span className="w-12 shrink-0 text-[var(--text-muted)]">{level}</span>
          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--container-high)]">
            <span className="block h-full rounded-full bg-[var(--accent-primary)]" style={{ width: `${(counts[i] / max) * 100}%` }} />
          </span>
          <span className="w-4 text-right tabular-nums">{counts[i]}</span>
        </div>
      ))}
    </div>
  );
}

function Weekly({ goals }) {
  const items = goals
    .filter((g) => g.frequency === "weekly")
    .map((g) => {
      const p = periodState(g, new Date());
      const target = Math.max(1, Number(g.target) || 1);
      const count = Number(p.count) || 0;
      const done = p.label === "Réussi" || count >= target;
      const pct = clamp(Math.round((count / target) * 100), 0, 100);
      return { id: g.id, title: g.title, count, target, done, pct };
    });

  if (!items.length) {
    return <EmptyWidgetState Icon={Target} message="Aucun objectif hebdomadaire." />;
  }

  const doneCount = items.filter((item) => item.done).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
        <span>Suivi hebdo</span>
        <span className="rounded-full bg-[var(--container-high)] px-2 py-0.5 tabular-nums text-[var(--accent-primary)]">
          {doneCount}/{items.length} validés
        </span>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-auto pr-0.5">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-1.5 rounded-[14px] border border-[var(--border-color)]/75 bg-[var(--page-bg)]/80 px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="flex min-w-0 items-center gap-2">
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                )}
                <span className={`truncate ${item.done ? "line-through opacity-70" : "text-[var(--text-primary)]"}`}>
                  {item.title}
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] tabular-nums ${
                  item.done
                    ? "bg-[var(--accent-primary)] text-[var(--hero-text)]"
                    : "bg-[var(--pending-bg)] text-[var(--pending-text)]"
                }`}
              >
                {item.count}/{item.target}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--container-high)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.pct}%` }}
                transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                className="h-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Agenda({ goals }) {
  const items = goals
    .filter((g) => g.frequency === "once" && !g.done && g.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .map((g) => ({
      id: g.id,
      title: g.title,
      date: g.deadline.split("-").reverse().slice(0, 2).join("/"),
    }));

  if (!items.length) {
    return <EmptyWidgetState Icon={Calendar} message="Aucun objectif daté." />;
  }

  return (
    <ul className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-auto pl-3 pr-0.5">
      <span className="pointer-events-none absolute bottom-2 left-[5px] top-2 w-px bg-[var(--border-color)]" aria-hidden="true" />
      {items.map((item) => (
        <li
          key={item.id}
          className="relative flex items-center justify-between gap-2 rounded-[14px] border border-[var(--border-color)]/75 bg-[var(--page-bg)]/80 px-3 py-2 text-[12px]"
        >
          <span
            className="absolute -left-[11px] h-2.5 w-2.5 rounded-full border-2 border-[var(--card-bg,#FFFFFF)] bg-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span className="min-w-0 truncate text-[var(--text-primary)]">{item.title}</span>
          <span className="shrink-0 rounded-full bg-[var(--container-high)] px-2 py-0.5 text-[10.5px] tabular-nums text-[var(--accent-primary)]">
            {item.date}
          </span>
        </li>
      ))}
    </ul>
  );
}

function MonthScore({ goals }) {
  const n = new Date();
  const s = scoreOf(goals, new Date(n.getFullYear(), n.getMonth(), 1), new Date(n.getFullYear(), n.getMonth() + 1, 0));
  const pct = clamp(Number(s.percent) || 0, 0, 100);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 rounded-[18px] bg-[var(--page-bg)]/75 p-3.5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[34px] leading-none tabular-nums tracking-tight text-[var(--text-primary)]">
            {pct}%
          </p>
          <p className="mt-1.5 text-[12px] text-[var(--text-muted)]">
            {s.done}/{s.total} réussis ce mois
          </p>
        </div>
        <span className="rounded-full bg-[var(--container-high)] px-2.5 py-1 text-[10.5px] uppercase tracking-wider text-[var(--accent-primary)]">
          Mensuel
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--container-high)]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: EASE_SMOOTH }}
          className="h-full rounded-full bg-[var(--accent-primary)]"
        />
      </div>
    </div>
  );
}

function YearScore({ goals }) {
  const y = new Date().getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => {
    const s = scoreOf(goals, new Date(y, i, 1), new Date(y, i + 1, 0));
    return { month: i, percent: clamp(Number(s.percent) || 0, 0, 100) };
  });
  const avg = Math.round(months.reduce((acc, m) => acc + m.percent, 0) / 12);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 rounded-[18px] bg-[var(--page-bg)]/75 p-3">
      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
        <span>Année {y}</span>
        <span className="tabular-nums text-[var(--accent-primary)]">Moy. {avg}%</span>
      </div>

      <div className="flex min-h-[82px] flex-1 items-end gap-1.5 border-b border-[var(--border-color)] pb-1">
        {months.map((m) => (
          <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <motion.span
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(6, m.percent)}%` }}
              transition={{ duration: 0.35, delay: m.month * 0.025, ease: EASE_SMOOTH }}
              title={`${MONTHS_SHORT[m.month]} : ${m.percent}%`}
              className="w-full rounded-t-[6px] bg-[var(--accent-primary)]"
              style={{ opacity: m.percent > 0 ? 0.45 + (m.percent / 100) * 0.55 : 0.2 }}
            />
            <span className="text-[9px] leading-none text-[var(--text-muted)]">
              {MONTHS_SHORT[m.month]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const CHARTS = {
  radar: Radar, gauge: SavingsGauge, heatmap: Heatmap, priority: Priorities,
  weekly: Weekly, agenda: Agenda, monthscore: MonthScore, yearscore: YearScore,
};

export function BaseWidget({ type, width, height, isPreview = false, data, actions }) {
  const m = getWidgetMetrics(width, height, isPreview);
  const innerW = width - m.pad * 2;
  const canForm = !isPreview && m.medium && height >= 175 && width >= 210;
  const miniMax = clamp(Math.round(Math.min(width, height) * 0.27), 14, 36);
  const miniCap = clamp(Math.round(Math.min(width, height) * 0.095), 10, 13);
  const miniSize = (text, extraEm = 0) => fitFont(text, innerW, miniMax, 14, extraEm);
  const mutedRight = (text) => (
    <span style={{ fontSize: m.label }} className="min-w-0 truncate tabular-nums text-[var(--text-muted)]">{text}</span>
  );

  const chartWidget = ({ Icon, badge, right = null, heroText, unit = null, caption, miniCaption = null, spark = null, draw }) => {
    const extraEm = unit ? 0.9 : 0;
    if (m.mini) {
      const sparkH = clamp(Math.round(height * 0.17), 18, 30);
      const showSpark = !isPreview && spark && spark.length > 1 && height >= 125 && width >= 120;
      return (
        <MiniValue size={miniSize(heroText, extraEm)} caption={miniCaption || caption} captionSize={miniCap} extra={showSpark ? <Sparkline w={innerW} h={sparkH} values={spark} /> : null}>
          {heroText}{unit ? <Unit>{unit}</Unit> : null}
        </MiniValue>
      );
    }
    const headerH = Math.round(m.label * 1.8);
    const header = (
      <div className="flex items-center justify-between gap-2">
        <Badge Icon={Icon} size={m.label}>{badge}</Badge>
        {right}
      </div>
    );
    const heroBlock = (heroSize, maxLines) => (
      <div className="min-w-0">
        <p style={{ fontSize: heroSize, lineHeight: 1 }} className="whitespace-nowrap tabular-nums tracking-tight">
          {heroText}{unit ? <Unit>{unit}</Unit> : null}
        </p>
        <p style={{ fontSize: m.label, lineHeight: 1.25, marginTop: Math.round(m.label * 0.4) }} className={`text-[var(--text-muted)] ${maxLines >= 3 ? "line-clamp-3" : "line-clamp-2"}`}>
          {caption}
        </p>
      </div>
    );
    if (!isPreview && width >= 250 && height < 200) {
      const leftW = clamp(Math.round(innerW * 0.36), 92, 160);
      const chartW = innerW - leftW - m.gap;
      const chartH = Math.max(40, height - m.pad * 2 - headerH - m.gap);
      return (
        <>
          {header}
          <div style={{ gap: m.gap }} className="flex min-h-0 flex-1 items-center">
            <div style={{ width: leftW }} className="shrink-0">{heroBlock(fitFont(heroText, leftW, m.hero, 14, extraEm), 3)}</div>
            <div className="min-w-0 flex-1">{draw(chartW, chartH)}</div>
          </div>
        </>
      );
    }
    const heroSize = fitFont(heroText, innerW, m.hero, 16, extraEm);
    const capLines = Math.min(2, Math.ceil((caption.length * m.label * 0.6) / Math.max(1, innerW)));
    const chartH = clamp(height - m.pad * 2 - headerH - (heroSize + Math.round(m.label * (0.4 + 1.25 * capLines))) - m.gap * 2, 0, 320);
    return (
      <>
        {header}
        {heroBlock(heroSize, 2)}
        {chartH >= 44 ? <div className="min-h-0">{draw(innerW, chartH)}</div> : null}
      </>
    );
  };

  if (type === "goals") {
    const { goals, doneCount, totalCount, ratio, percent, newGoalTitle, addingQuickGoal, dataLoading } = data;
    const percentText = `${percent}%`;
    if (m.mini) return <MiniValue size={miniSize(percentText)} caption="objectifs atteints" captionSize={miniCap}>{percentText}</MiniValue>;
    const heroSize = fitFont(percentText, innerW - m.ring - m.gap, m.hero, 16);
    const rowH = Math.round(m.body * 2.2);
    const fixed = m.pad * 2 + Math.round(m.label * 2) + Math.max(m.ring, Math.round(heroSize * 1.1 + m.label * 1.4)) + m.gap * 2 + (canForm ? FORM_H + m.gap : 0);
    const visibleGoals = isPreview ? 0 : clamp(Math.floor((height - fixed + 4) / (rowH + 4)), 0, goals.length);
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <Badge Icon={Target} tone="dark" size={m.label}>Objectifs</Badge>
          <span style={{ fontSize: m.label }} className="tabular-nums text-[var(--hero-muted)]">{doneCount}/{totalCount}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p style={{ fontSize: heroSize, lineHeight: 1 }} className="whitespace-nowrap tabular-nums tracking-tight">{percentText}</p>
            <p style={{ fontSize: m.label, marginTop: Math.round(m.label * 0.4) }} className="text-[var(--hero-muted)]">objectifs atteints</p>
          </div>
          <div style={{ width: m.ring, height: m.ring }} className="relative flex shrink-0 items-center justify-center">
            <svg className="h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="8" stroke="var(--hero-ring-track)" />
              <motion.circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="8" strokeLinecap="round" stroke="var(--hero-ring-fill)" strokeDasharray={RING_LENGTH} animate={{ strokeDashoffset: RING_LENGTH * (1 - ratio) }} transition={{ duration: 0.4, ease: EASE_SMOOTH }} transform="rotate(-90 50 50)" />
            </svg>
            <Target style={{ width: Math.round(m.ring * 0.3), height: Math.round(m.ring * 0.3) }} className="absolute text-[var(--hero-ring-fill)]" aria-hidden="true" />
          </div>
        </div>
        {!isPreview && visibleGoals > 0 ? (
          <ul style={{ gap: 4 }} className="flex flex-col">
            {goals.slice(0, visibleGoals).map((goal) => (
              <li key={goal.id}>
                <button type="button" onClick={() => actions.toggleGoal(goal.id)} style={{ fontSize: m.body, paddingBlock: Math.round(m.body * 0.5), paddingInline: Math.round(m.body * 0.8), gap: Math.round(m.body * 0.55) }} className={`flex w-full items-center rounded-[14px] bg-[var(--hero-badge-bg)] text-left transition-opacity hover:opacity-90 ${FOCUS}`}>
                  {goal.done ? <CheckCircle2 style={{ width: m.body + 2, height: m.body + 2 }} className="shrink-0 text-[var(--hero-ring-fill)]" aria-hidden="true" /> : <Circle style={{ width: m.body + 2, height: m.body + 2 }} className="shrink-0 text-[var(--hero-muted)]" aria-hidden="true" />}
                  <span className={`min-w-0 truncate ${goal.done ? "line-through opacity-75" : ""}`}>{goal.title}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {canForm ? (
          <form onSubmit={actions.handleAddGoal} style={{ gap: 6 }} className="flex">
            <input type="text" value={newGoalTitle} onChange={(e) => actions.setNewGoalTitle(e.target.value)} placeholder="Nouvel objectif..." style={{ fontSize: m.body, height: FORM_H }} className={`min-w-0 flex-1 rounded-full border border-[var(--hero-ring-track)] bg-[var(--hero-badge-bg)] px-3.5 text-[var(--hero-text)] placeholder:text-[var(--hero-muted)] ${FOCUS}`} />
            <button type="submit" disabled={dataLoading || addingQuickGoal || !newGoalTitle.trim()} aria-label="Ajouter" style={{ width: FORM_H, height: FORM_H }} className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--hero-text)] text-[var(--text-primary)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        ) : null}
      </>
    );
  }

  if (type === "week") {
    const { todayActions, dailyTarget, weekAvg, weekSeries, weekTitles, todayIdx } = data;
    return chartWidget({
      Icon: CalendarDays, badge: "Semaine", right: mutedRight(`${todayActions}/${dailyTarget} aujourd'hui`),
      heroText: `${weekAvg}%`, caption: dailyTarget ? "de tes actions quotidiennes réalisées en moyenne cette semaine" : "Ajoute une habitude quotidienne dans Objectifs",
      miniCaption: dailyTarget ? "d'actions réalisées cette semaine" : "aucune habitude quotidienne", spark: weekSeries.filter((v) => v !== null),
      draw: (w, h) => <WeekBars w={w} h={h} values={weekSeries} labels={DAYS_LONG} titles={weekTitles} todayIdx={todayIdx} font={Math.max(9, m.label - 1)} avg={weekAvg} showAvg={dailyTarget > 0} />,
    });
  }

  if (type === "streak") {
    const { streakDays, todayActive, streakDots } = data;
    const streakText = `${streakDays}j`;
    if (m.mini) return <MiniValue size={miniSize(streakText)} caption="jours d'affilée avec une action" captionSize={miniCap}>{streakText}</MiniValue>;
    const heroSize = fitFont(streakText, innerW, m.hero, 16);
    const dotSize = clamp(Math.floor((innerW - 36) / 7), 12, 28);
    const dotFont = Math.max(9, m.label - 2);
    const used = m.pad * 2 + Math.round(m.label * 1.8) + heroSize + Math.round(m.label * 1.7) + m.gap * 3;
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <Badge Icon={Flame} tone="dark" size={m.label}>Série</Badge>
          <span style={{ fontSize: m.label }} className="min-w-0 truncate text-[var(--hero-muted)]">{todayActive ? "fait aujourd'hui" : "à faire aujourd'hui"}</span>
        </div>
        <div className="min-w-0">
          <p style={{ fontSize: heroSize, lineHeight: 1 }} className="whitespace-nowrap tabular-nums tracking-tight">{streakText}</p>
          <p style={{ fontSize: m.label, lineHeight: 1.25, marginTop: Math.round(m.label * 0.4) }} className="line-clamp-2 text-[var(--hero-muted)]">jours d'affilée avec au moins une action</p>
        </div>
        {isPreview || height - used >= dotSize + dotFont + 6 ? (
          <div className="flex items-end justify-between" aria-label="Activité des 7 derniers jours">
            {streakDots.map((day) => (
              <div key={day.key} className="flex flex-col items-center" style={{ gap: 3 }}>
                <span title={`${day.label} : ${day.active ? "action réalisée" : "aucune action"}`} style={{ width: dotSize, height: dotSize }} className={`rounded-full ${day.active ? "bg-[var(--hero-ring-fill)]" : "bg-[var(--hero-ring-track)]"}`} />
                <span style={{ fontSize: dotFont }} className="text-[var(--hero-muted)]">{day.label.charAt(0)}</span>
              </div>
            ))}
          </div>
        ) : null}
      </>
    );
  }

  if (type === "budget") {
    const { monthlyDelta, balance, amountInput, addingQuickTransaction, dataLoading } = data;
    const main = monthlyDelta >= 0 ? `+${monthlyDelta}` : `${monthlyDelta}`;
    if (m.mini) return <MiniValue size={miniSize(main, 0.9)} caption={`${monthlyDelta >= 0 ? "excédent" : "déficit"} ce mois-ci`} captionSize={miniCap}>{main}<Unit>Da</Unit></MiniValue>;
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <Badge Icon={TrendingUp} size={m.label}>Budget</Badge>
          {mutedRight(`Solde ${fmt(balance)} Da`)}
        </div>
        <div>
          <p style={{ fontSize: fitFont(main, innerW, m.hero, 16, 0.9), lineHeight: 1 }} className="whitespace-nowrap tabular-nums tracking-tight">{main}<Unit>Da</Unit></p>
          <p style={{ fontSize: m.label, lineHeight: 1.25, marginTop: Math.round(m.label * 0.5) }} className="line-clamp-2 text-[var(--text-muted)]">{monthlyDelta >= 0 ? "d'excédent" : "de déficit"} ce mois-ci (entrées - sorties)</p>
        </div>
        {canForm ? (
          <div style={{ gap: 6 }} className="flex">
            <input type="number" min="1" value={amountInput} onChange={(e) => actions.setAmountInput(e.target.value)} placeholder="Montant" style={{ fontSize: m.body, height: FORM_H }} className={`min-w-0 flex-1 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-3.5 text-[var(--text-primary)] ${FOCUS}`} />
            <button type="button" onClick={() => actions.handleAddTransaction("in")} disabled={dataLoading || addingQuickTransaction || !amountInput} aria-label="Ajouter une entrée" style={{ width: FORM_H, height: FORM_H }} className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}><ArrowDownLeft className="h-4 w-4" aria-hidden="true" /></button>
            <button type="button" onClick={() => actions.handleAddTransaction("out")} disabled={dataLoading || addingQuickTransaction || !amountInput} aria-label="Ajouter une dépense" style={{ width: FORM_H, height: FORM_H }} className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--container-high)] text-[var(--accent-primary)] disabled:cursor-wait disabled:opacity-50 ${FOCUS}`}><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        ) : null}
      </>
    );
  }

  if (type === "balance") {
    const { balance, balanceDelta, balancePct, balanceSeries, balanceLabels } = data;
    return chartWidget({
      Icon: Wallet, badge: "Solde",
      right: <span style={{ fontSize: m.label }} className={`inline-flex shrink-0 items-center gap-1 tabular-nums ${balanceDelta >= 0 ? "text-[var(--accent-primary)]" : "text-[var(--pending-text)]"}`}><TrendingUp style={{ width: m.label + 1, height: m.label + 1 }} className={balanceDelta < 0 ? "-scale-y-100" : ""} aria-hidden="true" />{balancePct > 0 ? "+" : ""}{balancePct}%</span>,
      heroText: fmt(balance), unit: "Da", caption: `solde actuel · ${balanceDelta >= 0 ? "+" : "-"}${fmt(Math.abs(balanceDelta))} Da sur 7 jours`, miniCaption: "solde actuel", spark: balanceSeries,
      draw: (w, h) => <LineArea w={w} h={h} values={balanceSeries} labels={balanceLabels} font={Math.max(9, m.label - 1)} />,
    });
  }

  if (type === "flow") {
    const { weekOut, weekIn, flowIns, flowOuts, balanceLabels } = data;
    return chartWidget({
      Icon: BarChart3, badge: "Flux",
      right: width >= 230 ? <span style={{ fontSize: Math.max(9, m.label - 1) }} className="flex min-w-0 items-center gap-2 text-[var(--text-muted)]"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />Entrées</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--text-muted)]" />Sorties</span></span> : null,
      heroText: fmt(weekOut), unit: "Da", caption: `dépensés sur 7 jours · entrées : +${fmt(weekIn)} Da`, miniCaption: "dépensés sur 7 jours", spark: flowOuts,
      draw: (w, h) => <GroupedBars w={w} h={h} ins={flowIns} outs={flowOuts} labels={balanceLabels} font={Math.max(9, m.label - 1)} />,
    });
  }

  if (type === "spending") {
    const { categoryData, monthExpenseTotal } = data;
    const top = categoryData[0];
    return chartWidget({
      Icon: PieChart, badge: "Dépenses", right: mutedRight(`${categoryData.length} catégorie${categoryData.length > 1 ? "s" : ""}`),
      heroText: fmt(monthExpenseTotal), unit: "Da", caption: top ? `dépensés ce mois-ci · surtout en ${top.name} (${Math.round((top.value / monthExpenseTotal) * 100)}%)` : "aucune dépense enregistrée ce mois-ci", miniCaption: "dépensés ce mois-ci",
      draw: (w, h) => <Donut w={w} h={h} data={categoryData} total={monthExpenseTotal} font={Math.max(10, m.label)} />,
    });
  }

  if (type === "alerts") {
    const { alerts, criticalAlerts } = data;
    if (m.mini) {
      return <MiniValue size={Math.min(30, miniSize(String(alerts.length)))} caption={criticalAlerts ? `alertes dont ${criticalAlerts} prioritaire${criticalAlerts > 1 ? "s" : ""}` : "alertes à traiter"} captionSize={miniCap} icon={<BellRing style={{ width: clamp(Math.round(height * 0.17), 13, 20), height: clamp(Math.round(height * 0.17), 13, 20) }} className="text-[var(--accent-primary)]" aria-hidden="true" />}>{alerts.length}</MiniValue>;
    }
    const lines = m.large ? 3 : 2;
    const itemPad = Math.round(m.body * 0.75);
    const alertH = Math.round(m.body * 1.35 * lines + m.label * 1.4 + itemPad * 2);
    const visibleAlerts = isPreview ? 1 : clamp(Math.floor((height - (m.pad * 2 + Math.round(m.label * 2)) + m.gap) / (alertH + m.gap)), 1, Math.max(1, alerts.length));
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <Badge Icon={BellRing} size={m.label}>Alertes</Badge>
          {mutedRight(criticalAlerts ? `${alerts.length} à traiter · ${criticalAlerts} prioritaire${criticalAlerts > 1 ? "s" : ""}` : `${alerts.length} à traiter`)}
        </div>
        {alerts.length ? (
          <div style={{ gap: m.gap }} className="flex min-h-0 flex-col">
            {alerts.slice(0, visibleAlerts).map((alert) => (
              <div key={alert.id} style={{ fontSize: m.body, padding: itemPad }} className="rounded-[16px] bg-[var(--page-bg)] leading-[1.35]">
                <p style={{ fontSize: m.label, marginBottom: 2 }} className={`tabular-nums ${alert.priority === 0 ? "text-[var(--pending-text)]" : "text-[var(--accent-primary)]"}`}>{alert.time}</p>
                <p className={`break-words text-[var(--text-primary)] ${lines === 3 ? "line-clamp-3" : "line-clamp-2"}`}>{alert.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: m.body }} className="text-[var(--text-muted)]">Tout est à jour : aucune alerte pour le moment.</p>
        )}
      </>
    );
  }

  return null;
}

export default function ExtraWidget({ type, goals, transactions, isPreview, width, height, data, actions }) {
  if (BASE_SPECS[type]) {
    return <BaseWidget type={type} width={width ?? 280} height={height ?? 200} isPreview={isPreview} data={data} actions={actions} />;
  }
  const specItem = EXTRA_SPECS[type];
  const SpecIcon = specItem?.Icon ?? Target;
  const Chart = CHARTS[type];
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-2" style={{ height: isPreview ? 160 : "100%" }}>
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--accent-primary)]">
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--container-high)]">
          <SpecIcon className="h-3 w-3" aria-hidden="true" />
        </span>
        <p className="truncate">{specItem?.title}</p>
      </div>
      <Chart goals={goals} transactions={transactions} />
    </div>
  );
}
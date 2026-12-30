import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  BellRing,
  LayoutGrid,
  Lightbulb,
  LogIn,
  Quote,
  Target,
  Wallet,
} from "lucide-react";
import {
  PAL,
  AlertNote,
  AlertPanel,
  BalanceWidget,
  BudgetWidget,
  FactWidget,
  FeatureTile,
  GoalsWidget,
  SpendingWidget,
  StreakWidget,
  WeekWidget,
} from "./HeroWidgets";

const EASE = [0.22, 1, 0.36, 1];
const ICON_DURATION_MS = 5000;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const SHADOW = "[box-shadow:var(--card-shadow)]";

const POS = {
  goals: { x: 3, y: 35, w: 16.5, h: 29 },
  budget: { x: 3, y: 66, w: 16.5, h: 16 },
  week: { x: 20.5, y: 39, w: 17.5, h: 43 },
  fact: { x: 39.5, y: 50, w: 21, h: 24 },
  balance: { x: 62.5, y: 35, w: 17.5, h: 47 },
};

const PAIR = [
  { from: { x: 81.5, y: 31, w: 15.5, h: 31 }, to: { x: 60.5, y: 14, w: 36.5, h: 29 } },
  { from: { x: 81.5, y: 64, w: 15.5, h: 18 }, to: { x: 60.5, y: 45.5, w: 36.5, h: 44.5 } },
];

const FEATURES = [
  { k: "goals", Icon: Target, title: "Objectifs centralisés", text: "Suis tes habitudes et tâches quotidiennes au même endroit sans rien oublier." },
  { k: "balance", Icon: Wallet, title: "Suivi d'argent clair", text: "Visualise instantanément tes entrées, sorties et l'évolution de ton solde." },
  { k: "week", Icon: LayoutGrid, title: "Dashboard 100 % modulable", text: "Redimensionne et agence tes widgets librement selon ton rythme." },
  { k: "fact", Icon: Lightbulb, title: "1 info par jour", text: "Une anecdote simple et captivante chaque matin pour nourrir ta curiosité." },
];

const place = (p) => ({
  left: `${p.x}%`,
  top: `${p.y}%`,
  width: `${p.w}%`,
  height: `${p.h}%`,
});

function ThemeSwitch({ t, P, onToggle }) {
  return (
    <div
      role="group"
      aria-label="Choisir le thème"
      style={{ background: P.card, border: `1px solid ${P.line}` }}
      className="relative inline-flex h-11 items-center gap-1 rounded-full p-1 transition-colors duration-300"
    >
      {[
        { k: "A", swatch: "#1A3D63", label: "Thème bleu" },
        { k: "B", swatch: "#522B5B", label: "Thème violet" },
      ].map(({ k, swatch, label }) => {
        const active = t === k;
        return (
          <button
            key={k}
            type="button"
            aria-pressed={active}
            aria-label={label}
            onClick={() => !active && onToggle()}
            className={`relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full transition-transform ${
              active ? "scale-105 ring-2 ring-[var(--accent-primary)] ring-offset-2" : "opacity-75 hover:opacity-100"
            } ${FOCUS}`}
          >
            <span style={{ background: swatch }} className="h-5 w-5 rounded-full" />
          </button>
        );
      })}
    </div>
  );
}

function Tile({ pos, order = 0, children }) {
  return (
    <motion.div
      style={place(pos)}
      initial={{ opacity: 0, x: -36, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.48, delay: 0.14 + order * 0.1, ease: EASE }}
      className={`absolute rounded-[28px] ${SHADOW}`}
    >
      {children}
    </motion.div>
  );
}

function StickyCard({ s, pair, order = 0, front, back, noShadowOnBack = false }) {
  const left = useTransform(s, (v) => `${lerp(pair.from.x, pair.to.x, v)}%`);
  const top = useTransform(s, (v) => `${lerp(pair.from.y, pair.to.y, v)}%`);
  const width = useTransform(s, (v) => `${lerp(pair.from.w, pair.to.w, v)}%`);
  const height = useTransform(s, (v) => `${lerp(pair.from.h, pair.to.h, v)}%`);
  const frontOp = useTransform(s, [0, 0.28], [1, 0]);
  const backOp = useTransform(s, [0.35, 0.72], [0, 1]);

  return (
    <motion.div
      style={{ left, top, width, height }}
      initial={{ opacity: 0, x: -36, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.48, delay: 0.56 + order * 0.1, ease: EASE }}
      className={`absolute z-20 rounded-[32px] ${noShadowOnBack ? "" : SHADOW}`}
    >
      <motion.div style={{ opacity: frontOp }} className={`absolute inset-0 rounded-[inherit] ${noShadowOnBack ? SHADOW : ""}`}>
        {front}
      </motion.div>
      <motion.div style={{ opacity: backOp }} className="absolute inset-0 rounded-[inherit]">
        {back}
      </motion.div>
    </motion.div>
  );
}

export default function HeroDesktop({ themeKey, onToggleTheme, canSwitchTheme = true, onLoginClick, logo, icon }) {
  const t = themeKey === "B" ? "B" : "A";
  const P = PAL[t];

  const wrapRef = useRef(null);
  const viewRef = useRef(null);
  const trackRef = useRef(null);
  const splitRef = useRef(0.24);
  const distRef = useRef(0);
  const [run, setRun] = useState({ trans: 520, total: 1450 });
  const [showIcon, setShowIcon] = useState(true);

  const { scrollYProgress: p } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });

  const raw1 = useTransform(p, (v) => clamp(v / splitRef.current, 0, 1));
  const raw2 = useTransform(p, (v) => clamp((v - splitRef.current) / (1 - splitRef.current), 0, 1));
  const s1 = useSpring(raw1, { stiffness: 220, damping: 28, mass: 0.35 });
  const s2 = useSpring(raw2, { stiffness: 230, damping: 28, mass: 0.35 });

  const trackX = useTransform(s2, (v) => -distRef.current * v);
  const l1Op = useTransform(s1, [0, 0.38], [1, 0]);
  const l1Y = useTransform(s1, [0, 1], [0, -70]);
  const l1Pe = useTransform(s1, (v) => (v > 0.35 ? "none" : "auto"));
  const l2Op = useTransform(s1, [0.38, 0.85], [0, 1]);
  const l2Y = useTransform(s1, [0.38, 0.85], [32, 0]);
  const l2Pe = useTransform(s1, (v) => (v < 0.45 ? "none" : "auto"));

  useEffect(() => {
    setShowIcon(true);
    const timer = window.setTimeout(() => setShowIcon(false), ICON_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [t]);

  useEffect(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return undefined;

    const measure = () => {
      const dist = Math.max(0, track.scrollWidth - view.clientWidth);
      const trans = Math.round(window.innerHeight * 0.58);
      const total = trans + Math.round(dist * 1.1) + 120;
      distRef.current = dist;
      splitRef.current = trans / total;
      setRun({ trans, total });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const goPage2 = () =>
    document.getElementById("hero-desktop-page2")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const avatars = [
    { c: PAL[t].goals, Icon: Target, label: "Objectifs", desc: "Suis tes habitudes et tâches quotidiennes." },
    { c: PAL[t].balance, Icon: Wallet, label: "Solde", desc: "Visualise entrées, sorties et évolution." },
    { c: PAL[t].fact, Icon: Lightbulb, label: "Information par jour", desc: "Une anecdote rapide chaque matin." },
    { c: PAL[t].alert, Icon: BellRing, label: "Alertes", desc: "Notifications utiles au bon moment." },
  ];

  const iconActive = showIcon && Boolean(icon);

  return (
    <div
      ref={wrapRef}
      id="hero-desktop"
      style={{ height: `calc(100dvh + ${run.total}px)`, background: P.page }}
      className="relative transition-colors duration-300"
    >
      <span
        id="hero-desktop-page2"
        aria-hidden="true"
        style={{ top: run.trans }}
        className="pointer-events-none absolute left-0 h-px w-px"
      />

      <div className="sticky top-0 h-dvh overflow-hidden" style={{ color: P.ink }}>
        <div className="relative mx-auto h-full w-full max-w-[1360px]">
          <header className="absolute inset-x-0 top-0 z-30 flex h-[84px] items-center justify-end px-[3%]">
            <div className="flex items-center gap-3">
              {canSwitchTheme ? <ThemeSwitch t={t} P={P} onToggle={onToggleTheme} /> : null}
              <button
                type="button"
                onClick={onLoginClick}
                style={{ background: P.accent, color: "var(--hero-text)" }}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] transition-opacity hover:opacity-90 ${FOCUS}`}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Connexion
              </button>
            </div>
          </header>

          {/* ---------- PAGE 1 ---------- */}
          <motion.div
            style={{ opacity: l1Op, y: l1Y, pointerEvents: l1Pe }}
            className="absolute inset-0 z-10"
          >
            <p
              aria-hidden="true"
              style={{
                fontSize: "20vw",
                color: "transparent",
                WebkitTextStroke: `1px ${P.accent}`,
                opacity: 0.035,
              }}
              className="pointer-events-none absolute inset-x-0 top-[26%] select-none text-center leading-none"
            >
              RemindMe!
            </p>

            <div className="absolute left-[3%] top-[4.5%]">
              <img src={logo} alt="RemindMe!" className="h-16 w-auto object-contain" />
            </div>

            <p
              style={{
                left: `${POS.goals.x}%`,
                width: `${POS.goals.w}%`,
                top: "15%",
                color: P.muted,
              }}
              className="absolute line-clamp-2 pl-3 text-[17px] leading-[22px]"
            >
              Bien plus qu'une simple todolist.
            </p>

            <div className="absolute right-[4%] top-[15%] z-30 flex items-center">
              {avatars.map(({ c, Icon, label, desc }, i) => (
                <div key={label} className="group relative" style={{ marginLeft: i ? -8 : 0 }}>
                  <button
                    type="button"
                    aria-label={`${label} : ${desc}`}
                    style={{
                      background: c.bg,
                      color: c.ac,
                      border: `3px solid ${P.page}`,
                    }}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105 ${FOCUS}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div
                    role="tooltip"
                    style={{ background: P.accent, color: "var(--hero-text)", borderColor: P.line }}
                    className="pointer-events-none invisible absolute right-0 top-12 w-52 rounded-2xl border p-3 text-left opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                  >
                    <p className="text-[12px] font-semibold leading-tight">{label}</p>
                    <p className="mt-1 text-[11px] leading-snug opacity-85">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <motion.h1
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, top: iconActive ? "14%" : "16.5%" }}
              transition={{ duration: 0.45, ease: EASE }}
              style={{ fontSize: "clamp(37px, min(4.7vw, 8.2dvh), 70px)", lineHeight: 1.08 }}
              className="absolute inset-x-0 mx-auto max-w-[940px] px-[6%] text-center tracking-tight [text-wrap:balance]"
            >
              {iconActive ? (
                <>
                  Pilote tes objectifs, ton
                  <br />
                  budget et ta curiosité.
                </>
              ) : (
                <>
                  Pilote tes objectifs, ton budget et ta
                  <br />
                  <span className="">curiosité.</span>
                </>
              )}
            </motion.h1>

            <div className="pointer-events-none absolute inset-x-0 top-[29.5%] flex justify-center">
              <AnimatePresence>
                {iconActive ? (
                  <motion.span
                    key={`icon-${t}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="inline-flex h-28 w-28 items-center justify-center"
                  >
                    <img src={icon} alt="" className="h-full w-full object-contain" />
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>

            <Tile pos={POS.goals} order={0}><GoalsWidget t={t} /></Tile>
            <Tile pos={POS.budget} order={0}><BudgetWidget t={t} /></Tile>
            <Tile pos={POS.week} order={1}><WeekWidget t={t} /></Tile>
            <Tile pos={POS.fact} order={2}><FactWidget t={t} /></Tile>
            <Tile pos={POS.balance} order={3}><BalanceWidget t={t} /></Tile>

            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.42, ease: EASE }}
              className="absolute flex justify-center"
              style={{ left: `${POS.fact.x}%`, width: `${POS.fact.w}%`, top: "74%" }}
            >
              <button
                type="button"
                onClick={onLoginClick}
                style={{ background: P.accent, color: "var(--hero-text)" }}
                className={`inline-flex h-12 items-center gap-2 rounded-full px-7 mt-3 text-[15px] transition-transform hover:scale-105 ${FOCUS}`}
              >
                Se connecter
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>

            <div className="absolute bottom-[3.5%] left-[3%] flex w-[32%] items-start gap-3">
              <Quote className="mt-0.5 h-6 w-6 shrink-0" style={{ color: P.muted }} aria-hidden="true" />
              <p className="text-[13px] leading-[19px]" style={{ color: P.muted }}>
                RemindMe centralise ce que tu veux accomplir, où va ton argent et une dose de culture
                générale chaque jour.
              </p>
            </div>

            <div className="absolute bottom-[3.5%] left-[68%] flex w-[29%] items-end justify-between gap-4">
              <div>
                <p className="text-[12px]" style={{ color: P.muted }}>Dashboard modulable</p>
                <p className="mt-1 text-[18px] leading-[24px]">Compose ton écran, widget par widget.</p>
              </div>
              <button
                type="button"
                onClick={goPage2}
                aria-label="Voir les fonctionnalités"
                style={{ border: `1px solid ${P.line}`, background: P.card }}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${FOCUS}`}
              >
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* ---------- PAGE 2 ---------- */}
          <motion.div
            style={{ opacity: l2Op, y: l2Y, pointerEvents: l2Pe }}
            className="absolute inset-0 z-10"
          >
            {/* Bloc gauche aligné sur la même hauteur (14% -> 90%) que les cards de droite */}
            <div className="absolute left-[3%] top-[14%] flex h-[76%] w-[56%] flex-col justify-between gap-5">
              <div className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <h2
                    style={{ fontSize: "clamp(42px, min(5vw, 8.4dvh), 74px)", lineHeight: 1.03 }}
                    className="max-w-[14ch] tracking-tight [text-wrap:balance]"
                  >
                    Tout ce qu'il te faut au quotidien
                  </h2>

                  {icon ? (
                    <img
                      src={icon}
                      alt=""
                      className="h-28 w-28 shrink-0 object-contain"
                    />
                  ) : null}
                </div>

                <p className="max-w-[48ch] text-[21px] leading-[31px]" style={{ color: P.muted }}>
                  Une seule interface pour suivre tes objectifs, maîtriser ton budget, personnaliser tes
                  widgets et recevoir des alertes utiles au bon moment.
                </p>
              </div>

              <div
                ref={viewRef}
                style={{
                  WebkitMaskImage: "linear-gradient(to right, transparent 0, #000 20px, #000 calc(100% - 20px), transparent 100%)",
                  maskImage: "linear-gradient(to right, transparent 0, #000 20px, #000 calc(100% - 20px), transparent 100%)",
                }}
                className="h-[57%] w-full overflow-hidden py-1"
              >
                <motion.div ref={trackRef} style={{ x: trackX }} className="flex h-full gap-4 px-1 will-change-transform">
                  {FEATURES.map((f) => (
                    <div
                      key={f.title}
                      className={`relative h-full shrink-0 basis-[calc((100%-16px)/2)] rounded-[32px] ${SHADOW}`}
                    >
                      <FeatureTile t={t} {...f} />
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>

          <StickyCard s={s1} pair={PAIR[0]} order={0} front={<StreakWidget t={t} />} back={<AlertPanel t={t} />} />
          <StickyCard
            s={s1}
            pair={PAIR[1]}
            order={1}
            noShadowOnBack
            front={<SpendingWidget t={t} />}
            back={<AlertNote t={t} />}
          />
        </div>
      </div>
    </div>
  );
}
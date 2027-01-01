import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { BellRing, ChevronDown, LayoutGrid, Lightbulb, LogIn, Target, Wallet } from "lucide-react";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import Footer from "./Footer";
import TutoSection from "./TutoSection";
import HeroDesktop from "./HeroDesktop";
import FaqSection from "./FaqSection";
import {
  BalanceWidget,
  BudgetWidget,
  FactWidget,
  FlowWidget,
  GoalsWidget,
  SpendingWidget,
  StreakWidget,
  WeekWidget,
} from "./HeroWidgets";
import { useTheme } from "../context/ThemeContext";

const FEATURES = [
  { Icon: Target, title: "Objectifs centralisés", text: "Habitudes et tâches réunies." },
  { Icon: Wallet, title: "Suivi d'argent clair", text: "Entrées, sorties et solde." },
  { Icon: LayoutGrid, title: "Dashboard 100 % modulable", text: "Taille et place des widgets libres." },
  { Icon: Lightbulb, title: "1 info par jour", text: "Une info rapide chaque matin." },
];

const MARQUEE_ITEMS = [
  { key: "goals", Widget: GoalsWidget, w: 200, h: 190 },
  { key: "week", Widget: WeekWidget, w: 235, h: 215 },
  { key: "fact", Widget: FactWidget, w: 190, h: 155 },
  { key: "balance", Widget: BalanceWidget, w: 250, h: 225 },
  { key: "budget", Widget: BudgetWidget, w: 205, h: 170 },
  { key: "spending", Widget: SpendingWidget, w: 240, h: 205 },
  { key: "streak", Widget: StreakWidget, w: 190, h: 165 },
  { key: "flow", Widget: FlowWidget, w: 255, h: 220 },
];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";
const EASE = [0.22, 1, 0.36, 1];
const MOBILE_FEATURE_H = "h-[clamp(240px,38svh,300px)]";
const FADE_MASK =
  "[-webkit-mask-image:linear-gradient(to_right,transparent,#000_9%,#000_91%,transparent)] [mask-image:linear-gradient(to_right,transparent,#000_9%,#000_91%,transparent)]";

const heroVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.99 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: EASE } },
};

function MobileThemeSwitch({ themeKey, onToggle }) {
  return (
    <div
      role="group"
      aria-label="Choisir le thème"
      className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--tab-list-bg)] p-1"
    >
      {[
        { key: "A", color: "#1A3D63", label: "Thème bleu" },
        { key: "B", color: "#522B5B", label: "Thème violet" },
      ].map(({ key, color, label }) => {
        const active = themeKey === key;
        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            aria-pressed={active}
            onClick={() => !active && onToggle()}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${active ? "ring-2 ring-[var(--accent-primary)]" : "opacity-75"} ${FOCUS}`}
          >
            <span style={{ background: color }} className="h-4 w-4 rounded-full" />
          </button>
        );
      })}
    </div>
  );
}

function WidgetMarquee({ theme }) {
  const reduceMotion = useReducedMotion();
  const renderCards = (set) =>
    MARQUEE_ITEMS.map(({ key, Widget, w, h }) => (
      <div key={`${key}-${set}`} aria-hidden={set === "b"} className="shrink-0 pr-4">
        <div style={{ width: w, height: h }} className="relative rounded-3xl [box-shadow:var(--card-shadow)]">
          <Widget t={theme} />
        </div>
      </div>
    ));

  if (reduceMotion) {
    return (
      <div className="-mx-4 overflow-x-auto px-4 py-0 scrollbar-none md:-mx-6 md:px-6">
        <div className="flex w-max items-center">{renderCards("a")}</div>
      </div>
    );
  }

  return (
    <div aria-label="Aperçu des widgets" className={`-mx-4 overflow-hidden py-0 md:-mx-6 ${FADE_MASK}`}>
      <motion.div
        initial={{ x: "-50%" }}
        animate={{ x: "0%" }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="flex w-max items-center will-change-transform"
      >
        {renderCards("a")}
        {renderCards("b")}
      </motion.div>
    </div>
  );
}

function MobileCarousel({ items, label }) {
  const scrollerRef = useRef(null);
  const [active, setActive] = useState(0);
  const step = () => {
    const first = scrollerRef.current?.firstElementChild;
    return first ? first.getBoundingClientRect().width + 16 : 0;
  };

  const onScroll = () => {
    const itemStep = step();
    if (itemStep) {
      setActive(Math.min(items.length - 1, Math.round(scrollerRef.current.scrollLeft / itemStep)));
    }
  };

  const goTo = (index) => scrollerRef.current?.scrollTo({ left: index * step(), behavior: "smooth" });

  return (
    <div className="min-w-0">
      <div className="-mr-4 min-w-0 md:-mr-6">
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          aria-label={label}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pr-10 scrollbar-none"
        >
          {items.map(({ key, node }) => (
            <motion.div key={key} variants={itemVariants} className="w-[82vw] max-w-[340px] shrink-0 snap-start">
              {node}
            </motion.div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-2.5" role="group" aria-label="Pagination">
        {items.map(({ key }, index) => {
          const current = active === index;
          return (
            <button
              key={key}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Carte ${index + 1} sur ${items.length}`}
              aria-current={current}
              className={`h-2.5 rounded-full transition-all duration-300 ${current ? "w-6 bg-[var(--accent-primary)]" : "w-2.5 bg-[var(--container-soft)]"} ${FOCUS}`}
            />
          );
        })}
      </div>
    </div>
  );
}

function MobileAlertCard() {
  return (
    <article className={`flex w-full flex-col justify-between gap-4 rounded-[28px] p-6 text-[var(--hero-text)] [background:var(--hero-bg)] [box-shadow:var(--hero-shadow)] ${MOBILE_FEATURE_H}`}>
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--hero-badge-bg)] px-3 py-1 text-[13px] text-[var(--hero-badge-text)]">
        <BellRing className="h-4 w-4" aria-hidden="true" />
        Alertes
      </span>
      <div>
        <h3 className="text-[24px] leading-[31px]">Notifications sous forme d'alertes</h3>
        <p className="mt-2.5 text-[14px] leading-[21px] text-[var(--hero-muted)]">
          Reçois au bon moment les objectifs à venir, tes dépenses et ta découverte du jour.
        </p>
      </div>
    </article>
  );
}

function MobileFeatureCard({ Icon, title, text }) {
  return (
    <article className={`flex w-full flex-col items-center justify-center gap-4 rounded-[28px] border border-[var(--border-color)] bg-white p-6 text-center [box-shadow:var(--card-shadow)] ${MOBILE_FEATURE_H}`}>
      <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[var(--container-high)] text-[var(--accent-primary)]">
        <Icon className="h-11 w-11" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-[22px] leading-7">{title}</h3>
        <p className="mt-2 text-[15px] leading-5.5 text-[var(--text-muted)]">{text}</p>
      </div>
    </article>
  );
}

function HeroBody({ onLoginClick, onDashboardClick }) {
  const { theme: themeKey, toggleTheme, canSwitchTheme } = useTheme();
  const featuresRef = useRef(null);
  const theme = themeKey === "B" ? "B" : "A";
  const logo = theme === "A" ? logoA : logoB;
  const icon = theme === "A" ? iconA : iconB;

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1023px)");
    const root = document.documentElement;
    const updateSnap = () => {
      root.style.scrollSnapType = mobile.matches ? "y proximity" : "";
    };
    updateSnap();
    mobile.addEventListener("change", updateSnap);
    return () => {
      mobile.removeEventListener("change", updateSnap);
      root.style.scrollSnapType = "";
    };
  }, []);

  const scrollToDiscover = () => {
    const destination = window.matchMedia("(min-width: 1024px)").matches
      ? document.getElementById("hero-desktop-page2")
      : featuresRef.current;
    destination?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      data-theme={themeKey}
      aria-label="RemindMe"
      className="righteous-regular min-h-dvh w-full max-w-[100vw] overflow-x-clip bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
    >
      <div className="hidden lg:block">
        <HeroDesktop themeKey={themeKey} onToggleTheme={toggleTheme} canSwitchTheme={canSwitchTheme} onLoginClick={onLoginClick} logo={logo} icon={icon} />
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col gap-2.5 px-4 pb-6 pt-0 md:max-w-[760px] md:px-6 md:py-5 lg:hidden">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="flex min-w-0 snap-start items-center justify-between gap-2 pt-3 md:pt-0"
        >
          <a href="#top" className="inline-flex shrink-0 items-center">
            <img src={icon} alt="RemindMe!" className="h-11 w-11 object-contain" />
          </a>
          <div className="flex shrink-0 items-center gap-2">
            {canSwitchTheme ? <MobileThemeSwitch themeKey={themeKey} onToggle={toggleTheme} /> : null}
            <button
              type="button"
              onClick={onLoginClick}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3.5 text-[12px] text-[var(--hero-text)] transition-opacity hover:opacity-90 ${FOCUS}`}
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Connexion
            </button>
          </div>
        </motion.header>

        <main className="grid min-w-0 grid-cols-1 gap-0">
          <div className="relative flex h-[calc(100svh-66px)] min-h-[480px] flex-col items-center justify-center md:h-[calc(100svh-74px)]">
            <motion.div
              variants={heroVariants}
              initial="hidden"
              animate="visible"
              className="flex w-full min-w-0 flex-col items-center gap-4 px-3 text-center text-[var(--text-primary)]"
            >
              <motion.h1 variants={itemVariants} className="w-full max-w-[340px] text-center text-balance text-[clamp(35px,12vw,45px)] leading-[1.08] tracking-tight md:text-[38px] md:leading-[42px]">
                <span className="block">Pilote tes</span>
                <span className="block">objectifs, ton</span>
                <span className="block">budget et ta</span>
                <span className="block">curiosité.</span>
              </motion.h1>
              <motion.p variants={itemVariants} className="mx-auto min-w-0 w-full px-2 text-center text-pretty text-[clamp(16px,5vw,18px)] leading-[1.5] text-[var(--text-muted)] md:text-[18px] md:leading-[26px]">
                Bien plus qu'une simple todolist.
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
              className="mt-5 w-full min-w-0"
            >
              <WidgetMarquee theme={theme} />
            </motion.div>

            <button
              type="button"
              onClick={scrollToDiscover}
              aria-label="Voir les fonctionnalités"
              className={`absolute bottom-3 left-1/2 inline-flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--border-color)] bg-white text-[var(--accent-primary)] ${FOCUS}`}
            >
              <ChevronDown className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true" />
            </button>
          </div>

          <section
            ref={featuresRef}
            id="features-mobile"
            aria-label="Fonctionnalités clés"
            className="flex min-h-svh snap-start flex-col justify-center gap-6 py-8"
          >
            <motion.div variants={heroVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: "some" }}>
              <div className="flex min-w-0 flex-col items-center gap-3.5">
                <motion.h2 variants={itemVariants} className="min-w-0 text-center text-balance text-[clamp(30px,9vw,40px)] leading-[1.06] tracking-tight md:text-[42px] md:leading-[46px]">
                  Tout ce qu'il te faut au quotidien
                </motion.h2>
                <motion.p variants={itemVariants} className="mx-auto min-w-0 max-w-[64ch] text-center text-pretty text-[clamp(14px,3.8vw,15px)] leading-[1.45] text-[var(--text-muted)] md:text-[15px] md:leading-[22px]">
                  Objectifs, budget, widgets modulables et alertes utiles au bon moment.
                </motion.p>
              </div>
            </motion.div>

            <motion.div variants={heroVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: "some" }}>
              <MobileCarousel
                label="Fonctionnalités clés"
                items={[
                  { key: "alerts", node: <MobileAlertCard /> },
                  ...FEATURES.map(({ Icon, title, text }) => ({
                    key: title,
                    node: <MobileFeatureCard Icon={Icon} title={title} text={text} />,
                  })),
                ]}
              />
            </motion.div>
          </section>
        </main>
      </div>
<TutoSection themeKey={themeKey} />
<FaqSection themeKey={themeKey}/>
      <Footer themeKey={themeKey} onLoginClick={onLoginClick} onDiscoverClick={scrollToDiscover} onDashboardClick={onDashboardClick} />
    </section>
  );
}

function Hero({ onLoginClick, onDashboardClick }) {
  return (
    <MotionConfig reducedMotion="user">
      <HeroBody onLoginClick={onLoginClick} onDashboardClick={onDashboardClick} />
    </MotionConfig>
  );
}

export default Hero;
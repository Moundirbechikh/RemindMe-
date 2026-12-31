import { useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { CalendarDays, LayoutDashboard, Move, PieChart, Plus, Repeat2, Scaling, Target, Wallet, ArrowLeftRight, Flag } from "lucide-react";
import dashboardPC from "../assets/dashbordPC.png";
import dashboardPhone from "../assets/DashbordPHONE.jpg";
import objectifsPC from "../assets/ObjectifsPC.png";
import objectifsPhone from "../assets/ObjectifsPHONE.jpg";
import soldePC from "../assets/SoldePC.png";
import soldePhone from "../assets/SoldePHONE.jpg";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const TUTOS = [
  {
    id: "dashboard",
    Icon: LayoutDashboard,
    label: "Dashboard",
    intro: "Votre Dashboard",
    tagline: "Un écran modulaire pensé pour ta journée.",
    title: "Compose ton écran à ta façon",
    text: "Ton tableau de bord réunit ta journée en un coup d’œil. Choisis parmi plus de dix widgets : objectifs, solde, alertes, graphiques et bien plus.",
    steps: [
      { Icon: Plus, title: "Ajouter", text: "Touche le crayon, puis le bouton + pour ouvrir le catalogue." },
      { Icon: Move, title: "Déplacer", text: "Sur ordinateur, glisse un widget pour le placer où tu veux." },
      { Icon: Scaling, title: "Redimensionner", text: "Tire le coin en bas à droite pour l’agrandir ou le réduire." },
    ],
    desktop: dashboardPC,
    phone: dashboardPhone,
  },
  {
    id: "objectifs",
    Icon: Target,
    label: "Objectifs",
    intro: "Gestion de vos objectifs",
    tagline: "Des habitudes claires, un suivi régulier.",
    title: "Avance un jour après l’autre",
    text: "Crée tes habitudes et tes tâches, puis suis tes progrès dans le temps.",
    steps: [
      { Icon: Repeat2, title: "Choisir le rythme", text: "Chaque jour, semaine, mois ou une seule fois." },
      { Icon: Flag, title: "Fixer la priorité", text: "De basse à critique, avec une échéance si tu veux." },
      { Icon: CalendarDays, title: "Suivre", text: "Le calendrier garde l’historique de tes réalisations." },
    ],
    desktop: objectifsPC,
    phone: objectifsPhone,
  },
  {
    id: "solde",
    Icon: Wallet,
    label: "Solde",
    intro: "Gérez votre solde",
    tagline: "Tes entrées, dépenses et bilans sans friction.",
    title: "Sache où va ton argent",
    text: "Note tes entrées et tes sorties, et garde ton solde sous les yeux.",
    steps: [
      { Icon: ArrowLeftRight, title: "Enregistrer", text: "Ajoute une entrée ou une dépense avec sa catégorie." },
      { Icon: PieChart, title: "Analyser", text: "Compare par semaine, mois ou année avec les graphiques." },
      { Icon: Wallet, title: "Retrouver", text: "Cherche et modifie chaque opération dans le journal." },
    ],
    desktop: soldePC,
    phone: soldePhone,
  },
];

const fade = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -18 },
  transition: { duration: 0.28, ease: EASE_SMOOTH },
};

function Description({ title, text, steps, className = "" }) {
  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      <h3 className="text-[28px] leading-[34px] tracking-tight lg:text-[34px] lg:leading-[40px]">{title}</h3>
      <p className="text-[14px] leading-[22px] text-[var(--text-muted)] lg:text-[15px]">{text}</p>
      <ol className="flex flex-col gap-2.5">
        {steps.map((step) => (
          <li
            key={step.title}
            className="flex items-center gap-3 rounded-[20px] border border-[var(--border-color)]/80 bg-[var(--card-bg,#FFFFFF)] p-3 [box-shadow:var(--card-shadow)]"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--hero-text)]">
              <step.Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] leading-snug">{step.title}</span>
              <span className="block text-[12px] leading-[17px] text-[var(--text-muted)]">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Captures({ label, desktop, phone }) {
  return (
    <div className="relative pb-7 pr-4">
      <img
        src={desktop}
        alt={`${label} sur ordinateur`}
        className="w-full rounded-[24px] border border-[var(--border-color)]/80 [box-shadow:var(--card-shadow)]"
      />
      <img
        src={phone}
        alt={`${label} sur téléphone`}
        className="absolute bottom-0 right-0 aspect-[9/17] w-[23%] rotate-6 rounded-[18px] border-4 border-[var(--text-primary)] object-cover object-top shadow-2xl transition-transform duration-300 hover:rotate-2"
      />
    </div>
  );
}

export default function TutoSection({ themeKey = "A" }) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });
  const total = TUTOS.length * 2;

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(total - 1, Math.max(0, Math.floor(value * total)));
    setStep((prev) => (prev === next ? prev : next));
  });

  const index = Math.floor(step / 2);
  const tuto = TUTOS[index];
  const isIntro = step % 2 === 0;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="tutos"
        data-theme={themeKey}
        aria-label="Découvrir RemindMe"
        className="righteous-regular w-full bg-[var(--page-bg)] text-[var(--text-primary)]"
      >
        {/* Ordinateur : écran fixe, intro épurée puis contenu complet */}
        <div ref={ref} className="relative hidden lg:block" style={{ height: `${total * 72 + 24}vh` }}>
          <div className="sticky top-0 flex h-dvh flex-col justify-start overflow-hidden pt-10">
            {/* Barre de progression globale */}
            <div className="mx-auto mb-6 h-1 w-full max-w-[1280px] overflow-hidden rounded-full bg-[var(--container-high)]/70 px-8">
              <motion.div
                style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
                className="h-full w-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>

            <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-8 pb-10">
              <div className="flex flex-1 flex-col justify-center pt-6">
                <AnimatePresence mode="wait">
                  {isIntro ? (
                    <motion.div
                      key={`${tuto.id}-intro`}
                      {...fade}
                      className="flex flex-1 flex-col items-center justify-center gap-3 pb-16 text-center"
                    >
                      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] px-4 py-1 text-[15px] text-[var(--accent-primary)]">
                        <tuto.Icon className="h-7.5 w-7.5" aria-hidden="true" />
                        <span>{tuto.label}</span>
                      </span>
                      <h2 className="text-[90px] leading-[1.04] tracking-tight">
                        {tuto.intro}
                      </h2>
                      <p className="max-w-[44ch] text-[20px] text-[var(--text-muted)]">
                        {tuto.tagline}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div key={tuto.id} {...fade} className="flex flex-col gap-5 pt-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                        <h2 className="text-[56px] leading-[1.06] tracking-tighter text-[var(--accent-primary)] xl:text-[80px]">
                          {tuto.intro}
                        </h2>
                        <span className="text-[14px] text-[var(--text-muted)]">{tuto.tagline}</span>
                      </div>
                      <div className="grid grid-cols-12 items-start gap-10">
                        <div className="col-span-5 -mt-1">
                          <Description {...tuto} />
                        </div>
                        <div className="col-span-7">
                          <Captures {...tuto} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Téléphone et tablette : sections les unes sous les autres */}
        <div className="mx-auto flex max-w-[760px] flex-col gap-14 overflow-hidden px-4 py-12 lg:hidden">
          {TUTOS.map((item) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--accent-primary)]">
                  <item.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <h2 className="text-[36px] leading-[42px]">{item.intro}</h2>
              </div>
              <Description {...item} />
              <Captures {...item} />
            </motion.article>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
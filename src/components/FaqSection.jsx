import { useId, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Plus, RotateCcw, SlidersHorizontal } from "lucide-react";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const CATEGORIES = ["Tous", "Dashboard", "Objectifs", "Solde", "Alertes"];

const FAQ_ITEMS = [
  {
    id: "customize-widgets",
    num: "01",
    category: "Dashboard",
    question: "Comment ajouter, déplacer ou redimensionner un widget ?",
    answer:
      "Active le mode édition avec le crayon, ouvre le catalogue avec + pour ajouter un widget, puis glisse les cartes pour les déplacer. Sur ordinateur, tire leur coin bas-droit pour les redimensionner.",
  },
  {
    id: "layout-saved",
    num: "02",
    category: "Dashboard",
    question: "Ma disposition est-elle sauvegardée automatiquement ?",
    answer:
      "Oui. Après le chargement initial, les positions et tailles des widgets, y compris ceux de l'en-tête, sont enregistrées automatiquement après un court délai.",
  },
  {
    id: "daily-fact",
    num: "03",
    category: "Dashboard",
    question: "À quelle fréquence l'information du jour est-elle actualisée ?",
    answer:
      "Elle est actualisée automatiquement environ toutes les deux minutes. Si elle ne peut pas être chargée, un message de remplacement s'affiche.",
  },
  {
    id: "goal-frequencies",
    num: "04",
    category: "Objectifs",
    question: "Quelles fréquences puis-je choisir pour un objectif ?",
    answer:
      "Tu peux créer un objectif ponctuel, quotidien, hebdomadaire ou mensuel. Pour les objectifs récurrents, tu peux aussi définir le nombre de réalisations à atteindre pendant chaque période.",
  },
  {
    id: "log-goal-progress",
    num: "05",
    category: "Objectifs",
    question: "Comment valider une réalisation ou corriger ma progression ?",
    answer:
      "Depuis Objectifs, choisis une date dans le calendrier puis utilise les commandes de la carte pour ajouter ou retirer une réalisation. La progression est comptée dans la période correspondante.",
  },
  {
    id: "edit-goals",
    num: "06",
    category: "Objectifs",
    question: "Puis-je modifier ou supprimer un objectif ?",
    answer:
      "Oui. Ouvre les actions de l'objectif pour le modifier ou le supprimer. Une suppression doit être confirmée avant d'être appliquée.",
  },
  {
    id: "goal-priorities",
    num: "07",
    category: "Objectifs",
    question: "À quoi servent les catégories et les priorités des objectifs ?",
    answer:
      "Les catégories t'aident à organiser tes objectifs. Les priorités facilitent leur repérage et permettent aux alertes de mettre en avant les objectifs les plus importants.",
  },
  {
    id: "add-transaction",
    num: "08",
    category: "Solde",
    question: "Comment enregistrer un revenu ou une dépense ?",
    answer:
      "Ajoute une opération, indique son libellé, son montant, sa catégorie et sa date, puis choisis s'il s'agit d'une entrée ou d'une sortie d'argent.",
  },
  {
    id: "balance-total",
    num: "09",
    category: "Solde",
    question: "À quoi correspond le solde affiché ?",
    answer:
      "C'est la somme de toutes les opérations enregistrées : les revenus augmentent le solde et les dépenses le diminuent. Il s'agit du suivi dans RemindMe!, pas d'une synchronisation bancaire.",
  },
  {
    id: "balance-periods",
    num: "10",
    category: "Solde",
    question: "Comment consulter mes dépenses sur une autre période ?",
    answer:
      "Utilise les choix Semaine, Mois ou Année pour actualiser les graphiques et les comparaisons avec la période précédente. La répartition par catégorie porte sur les dépenses de la période sélectionnée.",
  },
  {
    id: "find-edit-transaction",
    num: "11",
    category: "Solde",
    question: "Comment retrouver, modifier ou supprimer une opération ?",
    answer:
      "Dans la liste des opérations, recherche par libellé ou catégorie et filtre les entrées ou les sorties. Les actions de chaque opération permettent ensuite de la modifier ou de la supprimer.",
  },
  {
    id: "automatic-alerts",
    num: "12",
    category: "Alertes",
    question: "Quand les alertes liées à mes objectifs apparaissent-elles ?",
    answer:
      "Elles sont générées automatiquement lorsqu'un objectif récurrent n'a pas atteint sa cible ou qu'une échéance approche ou est dépassée. Les priorités élevées et critiques sont mises en avant.",
  },
  {
    id: "alert-status",
    num: "13",
    category: "Alertes",
    question: "Quelle est la différence entre lire et masquer une alerte ?",
    answer:
      "La marquer comme lue conserve l'alerte dans la liste. La masquer la retire des alertes actives. Tu peux réinitialiser leur état depuis la page Alertes.",
  },
  {
    id: "alert-notifications",
    num: "14",
    category: "Alertes",
    question: "Les alertes sont-elles des notifications push ou des e-mails ?",
    answer:
      "Non. Ce sont des rappels affichés dans ton espace RemindMe!, notamment sur le tableau de bord et la page Alertes. Ils sont calculés à partir de tes objectifs et de leurs échéances.",
  },
];

function FaqCard({ item, index, isOpen, onToggle }) {
  const panelId = useId();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: EASE_SMOOTH }}
      whileHover={{ y: -2 }}
      className={`group rounded-[26px] border transition-colors ${
        isOpen
          ? "border-[var(--accent-primary)]/45 bg-[var(--card-bg,#FFFFFF)] [box-shadow:var(--card-shadow)]"
          : "border-[var(--border-color)]/80 bg-[var(--card-bg,#FFFFFF)]/90 hover:border-[var(--accent-secondary)]/50"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 rounded-[26px] p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 text-[12px] tabular-nums text-[var(--accent-primary)]">
            {item.num}
          </span>
          <div>
            <span className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {item.category}
            </span>
            <h3 className="text-[16px] leading-snug sm:text-[18px]">{item.question}</h3>
          </div>
        </div>

        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.22, ease: EASE_SMOOTH }}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
            isOpen
              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--hero-text)]"
              : "border-[var(--border-color)] bg-[var(--page-bg)] text-[var(--text-primary)]"
          }`}
          aria-hidden="true"
        >
          <Plus className="h-4 w-4" />
        </motion.span>
      </button>

      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <motion.p
            initial={false}
            animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : -6 }}
            transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            className="px-5 pb-6 pl-[3.35rem] pr-6 text-[14px] leading-[22px] text-[var(--text-muted)] sm:px-6 sm:pl-[3.6rem]"
          >
            {item.answer}
          </motion.p>
        </div>
      </div>
    </motion.article>
  );
}

export default function FaqSection({ themeKey = "A" }) {
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [openIds, setOpenIds] = useState(() => new Set([FAQ_ITEMS[0].id]));

  const icon = themeKey === "B" ? iconB : iconA;

  const visibleItems =
    activeCategory === "Tous"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const countByCategory = (category) =>
    category === "Tous"
      ? FAQ_ITEMS.length
      : FAQ_ITEMS.filter((item) => item.category === category).length;

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="faq"
        data-theme={themeKey}
        aria-labelledby="faq-heading"
        className="righteous-regular w-full bg-[var(--page-bg)] px-4 py-16 text-[var(--text-primary)] sm:px-6 lg:py-24"
      >
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Colonne gauche : éditoriale & sticky */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, ease: EASE_SMOOTH }}
            className="relative flex flex-col gap-6 overflow-hidden rounded-[28px] lg:sticky lg:top-24 lg:col-span-5"
          >
            {/* Icône en filigrane dans l'emplacement encadré en haut à droite */}
            <motion.img
              src={icon}
              alt=""
              aria-hidden="true"
              animate={{ opacity: [0.11, 0.17, 0.11], rotate: [-4, 2, -4] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none select-none absolute -right-2 md:mb-0 -top-8 md:top-2 h-28 w-28 object-contain sm:h-32 sm:w-32 lg:opacity-10"
            />

            {/* Simple texte FAQ sans badge ni fond */}
            <span className="relative z-10 text-[24px] uppercase text-[var(--accent-secondary)] sm:text-[28px]">
              FAQ
            </span>

            <h2
              id="faq-heading"
              className="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-[45px] leading-[1.02] tracking-tighter sm:text-[64px] xl:text-[80px]"
            >
              <span>
                Tout savoir sur{" "}
                <span className="text-[54px] text-[var(--accent-primary)] sm:text-[64px] xl:text-[80px]">
                  RemindMe!
                </span>
              </span>
            </h2>

            <p className="relative z-10 max-w-[36ch] text-[17px] leading-[26px] text-[var(--text-muted)] sm:text-[19px] sm:leading-[28px]">
              Explore les réponses essentielles sur la grille de widgets, tes habitudes et ton solde.
            </p>

            {/* Zone de filtre explicite */}
            <div className="relative z-10 flex flex-col gap-2.5 pt-1">
              <div className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-wider text-[var(--text-muted)]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Filtrer par thème</span>
              </div>

              <div
                role="tablist"
                aria-label="Filtrer les questions par thème"
                className="flex flex-wrap gap-2 rounded-[24px] border border-[var(--border-color)] bg-[var(--tab-list-bg)] p-2"
              >
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  const count = countByCategory(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        active
                          ? "text-[var(--tab-active-text)]"
                          : "text-[var(--tab-inactive-text)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="faq-category-pill"
                          transition={{ duration: 0.26, ease: EASE_SMOOTH }}
                          className="absolute inset-0 rounded-full bg-[var(--tab-active-bg)]"
                        />
                      ) : null}
                      <span className="relative z-10">{category}</span>
                      <span
                        className={`relative z-10 rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                          active
                            ? "bg-[var(--hero-badge-bg)] text-[var(--tab-active-text)]"
                            : "bg-[var(--container-high)] text-[var(--text-muted)]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {openIds.size > 0 ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setOpenIds(new Set())}
                className="relative z-10 inline-flex w-fit items-center gap-1.5 text-[13px] text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tout replier</span>
              </motion.button>
            ) : null}
          </motion.div>

          {/* Colonne droite : cartes numérotées */}
          <motion.div layout className="flex flex-col gap-3.5 lg:col-span-7">
            {visibleItems.map((item, index) => (
              <FaqCard
                key={item.id}
                item={item}
                index={index}
                isOpen={openIds.has(item.id)}
                onToggle={() => toggleItem(item.id)}
              />
            ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
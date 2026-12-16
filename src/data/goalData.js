export const goalDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function createInitialGoals() {
  const now = new Date();
  const today = goalDateKey(now);
  const deadline = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 4,
  );
  return [
    {
      id: "prayer",
      title: "Prière",
      category: "Spirituel",
      priority: "Critique",
      frequency: "daily",
      target: 5,
      logs: { [today]: 3 },
      time: "À chaque prière",
      deadline: "",
    },
    {
      id: "water",
      title: "Boire de l'eau",
      category: "Bien-être",
      priority: "Normale",
      frequency: "daily",
      target: 2,
      logs: { [today]: 1 },
      time: "Matin et après-midi",
      deadline: "",
    },
    {
      id: "walk",
      title: "Marcher / faire du sport",
      category: "Bien-être",
      priority: "Haute",
      frequency: "weekly",
      target: 3,
      logs: {},
      time: "3 séances cette semaine",
      deadline: "",
    },
    {
      id: "read",
      title: "Lire 4 livres",
      category: "Études",
      priority: "Normale",
      frequency: "monthly",
      target: 4,
      logs: {},
      time: "Objectif mensuel",
      deadline: "",
    },
    {
      id: "react-project",
      title: "Terminer le projet React",
      category: "Travail",
      priority: "Haute",
      frequency: "once",
      target: 1,
      done: false,
      logs: {},
      time: "Projet en cours",
      deadline: goalDateKey(deadline),
    },
  ];
}

const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dateOffset = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
};

export function createInitialTransactions() {
  return [
    {
      id: "tx-a",
      label: "Salaire",
      amount: 92000,
      category: "Salaire",
      date: dateOffset(-150),
    },
    {
      id: "tx-b",
      label: "Loyer",
      amount: -28000,
      category: "Logement",
      date: dateOffset(-145),
    },
    {
      id: "tx-c",
      label: "Courses",
      amount: -8500,
      category: "Alimentation",
      date: dateOffset(-130),
    },
    {
      id: "tx-d",
      label: "Mission design",
      amount: 18000,
      category: "Freelance",
      date: dateOffset(-95),
    },
    {
      id: "tx-e",
      label: "Transport",
      amount: -4200,
      category: "Transport",
      date: dateOffset(-85),
    },
    {
      id: "tx-f",
      label: "Salaire",
      amount: 92000,
      category: "Salaire",
      date: dateOffset(-55),
    },
    {
      id: "tx-g",
      label: "Loyer",
      amount: -28000,
      category: "Logement",
      date: dateOffset(-49),
    },
    {
      id: "tx-h",
      label: "Alimentation",
      amount: -7600,
      category: "Alimentation",
      date: dateOffset(-33),
    },
    {
      id: "tx-i",
      label: "Salaire",
      amount: 92000,
      category: "Salaire",
      date: dateOffset(-19),
    },
    {
      id: "tx-j",
      label: "Courses de la semaine",
      amount: -5600,
      category: "Alimentation",
      date: dateOffset(-5),
    },
    {
      id: "tx-k",
      label: "Projet freelance",
      amount: 2500,
      category: "Freelance",
      date: dateOffset(0),
    },
    {
      id: "tx-l",
      label: "Transport & café",
      amount: -1000,
      category: "Transport",
      date: dateOffset(0),
    },
  ];
}

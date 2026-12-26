import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  createUserData,
  deleteUserData,
  listUserData,
  updateUserData,
} from "../services/appsScriptApi";
import { useOperationFeedback } from "./OperationFeedbackContext";

const UserDataContext = createContext(null);
const normalizeTitle = (title) => String(title || "").trim().toLocaleLowerCase("fr");

export function UserDataProvider({ token, onSessionExpired, children }) {
  const { notify } = useOperationFeedback();
  const inFlight = useRef(new Set());
  const [goals, setGoals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.removeItem("remindme-transactions-v2");
    } catch {
      // Le stockage local peut être indisponible; les transactions restent chargées depuis l'API.
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!token) {
      setGoals([]);
      setTransactions([]);
      setError("");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [loadedGoals, loadedTransactions] = await Promise.all([
        listUserData(token, "goals"),
        listUserData(token, "transactions"),
      ]);
      setGoals(loadedGoals.map((goal) => ({
        ...goal,
        id: String(goal.id),
        target: Number(goal.target) || 1,
        done: goal.done === true || goal.done === "true",
        logs: typeof goal.logs === "string" ? JSON.parse(goal.logs || "{}") : goal.logs || {},
      })));
      setTransactions(loadedTransactions.map((item) => ({
        ...item,
        id: String(item.id),
        amount: Number(item.amount) || 0,
      })));
    } catch (loadError) {
      setGoals([]);
      setTransactions([]);
      setError(loadError.message || "Impossible de charger les données du compte.");
      if (/session expirée/i.test(loadError.message || "")) onSessionExpired?.();
    } finally {
      setLoading(false);
    }
  }, [token, onSessionExpired]);

  useEffect(() => {
    let active = true;
    if (!token) {
      setGoals([]);
      setTransactions([]);
      setError("");
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    setError("");
    Promise.all([listUserData(token, "goals"), listUserData(token, "transactions")])
      .then(([loadedGoals, loadedTransactions]) => {
        if (!active) return;
        setGoals(loadedGoals.map((goal) => ({
          ...goal,
          id: String(goal.id),
          target: Number(goal.target) || 1,
          done: goal.done === true || goal.done === "true",
          logs: typeof goal.logs === "string" ? JSON.parse(goal.logs || "{}") : goal.logs || {},
        })));
        setTransactions(loadedTransactions.map((item) => ({
          ...item,
          id: String(item.id),
          amount: Number(item.amount) || 0,
        })));
      })
      .catch((loadError) => {
        if (!active) return;
        setGoals([]);
        setTransactions([]);
        setError(loadError.message || "Impossible de charger les données du compte.");
        if (/session expirée/i.test(loadError.message || "")) onSessionExpired?.();
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, onSessionExpired]);

  const mutate = useCallback(async (key, operation, success) => {
    if (inFlight.current.has(key)) {
      const message = "Cette opération est déjà en cours. Patiente quelques secondes.";
      notify({ title: "Patiente un instant", description: message, tone: "error" });
      throw new Error(message);
    }
    inFlight.current.add(key);
    setError("");
    try {
      const result = await operation();
      notify({ title: success.title, description: success.description || "" });
      return result;
    } catch (mutationError) {
      const message = mutationError.message || "La modification n'a pas pu être enregistrée.";
      setError(message);
      notify({ title: "Opération non effectuée", description: message, tone: "error" });
      if (/session expirée/i.test(mutationError.message || "")) onSessionExpired?.();
      throw mutationError;
    } finally {
      inFlight.current.delete(key);
    }
  }, [notify, onSessionExpired]);

  const addGoal = useCallback((item) => mutate("add-goal", async () => {
    if (loading) throw new Error("Patiente jusqu'au chargement de tes objectifs avant d'en ajouter un.");
    const normalizedTitle = normalizeTitle(item.title);
    if (goals.some((goal) => normalizeTitle(goal.title) === normalizedTitle)) {
      throw new Error("Un objectif portant ce nom existe déjà.");
    }
    const result = await createUserData(token, "goals", item);
    if (!result.item) throw new Error("L'API n'a pas retourné l'objectif créé.");
    const saved = { ...result.item, id: String(result.item.id), target: Number(result.item.target) || 1, logs: result.item.logs || {} };
    setGoals((current) => [saved, ...current]);
    return saved;
  }, { title: "Objectif ajouté", description: item.title }), [goals, loading, mutate, token]);

  const updateGoal = useCallback((id, changes) => mutate(`update-goal-${id}`, async () => {
    if (changes.title) {
      const normalizedTitle = normalizeTitle(changes.title);
      if (goals.some((goal) => goal.id !== String(id) && normalizeTitle(goal.title) === normalizedTitle)) {
        throw new Error("Un autre objectif porte déjà ce nom.");
      }
    }
    const result = await updateUserData(token, "goals", String(id), changes);
    const saved = result.item ? { ...result.item, id: String(result.item.id), target: Number(result.item.target) || 1, logs: result.item.logs || {} } : null;
    setGoals((current) => current.map((goal) => goal.id === String(id) ? (saved || { ...goal, ...changes }) : goal));
    return saved;
  }, { title: "Objectif mis à jour", description: changes.title || "Les modifications ont été enregistrées." }), [goals, mutate, token]);

  const removeGoal = useCallback((id) => mutate(`delete-goal-${id}`, async () => {
    const deleted = goals.find((goal) => goal.id === String(id));
    await deleteUserData(token, "goals", String(id));
    setGoals((current) => current.filter((goal) => goal.id !== String(id)));
    return deleted;
  }, { title: "Objectif supprimé", description: goals.find((goal) => goal.id === String(id))?.title || "La suppression a été enregistrée." }), [goals, mutate, token]);

  const addTransaction = useCallback((item) => mutate("add-transaction", async () => {
    if (loading) throw new Error("Patiente jusqu'au chargement de tes opérations avant d'en ajouter une.");
    const result = await createUserData(token, "transactions", item);
    if (!result.item) throw new Error("L'API n'a pas retourné l'opération créée.");
    const saved = { ...result.item, id: String(result.item.id), amount: Number(result.item.amount) || 0 };
    setTransactions((current) => [saved, ...current]);
    return saved;
  }, { title: "Opération financière ajoutée", description: item.label }), [loading, mutate, token]);

  const updateTransaction = useCallback((id, changes) => mutate(`update-transaction-${id}`, async () => {
    const result = await updateUserData(token, "transactions", String(id), changes);
    const saved = result.item ? { ...result.item, id: String(result.item.id), amount: Number(result.item.amount) || 0 } : null;
    setTransactions((current) => current.map((item) => item.id === String(id) ? (saved || { ...item, ...changes }) : item));
    return saved;
  }, { title: "Opération financière modifiée", description: changes.label || "Les modifications ont été enregistrées." }), [mutate, token]);

  const removeTransaction = useCallback((id) => mutate(`delete-transaction-${id}`, async () => {
    const deleted = transactions.find((item) => item.id === String(id));
    await deleteUserData(token, "transactions", String(id));
    setTransactions((current) => current.filter((item) => item.id !== String(id)));
    return deleted;
  }, { title: "Opération financière supprimée", description: transactions.find((item) => item.id === String(id))?.label || "La suppression a été enregistrée." }), [mutate, token, transactions]);

  const value = useMemo(() => ({
    goals,
    transactions,
    loading,
    error,
    reload: loadData,
    addGoal,
    updateGoal,
    removeGoal,
    addTransaction,
    updateTransaction,
    removeTransaction,
  }), [goals, transactions, loading, error, loadData, addGoal, updateGoal, removeGoal, addTransaction, updateTransaction, removeTransaction]);

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

export function useUserData() {
  const value = useContext(UserDataContext);
  if (!value) throw new Error("useUserData doit être utilisé dans UserDataProvider.");
  return value;
}

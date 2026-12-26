const API_URL = import.meta.env.VITE_API_URL;

async function postAction(payload) {
  if (!API_URL) {
    throw new Error(
      "L'URL de l'API est absente. Configure VITE_API_URL dans .env.",
    );
  }

  let response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Impossible de joindre l'API. Vérifie son URL et son déploiement.",
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      "Réponse illisible de l'API. Vérifie le déploiement Apps Script.",
    );
  }

  if (!response.ok || result?.success === false) {
    if (result?.message === "Session expirée") {
      window.dispatchEvent(new Event("remindme:session-expired"));
    }
    throw new Error(result?.message || "La requête a échoué.");
  }

  return result;
}

export async function loginWithEmail(email, password) {
  const result = await postAction({ action: "login", email, password });
  const token = result.token;
  const user = result.user || result.profile || {};

  if (!token) {
    throw new Error(
      "La connexion a réussi sans jeton. Fais retourner { success, token, user } par login().",
    );
  }

  return {
    token,
    user: {
      ...user,
      email: user.email || email,
      sex: user.sex ?? user.sexe ?? user.gender ?? user.genre
        ?? user.profile?.sex ?? user.profile?.sexe ?? user.profile?.gender ?? user.profile?.genre
        ?? result.sex ?? result.sexe ?? result.gender ?? result.genre,
    },
  };
}

export async function getDashboardLayout(token) {
  return postAction({ action: "getLayout", token });
}

export async function saveDashboardLayout(token, layout) {
  return postAction({ action: "saveLayout", token, layout });
}

export async function getFactOfDay(token) {
  const result = await postAction({ action: "getFact", token });
  const fact = typeof result.fact === "string" ? result.fact.trim() : "";
  if (!fact) throw new Error("L'API n'a pas retourné d'information du jour.");
  return fact;
}

// Appelle tout de suite, puis toutes les 2 minutes. Retourne la fonction d'arrêt.
export function startFactPolling(token, onFact, delay = 2 * 60 * 1000) {
  const load = () =>
    getFactOfDay(token)
      .then((fact) => {
        console.log(new Date().toLocaleTimeString(), fact);
        onFact(fact);
      })
      .catch((error) => console.error(error.message));

  load();
  const timer = setInterval(load, delay);
  return () => clearInterval(timer);
}

export async function listUserData(token, resource) {
  const result = await postAction({ action: "list", token, resource });
  return Array.isArray(result.items) ? result.items : [];
}

export async function createUserData(token, resource, item) {
  return postAction({ action: "create", token, resource, item });
}

export async function updateUserData(token, resource, id, item) {
  return postAction({ action: "update", token, resource, id, item });
}

export async function deleteUserData(token, resource, id) {
  return postAction({ action: "delete", token, resource, id });
}

export async function listAlertStates(token) {
  const result = await postAction({ action: "listAlertStates", token });
  return Array.isArray(result.items) ? result.items : [];
}

export async function setAlertState(token, alertId, changes) {
  return postAction({
    action: "setAlertState",
    token,
    alert_id: String(alertId),
    ...changes,
  });
}
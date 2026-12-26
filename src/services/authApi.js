const API_URL = import.meta.env.VITE_API_URL;

async function post(payload) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!result.success) throw new Error(result.message || "La requête a échoué.");
  return result;
}

export const registerUser = (data) => post({ action: "register", ...data });
export const loginWithGoogle = (credential, sexe) =>
  post({ action: "googleLogin", credential, sexe });
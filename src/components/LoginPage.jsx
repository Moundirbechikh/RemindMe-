import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import AuthShell, { ErrorText, Field, FOCUS, SUBMIT } from "./AuthShell";

export default function LoginPage({ onBackClick, onManualLogin, onGoogleLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const run = async (action) => {
    setError("");
    setSubmitting(true);
    try {
      const result = await action();
      if (result?.needSexe) setError("Nouveau compte : passe par l'inscription.");
    } catch (err) {
      setError(err?.message || "Connexion impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("Renseigne ton e-mail et ton mot de passe.");
    run(() => onManualLogin({ email: email.trim(), password }));
  };

  return (
    <AuthShell onBackClick={onBackClick} headline="Content de te revoir." intro="Connecte-toi pour retrouver tes objectifs, ton budget et tes widgets."
      title="Connexion" subtitle="Accède à ton espace RemindMe en quelques secondes."
      onCredential={(credential) => run(() => onGoogleLogin(credential))}
      onError={() => setError("La connexion avec Google a échoué.")}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field id="login-email" label="Adresse e-mail" Icon={Mail} type="email" autoComplete="email" placeholder="exemple@domaine.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="login-password" label="Mot de passe" Icon={Lock} type={show ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}>
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className={`absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] ${FOCUS}`}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </Field>
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={submitting} className={SUBMIT}>
          {submitting ? "Connexion..." : "Se connecter"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
      <p className="text-center text-[13px] text-[var(--text-muted)]">Pas encore de compte ? <Link to="/inscription" className="text-[var(--accent-primary)]">Inscris-toi ici</Link></p>
    </AuthShell>
  );
}
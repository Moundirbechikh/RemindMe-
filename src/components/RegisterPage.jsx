import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { Link } from "react-router-dom";
import AuthShell, { ErrorText, Field, FOCUS, SUBMIT } from "./AuthShell";

export default function RegisterPage({ onBackClick, onRegister, onGoogleRegister }) {
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sexe, setSexe] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const run = async (action) => {
    setError("");
    setSubmitting(true);
    try {
      const result = await action();
      if (result?.needSexe) setError("Choisis homme ou femme, puis reclique sur Google.");
    } catch (err) {
      setError(err?.message || "Impossible de créer ton compte.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prenom.trim() || !nom.trim() || !email.trim() || !password) return setError("Renseigne ton prénom, ton nom, ton e-mail et ton mot de passe.");
    if (password.length < 6) return setError("Ton mot de passe doit contenir au moins 6 caractères.");
    if (!sexe) return setError("Choisis homme ou femme.");
    run(() => onRegister({ prenom: prenom.trim(), nom: nom.trim(), email: email.trim(), password, sexe }));
  };

  return (
    <AuthShell onBackClick={onBackClick} headline="Commence ton organisation." intro="Crée ton espace pour centraliser tes objectifs, ton budget et tes découvertes."
      title="Créer un compte" subtitle="Quelques détails suffisent pour commencer."
      onCredential={(credential) => run(() => onGoogleRegister(credential, sexe))}
      onError={() => setError("L'inscription avec Google a échoué.")}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5">
        <div className="flex gap-2">
          <Field className="flex-1" id="register-prenom" label="Prénom" Icon={User} autoComplete="given-name" placeholder="Prénom" value={prenom} onChange={(e) => setPrenom(e.target.value)} />
          <Field className="flex-1" id="register-nom" label="Nom" Icon={User} autoComplete="family-name" placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} />
        </div>
        <Field id="register-email" label="Adresse e-mail" Icon={Mail} type="email" autoComplete="email" placeholder="exemple@domaine.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div className="flex gap-2">
          <Field className="flex-1" id="register-password" label="Mot de passe" Icon={Lock} type={show ? "text" : "password"} autoComplete="new-password" placeholder="6 caractères min." value={password} onChange={(e) => setPassword(e.target.value)}>
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className={`absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] ${FOCUS}`}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </Field>
          <div className="flex w-[132px] shrink-0 flex-col gap-1.5">
            <span className="text-[13px]">Sexe</span>
            <div className="flex h-12 gap-1">
              {["homme", "femme"].map((value) => (
                <button key={value} type="button" onClick={() => setSexe(value)} aria-pressed={sexe === value} className={`flex-1 rounded-2xl border border-[var(--border-color)] text-[12px] capitalize ${sexe === value ? "bg-[var(--accent-primary)] text-[var(--hero-text)]" : "bg-[var(--page-bg)]"} ${FOCUS}`}>
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={submitting} className={SUBMIT}>
          {submitting ? "Création..." : "Créer mon compte"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
      <p className="text-center text-[13px] text-[var(--text-muted)]">Déjà inscrit ? <Link to="/login" className="text-[var(--accent-primary)]">Se connecter</Link></p>
    </AuthShell>
  );
}
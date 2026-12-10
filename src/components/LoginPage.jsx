import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: EASE_SMOOTH,
    },
  },
};

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.37z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.23 21.3 7.28 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.02-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.28 0 3.23 2.7 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
      />
    </svg>
  );
}

export default function LoginPage({
  onBackClick,
  onManualLogin,
  onGoogleLogin,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { theme: themeKey, toggleTheme } = useTheme();
  const activeLogo = themeKey === "A" ? logoA : logoB;
  const activeIcon = themeKey === "A" ? iconA : iconB;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Merci de renseigner ton e-mail et ton mot de passe.");
      return;
    }

    try {
      setSubmitting(true);
      if (onManualLogin) {
        await onManualLogin({ email: cleanEmail, password });
      }
    } catch (err) {
      setError(err?.message || "Connexion impossible. Vérifie tes identifiants.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    try {
      setSubmitting(true);
      if (onGoogleLogin) {
        await onGoogleLogin();
      }
    } catch (err) {
      setError(err?.message || "La connexion avec Google a échoué.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        data-theme={themeKey}
        aria-label="Connexion à RemindMe"
        className="righteous-regular h-dvh w-full max-w-[100vw] overflow-hidden bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-300"
      >
        <div className="mx-auto flex h-dvh w-full max-w-[440px] flex-col justify-between px-3 py-2 sm:px-4 md:max-w-[760px] md:px-6 md:py-3 lg:max-w-[1280px] lg:px-6 lg:py-3">
          {/* ---------- Barre haute ---------- */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_SMOOTH }}
            className="flex items-center justify-between gap-2"
          >
            <button
              type="button"
              onClick={onBackClick}
              className={`inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] px-4 text-[13px] text-[var(--accent-primary)] transition-colors duration-150 hover:bg-[var(--container-high)] lg:h-11 lg:text-[14px] ${FOCUS}`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour</span>
            </button>

            {/* Sélecteur de thème */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Changer le thème, thème ${themeKey === "A" ? "A" : "B"} actif`}
              aria-pressed={themeKey === "B"}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] transition-colors duration-150 ${FOCUS}`}
            >
              <span className="h-5 w-5 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--container-soft)] transition-colors duration-200" />
            </button>
          </motion.header>

          {/* ---------- Contenu principal ---------- */}
          <main className="my-auto grid w-full grid-cols-1 items-center gap-2 py-1 lg:grid-cols-12 lg:gap-10 lg:py-2">
            {/* Colonne gauche (desktop) : présentation */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="hidden flex-col items-start gap-4 lg:col-span-6 lg:flex lg:pr-8"
            >
              <motion.img
                variants={itemVariants}
                src={activeLogo}
                alt="RemindMe!"
                className="h-28 w-auto object-contain"
              />
              <motion.h1
                variants={itemVariants}
                className="text-[44px] leading-[50px] tracking-tight"
              >
                Content de te revoir.
              </motion.h1>
              <motion.p
                variants={itemVariants}
                className="max-w-[46ch] text-[16px] leading-[25px] text-[var(--text-muted)]"
              >
                Connecte-toi pour retrouver tes objectifs du jour, ton suivi
                budgétaire et ton écran de widgets personnalisé.
              </motion.p>
            </motion.div>

            {/* Colonne droite (et unique sur mobile) : carte de connexion */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full lg:col-span-6 lg:col-start-7"
            >
              <div className="mx-auto flex w-full max-w-[440px] flex-col gap-3 rounded-[24px] border border-[var(--border-color)] bg-[var(--card-bg,#FFFFFF)] p-5 [box-shadow:var(--card-shadow)] sm:p-6 lg:gap-4 lg:p-7">
                {/* En-tête mobile */}
                <motion.div
                  variants={itemVariants}
                  className="flex flex-col items-center text-center lg:items-start lg:text-left"
                >
                  <img
                    src={activeIcon}
                    alt=""
                    aria-hidden="true"
                    className="mb-3 h-12 w-12 object-contain lg:hidden"
                  />
                  <h2 className="text-[26px] leading-[32px] lg:text-[30px] lg:leading-[36px]">
                    Connexion
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--text-muted)] lg:text-[14px]">
                    Accède à ton espace RemindMe en quelques secondes.
                  </p>
                </motion.div>

                {/* Bouton Google */}
                <motion.div variants={itemVariants}>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleGoogle}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[var(--border-color)] bg-[var(--page-bg)] px-5 text-[14px] text-[var(--text-primary)] transition-all duration-150 hover:bg-[var(--container-high)] active:scale-[0.99] disabled:opacity-60 ${FOCUS}`}
                  >
                    <GoogleIcon />
                    <span>Continuer avec Google</span>
                  </button>
                </motion.div>

                {/* Séparateur */}
                <motion.div
                  variants={itemVariants}
                  className="flex items-center gap-3 text-[12px] text-[var(--text-muted)]"
                >
                  <span className="h-px flex-1 bg-[var(--border-color)]" />
                  <span>ou avec ton e-mail</span>
                  <span className="h-px flex-1 bg-[var(--border-color)]" />
                </motion.div>

                {/* Formulaire manuel : uniquement e-mail + mot de passe */}
                <motion.form
                  variants={itemVariants}
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="login-email"
                      className="text-[13px] text-[var(--text-primary)]"
                    >
                      Adresse e-mail
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="exemple@domaine.com"
                        className={`h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--page-bg)] pl-11 pr-4 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 transition-colors duration-150 focus:border-[var(--accent-primary)] ${FOCUS}`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="login-password"
                      className="text-[13px] text-[var(--text-primary)]"
                    >
                      Mot de passe
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--page-bg)] pl-11 pr-11 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 transition-colors duration-150 focus:border-[var(--accent-primary)] ${FOCUS}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        className={`absolute right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)] ${FOCUS}`}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error ? (
                    <p
                      role="alert"
                      className="rounded-xl bg-[var(--pending-bg)] px-3.5 py-2.5 text-[13px] text-[var(--pending-text)]"
                    >
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`mt-1 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-[14px] text-[var(--hero-text)] transition-all duration-150 hover:opacity-90 active:scale-[0.99] disabled:opacity-60 ${FOCUS}`}
                  >
                    <span>{submitting ? "Connexion..." : "Se connecter"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.form>

                {/* Lien vers la page d'inscription */}
                <motion.div
                  variants={itemVariants}
                  className="mt-1 text-center text-[13px] text-[var(--text-muted)]"
                >
                  Pas encore de compte ?{" "}
                  <Link
                    to="/inscription"
                    className="font-medium text-[var(--accent-primary)] transition-colors duration-150 hover:text-[var(--accent-primary-hover)]"
                  >
                    Inscris-toi ici
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </main>

          {/* ---------- Bas de page discret ---------- */}
          <footer className="hidden py-1 text-center text-[12px] text-[var(--text-muted)] md:block">
            RemindMe! · Objectifs, budget et curiosité
          </footer>
        </div>
      </section>
    </MotionConfig>
  );
}
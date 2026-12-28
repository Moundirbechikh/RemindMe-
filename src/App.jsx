import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Hero from "./components/Hero";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import AuthTransition from "./components/AuthTransition";
import AppIntro from "./components/AppIntro";
import DashboardPage from "./components/DashboardPage";
import ObjectifsPage from "./components/ObjectifsPage";
import SoldePage from "./components/SoldePage";
import AlertesPage from "./components/AlertesPage";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { UserDataProvider } from "./context/UserDataContext";
import { OperationFeedbackProvider } from "./context/OperationFeedbackContext";
import { loginWithEmail } from "./services/appsScriptApi";
import { loginWithGoogle, registerUser } from "./services/authApi";
import "./index.css";

function readSavedSession() {
  try {
    return JSON.parse(window.sessionStorage.getItem("remindme-session") || "null");
  } catch {
    return null;
  }
}

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAccountTheme } = useTheme();
  const [key, setKey] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [session, setSession] = useState(readSavedSession);
  const userEmail = session?.user?.email || "";

  useEffect(() => {
    if (session?.token) setAccountTheme(session.user?.theme, true);
    else setAccountTheme(null, false);
  }, [session, setAccountTheme]);

  const goHome = () => {
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSession = useCallback(({ token, user }) => {
    const next = { token, user };
    window.sessionStorage.setItem("remindme-session", JSON.stringify(next));
    setAccountTheme(user?.theme, true);
    setSession(next);
    navigate("/dashboard");
  }, [navigate, setAccountTheme]);

  const handleLogin = async ({ email, password }) =>
    openSession(await loginWithEmail(email, password));
  const handleRegister = async (data) => openSession(await registerUser(data));
  const handleGoogle = async (credential, sexe) => {
    const result = await loginWithGoogle(credential, sexe);
    if (!result.needSexe) openSession(result);
    return result;
  };

  const handleLogout = useCallback(() => {
    window.sessionStorage.removeItem("remindme-session");
    setAccountTheme(null, false);
    setSession(null);
    navigate("/");
  }, [navigate, setAccountTheme]);

  useEffect(() => {
    setKey((prev) => prev + 1);
  }, [location.pathname]);

  useEffect(() => {
    const isAuthPage = ["/login", "/inscription", "/register"].includes(location.pathname);
    if (!isAuthPage) {
      setTransitioning(false);
      return undefined;
    }
    setTransitioning(true);
    const timer = window.setTimeout(() => setTransitioning(false), 2000);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  const protect = (Page) =>
    session?.token
      ? <Page userEmail={userEmail} firstName={session.user?.prenom} token={session.token} onLogoutClick={handleLogout} />
      : <Navigate to="/login" replace />;

  return (
    <UserDataProvider token={session?.token} onSessionExpired={handleLogout}>
      <AnimatePresence mode="wait">
        <Routes key={key}>
          <Route path="/" element={<Hero onLoginClick={() => navigate("/login")} onDashboardClick={() => navigate("/dashboard")} />} />
          <Route path="/login" element={<LoginPage onBackClick={goHome} onManualLogin={handleLogin} onGoogleLogin={handleGoogle} />} />
          <Route path="/inscription" element={<RegisterPage onBackClick={goHome} onRegister={handleRegister} onGoogleRegister={handleGoogle} />} />
          <Route path="/register" element={<Navigate to="/inscription" replace />} />
          <Route path="/dashboard" element={protect(DashboardPage)} />
          <Route path="/objectifs" element={protect(ObjectifsPage)} />
          <Route path="/solde" element={protect(SoldePage)} />
          <Route path="/alertes" element={protect(AlertesPage)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <AuthTransition visible={transitioning} />
    </UserDataProvider>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <ThemeProvider>
      <OperationFeedbackProvider>
        <BrowserRouter>
          <AnimatePresence>
            {showIntro ? <AppIntro onFinished={() => setShowIntro(false)} /> : null}
          </AnimatePresence>
          {!showIntro ? <AppRoutes /> : null}
        </BrowserRouter>
      </OperationFeedbackProvider>
    </ThemeProvider>
  );
}
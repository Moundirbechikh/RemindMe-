import { useEffect, useState } from "react";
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
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [key, setKey] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const goHome = () => {
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogin = ({ email }) => {
    setUserEmail(email);
    navigate("/dashboard");
  };

  const handleLogout = () => {
    setUserEmail("");
    navigate("/");
  };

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

  return (
    <AnimatePresence mode="wait">
      <Routes key={key}>
        <Route
          path="/"
          element={<Hero onLoginClick={() => navigate("/login")} onDashboardClick={() => navigate("/dashboard")} />}
        />
        <Route
          path="/login"
          element={<LoginPage onBackClick={goHome} onManualLogin={handleLogin} />}
        />
        <Route
          path="/inscription"
          element={<RegisterPage onBackClick={goHome} />}
        />
        <Route path="/register" element={<Navigate to="/inscription" replace />} />
        <Route path="/dashboard" element={<DashboardPage userEmail={userEmail} onLogoutClick={handleLogout} />} />
        <Route path="/objectifs" element={<ObjectifsPage userEmail={userEmail} onLogoutClick={handleLogout} />} />
        <Route path="/solde" element={<SoldePage userEmail={userEmail} onLogoutClick={handleLogout} />} />
        <Route path="/alertes" element={<AlertesPage userEmail={userEmail} onLogoutClick={handleLogout} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AuthTransition visible={transitioning} />
    </AnimatePresence>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <AnimatePresence>
          {showIntro ? <AppIntro onFinished={() => setShowIntro(false)} /> : null}
        </AnimatePresence>
        {!showIntro ? (
          <AppRoutes />
        ) : null}
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Hero from "./components/Hero";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import AuthTransition from "./components/AuthTransition";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";
import AppIntro from "./components/AppIntro";

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [key, setKey] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  const goHome = () => {
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        <Route path="/" element={<Hero onLoginClick={() => navigate("/login")} />} />
        <Route
          path="/login"
          element={<LoginPage onBackClick={goHome} />}
        />
        <Route
          path="/inscription"
          element={<RegisterPage onBackClick={goHome} />}
        />
        <Route path="/register" element={<Navigate to="/inscription" replace />} />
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
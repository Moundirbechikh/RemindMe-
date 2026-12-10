import { motion } from "framer-motion";
import iconA from "../assets/remindme-icon-A.svg";
import iconB from "../assets/remindme-icon-B.svg";
import { useTheme } from "../context/ThemeContext";

export default function AuthTransition({ visible }) {
  const { theme } = useTheme();

  if (!visible) return null;

  return (
    <motion.div
      data-theme={theme}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--page-bg)]"
      role="presentation"
      aria-hidden="true"
    >
      <motion.img
        src={theme === "A" ? iconA : iconB}
        alt=""
        initial={{ scale: 0.72, opacity: 0 }}
        animate={{ scale: [0.72, 1.12, 0.96, 1.04, 1], opacity: 1 }}
        exit={{ scale: 1.18, opacity: 0 }}
        transition={{ duration: 1.2, times: [0, 0.35, 0.55, 0.75, 1], ease: [0.22, 1, 0.36, 1] }}
        className="h-24 w-24 object-contain drop-shadow-sm md:h-40 md:w-40"
      />
    </motion.div>
  );
}

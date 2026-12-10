import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import logoA from "../assets/remindme-logo-A.svg";
import logoB from "../assets/remindme-logo-B.svg";
import logoADark from "../assets/remindme-logo-A-dark.svg";
import logoBDark from "../assets/remindme-logo-B-dark.svg";

const screens = [
  { logo: logoA, background: "bg-white" },
  { logo: logoB, background: "bg-white" },
  { logo: logoADark, background: "bg-[#101C32]" },
  { logo: logoBDark, background: "bg-[#190019]" },
];

export default function AppIntro({ onFinished }) {
  const [screenIndex, setScreenIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setScreenIndex((current) => {
        if (current >= screens.length - 1) {
          window.clearInterval(interval);
          window.setTimeout(onFinished, 700);
          return 3;
        }
        return current + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [onFinished]);

  if (screenIndex >= screens.length) return null;

  const screen = screens[screenIndex];

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`fixed inset-0 z-[90] flex h-dvh w-full items-center justify-center ${screen.background}`}
      >
        <motion.img
          key={screenIndex}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          src={screen.logo}
          alt="RemindMe!"
          className="w-[min(72vw,850px)]"
        />
      </motion.section>
    </MotionConfig>
  );
}

import { useEffect, useState } from "react";

function readValue(key, initialValue) {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null) return JSON.parse(stored);
  } catch {
    // Ignore storage access and malformed JSON; the feature remains usable in memory.
  }
  return typeof initialValue === "function" ? initialValue() : initialValue;
}

export default function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => readValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Local state continues working when browser storage is unavailable.
    }
  }, [key, value]);

  useEffect(() => {
    const syncFromStorage = (event) => {
      if (event.key !== key || event.newValue == null) return;
      try {
        setValue(JSON.parse(event.newValue));
      } catch {
        // Ignore invalid values written by another tab.
      }
    };
    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, [key]);

  return [value, setValue];
}

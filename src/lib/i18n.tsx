"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "bn";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "bn", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("bn");
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (localStorage.getItem("hr-lang") === "en") set("en");
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem("hr-lang", l); } catch {} };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
/** t("English", "বাংলা") */
export function useT() { const { lang } = useLang(); return (en: string, bn: string) => (lang === "bn" ? bn : en); }
export function T({ en, bn }: { en: ReactNode; bn: ReactNode }) { const { lang } = useLang(); return <>{lang === "bn" ? bn : en}</>; }
export const bnDigits = (s: string | number) => String(s).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
export function useN() { const { lang } = useLang(); return (n: string | number) => (lang === "bn" ? bnDigits(n) : String(n)); }

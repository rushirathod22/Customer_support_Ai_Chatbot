import { useState } from "react";
import {
  FiBell,
  FiChevronDown,
  FiGlobe,
  FiMoon,
  FiSearch,
  FiSun,
  FiZap
} from "react-icons/fi";
import { useTheme } from "../../hooks/useTheme.jsx";

export default function TopBar() {
  const { isDark, toggleTheme } = useTheme();
  const [language, setLanguage] = useState("EN");

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-slate-50/82 px-4 py-4 backdrop-blur-xl dark:border-solar-border dark:bg-solar-dark/82 sm:px-6 xl:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="hidden min-w-0 flex-1 items-center gap-3 rounded-[8px] border border-slate-200 bg-white px-4 py-3 text-slate-500 shadow-sm dark:border-solar-border dark:bg-solar-card dark:text-solar-muted md:flex">
          <FiSearch />
          <input
            aria-label="Search support"
            placeholder="Search inverter faults, tickets, diagnostics..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button className="icon-button" aria-label="Notifications">
            <span className="relative">
              <FiBell />
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-solar-green" />
            </span>
          </button>
          <button
            onClick={() => setLanguage((value) => (value === "EN" ? "HI" : "EN"))}
            className="hidden items-center gap-2 rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-solar-green dark:border-solar-border dark:bg-solar-card dark:text-slate-200 sm:flex"
          >
            <FiGlobe />
            {language}
          </button>
          <button onClick={toggleTheme} className="icon-button" aria-label="Toggle theme">
            {isDark ? <FiSun /> : <FiMoon />}
          </button>
          <button className="flex items-center gap-3 rounded-[8px] border border-slate-200 bg-white p-2 pr-3 text-left shadow-sm dark:border-solar-border dark:bg-solar-card">
            <div className="grid h-9 w-9 place-items-center rounded-[8px] bg-gradient-to-br from-solar-green to-solar-blue font-bold text-white">
              AK
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold">Anika Rao</p>
              <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-solar-muted">
                <FiZap className="text-solar-green" />
                Fleet Admin
              </p>
            </div>
            <FiChevronDown className="hidden text-slate-400 sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}

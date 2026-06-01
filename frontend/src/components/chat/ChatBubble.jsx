import { motion } from "framer-motion";
import { useState } from "react";
import { FiCheckSquare, FiSquare } from "react-icons/fi";

export default function ChatBubble({ message }) {
  const isUser = message.role === "user";
  const [completedSteps, setCompletedSteps] = useState({});

  const toggleStep = (index) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[84%] rounded-[8px] px-4 py-3 shadow-sm ${
          isUser
            ? "bg-solar-green text-solar-dark"
            : "border border-slate-200 bg-white text-slate-700 dark:border-solar-border dark:bg-slate-900/75 dark:text-slate-100"
        }`}
      >
        <p className="text-sm leading-6 whitespace-pre-line">{message.text}</p>

        {/* Dynamic Step-by-Step AI Diagnostic Checklist */}
        {message.steps && message.steps.length > 0 && (
          <div className="mt-3 rounded-[8px] border border-slate-200 bg-slate-50 p-4 text-slate-700 dark:border-solar-border dark:bg-solar-card dark:text-slate-200">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-solar-green">
              AI Diagnostic Checklist
            </p>
            <ul className="space-y-3 text-sm">
              {message.steps.map((step, idx) => {
                const isDone = !!completedSteps[idx];
                return (
                  <li
                    key={idx}
                    onClick={() => toggleStep(idx)}
                    className="flex cursor-pointer items-start gap-3 rounded-[6px] p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800/40"
                  >
                    <button
                      type="button"
                      className={`mt-0.5 shrink-0 text-base transition duration-200 ${
                        isDone ? "text-solar-green" : "text-slate-400"
                      }`}
                      aria-label={isDone ? "Step completed" : "Step incomplete"}
                    >
                      {isDone ? <FiCheckSquare /> : <FiSquare />}
                    </button>
                    <span
                      className={`leading-5 transition-all duration-300 ${
                        isDone
                          ? "text-slate-400 line-through decoration-slate-400/50 dark:text-slate-500"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {step}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Smart recommendations */}
        {message.card && !message.steps && (
          <div className="mt-3 rounded-[8px] border border-slate-200 bg-slate-50 p-3 text-slate-700 dark:border-solar-border dark:bg-solar-card dark:text-slate-200">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-solar-green">
              Smart recommendations
            </p>
            <ul className="space-y-2 text-sm">
              {message.card.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-solar-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className={`mt-2 text-[11px] ${isUser ? "text-slate-800/70" : "text-slate-400"}`}>
          {message.time}
        </p>
      </div>
    </motion.div>
  );
}

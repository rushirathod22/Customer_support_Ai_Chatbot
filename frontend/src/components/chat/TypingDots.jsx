export default function TypingDots({ label = "Analyzing your solar system issue..." }) {
  return (
    <div className="flex items-center gap-3 rounded-[8px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-solar-border dark:bg-slate-900/75 dark:text-slate-300">
      <span className="flex gap-1">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-2 w-2 animate-bounce rounded-full bg-solar-green"
            style={{ animationDelay: `${dot * 120}ms` }}
          />
        ))}
      </span>
      {label}
    </div>
  );
}

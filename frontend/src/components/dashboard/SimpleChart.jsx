export function BarChart({ data, color = "#22C55E" }) {
  const max = Math.max(...data.map((item) => item.value));

  return (
    <div className="flex h-48 items-end gap-2">
      {data.map((item) => (
        <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-36 w-full items-end rounded-[8px] bg-slate-100 p-1 dark:bg-slate-900/70">
            <div
              className="w-full rounded-[6px] transition-all duration-500"
              style={{
                height: `${(item.value / max) * 100}%`,
                background: `linear-gradient(180deg, ${color}, rgba(37,99,235,0.62))`
              }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-solar-muted">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ data }) {
  const points = data
    .map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - item.value;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="h-48 rounded-[8px] bg-slate-100 p-4 dark:bg-slate-900/70">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#22C55E" stopOpacity="0.28" />
            <stop offset="1" stopColor="#22C55E" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={`0,100 ${points} 100,100`}
          fill="url(#lineFill)"
          stroke="none"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#22C55E"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        {data.map((item, index) => (
          <circle
            key={item.label}
            cx={(index / (data.length - 1)) * 100}
            cy={100 - item.value}
            r="2.4"
            fill="#F8FAFC"
            stroke="#22C55E"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
}

export function DonutChart({ items }) {
  let offset = 25;

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 42 42" className="h-32 w-32 -rotate-90">
        <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="rgba(148,163,184,0.18)" strokeWidth="6" />
        {items.map((item) => {
          const segment = (
            <circle
              key={item.label}
              cx="21"
              cy="21"
              r="15.9"
              fill="transparent"
              stroke={item.color}
              strokeWidth="6"
              strokeDasharray={`${item.value} ${100 - item.value}`}
              strokeDashoffset={offset}
            />
          );
          offset -= item.value;
          return segment;
        })}
      </svg>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ background: item.color }} />
            <span className="font-semibold">{item.label}</span>
            <span className="text-slate-500 dark:text-solar-muted">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

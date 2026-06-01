import { FiBatteryCharging, FiCpu, FiRadio, FiSun } from "react-icons/fi";

const statusItems = [
  { label: "Array Output", value: "86%", detail: "South roof performing above baseline", icon: FiSun },
  { label: "Inverter Health", value: "Stable", detail: "No active AC sync faults", icon: FiCpu },
  { label: "Battery Reserve", value: "72%", detail: "Backup window: 9h 20m", icon: FiBatteryCharging },
  { label: "Gateway Link", value: "Online", detail: "Telemetry latency 42 ms", icon: FiRadio }
];

export default function StatusPanel() {
  return (
    <section className="glass-panel rounded-[8px] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Solar System Health</h2>
          <p className="text-sm text-slate-500 dark:text-solar-muted">
            AI diagnostics across generation, storage, inverter, and gateway.
          </p>
        </div>
        <span className="rounded-full bg-solar-green/12 px-3 py-1 text-xs font-bold text-solar-green">
          Normal
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {statusItems.map(({ label, value, detail, icon: Icon }) => (
          <article key={label} className="rounded-[8px] border border-slate-200 bg-slate-50 p-4 dark:border-solar-border dark:bg-slate-900/55">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-solar-green/12 text-solar-green">
                <Icon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-solar-muted">{label}</p>
                <p className="text-xl font-extrabold">{value}</p>
              </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-solar-muted">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

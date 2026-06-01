import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { cardMotion } from "../../animations/motion.js";

export default function MetricCard({ icon: Icon, label, value, change, tone = "green" }) {
  const toneClass =
    tone === "blue"
      ? "from-blue-500/18 text-solar-blue"
      : tone === "amber"
        ? "from-amber-500/18 text-amber-500"
        : "from-green-500/18 text-solar-green";

  return (
    <motion.article variants={cardMotion} whileHover={{ y: -4 }} className="metric-card">
      <div className="mb-5 flex items-start justify-between">
        <div className={`grid h-12 w-12 place-items-center rounded-[8px] bg-gradient-to-br ${toneClass} to-transparent`}>
          <Icon className="text-xl" />
        </div>
        <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <FiArrowUpRight />
          {change}
        </span>
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-solar-muted">{label}</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
    </motion.article>
  );
}

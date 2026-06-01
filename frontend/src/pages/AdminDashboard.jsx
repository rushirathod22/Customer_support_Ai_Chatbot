import React, { useState, useEffect } from "react";
import { getAdminAnalytics } from "../services/supportApi";
import { 
  Users, MessageSquare, Ticket, Percent, TrendingUp, 
  Activity, Star, Sparkles, CheckCircle2, ChevronRight 
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await getAdminAnalytics();
        setStats(data);
      } catch (err) {
        console.error("Failed to load operations metrics:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-slate-400 text-[14px]">Loading operations database metrics...</div>;
  }

  // Monthly trends area chart sizing (SVG)
  const trendsData = stats?.monthly_trends || [];
  const maxTickets = Math.max(...trendsData.map(d => d.tickets), 5);
  const trendWidth = 500;
  const trendHeight = 120;

  const trendPoints = trendsData.map((d, i) => {
    const x = (i / (trendsData.length - 1)) * trendWidth;
    const y = trendHeight - (d.tickets / maxTickets) * trendHeight;
    return `${x},${y}`;
  }).join(" ");

  const trendArea = `0,${trendHeight} ${trendPoints} ${trendWidth},${trendHeight}`;

  return (
    <div className="space-y-8">
      
      {/* Dynamic Operational Welcome Header */}
      <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_90%_50%,rgba(37,99,235,0.06),transparent_35%)]" />
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="h-3.5 w-3.5" />
            Operations Command Center Active
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Nature Tek Fleet Desk
          </h3>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 font-semibold">
            Track customer tickets, manage KB troubleshoot listings, and approve technician appointments.
          </p>
        </div>

        <div className="relative z-10 flex gap-3">
          <Link 
            to="/admin/tickets" 
            className="px-5 py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 transition flex items-center gap-2"
          >
            <Ticket className="h-4 w-4" />
            View Active Tickets
          </Link>
          <Link 
            to="/admin/visits" 
            className="px-5 py-3 rounded-[8px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[14px] hover:bg-slate-200 dark:hover:bg-slate-700/80 transition flex items-center gap-1.5"
          >
            <Users className="h-4 w-4" />
            Dispatch Center
          </Link>
        </div>
      </div>

      {/* METRIC GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Customers</span>
            <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats?.total_customers}</h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Registered panel warranty users
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Queries (AI)</span>
            <div className="h-9 w-9 rounded-lg bg-green-50 dark:bg-green-950/40 flex items-center justify-center text-green-600 dark:text-green-400">
              <MessageSquare className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats?.total_queries}</h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Conversations processed by Grok
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Active Tickets</span>
            <div className="h-9 w-9 rounded-lg bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <Ticket className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats?.open_tickets} <span className="text-[12px] font-bold text-slate-400">/ {stats?.total_tickets} Total</span></h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              {stats?.resolved_tickets} dispatches resolved
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">AI Resolution Rate</span>
            <div className="h-9 w-9 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Percent className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats?.ai_resolution_rate}</h4>
            <p className="text-[12px] font-semibold text-green-500 mt-1 flex items-center gap-1">
              Escalation: {stats?.escalation_rate}
            </p>
          </div>
        </div>
      </div>

      {/* CHARTS CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TICKET TRENDS AREA CHART */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 dark:text-white text-[15px] flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
              Monthly Ticket Trends
            </h4>
            <span className="text-[11px] font-bold text-slate-400">PAST 6 MONTHS</span>
          </div>

          <div className="w-full">
            <svg viewBox={`0 0 ${trendWidth} ${trendHeight}`} className="w-full overflow-visible">
              <defs>
                <linearGradient id="trendGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="0" x2={trendWidth} y2="0" stroke="rgba(148, 163, 184, 0.15)" strokeDasharray="3" />
              <line x1="0" y1={trendHeight/2} x2={trendWidth} y2={trendHeight/2} stroke="rgba(148, 163, 184, 0.1)" strokeDasharray="3" />
              <line x1="0" y1={trendHeight} x2={trendWidth} y2={trendHeight} stroke="rgba(148, 163, 184, 0.2)" />
              
              <polygon points={trendArea} fill="url(#trendGlow)" />
              <polyline points={trendPoints} fill="none" stroke="#2563EB" strokeWidth="2.5" />
              
              {trendsData.map((d, i) => {
                const x = (i / (trendsData.length - 1)) * trendWidth;
                const y = trendHeight - (d.tickets / maxTickets) * trendHeight;
                return (
                  <circle key={i} cx={x} cy={y} r="3.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
                );
              })}
            </svg>
            <div className="flex justify-between mt-3 text-[11px] font-bold text-slate-400 px-1">
              {trendsData.map((d, i) => (
                <span key={i}>{d.month} ({d.tickets})</span>
              ))}
            </div>
          </div>
        </div>

        {/* SATISFACTION CIRCULAR GAUGE */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between items-center text-center">
          <div className="w-full text-left">
            <h4 className="font-bold text-slate-800 dark:text-white text-[15px] flex items-center gap-2">
              <Star className="h-4.5 w-4.5 text-yellow-500" />
              Customer Satisfaction
            </h4>
          </div>

          <div className="relative h-28 w-28 flex items-center justify-center mt-4">
            <svg className="absolute inset-0 h-full w-full transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="8" fill="transparent" />
              <circle 
                cx="56" 
                cy="56" 
                r="48" 
                stroke="#22C55E" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - 4.7 / 5.0)}
                strokeLinecap="round"
                className="transition duration-1000"
              />
            </svg>
            <div className="text-center space-y-0.5">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">4.7</span>
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Out of 5.0</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800 w-full mt-4 flex items-center justify-center gap-1.5 text-[12.5px] font-bold text-slate-600 dark:text-slate-400">
            <Sparkles className="h-4 w-4 text-yellow-500" />
            Class Leading Performance
          </div>
        </div>
      </div>

      {/* MOST COMMON FAULTS GRID */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
        <div>
          <h4 className="font-bold text-slate-800 dark:text-white text-[15px] flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-red-500" />
            Most Common Solar Faults
          </h4>
          <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">Ratio breakdown of tickets grouped by categories</p>
        </div>

        <div className="space-y-4">
          {stats?.most_common_issues.map((issue, idx) => {
            const maxVal = Math.max(...stats.most_common_issues.map(i => i.count), 1);
            const percentage = (issue.count / stats.total_tickets) * 100 || 0;
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-[13px] font-bold text-slate-700 dark:text-slate-300">
                  <span>{issue.name}</span>
                  <span className="text-slate-550">{issue.count} Dispatches ({round(percentage, 1)}%)</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative border border-slate-200/20">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                    style={{ width: `${(issue.count / maxVal) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

// Helpers
function round(value, decimals) {
  return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
}

function ShieldCheck(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

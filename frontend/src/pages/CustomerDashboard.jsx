import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getSupportTickets, getTechnicianVisits } from "../services/supportApi";
import { 
  Zap, Battery, Shield, Ticket, ArrowUpRight, MessageSquare, 
  Calendar, Wrench, ChevronRight, Activity, TrendingUp
} from "lucide-react";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [ticketsList, setTicketsList] = useState([]);
  const [visitsList, setVisitsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [tktsData, visitsData] = await Promise.all([
          getSupportTickets(),
          getTechnicianVisits()
        ]);
        setTicketsList(tktsData.tickets.slice(0, 3)); // show top 3
        setVisitsList(visitsData.visits.slice(0, 2)); // show top 2
      } catch (err) {
        console.error("Error loading dashboard summaries:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Mock live power curve data for rendering custom responsive SVG chart
  const hourlyData = [
    { hour: "6 AM", power: 0.2 },
    { hour: "8 AM", power: 1.5 },
    { hour: "10 AM", power: 3.2 },
    { hour: "12 PM", power: 4.8 },
    { hour: "2 PM", power: 4.5 },
    { hour: "4 PM", power: 2.8 },
    { hour: "6 PM", power: 0.6 }
  ];

  const maxPower = 5.0;
  const svgWidth = 500;
  const svgHeight = 150;

  // Generate SVG path for the area chart
  const points = hourlyData.map((d, i) => {
    const x = (i / (hourlyData.length - 1)) * svgWidth;
    const y = svgHeight - (d.power / maxPower) * svgHeight;
    return `${x},${y}`;
  }).join(" ");

  const areaPath = `0,${svgHeight} ${points} ${svgWidth},${svgHeight}`;
  const linePath = points;

  return (
    <div className="space-y-8">
      {/* Dynamic Solar System status banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_90%_50%,rgba(34,197,94,0.06),transparent_35%)]" />
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400 text-[11px] font-bold uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping" />
            System Healthy
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Welcome Back, {user?.name}!
          </h3>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 font-semibold">
            Your Nature Tek Solar panels are operating at <strong className="text-green-600 dark:text-green-400">98.6% efficiency</strong> today.
          </p>
        </div>

        <div className="relative z-10 flex gap-3">
          <Link 
            to="/chat" 
            className="px-5 py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 transition flex items-center gap-2"
          >
            <MessageSquare className="h-4 w-4" />
            Ask AI Assistant
          </Link>
          <Link 
            to="/tickets" 
            className="px-5 py-3 rounded-[8px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-[14px] hover:bg-slate-200 dark:hover:bg-slate-700/80 transition"
          >
            Log Ticket
          </Link>
        </div>
      </div>

      {/* METRIC GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative group hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Power Production</span>
            <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Zap className="h-4.5 w-4.5 animate-pulse" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">4.8 <span className="text-sm font-semibold text-slate-400">kW</span></h4>
            <p className="text-[12px] font-semibold text-green-500 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +12% above daily forecast
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative group hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Battery Reserve</span>
            <div className="h-9 w-9 rounded-lg bg-green-50 dark:bg-green-950/40 flex items-center justify-center text-green-600 dark:text-green-400">
              <Battery className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">88%</h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Lithium LFP • Charging (2.1 kW)
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative group hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Energy Today</span>
            <div className="h-9 w-9 rounded-lg bg-yellow-50 dark:bg-yellow-950/40 flex items-center justify-center text-yellow-600 dark:text-yellow-400">
              <Activity className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white">24.8 <span className="text-sm font-semibold text-slate-400">kWh</span></h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Estimated saving: $9.92
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm relative group hover:-translate-y-1 transition duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">System Warranty</span>
            <div className="h-9 w-9 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Shield className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-white truncate">{user?.warranty_status || "Active"}</h4>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1 truncate">
              Install Date: {user?.installation_date || "2024-03-15"}
            </p>
          </div>
        </div>
      </div>

      {/* POWER PRODUCTION CHART & APPOINTMENTS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART PANEL */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 dark:text-white text-[16px] flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
              Daily Generation Curve (kW)
            </h4>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">REAL-TIME TELEMETRY</span>
          </div>

          {/* Glowing custom SVG line chart */}
          <div className="w-full">
            <svg 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
              className="w-full overflow-visible"
            >
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              <line x1="0" y1="0" x2={svgWidth} y2="0" stroke="rgba(148, 163, 184, 0.15)" strokeDasharray="3" />
              <line x1="0" y1={svgHeight/2} x2={svgWidth} y2={svgHeight/2} stroke="rgba(148, 163, 184, 0.1)" strokeDasharray="3" />
              <line x1="0" y1={svgHeight} x2={svgWidth} y2={svgHeight} stroke="rgba(148, 163, 184, 0.2)" />
              
              {/* Area path */}
              <polygon points={areaPath} fill="url(#chartGlow)" />
              
              {/* Line path */}
              <polyline points={linePath} fill="none" stroke="#2563EB" strokeWidth="3" />
              
              {/* Circles on peak points */}
              {hourlyData.map((d, i) => {
                const x = (i / (hourlyData.length - 1)) * svgWidth;
                const y = svgHeight - (d.power / maxPower) * svgHeight;
                return (
                  <g key={i} className="group cursor-pointer">
                    <circle cx={x} cy={y} r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
                  </g>
                );
              })}
            </svg>

            {/* X-axis labels */}
            <div className="flex justify-between mt-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 px-1">
              {hourlyData.map((d, i) => (
                <span key={i}>{d.hour}</span>
              ))}
            </div>
          </div>
        </div>

        {/* BOOKED TECHNICIANS PANEL */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white text-[16px] flex items-center gap-2 mb-4">
              <Calendar className="h-4.5 w-4.5 text-green-500" />
              Upcoming Visits
            </h4>
            
            {loading ? (
              <div className="py-8 text-center text-slate-400 text-[13px]">Loading dispatches...</div>
            ) : visitsList.length === 0 ? (
              <div className="py-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800/60 p-4">
                <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">No home technicians scheduled.</p>
                <Link to="/schedule" className="text-[12px] font-bold text-blue-600 dark:text-blue-400 hover:underline mt-2 inline-flex items-center gap-0.5">
                  Book slots now <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {visitsList.map((v) => (
                  <div key={v.visit_id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-1.5 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">{v.technician_name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${v.status === 'Approved' ? 'bg-green-150 text-green-700' : 'bg-yellow-150 text-yellow-700'}`}>
                        {v.status}
                      </span>
                    </div>
                    <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {v.visit_date} • {v.visit_time}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <Link 
            to="/schedule" 
            className="w-full py-3 rounded-lg border border-slate-200 dark:border-slate-800 font-bold text-[13px] text-center block text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition mt-4"
          >
            Manage Booking Sessions
          </Link>
        </div>
      </div>

      {/* ACTIVE SUPPORT TICKETS */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-800 dark:text-white text-[16px] flex items-center gap-2">
            <Ticket className="h-4.5 w-4.5 text-purple-500" />
            Support Ticket Tracker
          </h4>
          <Link to="/tickets" className="text-[13px] font-bold text-blue-600 dark:text-blue-400 hover:underline">
            View All Tickets
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-[13px]">Loading active logs...</div>
        ) : ticketsList.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800/60 p-4">
            <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">All clear! No active support tickets logged.</p>
            <Link to="/tickets" className="text-[12px] font-bold text-blue-600 dark:text-blue-400 hover:underline mt-2 inline-flex items-center gap-0.5">
              Create a support ticket <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto scroll-soft">
            <table className="w-full text-left text-[14px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  <th className="py-3 px-2">Ticket ID</th>
                  <th className="py-3">Issue Category</th>
                  <th className="py-3 hidden sm:table-cell">Status</th>
                  <th className="py-3">Priority</th>
                  <th className="py-3 text-right pr-2">Date Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ticketsList.map((tk) => (
                  <tr key={tk.ticket_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition">
                    <td className="py-3.5 px-2 font-bold text-blue-600 dark:text-blue-400">{tk.ticket_id}</td>
                    <td className="py-3.5 font-semibold text-slate-800 dark:text-slate-200">{tk.issue_type}</td>
                    <td className="py-3.5 hidden sm:table-cell">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        tk.status === "Open" ? "bg-blue-100 text-blue-700" :
                        tk.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {tk.status}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded ${
                        tk.priority === "Urgent" ? "bg-red-50 text-red-600" :
                        tk.priority === "High" ? "bg-orange-50 text-orange-600" :
                        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}>
                        {tk.priority}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-medium text-slate-400 dark:text-slate-500 pr-2">
                      {tk.created_at ? tk.created_at.split("T")[0] : "Just now"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

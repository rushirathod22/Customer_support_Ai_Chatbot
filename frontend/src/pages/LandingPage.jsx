import React from "react";
import { Link } from "react-router-dom";
import { Zap, Shield, HelpCircle, ArrowRight, MessageSquare, Cpu, BarChart2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function LandingPage() {
  const { token, isAdmin } = useAuth();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative overflow-hidden flex flex-col font-sans">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,0.07),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(34,197,94,0.06),transparent_35%)]" />
      <div className="absolute top-0 w-full h-[600px] bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

      {/* HEADER NAVBAR */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-[8px] bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Zap className="h-5 w-5 text-yellow-300 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-[18px] text-blue-600 dark:text-blue-400 leading-tight">Nature Tek</h1>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Solar Ecosystem</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {token ? (
            <Link 
              to={isAdmin ? "/admin" : "/"} 
              className="px-5 py-2.5 rounded-[8px] bg-blue-600 text-white font-semibold text-[14px] hover:bg-blue-700 hover:shadow-lg transition duration-200"
            >
              Enter Dashboard
            </Link>
          ) : (
            <>
              <Link 
                to="/login" 
                className="px-4 py-2 font-bold text-[14px] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="px-5 py-2.5 rounded-[8px] bg-blue-600 text-white font-semibold text-[14px] hover:bg-blue-700 hover:shadow-lg transition duration-200"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto px-6 text-center pt-16 pb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 text-[12px] font-bold uppercase tracking-wider mb-6 animate-bounce">
          <Cpu className="h-3.5 w-3.5" />
          AI-Powered Support Desk Live
        </div>
        
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] max-w-4xl">
          Smart Solar Support for your <span className="bg-gradient-to-r from-blue-600 via-green-500 to-emerald-400 bg-clip-text text-transparent">Nature Tek System</span>
        </h2>
        
        <p className="mt-6 text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl font-medium leading-relaxed">
          Instantly diagnose inverter faults, track battery SOC anomalies, check solar warranty states, and book technicians via our Grok-powered support center.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center">
          <Link 
            to="/register" 
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 text-white font-bold text-[16px] hover:bg-blue-700 shadow-xl shadow-blue-500/20 hover:-translate-y-0.5 transition duration-200 flex items-center justify-center gap-2 group"
          >
            Create Your Account
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition duration-200" />
          </Link>
          
          <Link 
            to="/login?chat=true" 
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800 font-bold text-[16px] hover:bg-slate-50 dark:hover:bg-slate-850 hover:-translate-y-0.5 transition duration-200 flex items-center justify-center gap-2"
          >
            <MessageSquare className="h-5 w-5 text-green-500" />
            Quick AI Chat
          </Link>
        </div>

        {/* CORE PRODUCT HIGHLIGHTS */}
        <section className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/85 p-8 rounded-2xl backdrop-blur-md shadow-sm hover:shadow-xl transition duration-300 text-left relative group">
            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 group-hover:scale-110 transition duration-300">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Grok AI Troubleshooter</h3>
            <p className="mt-3 text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              Describe system alerts or low-power indicators. Our AI resolves issues instantly and logs technician dispatches on failure.
            </p>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/85 p-8 rounded-2xl backdrop-blur-md shadow-sm hover:shadow-xl transition duration-300 text-left relative group">
            <div className="h-12 w-12 rounded-xl bg-green-50 dark:bg-green-950/50 flex items-center justify-center text-green-600 dark:text-green-400 mb-6 group-hover:scale-110 transition duration-300">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Active Warranty Guard</h3>
            <p className="mt-3 text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              Secure automated tracking of installation timelines, inverter parameters, and real-time support warranties.
            </p>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/85 p-8 rounded-2xl backdrop-blur-md shadow-sm hover:shadow-xl transition duration-300 text-left relative group">
            <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-6 group-hover:scale-110 transition duration-300">
              <BarChart2 className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Operation Dashboard</h3>
            <p className="mt-3 text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              Track open tickets, monitor physical inverter efficiencies, and schedule technician appointments on a unified grid.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 w-full border-t border-slate-200 dark:border-slate-900 py-8 px-6 bg-white/40 dark:bg-slate-950/40">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-[13px] font-semibold">
          <p>© 2026 Nature Tek Solar Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#safety" className="hover:text-blue-500 transition">Electrical Safety Notice</a>
            <a href="#terms" className="hover:text-blue-500 transition">Terms of Service</a>
            <a href="#privacy" className="hover:text-blue-500 transition">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Zap, Mail, Lock, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectToChat = searchParams.get("chat") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in both email and password.");
      setLoading(false);
      return;
    }

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        if (redirectToChat) {
          navigate("/chat");
        } else if (res.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      }, 1000);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center relative p-4 overflow-hidden solar-grid">
      {/* Dynamic ambient lights */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(37,99,235,0.08),transparent_35%),radial-gradient(circle_at_70%_70%,rgba(34,197,94,0.06),transparent_35%)]" />

      <div className="w-full max-w-md bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-8 rounded-2xl backdrop-blur-xl shadow-panel relative z-10">
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8">
          <Link to="/landing" className="flex items-center gap-2 group mb-3">
            <div className="h-10 w-10 rounded-[8px] bg-blue-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition duration-300">
              <Zap className="h-5 w-5 text-yellow-300 animate-pulse" />
            </div>
            <span className="font-bold text-[20px] text-slate-900 dark:text-white">Nature Tek</span>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">Access Support Portal</h2>
          <p className="text-[13px] text-slate-400 dark:text-slate-500 font-semibold mt-1">Sign in to check system warranty & chat with Grok</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 p-4 rounded-[8px] bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 text-[13px] font-semibold flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 rounded-[8px] bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-600 dark:text-green-400 text-[13px] font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            Sign in successful! Redirecting...
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-3 pl-11 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                required
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[12px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Password</label>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-3 pl-11 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                required
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full py-3.5 rounded-[8px] bg-blue-600 text-white font-bold text-[14px] hover:bg-blue-700 shadow-md shadow-blue-500/10 active:scale-[0.99] disabled:opacity-50 transition duration-200 mt-2 flex justify-center items-center"
          >
            {loading ? (
              <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : "Sign In"}
          </button>
        </form>

        {/* Footnote */}
        <p className="mt-8 text-center text-[13px] text-slate-500 dark:text-slate-400 font-semibold">
          Don't have a Nature Tek account?{" "}
          <Link to="/register" className="text-blue-600 dark:text-blue-400 hover:underline">
            Register Panel
          </Link>
        </p>
      </div>
    </div>
  );
}

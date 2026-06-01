import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Zap, Mail, Lock, User, Phone, MapPin, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!name || !email || !phone || !address || !password) {
      setError("Please fill in all registration fields.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    const res = await register(name, email, password, phone, address);
    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center relative p-4 overflow-y-auto solar-grid">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(37,99,235,0.08),transparent_35%),radial-gradient(circle_at_70%_70%,rgba(34,197,94,0.06),transparent_35%)]" />

      <div className="w-full max-w-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-8 rounded-2xl backdrop-blur-xl shadow-panel relative z-10 my-8">
        {/* Branding header */}
        <div className="flex flex-col items-center mb-6">
          <Link to="/landing" className="flex items-center gap-2 group mb-3">
            <div className="h-10 w-10 rounded-[8px] bg-blue-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition duration-300">
              <Zap className="h-5 w-5 text-yellow-300 animate-pulse" />
            </div>
            <span className="font-bold text-[20px] text-slate-900 dark:text-white">Nature Tek</span>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">Register Solar Account</h2>
          <p className="text-[13px] text-slate-400 dark:text-slate-500 font-semibold mt-1">Set up profile credentials to monitor panel parameters</p>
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
            Registration successful! Setting up solar credentials...
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                  required
                />
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Phone Number</label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="555-0199"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                  required
                />
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="solar.user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                required
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Installation Address</label>
            <div className="relative">
              <input
                type="text"
                placeholder="742 Evergreen Terrace, Springfield, CA"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                required
              />
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Create Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="•••••••• (Min. 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                required
              />
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full py-3.5 rounded-[8px] bg-blue-600 text-white font-bold text-[14px] hover:bg-blue-700 shadow-md shadow-blue-500/10 active:scale-[0.99] disabled:opacity-50 transition duration-200 mt-2 flex justify-center items-center"
          >
            {loading ? (
              <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : "Complete Registration"}
          </button>
        </form>

        {/* Footnote */}
        <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400 font-semibold">
          Already registered?{" "}
          <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}

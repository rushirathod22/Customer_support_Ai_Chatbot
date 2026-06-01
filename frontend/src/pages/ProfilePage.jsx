import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { 
  User, Shield, ShieldCheck, Mail, Phone, MapPin, Lock, 
  Cpu, Wrench, ShieldAlert, CheckCircle2, Info
} from "lucide-react";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (password && password.length < 6) {
      setError("New password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    const payload = { name, phone, address };
    if (password) {
      payload.password = password;
    }

    const res = await updateProfile(payload);
    setLoading(false);

    if (res.success) {
      setSuccess("Profile settings updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* LEFT FORM COLUMN */}
      <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
        <div>
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Account Settings</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">Profile Details</h3>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3.5 rounded-[8px] bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 text-[13px] font-semibold flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5" />
            {error}
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-[8px] bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-600 dark:text-green-400 text-[13px] font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-4.5 w-4.5" />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Email Address (Read-only)</label>
              <div className="relative">
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] text-slate-400 cursor-not-allowed outline-none"
                />
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Display Name</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-305 font-medium"
                  required
                />
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Phone Contact</label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="555-0199"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-305 font-medium"
                  required
                />
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Site Installation Address</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="742 Evergreen Terrace, Springfield, CA"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-305 font-medium"
                  required
                />
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 space-y-4">
            <h4 className="font-bold text-[14px] text-slate-800 dark:text-white">Change Credentials</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">New Password (Optional)</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="•••••••• (Min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-350"
                  />
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-350"
                  />
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 active:scale-[0.99] transition duration-200 mt-2 inline-flex items-center gap-1.5"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : "Save Changes"}
          </button>
        </form>
      </div>

      {/* RIGHT CERTIFICATE COLUMN */}
      <div className="space-y-6">
        
        {/* WARRANTY STATUS CERTIFICATE */}
        <div className="p-6 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-700 text-white shadow-panel relative overflow-hidden space-y-4">
          <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10">
            <ShieldCheck className="h-64 w-64 text-white" />
          </div>

          <div className="relative z-10 flex items-center justify-between border-b border-white/20 pb-3">
            <div>
              <h4 className="font-bold text-[14px] uppercase tracking-widest text-blue-200">Nature Tek Solar</h4>
              <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Warranty Cover Certificate</p>
            </div>
            <ShieldCheck className="h-9 w-9 text-green-300" />
          </div>

          <div className="relative z-10 space-y-4 pt-2">
            <div>
              <span className="text-[9px] uppercase font-bold text-blue-200 tracking-wider block">Warranty Status</span>
              <span className="text-[20px] font-extrabold flex items-center gap-1.5 mt-0.5">
                {user?.warranty_status || "Active"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] uppercase font-bold text-blue-200 tracking-wider block">Installation Date</span>
                <span className="text-[13px] font-bold mt-0.5 block">{user?.installation_date || "2024-03-15"}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-blue-200 tracking-wider block">Site Status</span>
                <span className="text-[13px] font-bold mt-0.5 block">Approved Fleet</span>
              </div>
            </div>
          </div>
        </div>

        {/* EQUIPMENT SPECS CARD */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-white text-[14px] uppercase tracking-wider text-slate-400 dark:text-slate-500">Equipment Specifications</h4>
          
          <div className="space-y-3.5">
            <div className="flex justify-between items-center text-[13.5px] border-b border-slate-50 dark:border-slate-850 pb-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-blue-500 shrink-0" />
                Inverter Model
              </span>
              <span className="font-bold text-slate-850 dark:text-slate-200">NT-SinglePhase-5K</span>
            </div>
            <div className="flex justify-between items-center text-[13.5px] border-b border-slate-50 dark:border-slate-850 pb-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-blue-500 shrink-0" />
                Battery Chemistry
              </span>
              <span className="font-bold text-slate-850 dark:text-slate-200">Lithium LFP (10 kWh)</span>
            </div>
            <div className="flex justify-between items-center text-[13.5px] border-b border-slate-50 dark:border-slate-850 pb-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Wrench className="h-4 w-4 text-blue-500 shrink-0" />
                Array Rating
              </span>
              <span className="font-bold text-slate-850 dark:text-slate-200">4.8 kW Peak (12 Panels)</span>
            </div>
            <div className="flex justify-between items-center text-[13.5px] pb-1">
              <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Info className="h-4 w-4 text-blue-500 shrink-0" />
                Gateway Serial
              </span>
              <span className="font-bold text-slate-850 dark:text-slate-200 text-[12px] uppercase">NT-742-SPRING-90210</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

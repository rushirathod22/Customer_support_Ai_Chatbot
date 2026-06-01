import React, { useState, useEffect } from "react";
import { requestTechnicianVisit, getTechnicianVisits } from "../services/supportApi";
import { 
  Calendar, Clock, ShieldAlert, CheckCircle2, User, 
  ChevronRight, Wrench, AlertTriangle, AlertCircle
} from "lucide-react";

export default function SchedulingPage() {
  const [visitsList, setVisitsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:00");
  
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const timeSlots = [
    { value: "09:00", label: "09:00 AM (Morning)" },
    { value: "11:00", label: "11:00 AM (Midday)" },
    { value: "14:00", label: "02:00 PM (Early Afternoon)" },
    { value: "16:00", label: "04:00 PM (Late Afternoon)" }
  ];

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const data = await getTechnicianVisits();
      setVisitsList(data.visits);
    } catch (err) {
      console.error("Failed to load appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const handleBookVisit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    if (!visitDate) {
      setFormError("Please select a valid inspection date.");
      setFormLoading(false);
      return;
    }

    // Verify date is in the future
    const selectedDate = new Date(visitDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    
    if (selectedDate < today) {
      setFormError("Visits must be scheduled for future dates.");
      setFormLoading(false);
      return;
    }

    try {
      await requestTechnicianVisit({
        visit_date: visitDate,
        visit_time: visitTime
      });
      
      setFormSuccess("Technician dispatch requested! Awaiting admin approval.");
      setVisitDate("");
      setTimeout(() => {
        setFormSuccess("");
        fetchVisits();
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to submit scheduling request.");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* LEFT COLUMN: REQUEST VISIT FORM */}
      <div className="lg:col-span-1 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6 h-fit">
        <div>
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Field Support Dispatch</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">Book Solar Technician</h3>
        </div>

        {/* Alerts */}
        {formError && (
          <div className="p-3 rounded-[8px] bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 text-[12.5px] font-semibold flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5" />
            {formError}
          </div>
        )}

        {formSuccess && (
          <div className="p-3 rounded-[8px] bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-600 dark:text-green-400 text-[12.5px] font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-4.5 w-4.5" />
            {formSuccess}
          </div>
        )}

        <form onSubmit={handleBookVisit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Select Inspection Date</label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Select Available Slot</label>
            <select
              value={visitTime}
              onChange={(e) => setVisitTime(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
            >
              {timeSlots.map((slot, idx) => (
                <option key={idx} value={slot.value}>{slot.label}</option>
              ))}
            </select>
          </div>

          {/* Safety disclaimer */}
          <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200/20 text-[11.5px] font-semibold text-yellow-700 dark:text-yellow-400 flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-yellow-500 mt-0.5" />
            <span>Admins review and confirm dispatches within 2 hours. High severity tickets receive priority queuing.</span>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className="w-full py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 active:scale-[0.99] disabled:opacity-50 transition duration-200"
          >
            {formLoading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : "Submit Booking Session"}
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: BOOKINGS HISTORY */}
      <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
        <div>
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Appointment log</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">Technician Inspections</h3>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-[14px]">Loading scheduled visits...</div>
        ) : visitsList.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl p-8">
            <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
            <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No scheduled visits recorded for this panel site.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {visitsList.map((v) => (
              <div 
                key={v.visit_id} 
                className="p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:shadow-sm transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400">{v.visit_id}</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      v.status === 'Approved' ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400' :
                      v.status === 'Completed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      v.status === 'Cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' :
                      "bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400"
                    }`}>
                      {v.status}
                    </span>
                  </div>
                  <h4 className="text-[15.5px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Calendar className="h-4.5 w-4.5 text-blue-500" />
                    {v.visit_date} • {v.visit_time}
                  </h4>
                </div>

                <div className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                  <Wrench className="h-4.5 w-4.5 text-blue-500 shrink-0" />
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider">Assigned Tech</span>
                    <span className="font-bold text-slate-800 dark:text-slate-300">{v.technician_name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

import React, { useState, useEffect } from "react";
import { getTechnicianVisits, updateTechnicianVisit } from "../services/supportApi";
import { 
  Calendar, Wrench, ShieldAlert, CheckCircle2, User, 
  MapPin, Phone, Clock, Search, X, Edit, AlertCircle
} from "lucide-react";

export default function AdminVisits() {
  const [visitsList, setVisitsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Edit/Reschedule states
  const [editingVisit, setEditingVisit] = useState(null);
  const [status, setStatus] = useState("");
  const [technicianName, setTechnicianName] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const data = await getTechnicianVisits();
      setVisitsList(data.visits);
    } catch (err) {
      console.error("Failed to load technician dispatches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const openEditModal = (v) => {
    setEditingVisit(v);
    setStatus(v.status);
    setTechnicianName(v.technician_name === "Assigned upon Approval" ? "" : v.technician_name);
    setVisitDate(v.visit_date);
    setVisitTime(v.visit_time);
    setFormError("");
    setFormSuccess("");
  };

  const handleUpdateVisit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    try {
      await updateTechnicianVisit(editingVisit.visit_id, {
        status,
        technician_name: technicianName.trim() || "Assigned upon Approval",
        visit_date: visitDate,
        visit_time: visitTime
      });

      setFormSuccess("Technician schedule updated successfully!");
      setTimeout(() => {
        setEditingVisit(null);
        setFormSuccess("");
        fetchVisits();
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to update technician dispatch parameters.");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredVisits = visitsList.filter((v) => {
    const matchesSearch = 
      v.visit_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.technician_name?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = filterStatus === "All" || v.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Field Operations</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Technician Dispatch</h3>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search visits by ID, customer name, or technician..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-[14px] font-semibold outline-none"
          />
        </div>

        {/* Filter status */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-2">
          <span className="text-[12px] font-bold text-slate-455 uppercase tracking-wider">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent text-[13px] font-bold outline-none cursor-pointer text-slate-700 dark:text-slate-350"
          >
            <option value="All">All Visits</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rescheduled">Rescheduled</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* DIRECTORY LISTINGS */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-[14px]">Loading dispatches board...</div>
      ) : filteredVisits.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8">
          <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-655 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No scheduled dispatches match your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredVisits.map((v) => (
            <div 
              key={v.visit_id} 
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow transition flex flex-col md:flex-row md:items-start justify-between gap-6"
            >
              <div className="space-y-3 flex-1 min-w-0">
                
                {/* ID & Status Header */}
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-extrabold text-blue-650 dark:text-blue-450">{v.visit_id}</span>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    v.status === 'Approved' ? 'bg-green-100 text-green-705 dark:bg-green-900/30' :
                    v.status === 'Completed' ? 'bg-blue-100 text-blue-705 dark:bg-blue-900/30' :
                    v.status === 'Cancelled' ? 'bg-red-100 text-red-705 dark:bg-red-900/30' :
                    v.status === 'Rescheduled' ? 'bg-purple-100 text-purple-705 dark:bg-purple-900/30' :
                    "bg-yellow-100 text-yellow-705 dark:bg-yellow-900/30"
                  }`}>
                    {v.status}
                  </span>
                </div>

                {/* Dispatch Details */}
                <div>
                  <h4 className="text-[16px] font-extrabold text-slate-805 dark:text-white leading-tight flex items-center gap-2">
                    <Calendar className="h-4.5 w-4.5 text-blue-500" />
                    {v.visit_date} • {v.visit_time}
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[12px] font-semibold text-slate-400 dark:text-slate-500 pt-2">
                  <div className="space-y-1">
                    <span className="block text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Customer Name</span>
                    <span className="font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {v.customer_name}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Contact Phone</span>
                    <span className="font-bold text-slate-705 dark:text-slate-350 flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {v.customer_phone}
                    </span>
                  </div>
                  <div className="space-y-1 sm:col-span-1">
                    <span className="block text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Site Location</span>
                    <span className="font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1 truncate" title={v.customer_address}>
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {v.customer_address}
                    </span>
                  </div>
                </div>
              </div>

              {/* Staff Assignments controls */}
              <div className="flex flex-col gap-3 justify-between items-end md:self-stretch">
                <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 self-end">
                  <Clock className="h-4 w-4" />
                  Site Dispatch Requested
                </span>

                <div className="flex items-center gap-3">
                  <div className="text-[13px] font-semibold text-slate-500 dark:text-slate-455 flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg">
                    <Wrench className="h-4 w-4 text-blue-500 shrink-0" />
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase block tracking-wider">Technician</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{v.technician_name}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => openEditModal(v)}
                    className="p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:text-blue-500 dark:border-slate-850 dark:hover:border-blue-400 transition"
                    title="Manage Dispatch Booking"
                  >
                    <Edit className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DISPATCH EDIT POPUP MODAL */}
      {editingVisit && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-panel space-y-4">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-[16px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Wrench className="h-5 w-5 text-blue-500" />
                Manage Dispatch: {editingVisit.visit_id}
              </h4>
              <button 
                onClick={() => setEditingVisit(null)}
                className="p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {/* Alerts */}
            {formError && (
              <div className="p-3 rounded bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-655 dark:text-red-400 text-[12.5px] font-semibold flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5" />
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-655 dark:text-green-400 text-[12.5px] font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5" />
                {formSuccess}
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleUpdateVisit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Dispatch Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350 font-bold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Assign Technician</label>
                  <input
                    type="text"
                    placeholder="e.g. Bob Vance"
                    value={technicianName}
                    onChange={(e) => setTechnicianName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Reschedule Date</label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-355"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Slot Time</label>
                  <select
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-355"
                  >
                    <option value="09:00">09:00 AM (Morning)</option>
                    <option value="11:00">11:00 AM (Midday)</option>
                    <option value="14:00">02:00 PM (Early Afternoon)</option>
                    <option value="16:00">04:00 PM (Late Afternoon)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingVisit(null)}
                  className="px-4 py-2.5 rounded-[8px] border border-slate-200 dark:border-slate-800 font-bold text-[13px] hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[13px] shadow-md shadow-blue-500/10 flex items-center justify-center"
                >
                  {formLoading ? (
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : "Confirm Operations"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

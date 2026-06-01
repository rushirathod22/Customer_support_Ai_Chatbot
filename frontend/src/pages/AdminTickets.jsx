import React, { useState, useEffect } from "react";
import { getSupportTickets, updateTicketStatus } from "../services/supportApi";
import { 
  Ticket, Wrench, ShieldAlert, CheckCircle2, Search, 
  ChevronRight, Clock, PlusCircle, AlertCircle, X, Edit
} from "lucide-react";

export default function AdminTickets() {
  const [ticketsList, setTicketsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Selection for edit
  const [editingTicket, setEditingTicket] = useState(null);
  const [status, setStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [remarks, setRemarks] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await getSupportTickets();
      setTicketsList(data.tickets);
    } catch (err) {
      console.error("Failed to load operations tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const openEditModal = (t) => {
    setEditingTicket(t);
    setStatus(t.status);
    setAssignedTo(t.assigned_to === "None" ? "" : t.assigned_to);
    setRemarks(t.remarks || "");
    setFormError("");
    setFormSuccess("");
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    try {
      await updateTicketStatus(editingTicket.ticket_id, {
        status,
        assigned_to: assignedTo.trim() || "None",
        remarks: remarks.trim()
      });

      setFormSuccess("Support ticket successfully updated!");
      setTimeout(() => {
        setEditingTicket(null);
        setFormSuccess("");
        fetchTickets();
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to modify ticket parameters.");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredTickets = ticketsList.filter((t) => {
    const matchesSearch = 
      t.ticket_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.issue_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = filterStatus === "All" || t.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Fleet Desk Core</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Ticket Operations</h3>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search tickets by ID, category, keyword, or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-[14px] font-semibold outline-none"
          />
        </div>

        {/* Status drop filters */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-2">
          <span className="text-[12px] font-bold text-slate-455 uppercase tracking-wider">Filter Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent text-[13px] font-bold outline-none cursor-pointer"
          >
            <option value="All">All Tickets</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* TICKETS DIRECTORY */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-[14px]">Loading ticket desk directory...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8">
          <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-655 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No ticket dispatch logs match your query.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((t) => (
            <div 
              key={t.ticket_id} 
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-start justify-between gap-6"
            >
              <div className="space-y-3 flex-1 min-w-0">
                
                {/* ID & Priority Header */}
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-extrabold text-blue-650 dark:text-blue-400">{t.ticket_id}</span>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase tracking-wider ${
                    t.priority === 'Urgent' ? 'bg-red-50 text-red-650' :
                    t.priority === 'High' ? 'bg-orange-50 text-orange-655' :
                    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}>
                    {t.priority}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    t.status === 'Open' ? 'bg-blue-100 text-blue-705' :
                    t.status === 'In Progress' ? 'bg-yellow-100 text-yellow-705' :
                    "bg-green-100 text-green-750"
                  }`}>
                    {t.status}
                  </span>
                </div>

                {/* Customer Profiler & Issue info */}
                <div>
                  <h4 className="text-[16px] font-extrabold text-slate-800 dark:text-white leading-tight">{t.issue_type}</h4>
                  <p className="text-[13.5px] font-medium text-slate-600 dark:text-slate-400 mt-1">{t.description}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px] font-semibold text-slate-400 dark:text-slate-500 pt-2">
                  <div>
                    <span className="block text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Customer Contact</span>
                    <span className="font-bold text-slate-700 dark:text-slate-350">{t.customer_name}</span> ({t.customer_email})
                  </div>
                  {t.remarks && (
                    <div>
                      <span className="block text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Operator Remarks</span>
                      <span className="font-medium text-slate-600 dark:text-slate-400 italic">"{t.remarks}"</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Operations Control triggers */}
              <div className="flex flex-col gap-3 justify-between items-end md:self-stretch">
                <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 self-end">
                  <Clock className="h-4 w-4" />
                  {t.created_at ? t.created_at.split("T")[0] : ""}
                </span>

                <div className="flex items-center gap-3">
                  <div className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg">
                    <Wrench className="h-4 w-4 text-blue-500 shrink-0" />
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase block tracking-wider">Technician</span>
                      <span className="font-bold text-slate-750 dark:text-slate-300">{t.assigned_to === "None" ? "Unassigned" : t.assigned_to}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => openEditModal(t)}
                    className="p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:text-blue-500 dark:border-slate-850 dark:hover:border-blue-400 transition"
                    title="Edit Ticket Parameters"
                  >
                    <Edit className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ACTION EDIT MODAL POPUP */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-panel space-y-4">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-[16px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-blue-500" />
                Modify Ticket: {editingTicket.ticket_id}
              </h4>
              <button 
                onClick={() => setEditingTicket(null)}
                className="p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {/* Alerts */}
            {formError && (
              <div className="p-3 rounded bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-650 dark:text-red-400 text-[12.5px] font-semibold flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5" />
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-650 dark:text-green-400 text-[12.5px] font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5" />
                {formSuccess}
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleUpdateTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Transition Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Assign Technician</label>
                  <input
                    type="text"
                    placeholder="e.g. Bob Vance"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Administrative Remarks</label>
                <textarea
                  rows="3"
                  placeholder="Append dispatch remarks or update observations..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-350"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingTicket(null)}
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
                  ) : "Save Parameters"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

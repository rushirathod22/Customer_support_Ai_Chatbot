import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getSupportTickets, createSupportTicket } from "../services/supportApi";
import { 
  Ticket, PlusCircle, Clock, ShieldAlert, CheckCircle2, 
  ChevronRight, Wrench, Calendar, X, AlertCircle
} from "lucide-react";

export default function TicketPage() {
  const [ticketsList, setTicketsList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [issueType, setIssueType] = useState("Inverter Issues");
  const [priority, setPriority] = useState("Normal");
  const [description, setDescription] = useState("");
  
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  
  const [activeTab, setActiveTab] = useState("Active");

  // Load tickets
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await getSupportTickets();
      setTicketsList(data.tickets);
    } catch (err) {
      console.error("Failed to load tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    if (!description.trim()) {
      setFormError("Please explain your solar system symptoms.");
      setFormLoading(false);
      return;
    }

    try {
      await createSupportTicket({
        issue_type: issueType,
        priority,
        description
      });
      
      setFormSuccess("Support ticket successfully logged in the system!");
      setDescription("");
      setTimeout(() => {
        setModalOpen(false);
        setFormSuccess("");
        fetchTickets();
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to log support ticket.");
    } finally {
      setFormLoading(false);
    }
  };

  const categories = [
    "Inverter Issues",
    "Battery Issues",
    "Low Power Output",
    "Monitoring Problems",
    "Connectivity Problems",
    "Wiring Faults"
  ];

  const filteredTickets = ticketsList.filter(t => {
    const isClosed = t.status === "Resolved" || t.status === "Closed";
    return activeTab === "Active" ? !isClosed : isClosed;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Helpdesk Desk</p>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Logged Tickets</h3>
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="px-5 py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 transition flex items-center gap-2"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          Log System Issue
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button 
          onClick={() => setActiveTab("Active")}
          className={`px-5 py-3.5 font-bold text-[14px] border-b-2 transition ${
            activeTab === "Active" 
              ? "border-blue-600 text-blue-600 dark:text-blue-400" 
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white"
          }`}
        >
          Active Issues ({ticketsList.filter(t => t.status !== "Resolved" && t.status !== "Closed").length})
        </button>
        <button 
          onClick={() => setActiveTab("History")}
          className={`px-5 py-3.5 font-bold text-[14px] border-b-2 transition ${
            activeTab === "History" 
              ? "border-blue-600 text-blue-600 dark:text-blue-400" 
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white"
          }`}
        >
          Resolved Archive ({ticketsList.filter(t => t.status === "Resolved" || t.status === "Closed").length})
        </button>
      </div>

      {/* TICKET LIST RENDER */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-[14px]">Loading ticket records...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8">
          <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No support tickets found in this tab.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTickets.map((t) => (
            <div key={t.ticket_id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition">
              <div className="space-y-3">
                
                {/* ID & Status */}
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-extrabold text-blue-600 dark:text-blue-400">{t.ticket_id}</span>
                  <div className="flex gap-2">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      t.priority === "Urgent" ? "bg-red-100 text-red-700" :
                      t.priority === "High" ? "bg-orange-100 text-orange-700" :
                      "bg-slate-100 text-slate-600 dark:bg-slate-800"
                    }`}>
                      {t.priority}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      t.status === "Open" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30" :
                      t.status === "In Progress" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30" :
                      "bg-green-100 text-green-700 dark:bg-green-900/30"
                    }`}>
                      {t.status}
                    </span>
                  </div>
                </div>

                {/* Category & Description */}
                <div>
                  <h4 className="text-[16px] font-bold text-slate-800 dark:text-white leading-tight">{t.issue_type}</h4>
                  <p className="text-[13.5px] font-medium text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{t.description}</p>
                </div>
              </div>

              {/* Staff Assignments & Remarks */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 space-y-2 text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-blue-500" />
                    Engineer: <strong className="text-slate-800 dark:text-slate-350">{t.assigned_to === "None" ? "Awaiting Dispatch" : t.assigned_to}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t.created_at ? t.created_at.split("T")[0] : ""}
                  </span>
                </div>
                {t.remarks && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-800/80 text-[12px] font-medium text-slate-600 dark:text-slate-400">
                    <strong className="text-[11px] uppercase tracking-wider block text-slate-400 dark:text-slate-500 mb-0.5">Admin Update:</strong>
                    {t.remarks}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE TICKET MODAL POPUP */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-panel space-y-4">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-[17px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-blue-500" />
                Log Support Ticket
              </h4>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {/* Error alerts */}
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

            {/* Modal Form */}
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Issue Category</label>
                  <select 
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none"
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Issue Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent (Safety/Blackout)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Issue Description & Symptoms</label>
                <textarea
                  rows="4"
                  placeholder="Explain exactly what you see e.g. Inverter displaying grid fault code, panel power production is zero, smell of burnt cables..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3.5 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                  ) : "File Support Dispatch"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

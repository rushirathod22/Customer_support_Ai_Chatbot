import React, { useState, useEffect } from "react";
import { getKnowledgeBase, createKnowledgeEntry, updateKnowledgeEntry, deleteKnowledgeEntry } from "../services/supportApi";
import { 
  BookOpen, Plus, Edit, Trash2, ShieldAlert, CheckCircle2, 
  Search, X, AlertCircle, Save, ArrowRight
} from "lucide-react";

export default function AdminKnowledgeBase() {
  const [kbList, setKbList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  // Add/Edit states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [category, setCategory] = useState("Inverter Issues");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [keywords, setKeywords] = useState("");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const fetchKB = async () => {
    setLoading(true);
    try {
      const data = await getKnowledgeBase();
      setKbList(data.kb);
    } catch (err) {
      console.error("Failed to load knowledge base:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKB();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setCategory("Inverter Issues");
    setProblem("");
    setSolution("");
    setKeywords("");
    setFormError("");
    setFormSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setCategory(item.category);
    setProblem(item.problem);
    setSolution(item.solution);
    setKeywords(item.keywords || "");
    setFormError("");
    setFormSuccess("");
    setModalOpen(true);
  };

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    if (!problem.trim() || !solution.trim()) {
      setFormError("Problem details and solution steps are required.");
      setFormLoading(false);
      return;
    }

    const payload = {
      category,
      problem: problem.trim(),
      solution: solution.trim(),
      keywords: keywords.trim()
    };

    try {
      if (editingItem) {
        await updateKnowledgeEntry(editingItem._id, payload);
        setFormSuccess("Troubleshoot article successfully modified!");
      } else {
        await createKnowledgeEntry(payload);
        setFormSuccess("New troubleshoot article successfully logged!");
      }

      setTimeout(() => {
        setModalOpen(false);
        setFormSuccess("");
        fetchKB();
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to save technical entry.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteEntry = async (id) => {
    if (!window.confirm("Are you sure you want to delete this troubleshoot article?")) return;
    
    try {
      await deleteKnowledgeEntry(id);
      fetchKB();
    } catch (err) {
      alert("Failed to remove troubleshoot article.");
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

  const filteredKb = kbList.filter((item) => {
    const matchesCategory = filterCategory === "All" || item.category === filterCategory;
    const matchesSearch = 
      item.problem.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.solution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.keywords && item.keywords.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Troubleshoot Controls</p>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Knowledge Base Manager</h3>
        </div>
        <button 
          onClick={openAddModal}
          className="px-5 py-3 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[14px] shadow-lg shadow-blue-500/10 transition flex items-center gap-2"
        >
          <Plus className="h-4.5 w-4.5" />
          Create Technical Guide
        </button>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search trouble guides by title, category, keywords, or step details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-[14px] font-semibold outline-none"
          />
        </div>

        {/* Filter */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-2">
          <span className="text-[12px] font-bold text-slate-455 uppercase tracking-wider">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-transparent text-[13px] font-bold outline-none cursor-pointer text-slate-700 dark:text-slate-350"
          >
            <option value="All">All Categories</option>
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* RENDER LISTINGS */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-[14px]">Loading technical guides...</div>
      ) : filteredKb.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8">
          <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-655 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No troubleshoot articles match your search parameters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredKb.map((item) => (
            <div 
              key={item._id} 
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow transition flex flex-col md:flex-row justify-between items-start gap-6"
            >
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 tracking-wider">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">ID: {item._id}</span>
                </div>

                <h4 className="text-[16px] font-bold text-slate-800 dark:text-white leading-tight">
                  {item.problem}
                </h4>
                
                <div className="text-[13.5px] leading-relaxed text-slate-550 dark:text-slate-400 whitespace-pre-line pl-4 border-l border-slate-200 dark:border-slate-800">
                  {item.solution}
                </div>

                {item.keywords && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {item.keywords.split(",").map((kw, kwIdx) => (
                      <span 
                        key={kwIdx}
                        className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded"
                      >
                        {kw.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* CRUD Triggers */}
              <div className="flex gap-2 shrink-0 self-end md:self-start">
                <button
                  onClick={() => openEditModal(item)}
                  className="p-2.5 rounded-lg border border-slate-200 hover:border-blue-500 hover:text-blue-500 dark:border-slate-850 dark:hover:border-blue-400 transition"
                  title="Modify Troubleshoot Guide"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteEntry(item._id)}
                  className="p-2.5 rounded-lg border border-slate-200 hover:border-red-500 hover:text-red-500 dark:border-slate-850 dark:hover:border-red-400 transition"
                  title="Delete Troubleshoot Guide"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DYNAMIC EDIT/ADD POPUP MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-2xl p-6 shadow-panel space-y-4">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-[17px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-500" />
                {editingItem ? `Edit Technical Guide: ${editingItem._id}` : "Create Technical Guide"}
              </h4>
              <button 
                onClick={() => setModalOpen(false)}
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

            {/* Form */}
            <form onSubmit={handleSaveEntry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Technical Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Search Keywords (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. inverter, error, red light, grid"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none text-slate-700 dark:text-slate-350"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Problem Statement</label>
                <input
                  type="text"
                  placeholder="e.g. Inverter displays red fault light or code grid-sync-error"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3.5 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-350 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Troubleshoot & Solution Steps</label>
                <textarea
                  rows="5"
                  placeholder="Explain resolution steps e.g.&#10;1. Verify breaker switches are active.&#10;2. Inspect visual wire runs.&#10;3. Cycle isolators in DC then AC order..."
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[8px] py-2.5 px-3 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition text-slate-700 dark:text-slate-350 leading-relaxed"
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
                  className="px-5 py-2.5 rounded-[8px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-[13px] shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  {formLoading ? (
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : "Save Guide"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

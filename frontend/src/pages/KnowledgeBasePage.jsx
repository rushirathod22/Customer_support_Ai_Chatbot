import React, { useState, useEffect } from "react";
import { getKnowledgeBase } from "../services/supportApi";
import { 
  BookOpen, Search, ChevronDown, ChevronUp, Zap, 
  HelpCircle, Shield, MessageSquare, Info
} from "lucide-react";
import { Link } from "react-router-dom";

export default function KnowledgeBasePage() {
  const [kbList, setKbList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    async function loadKB() {
      try {
        const data = await getKnowledgeBase();
        setKbList(data.kb);
      } catch (err) {
        console.error("Failed to load knowledge base:", err);
      } finally {
        setLoading(false);
      }
    }
    loadKB();
  }, []);

  const categories = [
    "All",
    "Inverter Issues",
    "Battery Issues",
    "Low Power Output",
    "Connectivity Problems",
    "Wiring Faults"
  ];

  // Filter KB articles based on search query and category
  const filteredKb = kbList.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = 
      item.problem.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.solution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.keywords && item.keywords.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Troubleshooting Library</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Nature Tek Knowledge Base</h3>
      </div>

      {/* Search Input Panel */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
        <Search className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0" />
        <input
          type="text"
          placeholder="Search troubleshoot articles by error code, symptom, or keyword (e.g. 'grid-sync', 'BMS calibration', 'dust')..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent text-[14.5px] font-medium outline-none placeholder-slate-400"
        />
      </div>

      {/* Category Pills List */}
      <div className="flex gap-2 overflow-x-auto pb-1 scroll-soft">
        {categories.map((cat, idx) => (
          <button
            key={idx}
            onClick={() => {
              setActiveCategory(cat);
              setExpandedId(null);
            }}
            className={`px-4.5 py-2.5 rounded-full font-bold text-[12.5px] border shrink-0 transition ${
              activeCategory === cat
                ? "bg-blue-600 border-blue-650 text-white shadow-md shadow-blue-500/10"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-500 hover:text-blue-500 dark:hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ GUIDE LIST */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-[14px]">Loading diagnostics articles...</div>
      ) : filteredKb.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8">
          <HelpCircle className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400">No diagnostic guides match your search parameters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredKb.map((item) => {
            const isExpanded = expandedId === item._id;
            return (
              <div 
                key={item._id} 
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-sm hover:shadow transition duration-200"
              >
                {/* Header toggle */}
                <button
                  onClick={() => toggleExpand(item._id)}
                  className="w-full p-5 flex items-center justify-between text-left gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 tracking-wider">
                      {item.category}
                    </span>
                    <h4 className="text-[15.5px] font-bold text-slate-800 dark:text-white truncate pr-4">
                      {item.problem}
                    </h4>
                  </div>
                  <div className="p-1 rounded bg-slate-50 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 shrink-0">
                    {isExpanded ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
                  </div>
                </button>

                {/* Expanded Solution accordion */}
                {isExpanded && (
                  <div className="p-5 bg-slate-50/50 dark:bg-slate-950/20 border-t border-slate-100 dark:border-slate-850 space-y-4 animate-slide-down">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest block mb-2">Step-by-Step Resolution</span>
                      <div className="text-[14px] leading-relaxed text-slate-600 dark:text-slate-300 font-medium whitespace-pre-line space-y-2">
                        {item.solution}
                      </div>
                    </div>

                    {item.keywords && (
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-850">
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 dark:text-slate-500 mr-1 mt-0.5">Keywords:</span>
                        {item.keywords.split(",").map((kw, kwIdx) => (
                          <span 
                            key={kwIdx}
                            className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800/80 rounded text-slate-500 dark:text-slate-400"
                          >
                            {kw.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* FOOTER HELPDESK BANNER */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-200/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mt-8">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <Info className="h-5 w-5" />
          </div>
          <div>
            <h5 className="font-bold text-[15px] text-slate-800 dark:text-white">Still unable to resolve your solar issue?</h5>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1 font-semibold">Our smart Grok assistant can diagnose custom queries and guide you step-by-step.</p>
          </div>
        </div>
        <Link 
          to="/chat" 
          className="px-5 py-2.5 rounded-[8px] bg-blue-600 hover:bg-blue-750 text-white font-bold text-[13px] transition inline-flex items-center gap-1.5 self-start sm:self-center"
        >
          <MessageSquare className="h-4 w-4" />
          Initiate AI Diagnostics
        </Link>
      </div>

    </div>
  );
}

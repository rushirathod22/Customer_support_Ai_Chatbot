import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { sendAssistantMessage, getAssistantHistory } from "../services/supportApi";
import { 
  Zap, Shield, Ticket, Calendar, PhoneCall, AlertTriangle, 
  Send, User, Cpu, Sparkles, PlusCircle, Clock, CheckCircle
} from "lucide-react";
import { Link } from "react-router-dom";

export default function ChatbotPage() {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastDiagnosis, setLastDiagnosis] = useState(null);
  
  const chatEndRef = useRef(null);

  // Load chat logs on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getAssistantHistory();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
          // Retrieve last structured AI response to populate suggestions
          const aiMsgs = data.messages.filter(m => m.role === "assistant" && m.structured_data);
          if (aiMsgs.length > 0) {
            setLastDiagnosis(aiMsgs[aiMsgs.length - 1].structured_data);
          }
        } else {
          // Welcome message
          setMessages([
            {
              role: "assistant",
              content: "Hello! I am your Nature Tek Solar AI Support Assistant. I can help you troubleshoot inverter faults, low power output issues, connectivity drops, ground leaks, or battery inefficiencies. Let me know what symptoms or error codes you are seeing!",
              timestamp: new Date().toISOString()
            }
          ]);
        }
      } catch (err) {
        console.error("Failed to load conversation history:", err);
      }
    }
    loadHistory();
  }, []);

  // Scroll to bottom on updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue.trim();
    if (!text) return;

    if (!textToSend) setInputValue("");
    
    // Append user message immediately
    const userMsg = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await sendAssistantMessage(text);
      
      const aiMsg = {
        role: "assistant",
        content: `Issue Identified: ${response.issue_identified}\nPossible Cause: ${response.possible_cause}\nTroubleshooting Steps:\n` + 
                 response.troubleshooting_steps.map((s, i) => `${i+1}. ${s}`).join("\n") + 
                 `\nNext Action: ${response.next_action}`,
        structured_data: response,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMsg]);
      setLastDiagnosis(response);
    } catch (error) {
      console.error("Chat message delivery failed:", error);
      const errMsg = {
        role: "assistant",
        content: "I apologize, but my diagnostic network is experiencing temporary delays. Please review your circuit isolators or create a support ticket directly if the issue persists.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (issueQuery) => {
    handleSendMessage(issueQuery);
  };

  const getSeverityStyle = (action) => {
    if (action?.toLowerCase() === "escalate") {
      return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400";
    }
    return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400";
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 min-h-[calc(100vh-180px)]">
      
      {/* CENTER CHAT WINDOW - Spans 3 columns in large displays */}
      <div className="xl:col-span-3 flex flex-col bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden h-[calc(100vh-140px)] relative">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800 dark:text-white text-[15px]">Grok AI Diagnosis Agent</h3>
                <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
              </div>
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Nature Tek Operations Core</p>
            </div>
          </div>
          <span className="text-[12px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-yellow-500 animate-spin" />
            Latest Model Loaded
          </span>
        </div>

        {/* MESSAGES THREAD FEED */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 scroll-soft bg-slate-50/30 dark:bg-slate-900/20">
          {messages.map((msg, index) => {
            const isUser = msg.role === "user";
            const sd = msg.structured_data;
            const isHazard = sd?.next_action?.toLowerCase() === "escalate" && sd?.issue_identified?.toLowerCase().includes("safety");

            return (
              <div key={index} className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}>
                
                {/* Avatar Icon */}
                {!isUser && (
                  <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 mt-1 shadow-sm">
                    <Cpu className="h-4.5 w-4.5" />
                  </div>
                )}

                {/* Message Bubble Body */}
                <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 shadow-sm border ${
                  isUser 
                    ? "bg-blue-600 border-blue-600 text-white rounded-tr-none" 
                    : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/85 text-slate-800 dark:text-slate-100 rounded-tl-none"
                }`}>
                  
                  {/* If assistant responded with structured solar data */}
                  {!isUser && sd ? (
                    <div className="space-y-4">
                      {/* Identified Header */}
                      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">Issue Identified</span>
                        <span className="text-[13px] font-bold text-slate-800 dark:text-white truncate">{sd.issue_identified}</span>
                      </div>

                      {/* Cause */}
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Possible Cause</span>
                        <p className="text-[13.5px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{sd.possible_cause}</p>
                      </div>

                      {/* Troubleshooting Accordion Steps */}
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Troubleshooting Steps</span>
                        <ol className="space-y-2">
                          {sd.troubleshooting_steps.map((step, sIdx) => (
                            <li key={sIdx} className="flex gap-2 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                              <span className="h-5 w-5 shrink-0 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-[11px] border border-blue-100 dark:border-blue-900/20">
                                {sIdx + 1}
                              </span>
                              <span className="mt-0.5 font-medium">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Next Action Indicator */}
                      <div className={`p-3 rounded-lg border flex items-center justify-between text-[12px] font-bold ${getSeverityStyle(sd.next_action)}`}>
                        <span className="flex items-center gap-1.5 uppercase tracking-wider">
                          <Clock className="h-4 w-4 shrink-0" />
                          Recommended Action: {sd.next_action}
                        </span>
                        
                        {sd.next_action?.toLowerCase() === "escalate" && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 bg-red-650 text-white rounded uppercase tracking-widest animate-pulse">Critical</span>
                        )}
                      </div>

                      {/* HAZARD/ESCALATION CTA BUTTONS (CRITICAL PROMPT REQUIREMENT) */}
                      {sd.next_action?.toLowerCase() === "escalate" && (
                        <div className="flex flex-col sm:flex-row gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                          <Link 
                            to="/tickets" 
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[8px] bg-red-600 hover:bg-red-700 text-white font-bold text-[12px] shadow-md shadow-red-500/10 transition"
                          >
                            <PlusCircle className="h-4 w-4" />
                            Create Support Ticket
                          </Link>
                          <Link 
                            to="/schedule" 
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[8px] bg-slate-800 hover:bg-slate-700 text-white font-bold text-[12px] transition border border-slate-700"
                          >
                            <Calendar className="h-4 w-4 text-green-400" />
                            Schedule Technician
                          </Link>
                          <a 
                            href="tel:18005557652" 
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[8px] bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 font-bold text-[12px] transition border border-slate-200 dark:border-slate-700"
                          >
                            <PhoneCall className="h-4 w-4 text-blue-500" />
                            Contact Human Support
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Fallback standard text message layout */
                    <div className="space-y-1">
                      <p className="text-[13.5px] leading-relaxed whitespace-pre-line font-medium">{msg.content}</p>
                      {isHazard && (
                        <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-bold text-[12px] flex items-center gap-2">
                          <AlertTriangle className="h-4.5 w-4.5" />
                          Emergency Hazard Mode Enabled. Turn off panel breakers immediately!
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Timestamp */}
                  <span className={`block text-[9px] mt-2 font-semibold text-right ${isUser ? "text-blue-200" : "text-slate-400 dark:text-slate-500"}`}>
                    {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                  </span>
                </div>

                {isUser && (
                  <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-sm font-bold text-[11px]">
                    {user?.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing feedback */}
          {loading && (
            <div className="flex gap-4 justify-start">
              <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 mt-1 animate-pulse">
                <Cpu className="h-4.5 w-4.5" />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl rounded-tl-none p-4 w-28 shadow-sm flex items-center justify-center gap-1.5 py-4">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce" />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* QUICK DIAGNOSTIC ACTION BUTTONS */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0 flex flex-wrap gap-2 justify-center bg-slate-50/20 dark:bg-slate-900/10">
          <button 
            onClick={() => handleQuickAction("My inverter is showing red fault light code grid-sync-error")}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-[12px] font-bold text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            Inverter Fault Codes
          </button>
          <button 
            onClick={() => handleQuickAction("Solar panels generating low power output")}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-[12px] font-bold text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            Panels Low Output
          </button>
          <button 
            onClick={() => handleQuickAction("Battery is not charging reserve threshold limit drops")}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-[12px] font-bold text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            Battery SOC Drops
          </button>
          <button 
            onClick={() => handleQuickAction("Telemetry monitoring app and Wi-Fi gateway not connecting")}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-[12px] font-bold text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            Gateway Disconnects
          </button>
        </div>

        {/* INPUT WRAPPER */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900 z-10 flex gap-3">
          <textarea
            rows="1"
            placeholder="Type symptoms (e.g. Inverter red light code grid-sync, battery not charging...)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-[14px] outline-none focus:border-blue-500 dark:focus:border-blue-400 transition resize-none scroll-soft"
          />
          <button 
            onClick={() => handleSendMessage()}
            disabled={loading || !inputValue.trim()}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md disabled:opacity-50 transition duration-200 active:scale-[0.98]"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* RIGHT SIDEBAR - Customer Profiler & Recommendations */}
      <aside className="space-y-6">
        
        {/* CUSTOMER INFORMATION CARD */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-white text-[14px] uppercase tracking-wider text-slate-400 dark:text-slate-500">Warranty Profiler</h4>
          
          <div className="space-y-3.5">
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Account Holder</span>
              <span className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 block">{user?.name}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Installation Date</span>
              <span className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 block">{user?.installation_date || "2024-03-15"}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Warranty Coverage</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400 uppercase mt-1">
                <Shield className="h-3 w-3" />
                Active Cover
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase block">System Site</span>
              <span className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 block leading-tight">{user?.address}</span>
            </div>
          </div>
        </div>

        {/* DYNAMIC AI SUGGESTION ENGINE */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-white text-[14px] uppercase tracking-wider text-slate-400 dark:text-slate-500">AI Recommendations</h4>
          
          {lastDiagnosis ? (
            <div className="space-y-3.5">
              <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/20 text-[12.5px] font-semibold text-blue-700 dark:text-blue-400 leading-tight">
                Recommended checks based on identified issue: <strong>{lastDiagnosis.issue_identified}</strong>
              </div>
              
              <ul className="space-y-2">
                {lastDiagnosis.troubleshooting_steps.slice(0, 2).map((s, idx) => (
                  <li key={idx} className="flex gap-2 items-start text-[13px] font-semibold text-slate-600 dark:text-slate-400">
                    <span className="h-4.5 w-4.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold flex items-center justify-center shrink-0 text-slate-500 mt-0.5 border border-slate-200 dark:border-slate-700">
                      {idx+1}
                    </span>
                    <span className="leading-tight">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="py-4 text-center text-slate-400 dark:text-slate-500 text-[12.5px] font-semibold leading-relaxed">
              Diagnostic suggestions will load here once you submit system symptoms.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

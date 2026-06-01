import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiAlertTriangle,
  FiBatteryCharging,
  FiCheckCircle,
  FiCpu,
  FiMenu,
  FiMessageSquare,
  FiMic,
  FiPaperclip,
  FiPlus,
  FiRadio,
  FiSend,
  FiSettings,
  FiShield,
  FiSun,
  FiMoon,
  FiTrash2,
  FiX,
  FiZap,
  FiPlusCircle,
  FiHeadphones,
  FiArrowLeft
} from "react-icons/fi";
import { useTheme } from "../hooks/useTheme.jsx";
import {
  sendAssistantMessage,
  createSupportTicket,
  getSupportTickets,
  resolveSupportTicket
} from "../services/supportApi.js";
import ChatBubble from "../components/chat/ChatBubble.jsx";
import TypingDots from "../components/chat/TypingDots.jsx";

// 2x2 Suggestion Cards data
const suggestionCards = [
  {
    title: "Low power generation",
    desc: "Analyze shading limits, soiling losses, and comparing forecasts",
    prompt: "Diagnose low power generation on the main array",
    icon: FiZap,
    color: "from-amber-500 to-yellow-400"
  },
  {
    title: "Inverter fault codes",
    desc: "Check Grid Sync errors, DC voltages, and schedule reboots",
    prompt: "My inverter is red and showing an active fault code",
    icon: FiCpu,
    color: "from-green-500 to-emerald-400"
  },
  {
    title: "Inspect battery reserve",
    desc: "Diagnose battery SOC drift, cell temperature logs, and BMS limits",
    prompt: "Battery reserve state-of-charge is drifting below safety limits",
    icon: FiBatteryCharging,
    color: "from-blue-500 to-indigo-400"
  },
  {
    title: "Gateway link offline",
    desc: "Troubleshoot network packet loss, sync delays, and signal RSSI",
    prompt: "Gateway cellular signal is weak and telemetry has disconnected",
    icon: FiRadio,
    color: "from-purple-500 to-pink-400"
  }
];

export default function SupportDashboard() {
  const { isDark, toggleTheme } = useTheme();
  
  // Sidebar states
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [showTicketsDrawer, setShowTicketsDrawer] = useState(false);
  
  // Chat session states
  const [sessions, setSessions] = useState([
    {
      id: "session-1",
      title: "Jaipur Solar Array Shading",
      messages: [
        {
          role: "user",
          text: "Jaipur site is showing 22% low output power today.",
          time: "10:45 AM"
        },
        {
          role: "bot",
          text: "Based on my solar knowledge base, a 22% drop without inverter faults is typically caused by array shading or surface soiling (heavy dust film).",
          time: "10:45 AM",
          steps: [
            "Confirm string voltage matches baseline levels",
            "Verify solar array shadows between 11:00 AM and 2:00 PM",
            "Schedule immediate dry panel wash to eliminate dust soiling"
          ],
          card: ["Compare yield to daily forecast", "Check DC isolator switch"]
        }
      ]
    },
    {
      id: "session-2",
      title: "Pune Gateway Offline Check",
      messages: [
        {
          role: "user",
          text: "Pune Warehouse gateway is showing weak cell signal and lost sync.",
          time: "02:15 PM"
        },
        {
          role: "bot",
          text: "A telemetry gateway offline state usually does not halt active inverter power production or local grid sync. It is typically a localized network issue.",
          time: "02:16 PM",
          steps: [
            "Check gateway LED status indicator lights",
            "Power-cycle the data logger by resetting USB power cable",
            "Relocate antenna to clear physical concrete barrier"
          ],
          card: ["Restart gateway unit", "Check internet gateway router"]
        }
      ]
    }
  ]);
  
  const [activeSessionId, setActiveSessionId] = useState("session-1");
  const [inputValue, setInputValue] = useState("");
  const [typing, setTyping] = useState(false);
  
  // Ticket database states
  const [tickets, setTickets] = useState([]);
  const [resolvedSessionCount, setResolvedSessionCount] = useState(0);
  
  // In-context ticket form modal states
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");
  const [ticketPriority, setTicketPriority] = useState("Normal");
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketSuccessMsg, setTicketSuccessMsg] = useState(null);

  const messagesEndRef = useRef(null);

  // Load tickets on mount
  const fetchTickets = async () => {
    try {
      const data = await getSupportTickets();
      setTickets(data.tickets || []);
    } catch (err) {
      console.error("Failed to load tickets:", err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Scroll to bottom of chat when messages change
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, typing]);

  // Create a new empty chat session (Gemini style)
  const handleNewChat = () => {
    const newId = `session-${Date.now()}`;
    const newSession = {
      id: newId,
      title: "New solar support chat",
      messages: []
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
  };

  // Delete a chat session
  const handleDeleteSession = (id, event) => {
    event.stopPropagation();
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      // If we deleted the active one, switch to the first remaining one
      if (activeSessionId === id && filtered.length > 0) {
        setActiveSessionId(filtered[0].id);
      } else if (filtered.length === 0) {
        // Always keep at least one empty session
        const freshId = `session-${Date.now()}`;
        setActiveSessionId(freshId);
        return [{ id: freshId, title: "New solar support chat", messages: [] }];
      }
      return filtered;
    });
  };

  // Send message trigger
  const handleSendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const timeString = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    // 1. Add user message
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === activeSessionId) {
          const isFresh = s.messages.length === 0;
          return {
            ...s,
            // Automatically set chat title from the first query sent
            title: isFresh
              ? trimmed.length > 25
                ? trimmed.substring(0, 24) + "..."
                : trimmed
              : s.title,
            messages: [...s.messages, { role: "user", text: trimmed, time: timeString }]
          };
        }
        return s;
      })
    );

    setInputValue("");
    setTyping(true);

    try {
      // 2. Query backend NLP AI
      const response = await sendAssistantMessage(trimmed);
      
      const botText =
        typeof response === "string"
          ? response
          : response?.answer ||
            "I have classified your solar inquiry. Please review these diagnostic checklist procedures.";
      const card =
        typeof response === "object" && response?.cards?.length
          ? response.cards
          : ["Check inverter error log", "Verify battery reserve status"];
      const steps =
        typeof response === "object" && response?.steps?.length
          ? response.steps
          : null;

      // 3. Add bot message
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [
                ...s.messages,
                {
                  role: "bot",
                  text: botText,
                  time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  }),
                  card,
                  steps
                }
              ]
            };
          }
          return s;
        })
      );
    } catch (err) {
      console.error(err);
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [
                ...s.messages,
                {
                  role: "bot",
                  text: "I couldn't establish a network link to the live solar diagnostics system. You can lodge an active support ticket using the quick form below.",
                  time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  })
                }
              ]
            };
          }
          return s;
        })
      );
    } finally {
      setTyping(false);
    }
  };

  // Open the in-context ticket form
  const handleOpenTicketForm = () => {
    const lastUserMsg = [...(activeSession?.messages || [])]
      .reverse()
      .find((m) => m.role === "user")?.text;

    setTicketSubject(
      lastUserMsg
        ? lastUserMsg.length > 30
          ? `Solar AI - ${lastUserMsg.substring(0, 27)}...`
          : `Solar AI - ${lastUserMsg}`
        : "Solar Grid Issue"
    );
    setTicketDescription(
      lastUserMsg || "Operator noticed operational telemetry alerts on-site."
    );
    setTicketPriority("Normal");
    setTicketSuccessMsg(null);
    setShowTicketForm(true);
  };

  // Submit in-context support ticket
  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setIsSubmittingTicket(true);
    setTicketSuccessMsg(null);

    try {
      await createSupportTicket({
        subject: ticketSubject,
        description: ticketDescription,
        priority: ticketPriority,
        source: "AI Chatbot"
      });

      setTicketSuccessMsg("Service Ticket created and logged in the Fleet Queue.");
      fetchTickets();
      
      // Add system confirmation to the chat log
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [
                ...s.messages,
                {
                  role: "bot",
                  text: `📝 **Support Ticket Created Successfully**\n\n**Subject**: ${ticketSubject}\n**Priority**: ${ticketPriority}\n\nOur certified solar technicians have been dispatched and will inspect the site parameters shortly.`,
                  time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  })
                }
              ]
            };
          }
          return s;
        })
      );

      // Close the modal after brief delay
      setTimeout(() => {
        setShowTicketForm(false);
        setTicketSuccessMsg(null);
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Resolve a ticket from the sidebar drawer
  const handleResolveTicket = async (id) => {
    try {
      await resolveSupportTicket(id);
      setResolvedSessionCount((prev) => prev + 1);
      fetchTickets();
    } catch (err) {
      console.error("Failed to resolve ticket:", err);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-solar-dark dark:text-slate-100">
      
      {/* 1. COLLAPSIBLE LEFT SIDEBAR (Gemini Client style) */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 260 : 70 }}
        className="relative flex h-full flex-col border-r border-slate-200 bg-white/70 backdrop-blur-xl dark:border-solar-border dark:bg-solar-card/75 shrink-0 z-20"
      >
        {/* Toggle Button & Brand Icon */}
        <div className="flex h-14 items-center px-4 justify-between border-b border-slate-200/50 dark:border-solar-border/50">
          <div className="flex items-center gap-3 overflow-hidden">
            <button
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="flex h-10 w-10 shrink-0 place-items-center justify-center rounded-[8px] text-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label="Toggle Sidebar"
            >
              <FiMenu />
            </button>
            {sidebarExpanded && (
              <span className="font-extrabold tracking-tight text-base bg-gradient-to-r from-solar-green via-solar-blue to-purple-500 bg-clip-text text-transparent">
                Solar  AI
              </span>
            )}
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={handleNewChat}
            className={`flex w-full items-center justify-center gap-2 rounded-[8px] bg-slate-100 dark:bg-slate-800 px-3 py-2.5 text-sm font-semibold transition duration-200 hover:bg-solar-green hover:text-solar-dark shadow-sm overflow-hidden`}
          >
            <FiPlus className="text-lg shrink-0" />
            {sidebarExpanded && <span className="truncate">New chat</span>}
          </button>
        </div>

        {/* Recent Chats Section */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1.5 scroll-soft">
          {sidebarExpanded && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
              Recent diagnostics
            </p>
          )}
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                onClick={() => setActiveSessionId(session.id)}
                className={`group flex items-center justify-between gap-2 rounded-[8px] px-3 py-2.5 cursor-pointer text-sm font-semibold transition ${
                  isActive
                    ? "bg-solar-green/10 text-solar-green dark:bg-solar-green/5"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FiMessageSquare className="text-base shrink-0 opacity-80" />
                  {sidebarExpanded && (
                    <span className="truncate pr-1">{session.title}</span>
                  )}
                </div>
                {sidebarExpanded && (
                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 transition"
                    aria-label="Delete chat"
                  >
                    <FiTrash2 className="text-xs" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Sidebar Drawer Toggles */}
        <div className="p-3 border-t border-slate-200/50 dark:border-solar-border/50 space-y-2">
          {/* Active Tickets Toggle */}
          <button
            onClick={() => setShowTicketsDrawer(true)}
            className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-100 dark:hover:bg-slate-800`}
          >
            <div className="relative shrink-0">
              <FiShield className="text-lg text-solar-green" />
              {tickets.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow">
                  {tickets.length}
                </span>
              )}
            </div>
            {sidebarExpanded && <span className="truncate">Fleet Tickets</span>}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <FiSun className="text-lg text-amber-500 shrink-0" />
            ) : (
              <FiMoon className="text-lg text-indigo-500 shrink-0" />
            )}
            {sidebarExpanded && (
              <span className="truncate">
                {isDark ? "Light mode" : "Dark mode"}
              </span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* 2. MAIN CHAT WORKSPACE AREA */}
      <div className="relative flex h-full flex-1 flex-col overflow-hidden bg-slate-50/50 dark:bg-slate-900/10">
        
        {/* Workspace Header */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200/50 dark:border-solar-border/50 px-6 backdrop-blur">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-solar-green animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-solar-muted">
              Fleet Output: 4.82 MW • Synchronized
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:grid text-right">
              <span className="text-xs font-bold text-slate-800 dark:text-white leading-3">Anika Rao</span>
              <span className="text-[10px] text-solar-green font-semibold uppercase tracking-wider mt-0.5">Fleet Admin</span>
            </div>
            <div className="h-9 w-9 rounded-[8px] bg-gradient-to-br from-solar-green to-solar-blue flex items-center justify-center font-bold text-white text-sm shadow">
              AK
            </div>
          </div>
        </header>

        {/* Main Conversation Canvas */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-soft pb-36">
          
          {activeSession?.messages.length === 0 ? (
            
            /* WELCOME INTRO STATE (Gemini style) */
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto py-12 px-4 space-y-12"
            >
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-6xl font-black tracking-tight bg-gradient-to-r from-solar-green via-solar-blue to-purple-500 bg-clip-text text-transparent py-1">
                  Hello, Fleet Operator.
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-400 dark:text-slate-500">
                  How can I help you troubleshoot your solar grid today?
                </p>
              </div>

              {/* Suggestion Cards 2x2 Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {suggestionCards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      onClick={() => handleSendMessage(card.prompt)}
                      className="group cursor-pointer rounded-[12px] border border-slate-200 bg-white p-5 transition shadow-sm hover:shadow-md hover:border-solar-green/50 dark:border-solar-border dark:bg-solar-card dark:hover:bg-slate-900/60"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-gradient-to-br ${card.color} text-white shadow-sm transition group-hover:scale-110`}>
                          <Icon className="text-lg" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm sm:text-base text-slate-800 dark:text-white transition group-hover:text-solar-green">
                            {card.title}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-solar-muted mt-1 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            
            /* CONVERSATION FLOW (Gemini style bubble-less clean layouts) */
            <div className="max-w-4xl mx-auto space-y-8">
              {activeSession.messages.map((message, index) => {
                const isBot = message.role === "bot";
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-5 items-start"
                  >
                    {/* User or AI Avatars */}
                    {isBot ? (
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-solar-green to-solar-blue text-white text-base shadow shadow-solar-green/20">
                        <FiZap className="animate-pulse" />
                      </div>
                    ) : (
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300 text-xs font-bold font-mono">
                        YOU
                      </div>
                    )}

                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isBot ? "Nature Tek AI" : "You"}
                        </span>
                        <span className="text-[10px] text-slate-400">{message.time}</span>
                      </div>
                      
                      {/* Unified Chat Bubble */}
                      <ChatBubble message={message} />

                      {/* Dynamic Inline Ticket Escalation Trigger */}
                      {isBot && message.steps && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                          className="flex items-center gap-3 pt-3"
                        >
                          <span className="text-xs text-slate-400 font-medium">Issue still unresolved?</span>
                          <button
                            onClick={handleOpenTicketForm}
                            className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-bold text-red-500 transition hover:bg-red-500 hover:text-white"
                          >
                            <FiPlusCircle />
                            Create Support Ticket
                          </button>
                          <button
                            onClick={handleOpenTicketForm}
                            className="flex items-center gap-1.5 rounded-full border border-solar-blue/30 bg-solar-blue/10 px-3 py-1 text-xs font-bold text-solar-blue transition hover:bg-solar-blue hover:text-white"
                          >
                            <FiHeadphones />
                            Escalate to Dispatch
                          </button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {typing && (
                <div className="flex gap-5 items-start">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-solar-green to-solar-blue text-white text-base shadow">
                    <FiZap className="animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                  <div className="flex-1">
                    <TypingDots label="Analyzing telemetry and solving grid parameters..." />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* 3. Sleek Floating Prompt pill bar (Center-Bottom) */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent dark:from-solar-dark dark:via-solar-dark/95 p-6 z-10">
          <div className="max-w-3xl mx-auto space-y-3">
            
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/92 px-4 py-2.5 shadow-lg backdrop-blur dark:border-solar-border dark:bg-solar-card/92 transition duration-200 focus-within:border-solar-green/50 focus-within:ring-2 focus-within:ring-solar-green/10"
            >
              <button
                type="button"
                className="flex h-10 w-10 shrink-0 place-items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Attach files (mock)"
              >
                <FiPaperclip className="text-lg" />
              </button>

              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about panel shading, inverter faults, or enter error codes..."
                className="flex-1 bg-transparent px-2 text-sm sm:text-base outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />

              <button
                type="button"
                className="flex h-10 w-10 shrink-0 place-items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Voice diagnostics (mock)"
              >
                <FiMic className="text-lg" />
              </button>

              <button
                type="submit"
                disabled={!inputValue.trim() || typing}
                className="flex h-10 w-10 shrink-0 place-items-center justify-center rounded-full bg-solar-green text-solar-dark transition disabled:opacity-40 disabled:scale-100 hover:scale-105"
                title="Send query"
              >
                <FiSend className="text-base" />
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 leading-tight max-w-xl mx-auto">
              Nature Tek Solar AI can display inaccurate telemetry. Always cross-check system parameters and cross-verify high-voltage safety guidelines before manual resets.
            </p>
          </div>
        </div>
      </div>

      {/* 3. SLIDING FLEET TICKETS DRAWER (Sidebar style) */}
      <AnimatePresence>
        {showTicketsDrawer && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTicketsDrawer(false)}
              className="fixed inset-0 bg-slate-950 z-40"
            />
            
            {/* Drawer Container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-[calc(100vw-40px)] max-w-[420px] bg-white border-l border-slate-200 dark:bg-solar-card dark:border-solar-border z-50 shadow-2xl flex flex-col"
            >
              {/* Drawer Header */}
              <div className="p-4 border-b border-slate-200 dark:border-solar-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiShield className="text-lg text-solar-green" />
                  <h3 className="font-bold text-slate-900 dark:text-white">Fleet Ticket Queue</h3>
                </div>
                <button
                  onClick={() => setShowTicketsDrawer(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
                  aria-label="Close Queue"
                >
                  <FiX />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-soft">
                {tickets.length === 0 ? (
                  <div className="py-16 text-center space-y-3">
                    <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-solar-green/10 text-solar-green">
                      <FiCheckCircle className="text-xl" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white">All clear!</p>
                      <p className="text-xs text-slate-500 dark:text-solar-muted mt-1">
                        Active support ticket queue is completely clear.
                      </p>
                    </div>
                  </div>
                ) : (
                  tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="rounded-[8px] border border-slate-200 bg-slate-50/50 p-4 dark:border-solar-border dark:bg-slate-900/40 space-y-3 transition hover:border-slate-300 dark:hover:border-solar-border/80"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                            {ticket.subject}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            Lodge source: {ticket.source}
                          </p>
                        </div>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          ticket.priority === "Urgent"
                            ? "bg-red-500/10 text-red-500"
                            : ticket.priority === "High"
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-blue-500/10 text-blue-500"
                        }`}>
                          {ticket.priority}
                        </span>
                      </div>
                      
                      <p className="text-xs text-slate-500 dark:text-solar-muted leading-relaxed">
                        {ticket.description}
                      </p>
                      
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-slate-400 font-semibold font-mono">
                          {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          onClick={() => handleResolveTicket(ticket.id)}
                          className="flex items-center gap-1.5 rounded-[4px] border border-solar-green bg-solar-green/10 px-2 py-1 text-[10px] font-bold text-solar-green transition hover:bg-solar-green hover:text-solar-dark cursor-pointer"
                        >
                          <FiCheckCircle />
                          Resolve
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer summary */}
              <div className="p-4 border-t border-slate-200 dark:border-solar-border bg-slate-50 dark:bg-slate-900/35">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-solar-muted">
                  <span>Sessions Completed</span>
                  <span className="text-solar-green">+{resolvedSessionCount} resolved</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 4. SUPPORT TICKET CREATION MODAL */}
      <AnimatePresence>
        {showTicketForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTicketForm(false)}
              className="fixed inset-0 bg-slate-950"
            />
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-[12px] bg-white p-6 shadow-2xl dark:bg-solar-card border border-slate-200 dark:border-solar-border z-10"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Escalate Service Ticket</h3>
                <button
                  onClick={() => setShowTicketForm(false)}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                  aria-label="Close Form"
                >
                  <FiX />
                </button>
              </div>

              {ticketSuccessMsg ? (
                <div className="py-8 text-center space-y-3">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-solar-green/10 text-solar-green">
                    <FiCheckCircle className="text-2xl" />
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white">{ticketSuccessMsg}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                      Ticket Subject
                    </label>
                    <input
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-solar-green dark:border-solar-border dark:bg-slate-900/50 dark:text-white"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                      Issue Description
                    </label>
                    <textarea
                      value={ticketDescription}
                      onChange={(e) => setTicketDescription(e.target.value)}
                      rows={3}
                      className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-solar-green dark:border-solar-border dark:bg-slate-900/50 dark:text-white"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                      Priority Level
                    </label>
                    <select
                      value={ticketPriority}
                      onChange={(e) => setTicketPriority(e.target.value)}
                      className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-solar-green dark:border-solar-border dark:bg-slate-900/50 dark:text-white"
                    >
                      <option value="Low">Low</option>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowTicketForm(false)}
                      className="flex-1 rounded-[8px] border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-solar-border dark:bg-slate-900/40 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingTicket}
                      className="flex-1 rounded-[8px] bg-solar-green py-2.5 text-sm font-bold text-solar-dark transition hover:bg-lime-400 disabled:opacity-60"
                    >
                      {isSubmittingTicket ? "Escalating..." : "Submit Ticket"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from "react";
import { FiArrowLeft, FiHeadphones, FiMinimize2, FiPlusCircle, FiZap } from "react-icons/fi";
import ChatBubble from "./ChatBubble.jsx";
import ChatComposer from "./ChatComposer.jsx";
import TypingDots from "./TypingDots.jsx";
import { createSupportTicket, sendAssistantMessage } from "../../services/supportApi.js";

const quickActions = [
  "Low Power Generation",
  "Inverter Fault",
  "Battery Problem",
  "Connectivity Issue",
  "Maintenance Support"
];

const initialMessages = [
  {
    role: "bot",
    text: "Hi there! I’m your solar support assistant. Tell me what you see on your panels, inverter, battery, or gateway and I’ll suggest the next troubleshooting steps.",
    time: "09:42 AM",
    card: ["Check inverter warnings", "Verify production drop timing", "Create a ticket if the fault persists"]
  }
];

const responseCards = {
  "Low Power Generation": [
    "Inspect array shading between 10 AM and 2 PM",
    "Confirm inverter MPPT input is active",
    "Clean dust film if generation is below forecast"
  ],
  "Inverter Fault": [
    "Capture the inverter error code",
    "Restart the inverter after safety checks",
    "Escalate for grid sync or ground fault errors"
  ],
  "Battery Problem": [
    "Check battery reserve threshold and temperature warnings",
    "Verify backup mode is enabled",
    "Run a charge/discharge health cycle"
  ],
  "Connectivity Issue": [
    "Inspect gateway signal strength",
    "Restart the data logger",
    "Switch to cellular fallback if needed"
  ],
  "Maintenance Support": [
    "Schedule preventive inspection",
    "Share panel photos for condition review",
    "Create a maintenance ticket for onsite support"
  ]
};

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const priorityOptions = ["Low", "Normal", "High", "Urgent"];

export default function ChatPanel({ onClose, embedded = false, onTicketCreated }) {
  const [messages, setMessages] = useState(initialMessages);
  const [typing, setTyping] = useState(false);
  const [ticketStatus, setTicketStatus] = useState(null);
  const [error, setError] = useState(null);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("Solar support request");
  const [ticketDescription, setTicketDescription] = useState("");
  const [ticketPriority, setTicketPriority] = useState("Normal");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolveCard = (text) => responseCards[text] || [
    "Review live telemetry for abnormal dips",
    "Run inverter and gateway diagnostics",
    "Escalate if the issue repeats within 24 hours"
  ];

  const send = async (text) => {
    const now = formatTime();
    setMessages((current) => [...current, { role: "user", text, time: now }]);
    setTyping(true);
    setError(null);
    setTicketStatus(null);

    try {
      const response = await sendAssistantMessage(text);
      const botText =
        typeof response === "string"
          ? response
          : response?.answer ||
            "I found a likely troubleshooting path. Start with these checks and I can create a ticket if the issue persists.";
      const card =
        typeof response === "object" && response?.cards?.length
          ? response.cards
          : resolveCard(text);
      const steps =
        typeof response === "object" && response?.steps?.length
          ? response.steps
          : null;

      setMessages((current) => [
        ...current,
        {
          role: "bot",
          text: botText,
          time: formatTime(),
          card,
          steps
        }
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          role: "bot",
          text: "I couldn’t reach the support assistant right now. Use the ticket button below for direct follow-up.",
          time: formatTime(),
          card: resolveCard(text)
        }
      ]);
      setError("Unable to connect to the support assistant.");
    } finally {
      setTyping(false);
    }
  };

  const openTicketForm = () => {
    const lastUser = [...messages].reverse().find((message) => message.role === "user")?.text;
    setTicketSubject(lastUser ? `Solar Support - ${lastUser.substring(0, 30)}...` : "Solar support request");
    setTicketDescription(lastUser || "Describe your issue here...");
    setTicketPriority("Normal");
    setTicketStatus(null);
    setError(null);
    setShowTicketForm(true);
  };

  const createTicket = async (event) => {
    if (event) event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setTicketStatus(null);

    try {
      await createSupportTicket({
        subject: ticketSubject,
        description: ticketDescription,
        priority: ticketPriority,
        source: "dashboard"
      });
      setTicketStatus("Support ticket created successfully. Our team will contact you shortly.");
      setShowTicketForm(false);
      if (typeof onTicketCreated === "function") {
        onTicketCreated();
      }
      window.dispatchEvent(new Event("solar-ticket-created"));
    } catch (err) {
      setError("Could not create the ticket. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`flex h-full flex-col overflow-hidden ${embedded ? "" : "rounded-[8px] glass-panel"}`}>
      <div className="flex items-center justify-between border-b border-slate-200 bg-white/92 p-4 dark:border-solar-border dark:bg-solar-card/92">
        <div className="flex items-center gap-3">
          <div className="relative grid h-11 w-11 place-items-center rounded-[8px] bg-solar-green text-solar-dark shadow-glow">
            <FiZap />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-solar-green dark:border-solar-card" />
          </div>
          <div>
            <h3 className="font-bold">Nature Tek AI Assistant</h3>
            <p className="text-xs font-semibold text-solar-green">Solar support ready — ask anything about panels, inverter, battery, or connectivity.</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="icon-button" aria-label="Minimize chat">
            <FiMinimize2 />
          </button>
        )}
      </div>

      <div className="border-b border-slate-200 bg-slate-50/75 p-3 dark:border-solar-border dark:bg-slate-950/35">
        <div className="scroll-soft flex gap-2 overflow-x-auto pb-1">
          {quickActions.map((action) => (
            <button
              key={action}
              onClick={() => send(action)}
              className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-solar-green hover:text-solar-green dark:border-solar-border dark:bg-solar-card dark:text-slate-300"
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-soft flex-1 space-y-4 overflow-y-auto bg-slate-50/55 p-4 dark:bg-slate-950/25">
        {messages.map((message, index) => (
          <ChatBubble key={`${message.time}-${index}`} message={message} />
        ))}
        {typing && <TypingDots />}
      </div>

      <div className="border-t border-slate-200 bg-white p-3 dark:border-solar-border dark:bg-solar-card/92">
        {ticketStatus && <p className="mb-2 rounded-[8px] bg-solar-green/10 p-3 text-sm text-solar-green">{ticketStatus}</p>}
        {error && <p className="mb-2 rounded-[8px] bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/10 dark:text-red-200">{error}</p>}

        {showTicketForm ? (
          <form onSubmit={createTicket} className="space-y-3">
            <div className="grid gap-3">
              <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Ticket subject
              </label>
              <input
                value={ticketSubject}
                onChange={(event) => setTicketSubject(event.target.value)}
                className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-solar-border dark:bg-slate-900/70 dark:text-white"
              />
              <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Issue description
              </label>
              <textarea
                value={ticketDescription}
                onChange={(event) => setTicketDescription(event.target.value)}
                rows={4}
                className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-solar-border dark:bg-slate-900/70 dark:text-white"
              />
              <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Priority
              </label>
              <select
                value={ticketPriority}
                onChange={(event) => setTicketPriority(event.target.value)}
                className="w-full rounded-[8px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-solar-border dark:bg-slate-900/70 dark:text-white"
              >
                {priorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 rounded-[8px] bg-solar-green px-4 py-2 text-sm font-bold text-solar-dark transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Sending ticket..." : "Submit support ticket"}
              </button>
              <button
                type="button"
                onClick={() => setShowTicketForm(false)}
                className="flex-1 rounded-[8px] border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 dark:border-solar-border dark:bg-slate-900/70 dark:text-slate-300"
              >
                <FiArrowLeft /> Back to chat
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openTicketForm}
              className="flex items-center justify-center gap-2 rounded-[8px] border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-solar-blue hover:text-solar-blue dark:border-solar-border dark:text-slate-300"
            >
              <FiPlusCircle />
              Create Ticket
            </button>
            <button
              type="button"
              onClick={openTicketForm}
              className="flex items-center justify-center gap-2 rounded-[8px] bg-solar-blue px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-500"
            >
              <FiHeadphones />
              Human Support
            </button>
          </div>
        )}
      </div>

      <ChatComposer onSend={send} compact={embedded} />
    </div>
  );
}

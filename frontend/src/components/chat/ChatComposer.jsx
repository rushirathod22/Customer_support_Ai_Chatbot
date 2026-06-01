import { useState } from "react";
import { FiMic, FiPaperclip, FiSend } from "react-icons/fi";

export default function ChatComposer({ onSend, compact = false }) {
  const [value, setValue] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <form onSubmit={submit} className="border-t border-slate-200 bg-white/92 p-3 dark:border-solar-border dark:bg-solar-card/92">
      <div className="flex items-center gap-2 rounded-[8px] border border-slate-200 bg-slate-50 p-2 dark:border-solar-border dark:bg-slate-950/45">
        <button type="button" className="icon-button h-9 w-9" aria-label="Attach file">
          <FiPaperclip />
        </button>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={compact ? "Ask about solar support..." : "Describe your solar issue or error code..."}
          className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
        <button type="button" className="icon-button h-9 w-9" aria-label="Voice input">
          <FiMic />
        </button>
        <button
          type="submit"
          className="grid h-9 w-9 place-items-center rounded-[8px] bg-solar-green text-solar-dark transition hover:scale-105"
          aria-label="Send message"
        >
          <FiSend />
        </button>
      </div>
    </form>
  );
}

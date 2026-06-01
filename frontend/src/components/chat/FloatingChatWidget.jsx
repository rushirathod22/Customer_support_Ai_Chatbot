import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { FiCpu, FiMessageCircle, FiX } from "react-icons/fi";
import ChatPanel from "./ChatPanel.jsx";

export default function FloatingChatWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-[70] sm:bottom-7 sm:right-7">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="mb-4 h-[min(680px,calc(100vh-120px))] w-[calc(100vw-40px)] max-w-[420px]"
          >
            <ChatPanel onClose={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        onClick={() => setOpen((value) => !value)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.96 }}
        className="pulse-ring relative grid h-16 w-16 place-items-center rounded-full bg-solar-green text-2xl text-solar-dark shadow-glow"
      >
        {open ? <FiX /> : <FiMessageCircle />}
        <span className="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-solar-blue text-xs text-white shadow-lg">
          <FiCpu />
        </span>
      </motion.button>
    </div>
  );
}

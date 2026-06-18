import React from "react";
import { useChat } from "../../context/ChatContext";

const TypingIndicator = () => {
  const { activeTypingUsers } = useChat();

  // Do not render if no one is typing in the current channel
  if (!activeTypingUsers || activeTypingUsers.length === 0) return null;

  return (
    <div className="flex items-center gap-2 px-6 py-2 text-xs text-slate-400 font-medium">
      <div className="flex gap-1 items-center h-4">
        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></span>
      </div>
      <span className="animate-pulse">
        {activeTypingUsers.length === 1
          ? `${activeTypingUsers[0].username} is typing...`
          : `${activeTypingUsers.length} people are typing...`}
      </span>
    </div>
  );
};

export default TypingIndicator;

import { memo } from "react";

export const ConversationItem = memo(({ conversation, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full p-3 rounded-lg text-left transition ${
        isActive
          ? "bg-blue-600 text-white"
          : "bg-slate-700/50 text-slate-100 hover:bg-slate-700"
      }`}
    >
      <div className="font-semibold text-sm">{conversation.name}</div>
      <div
        className={`text-xs ${isActive ? "text-blue-100" : "text-slate-400"} truncate`}
      >
        {conversation.lastMessage}
      </div>
    </button>
  );
});

ConversationItem.displayName = "ConversationItem";
